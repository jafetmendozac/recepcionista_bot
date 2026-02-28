import './config';  // Cargar variables de entorno primero
import Fastify from 'fastify';
import { config } from './config';
import { initWhatsApp } from './services/whatsapp';
import { handleMessage } from './handlers/messageHandler';
import { getStats } from './services/conversation';

// ── Servidor Fastify ──────────────────────────────────────────────────────────
const app = Fastify({ logger: false });

// Endpoint de salud (útil para saber si el servidor está corriendo)
app.get('/health', async () => {
  return { status: 'ok', bot: config.bot.name, business: config.bot.businessName };
});

// Endpoint de estadísticas (base para el futuro panel admin)
app.get('/stats', async () => {
  return {
    ...getStats(),
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  };
});

// ── Arranque principal ────────────────────────────────────────────────────────
async function main() {
  console.log('\n🤖 ================================');
  console.log(`   Recepcionista Virtual: ${config.bot.name}`);
  console.log(`   Negocio: ${config.bot.businessName}`);
  console.log('================================\n');

  // 1. Iniciar servidor HTTP
  await app.listen({ port: config.server.port, host: '0.0.0.0' });
  console.log(`🌐 Servidor corriendo en http://localhost:${config.server.port}`);
  console.log(`   → Salud: http://localhost:${config.server.port}/health`);
  console.log(`   → Stats: http://localhost:${config.server.port}/stats\n`);

  // 2. Iniciar cliente de WhatsApp
  console.log('📲 Iniciando WhatsApp...\n');
  initWhatsApp(handleMessage);
}

main().catch((err) => {
  console.error('❌ Error fatal al iniciar el servidor:', err);
  process.exit(1);
});
