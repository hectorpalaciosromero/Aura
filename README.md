<div align="center">
  <img src="public/logo.png" alt="Aura" width="100" />
  <h1>Aura</h1>
  <p>Curación musical con IA — playlists hechas de tu propia biblioteca de Spotify.</p>

  <br />

  ![Next.js](https://img.shields.io/badge/Next.js_16-000?logo=nextdotjs&logoColor=white)
  ![React](https://img.shields.io/badge/React_19-61DAFB?logo=react&logoColor=black)
  ![TypeScript](https://img.shields.io/badge/TypeScript_5-3178C6?logo=typescript&logoColor=white)
  ![Tailwind](https://img.shields.io/badge/Tailwind_v4-06B6D4?logo=tailwindcss&logoColor=white)
  ![Spotify](https://img.shields.io/badge/Spotify_API-1DB954?logo=spotify&logoColor=white)
  ![Gemini](https://img.shields.io/badge/Gemini_2.0_Flash-8E75B2?logo=googlegemini&logoColor=white)
  ![License](https://img.shields.io/badge/License-Proprietary-red)
</div>

<br />

Aura conecta tu cuenta de Spotify con **Gemini 2.0 Flash** para crear playlists que realmente entienden lo que estás buscando. Describe una escena, un estado de ánimo o una actividad en lenguaje natural — la IA analiza tus **Liked Songs** y arma la playlist perfecta directamente en tu cuenta.

No recomienda canciones genéricas de catálogo. Trabaja exclusivamente con **tu música**, la que ya conoces y te gusta.

---

## Cómo Funciona

```
"Playlist para manejar de noche por la ciudad"
        ↓
   Gemini analiza 3,000+ Liked Songs
        ↓
   Selecciona 25-40 tracks por mood, energía y contexto
        ↓
   Playlist creada en tu Spotify en segundos
```

**Sin API Key de Gemini**, la app funciona igual usando un motor de curación léxico como fallback. No se rompe.

---

## Stack

| Capa | Tecnología |
|------|------------|
| Framework | Next.js 16 · App Router · Turbopack |
| UI | React 19 · TypeScript 5 · Tailwind v4 |
| IA | Gemini 2.0 Flash (token-optimized) |
| API | Spotify Web API · OAuth 2.0 |
| Animaciones | Framer Motion |
| Componentes | Lucide Icons · Sonner |
| Auth | httpOnly Cookies · Edge Proxy |
| Deploy | Vercel (Edge + Serverless) · Docker |

---

## Arquitectura

El proyecto sigue el patrón **BFF (Backend-For-Frontend)**. Las rutas de API son controladores ligeros que delegan toda la lógica a los servicios en `src/lib/`.

```
src/
├── app/
│   ├── page.tsx                  # Landing
│   ├── login/page.tsx            # Entrada OAuth
│   ├── dashboard/page.tsx        # Interfaz principal
│   ├── not-found.tsx             # 404 custom
│   ├── error.tsx                 # Error boundary global
│   ├── robots.ts / sitemap.ts    # SEO dinámico
│   └── api/
│       ├── auth/
│       │   ├── spotify/          # Inicia OAuth
│       │   ├── callback/         # Intercambio de tokens
│       │   └── logout/           # Cierre de sesión
│       ├── spotify/
│       │   ├── me/               # Perfil del usuario
│       │   ├── liked/            # Paginación de biblioteca
│       │   └── playlist/         # Creación de playlists
│       └── ai/
│           └── curate/           # Curación con Gemini
├── components/
│   ├── landing/                  # Hero, Features, Showcase, CTA, Footer
│   ├── dashboard/                # Sidebar, ChatInterface, LibraryView
│   └── icons/                    # SVGs centralizados (Spotify, Gemini)
├── lib/
│   ├── config.ts                 # Validación estricta de env vars
│   ├── types.ts                  # Source of truth de interfaces
│   ├── auth.ts                   # Resolución + auto-refresh de tokens
│   ├── spotify.ts                # SpotifyService (OAuth, paginación, batching)
│   ├── ai.ts                     # CurationService (Gemini + fallback léxico)
│   └── utils.ts                  # cn(), formatDuration(), truncate()
└── proxy.ts                      # Middleware Edge (protección de rutas)
```

### Servicios

- **`SpotifyService`** — Encapsula todo el ciclo OAuth (exchange, refresh), la paginación de Liked Songs (batches de 50) y la creación de playlists (batches de 100 URIs).
- **`CurationService`** — Serializa la biblioteca en formato compacto `index|title|artist` para optimizar el context window de Gemini (~60% menos tokens). Si la API falla, cae a scoring por léxico emocional.
- **`resolveToken()`** — Valida el access token en cada request. Si expiró, hace un silent refresh contra Spotify y devuelve las cookies actualizadas sin que el usuario lo note.

---

## Seguridad

| Capa | Implementación |
|------|----------------|
| Almacenamiento de tokens | Cookies `httpOnly` · `secure` · `sameSite: lax` |
| Protección de rutas | Edge Proxy (sub-ms, zero cold start) |
| Endpoints de IA | Requieren sesión autenticada de Spotify |
| Refresh silencioso | Auto-refresh transparente en cada API call |
| Scopes de Spotify | Mínimo privilegio: `user-library-read` + `playlist-modify-private` |

Ningún token se almacena en `localStorage` ni se expone al cliente.

---

## Setup

### Requisitos

- Node.js 20+
- [Spotify Developer App](https://developer.spotify.com/dashboard) *(el dueño de la app en Personal Tier requiere Spotify Premium y hasta 5 usuarios en User Management)*
- API Key de [Google AI Studio](https://aistudio.google.com/apikey) *(opcional)*

### Instalación

```bash
git clone https://github.com/hectorpalaciosromero/Aura.git && cd Aura
npm install
cp .env.local.example .env.local
```

### Variables de Entorno

Edita `.env.local` con tus credenciales:

```env
SPOTIFY_CLIENT_ID=
SPOTIFY_CLIENT_SECRET=
SPOTIFY_REDIRECT_URI=http://127.0.0.1:3000/api/auth/callback
GEMINI_API_KEY=
NEXT_PUBLIC_BASE_URL=http://127.0.0.1:3000
```

> El `SPOTIFY_REDIRECT_URI` debe coincidir **exactamente** con el registrado en tu [Spotify Developer Dashboard](https://developer.spotify.com/dashboard) → App Settings → Redirect URIs. Spotify no permite `localhost`: usa `http://127.0.0.1:3000/api/auth/callback` en local y `https://...` en producción.

### Ejecutar

```bash
npm run dev          # Desarrollo (Turbopack) → http://127.0.0.1:3000
npm run build        # Build de producción
npm run lint         # ESLint
```

---

## Flujo de Autenticación

```
Usuario → /login → /api/auth/spotify → Spotify OAuth Screen
       ← callback con código de autorización
       → /api/auth/callback → Token exchange (server-side)
       → Cookies httpOnly firmadas → Redirect a /dashboard
       → Token expirado → Auto-refresh silencioso → Nueva cookie
```

---

## Docker

Build multi-stage optimizado. La imagen final pesa ~120MB (Alpine + standalone).

```bash
docker build -t aura .
docker run -p 3000:3000 \
  -e SPOTIFY_CLIENT_ID=xxx \
  -e SPOTIFY_CLIENT_SECRET=xxx \
  -e SPOTIFY_REDIRECT_URI=http://127.0.0.1:3000/api/auth/callback \
  -e GEMINI_API_KEY=xxx \
  -e NEXT_PUBLIC_BASE_URL=http://127.0.0.1:3000 \
  aura
```

<details>
<summary>Estrategia de build</summary>

Tres stages independientes:

1. **`deps`** — Instala dependencias aisladas con `npm ci --ignore-scripts` (reproducible y seguro).
2. **`builder`** — Compila Next.js con output `standalone`.
3. **`runner`** — Alpine mínimo, usuario no-root (`nextjs:1001`). Sin `node_modules` en la imagen final.

</details>

---

## 👨‍💻 Autor

**Hector Palacios Romero**  
*Software Engineer · Full-Stack Developer*

[![LinkedIn](https://img.shields.io/badge/LinkedIn-0077B5?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/hectorpalaciosromero/)
[![GitHub](https://img.shields.io/badge/GitHub-100000?style=for-the-badge&logo=github&logoColor=white)](https://github.com/hectorpalaciosromero)

---

## Licencia

© 2026 Hector Palacios Romero. Todos los derechos reservados.
