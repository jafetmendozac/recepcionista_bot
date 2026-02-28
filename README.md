# 🤖 Recepcionista Virtual WhatsApp

Bot de WhatsApp con IA que actúa como recepcionista virtual 24/7 para tu negocio.

## 🚀 Instalación

### 1. Requisitos previos
- Node.js 18 o superior
- Una cuenta de OpenAI con API Key

### 2. Instalar dependencias
```bash
npm install
```

### 3. Configurar variables de entorno
```bash
cp .env.example .env
```

Edita el archivo `.env` y completa:
```env
OPENAI_API_KEY=sk-tu-clave-aqui
BOT_NAME=Sofia
BUSINESS_NAME=Nombre de tu negocio
BUSINESS_DESCRIPTION=Descripción detallada de tu negocio, servicios, horarios, etc.
```

> **💡 Tip:** Cuanto más detallada sea la `BUSINESS_DESCRIPTION`, mejor responderá el bot.

### 4. Ejecutar en modo desarrollo
```bash
npm run dev
```

### 5. Escanear el código QR
Al iniciar por primera vez, aparecerá un QR en la terminal. Escanéalo desde WhatsApp:
**WhatsApp → Dispositivos vinculados → Vincular dispositivo**

La sesión se guarda automáticamente, por lo que **no necesitas escanear el QR cada vez**.

---

## 📁 Estructura del Proyecto

```
src/
├── config/
│   └── index.ts           # Variables de entorno y configuración
├── services/
│   ├── whatsapp.ts        # Conexión con WhatsApp
│   ├── openai.ts          # Integración con GPT-4o-mini
│   └── conversation.ts    # Historial de conversaciones por contacto
├── handlers/
│   └── messageHandler.ts  # Orquesta la lógica al recibir mensajes
└── index.ts               # Punto de entrada
```

---

## 💬 Comandos que puede usar el cliente

| Comando | Descripción |
|---------|-------------|
| `!reiniciar` | Borra el historial de conversación |
| `!ayuda` | Muestra los comandos disponibles |

---

## 🔧 Scripts disponibles

| Script | Descripción |
|--------|-------------|
| `npm run dev` | Desarrollo con recarga automática |
| `npm run build` | Compila TypeScript a JavaScript |
| `npm start` | Ejecuta la versión compilada (producción) |

---

## 🌐 Endpoints del servidor

| Endpoint | Descripción |
|----------|-------------|
| `GET /health` | Estado del servidor |
| `GET /stats` | Estadísticas de conversaciones activas |

---

## 🔮 Próximos pasos sugeridos

- [ ] Agregar base de datos (SQLite o PostgreSQL) para persistir conversaciones
- [ ] Sistema de notificaciones cuando el cliente pide hablar con un humano
- [ ] Panel de administración web (React/Next.js)
- [ ] Migrar a Meta Cloud API para producción robusta
- [ ] Soporte para imágenes y audios
