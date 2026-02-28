import OpenAI from 'openai';
import { config } from '../config/index';
import { getConversation, addMessage } from './conversation';

const openai = new OpenAI({
  apiKey: config.openai.apiKey,
});

// Simple in-memory rate limiter per phone number to reduce burst traffic
const rateLimitMap = new Map<string, { count: number; windowStart: number }>();
const RATE_LIMIT = 6; // requests
const WINDOW_MS = 60_000; // per minute

/**
 * Genera una respuesta de la recepcionista virtual usando GPT
 */
export async function generateResponse(phoneNumber: string, userMessage: string): Promise<string> {
  try {
    // 1. Guardar el mensaje del usuario en el historial
    addMessage(phoneNumber, 'user', userMessage);

    // 2. Obtener el historial completo para enviar a OpenAI
    const messages = getConversation(phoneNumber);

    // Helper: sleep for backoff
    const sleep = (ms: number) => new Promise((res) => setTimeout(res, ms));

    // 3. Simple rate limit check per phone to avoid bursts
    const now = Date.now();
    const state = rateLimitMap.get(phoneNumber) || { count: 0, windowStart: now };
    if (now - state.windowStart > WINDOW_MS) {
      state.count = 0;
      state.windowStart = now;
    }
    if (state.count >= RATE_LIMIT) {
      console.warn(`🚫 Rate limit hit for ${phoneNumber}`);
      return 'Estoy recibiendo muchas solicitudes en este momento. Por favor intenta de nuevo en unos segundos.';
    }
    state.count += 1;
    rateLimitMap.set(phoneNumber, state);

    // 3. Llamar a la API de OpenAI con reintentos exponenciales en caso de 429/limit
    const maxRetries = 3;
    let attempt = 0;
    let completion: any = null;

    while (attempt < maxRetries) {
      try {
        // use lower max_tokens to reduce usage/costs
        completion = await openai.chat.completions.create({
          model: 'gpt-4o-mini', // Rápido y económico
          messages: messages,
          max_tokens: 250,
          temperature: 0.7,
        });
        break; // éxito
      } catch (err: any) {
        const msg = String(err?.message || err);
        const isRateLimit = err?.status === 429 || /quota|rate limit|exceeded/i.test(msg);

        attempt += 1;
        if (!isRateLimit || attempt >= maxRetries) {
          // no es un problema de cuota/rate-limit o alcanzamos reintentos
          throw err;
        }

        const backoffMs = Math.pow(2, attempt) * 1000; // 2s, 4s, 8s...
        console.warn(`⚠️ OpenAI rate limit or quota hit (attempt ${attempt}/${maxRetries}). Retrying in ${backoffMs}ms...`);
        await sleep(backoffMs);
      }
    }

    const reply = completion?.choices?.[0]?.message?.content?.trim();

    if (!reply) {
      throw new Error('OpenAI no devolvió respuesta');
    }

    // 4. Guardar la respuesta en el historial
    addMessage(phoneNumber, 'assistant', reply);

    console.log(`\n💬 [${phoneNumber}]`);
    console.log(`   👤 Usuario: ${userMessage}`);
    console.log(`   🤖 Bot: ${reply}`);

    return reply;
  } catch (error: any) {
    console.error('❌ Error al generar respuesta con OpenAI:', error?.message ?? error);

    // Respuesta de fallback para no dejar al cliente sin respuesta
    return 'Disculpa, en este momento estoy experimentando dificultades técnicas. Por favor, intenta nuevamente en unos minutos o contáctanos directamente. 🙏';
  }
}
