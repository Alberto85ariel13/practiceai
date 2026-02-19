# PracticeAI

Una plataforma moderna para crear, gestionar y orquestar agentes de IA. Con soporte para múltiples proveedores LLM, gestión avanzada de memoria, sistema de pagos integrado y marketplace de agentes.

## Características

✨ **Múltiples Proveedores LLM**
- Anthropic Claude (cloud)
- OpenAI GPT-4o (cloud)
- Ollama (self-hosted)
- vLLM Server (self-hosted)
- Groq (ultra-fast inference)
- Together AI (open-source models)

🧠 **Sistema de Memoria Avanzado**
- Memoria corta, larga, episódica, semántica y procedural
- Gestión inteligente de contexto
- Persistencia de conocimiento

💳 **Sistema de Pagos Integrado**
- Integración con Stripe
- Gestión de suscripciones
- Webhooks seguros

🤖 **Marketplace de Agentes**
- Descubre agentes pre-configurados
- Comparte tus propios agentes
- Mejoras sugeridas por comunidad

📊 **Dashboard Analytics**
- Monitoreo en tiempo real
- Métricas de rendimiento
- Historial de commits y cambios

## Tech Stack

- **Frontend**: Next.js 14, React 18, TypeScript
- **Styling**: Tailwind CSS, Lucide Icons
- **API Routes**: Next.js App Router
- **Utilities**: clsx

## Requisitos Previos

- Node.js 18+ 
- npm, pnpm, yarn o bun

## Instalación

```bash
# Clonar repositorio
git clone <repository-url>
cd practiceai

# Instalar dependencias
npm install
# o
pnpm install
```

## Variables de Entorno

Crea un archivo `.env.local` en la raíz del proyecto:

```env
# Stripe (optional)
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=your_key_here
STRIPE_SECRET_KEY=your_secret_key_here
STRIPE_WEBHOOK_SECRET=your_webhook_secret

# LLM Providers (optional)
ANTHROPIC_API_KEY=your_key_here
OPENAI_API_KEY=your_key_here
GROQ_API_KEY=your_key_here
TOGETHER_API_KEY=your_key_here
```

## Desarrollo

```bash
# Inicia el servidor de desarrollo
npm run dev

# La aplicación estará disponible en http://localhost:3000
```

## Build para Producción

```bash
# Construye la aplicación
npm run build

# Inicia el servidor de producción
npm run start
```

## Linting

```bash
npm run lint
```

## Estructura del Proyecto

```
src/
├── app/                    # Next.js app directory
│   ├── page.tsx           # Página principal
│   ├── globals.css        # Estilos globales
│   ├── layout.tsx         # Layout raíz
│   ├── fonts/             # Archivos de fuentes
│   └── api/               # Rutas API
│       ├── payments/      # Manejo de pagos
│       ├── subscription/  # Gestión de suscripciones
│       ├── webhook/       # Webhooks de Stripe
│       └── send/          # Otros endpoints
├── data/
│   └── agents.ts          # Tipos y datos de agentes
├── lib/
│   ├── store.tsx          # Estado global (Zustand)
│   ├── strictly.ts        # Utilidades
│   └── utils.ts           # Funciones auxiliares
└── components/            # Componentes React reutilizables
```

## Rutas API

- `POST /api/payments` - Procesar pagos
- `POST /api/payments/send` - Enviar pagos
- `POST /api/payments/subscription` - Gestionar suscripciones
- `POST /api/payments/webhook` - Webhooks de Stripe

## Contribuir

Las contribuciones son bienvenidas. Por favor:

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## Licencia

Este proyecto está bajo la licencia MIT. Ver el archivo LICENSE para más detalles.

## Soporte

Para reportar bugs o solicitar features, abre un issue en el repositorio.
