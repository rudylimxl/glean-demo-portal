# Glean demo portal

A small demo app showing how to bring **Glean into your own UI** — outside the native Glean experience. Use it as a reference when you want search and chat inside a custom portal, dashboard, or product surface.

The app has three tabs, each illustrating a different integration path:

| Tab | Approach | When to use it |
| --- | --- | --- |
| **Embedded Glean Chat** | [Web SDK](https://app.glean.com/meta/browser_api/) — load Glean's script and call `EmbeddedSearch.renderChat` into a DOM container | Fastest path: Glean owns the chat UI; you own the surrounding page and when/where it opens |
| **Glean API** | [TypeScript client](https://developers.glean.com/libraries/api-clients/typescript) — call `glean.client.chat.create` and render your own transcript | Full control over layout, styling, and chat UX while Glean powers the answers |
| **Python** | Same Chat API via the [Python client](https://developers.glean.com/libraries/api-clients/python) | Backend or CLI workflows; reference for server-side chat calls |

Each tab in the running app also has a collapsible **How it works** panel with copy-paste snippets. The sections below expand on that same material.

---

## How it works: Embedded Glean Chat

This path keeps Glean's full chat experience — input, citations, follow-ups, styling — while you control **where** it appears in your product (modal, drawer, side panel, full page, etc.).

### The four-step flow

1. **Load Glean's hosted script**  
   Add a single `<script>` tag pointing at Glean's CDN. The bundle registers `window.EmbeddedSearch`, which is the entry point for embedding chat. Use `defer` so the script runs after the HTML is parsed and your mount element exists.

   ```html
   <script defer src="https://app.glean.com/embedded-search-latest.min.js"></script>
   ```

   In this repo, that script lives in `index.html`. React code waits for it via `waitForEmbeddedSearch()` (polls until `window.EmbeddedSearch` is available, with a timeout).

2. **Provide an empty mount element**  
   Glean renders into a normal DOM node you own — a `<div>` with whatever size and layout classes you want. Your app supplies the chrome (modal frame, header, close button); Glean supplies the chat UI inside the div.

3. **Open chat with `renderChat`**  
   When the user triggers chat (e.g. clicks "Ask Glean"), call:

   ```js
   EmbeddedSearch.renderChat(mountElement, {
     applicationId: 'your-application-id',
     // initialMessage: '…',  // optional — pre-seed the first user turn
   })
   ```

   The `applicationId` ties the embedded session to a Glean application configuration (same concept as in the native Glean admin). Set `VITE_GLEAN_APPLICATION_ID` in `.env` for this demo.

4. **Tear down on close**  
   Clear the mount element when the user dismisses chat:

   ```js
   mountElement.innerHTML = ''
   ```

   This lets the next open call `renderChat` from a clean state. In this app, closing the modal runs exactly that cleanup in a `useEffect` teardown.

### Full minimal example (vanilla HTML)

```html
<script defer src="https://app.glean.com/embedded-search-latest.min.js"></script>

<div id="glean-app" class="h-full w-full"></div>

<script>
  const gleanApp = document.getElementById('glean-app');

  function openChat() {
    if (!window.EmbeddedSearch) return;
    EmbeddedSearch.renderChat(gleanApp, {
      applicationId: 'your-application-id',
    });
  }

  function closeChat() {
    gleanApp.innerHTML = '';
  }
</script>
```

### What you do *not* build

- Message bubbles, streaming, or citation UI
- Chat API request/response handling
- Session state beyond open/close and optional `initialMessage`

Glean's widget handles all of that. Your job is hosting, layout, and lifecycle.

---

## How it works: Glean API (custom chat UI)

This path calls Glean's **Client API** directly. You build the chat surface — transcript, input, send button, loading states — and Glean returns assistant messages. Same intelligence as embedded chat, but your design system.

### The five-step flow

1. **Install the TypeScript client**

   ```bash
   npm install @gleanwork/api-client
   ```

   Official Speakeasy-generated SDK; see the [TypeScript API client docs](https://developers.glean.com/libraries/api-clients/typescript) for auth, search, and streaming options beyond this demo.

2. **Configure environment variables**

   ```bash
   # Browser-exposed vars must use the VITE_ prefix
   VITE_GLEAN_API_TOKEN=your-user-scoped-token
   VITE_GLEAN_SERVER_URL=https://your-tenant-be.glean.com

   # Local dev only: proxy through Vite to avoid CORS
   VITE_GLEAN_USE_PROXY=1
   ```

   - **Token** — user-scoped API token with permission to call Chat.
   - **Server URL** — your Glean backend host (`…-be.glean.com`), not the browser `app.glean.com` URL.

3. **Create a `Glean` client**

   ```ts
   import { Glean } from '@gleanwork/api-client'

   const client = new Glean({
     apiToken: import.meta.env.VITE_GLEAN_API_TOKEN,
     serverURL: import.meta.env.VITE_GLEAN_SERVER_URL,
   })
   ```

   One client instance holds credentials and base URL for all API calls.

4. **Call `client.chat.create` on each send**

   ```ts
   const result = await client.client.chat.create({
     messages: [{ fragments: [{ text: 'What are our company values?' }] }],
   })
   ```

   - **Messages** — array of turns; each turn has `fragments` (usually `{ text: '…' }`). For multi-turn chat, send the conversation history (this demo keeps a local transcript and passes it on each request).
   - **Reply** — read assistant text from `result.messages` (filter by `author === GleanAi` and concatenate `fragments`) or from `result.text` when present.
   - **Session** — responses may include `chatId`; pass it on subsequent calls to continue the same thread (see `GleanApiChat.tsx`).

5. **Handle CORS in local development (optional)**

   Browsers block cross-origin requests unless your Glean instance allows your dev origin. This demo can route API traffic through the Vite dev server:

   - Set `VITE_GLEAN_USE_PROXY=1`
   - The app sets `serverURL` to `{origin}/glean-api`
   - `vite.config.ts` proxies `/glean-api` → your `VITE_GLEAN_SERVER_URL`

   ```ts
   // vite.config.ts
   server: {
     proxy: {
       '/glean-api': {
         target: 'https://your-tenant-be.glean.com',
         changeOrigin: true,
         rewrite: (path) => path.replace(/^\/glean-api/, '') || '/',
       },
     },
   },
   ```

   For production, call Glean from your backend (recommended for token safety) or ensure your deployed origin is allowlisted.

### What this demo's chat component does

`GleanApiChat.tsx` is intentionally simple:

- Renders user/assistant bubbles with your own CSS
- Appends each user message, calls the API, appends the reply
- Tracks `chatId` across turns for conversation continuity
- Shows errors inline if the request fails

You can extend this with streaming, rich fragments (cards, citations), typing indicators, or a backend proxy that holds the API token server-side.

### Embedded vs API — when to choose which

| | Embedded Web SDK | Client API |
| --- | --- | --- |
| **UI** | Glean-provided widget | You build it |
| **Time to ship** | Minutes | Days (depending on UX) |
| **Branding** | Glean chat look & feel | Full custom design |
| **Token exposure** | Application ID in browser | API token in browser (demo only; use backend in prod) |
| **Best for** | "Add Glean chat to our portal" | "Glean powers our assistant" |

---

## How it works: Python

The Python tab shows the **same Chat API** as the TypeScript tab, but from a script or service — no browser, no CORS, no React.

### Installation

```bash
pip install glean-api-client
```

Docs: [Python API client](https://developers.glean.com/libraries/api-clients/python) · Source: [api-client-python](https://github.com/gleanwork/api-client-python)

### Quick start

```bash
export GLEAN_SERVER_URL="https://your-server-id-be.glean.com"
export GLEAN_API_TOKEN="your-token-here"
```

```python
from glean.api_client import Glean
import os

with Glean(
    api_token=os.getenv("GLEAN_API_TOKEN"),
    server_url=os.getenv("GLEAN_SERVER_URL"),
) as client:
    response = client.client.chat.create(
        messages=[{
            "fragments": [{"text": "What are our company values?"}]
        }],
        timeout_millis=30000,
    )
    print(response)
```

### How it maps to the other tabs

- **Same endpoint** — `client.chat.create` with `messages` / `fragments` is identical to the TypeScript `GleanApiChat` flow.
- **Same credentials** — `GLEAN_API_TOKEN` and `GLEAN_SERVER_URL` (or `python/.env` in this repo's `python/chatbot.py` example).
- **Typical use cases** — Slack bots, internal tools, ETL pipelines that need a Glean answer, or a backend that your frontend calls so tokens never ship to the browser.

---

## Quick start

```bash
npm install
cp .env.example .env
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`).

### Environment variables

| Variable | Used by | Purpose |
| --- | --- | --- |
| `VITE_GLEAN_APPLICATION_ID` | Embedded tab | Application ID for `EmbeddedSearch.renderChat` |
| `VITE_GLEAN_API_TOKEN` | API tab | Bearer token for the Chat API |
| `VITE_GLEAN_SERVER_URL` | API tab | Your Glean backend URL (e.g. `https://your-instance-be.glean.com`) |
| `VITE_GLEAN_USE_PROXY` | API tab (local dev) | Set to `1` to route API calls through the Vite dev proxy and avoid CORS |

For Python, set `GLEAN_API_TOKEN` and `GLEAN_SERVER_URL` in `python/.env` (see `python/chatbot.py`).

## Stack

Vite, React, TypeScript, Tailwind CSS, `@gleanwork/api-client`.

## Related docs

- [Embedded search / Web SDK](https://app.glean.com/meta/browser_api/)
- [Glean API clients (TypeScript)](https://developers.glean.com/libraries/api-clients/typescript)
- [Glean API clients (Python)](https://developers.glean.com/libraries/api-clients/python)
