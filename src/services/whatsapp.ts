import { Client, LocalAuth, Message } from 'whatsapp-web.js';
import qrcode  from 'qrcode-terminal';

let client: Client;

/**
 * Inicializa el cliente de WhatsApp
 * @param onMessage - Callback que se ejecuta cuando llega un mensaje
 */
export function initWhatsApp(onMessage: (phoneNumber: string, message: string, rawMsg: Message) => Promise<void>): Client {
  client = new Client({
    authStrategy: new LocalAuth({
      dataPath: './.wwebjs_auth'  // Guarda la sesión para no escanear QR cada vez
    }),
    puppeteer: {
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
      ],
    },
  });

  // ── Eventos del cliente ──────────────────────────────────────────────

  // Mostrar QR para escanear
  client.on('qr', (qr) => {
    console.log('\n📱 Escanea este código QR con WhatsApp:\n');
    qrcode.generate(qr, { small: true });
    console.log('\n(Ve a WhatsApp > Dispositivos vinculados > Vincular dispositivo)\n');
  });

  // Conexión exitosa
  client.on('ready', () => {
    console.log('✅ WhatsApp conectado y listo para recibir mensajes!');
  });

  // Sesión autenticada
  client.on('authenticated', () => {
    console.log('🔐 Sesión autenticada correctamente');
  });

  // Error de autenticación
  client.on('auth_failure', (msg) => {
    console.error('❌ Error de autenticación:', msg);
  });

  // Desconexión
  client.on('disconnected', (reason) => {
    console.warn('⚠️  WhatsApp desconectado:', reason);
    console.log('🔄 Intentando reconectar...');
    client.initialize();
  });

  // ── Manejo de mensajes entrantes ─────────────────────────────────────
  client.on('message', async (msg: Message) => {
    // Ignorar mensajes de grupos (solo responder a conversaciones privadas)
    const chat = await msg.getChat();
    if (chat.isGroup) return;

    // Ignorar mensajes vacíos o no textuales (imágenes, audios, etc.)
    if (!msg.body || msg.type !== 'chat') {
      if (msg.type !== 'chat') {
        await msg.reply('Hola! Por ahora solo puedo procesar mensajes de texto. 📝');
      }
      return;
    }

    const phoneNumber = msg.from; // Formato: "521234567890@c.us"
    const messageText = msg.body.trim();

    console.log(`📩 Mensaje de ${phoneNumber}: ${messageText}`);

    // Mostrar "escribiendo..." mientras procesamos
    await chat.sendStateTyping();

    try {
      await onMessage(phoneNumber, messageText, msg);
    } catch (error) {
      console.error('❌ Error al procesar mensaje:', error);
    } finally {
      await chat.clearState();
    }
  });

  // Inicializar el cliente
  client.initialize();

  return client;
}

/**
 * Envía un mensaje a un número de WhatsApp
 */
export async function sendMessage(to: string, message: string): Promise<void> {
  if (!client) {
    throw new Error('Cliente de WhatsApp no inicializado');
  }
  await client.sendMessage(to, message);
}

/**
 * Obtiene el cliente de WhatsApp (para uso avanzado)
 */
export function getClient(): Client {
  return client;
}
