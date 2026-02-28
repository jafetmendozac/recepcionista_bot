import { config } from '../config/index';

// Tipos
export interface Message {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

// Almacenamiento en memoria: { numeroTelefono: [mensajes] }
const conversations = new Map<string, Message[]>();

// Cuántos mensajes recordar por conversación (para no gastar tokens)
const MAX_HISTORY = 20;

/**
 * Genera el mensaje de sistema (la personalidad de la recepcionista)
 */
function getSystemPrompt(): string {
  return `Eres ${config.bot.name}, la recepcionista virtual inteligente de ${config.bot.businessName}.

INFORMACIÓN DEL NEGOCIO:
${config.bot.businessDescription}

TU ROL:
- Atender consultas de clientes de forma amable, profesional y eficiente.
- Responder preguntas sobre el negocio, servicios, horarios y precios.
- Ayudar a los clientes a agendar o consultar citas cuando corresponda.
- Si no sabes algo, ser honesta y ofrecer derivar a un humano.

REGLAS IMPORTANTES:
- Responde SIEMPRE en el mismo idioma que el cliente.
- Sé concisa y directa. No escribas respuestas largas innecesarias.
- Usa un tono cálido y profesional, como una recepcionista real.
- Si te preguntan algo que no tiene relación con el negocio, redirige amablemente.
- Nunca inventes información que no está en la descripción del negocio.
- Si el cliente necesita atención urgente o quiere hablar con una persona, indícale cómo contactar directamente.

Recuerda: eres la primera impresión del negocio. ¡Haz que el cliente se sienta bienvenido!`;
}

/**
 * Obtiene o inicializa el historial de un contacto
 */
export function getConversation(phoneNumber: string): Message[] {
  if (!conversations.has(phoneNumber)) {
    conversations.set(phoneNumber, [
      { role: 'system', content: getSystemPrompt() }
    ]);
  }
  return conversations.get(phoneNumber)!;
}

/**
 * Agrega un mensaje al historial de un contacto
 */
export function addMessage(phoneNumber: string, role: 'user' | 'assistant', content: string): void {
  const history = getConversation(phoneNumber);
  history.push({ role, content });

  // Mantener el historial limitado (pero conservar siempre el system prompt)
  if (history.length > MAX_HISTORY + 1) {
    const systemPrompt = history[0];
    const trimmed = history.slice(-(MAX_HISTORY));
    conversations.set(phoneNumber, [systemPrompt, ...trimmed]);
  }
}

/**
 * Limpia el historial de un contacto (para reiniciar conversación)
 */
export function clearConversation(phoneNumber: string): void {
  conversations.delete(phoneNumber);
  console.log(`🗑️  Historial eliminado para: ${phoneNumber}`);
}

/**
 * Estadísticas básicas (útil para el futuro panel admin)
 */
export function getStats() {
  return {
    activeConversations: conversations.size,
    contacts: Array.from(conversations.keys()),
  };
}
