import { Message } from 'whatsapp-web.js';
import { generateResponse } from '../services/openai';
import { clearConversation } from '../services/conversation';

// Comandos especiales que puede enviar el usuario
const COMMANDS: Record<string, (phoneNumber: string, msg: Message) => Promise<string>> = {
  '!reiniciar': async (phoneNumber) => {
    clearConversation(phoneNumber);
    return '🔄 Conversación reiniciada. ¡Hola de nuevo! ¿En qué puedo ayudarte?';
  },
  '!ayuda': async () => {
    return `ℹ️ *Comandos disponibles:*\n\n• *!reiniciar* - Borra el historial de la conversación\n• *!ayuda* - Muestra este mensaje\n\n¿En qué puedo ayudarte hoy?`;
  },
};

/**
 * Procesa un mensaje entrante y genera una respuesta
 */
export async function handleMessage(
  phoneNumber: string,
  messageText: string,
  rawMsg: Message
): Promise<void> {
  const lowerMessage = messageText.toLowerCase().trim();

  // Verificar si es un comando especial
  if (COMMANDS[lowerMessage]) {
    const response = await COMMANDS[lowerMessage](phoneNumber, rawMsg);
    await rawMsg.reply(response);
    return;
  }

  // Generar respuesta con IA
  const response = await generateResponse(phoneNumber, messageText);
  await rawMsg.reply(response);
}
