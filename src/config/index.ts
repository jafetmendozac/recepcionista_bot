import dotenv from 'dotenv';
dotenv.config();

export const config = {
  openai: {
    apiKey: process.env.OPENAI_API_KEY || '',
  },
  bot: {
    name: process.env.BOT_NAME || 'Sofia',
    businessName: process.env.BUSINESS_NAME || 'Mi Negocio',
    businessDescription: process.env.BUSINESS_DESCRIPTION || 'Somos un negocio que ofrece servicios al cliente.',
  },
  server: {
    port: parseInt(process.env.PORT || '3000', 10),
  },
};

// Validar que la API key esté configurada
if (!config.openai.apiKey) {
  console.error('❌ ERROR: OPENAI_API_KEY no está configurada en el archivo .env');
  process.exit(1);
}
