const DOCS = 'https://developers.glean.com/libraries/api-clients/typescript'

const SNIPPET_INSTALL = `npm install @gleanwork/api-client`

const SNIPPET_ENV = `# Browser-exposed vars must use the VITE_ prefix
VITE_GLEAN_API_TOKEN=your-user-scoped-token
VITE_GLEAN_SERVER_URL=https://your-tenant-be.glean.com

# Local dev only: send API calls to /glean-api on the Vite host (proxy → Glean) to avoid CORS
# VITE_GLEAN_USE_PROXY=1`

const SNIPPET_CLIENT = `import { Glean } from '@gleanwork/api-client'

const client = new Glean({
  apiToken: import.meta.env.VITE_GLEAN_API_TOKEN,
  serverURL: import.meta.env.VITE_GLEAN_SERVER_URL,
})`

const SNIPPET_CHAT = `const result = await client.client.chat.create({
  messages: [{ fragments: [{ text: 'What are our company values?' }] }],
})`

const SNIPPET_PROXY = `// vite.config.ts — proxy only used when VITE_GLEAN_USE_PROXY=1
server: {
  proxy: {
    '/glean-api': {
      target: 'https://your-tenant-be.glean.com',
      changeOrigin: true,
      rewrite: (path) => path.replace(/^\\/glean-api/, '') || '/',
    },
  },
},`

function StepCode({ children }: { children: string }) {
  return (
    <pre className="mt-3 overflow-x-auto rounded-lg border border-slate-200 bg-slate-950 p-3 text-left text-xs leading-relaxed whitespace-pre text-slate-100">
      <code>{children}</code>
    </pre>
  )
}

export function GleanApiHowItWorksCollapsible() {
  return (
    <details className="how-it-works-details mt-10 rounded-xl border border-slate-200 bg-white shadow-sm">
      <summary className="cursor-pointer list-none px-4 py-3 text-sm font-semibold text-slate-900 [&::-webkit-details-marker]:hidden">
        <span className="flex items-center justify-between gap-2">
          <span>How it works</span>
          <span
            className="how-it-works-chevron text-slate-400 transition-transform"
            aria-hidden
          >
            <svg
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </span>
        </span>
      </summary>
      <div className="border-t border-slate-200 px-4 py-4 text-sm text-slate-600">
        <p className="text-slate-700">
          This tab calls Glean&apos;s Client API from the browser with{' '}
          <code className="rounded bg-slate-100 px-1 py-0.5 text-xs text-slate-800">
            @gleanwork/api-client
          </code>
          . See the{' '}
          <a
            className="font-medium text-indigo-600 underline decoration-indigo-300 underline-offset-2 hover:text-indigo-800"
            href={DOCS}
            target="_blank"
            rel="noopener noreferrer"
          >
            TypeScript API client
          </a>{' '}
          docs for auth, streaming, and search.
        </p>

        <ol className="mt-6 list-decimal space-y-6 pl-5 marker:font-semibold marker:text-indigo-600">
          <li>
            <p className="font-medium text-slate-900">Install the package</p>
            <p className="mt-1">
              Add the official Speakeasy-generated client to your app.
            </p>
            <StepCode>{SNIPPET_INSTALL}</StepCode>
          </li>

          <li>
            <p className="font-medium text-slate-900">
              Configure environment variables
            </p>
            <p className="mt-1">
              Vite only exposes variables prefixed with{' '}
              <code className="rounded bg-slate-100 px-1 py-0.5 text-xs">
                VITE_
              </code>
              . Use a user-scoped token and your backend URL (
              <code className="rounded bg-slate-100 px-1 py-0.5 text-xs">
                …-be.glean.com
              </code>
              ).
            </p>
            <StepCode>{SNIPPET_ENV}</StepCode>
          </li>

          <li>
            <p className="font-medium text-slate-900">Create a client</p>
            <p className="mt-1">
              One <code className="rounded bg-slate-100 px-1 py-0.5 text-xs">Glean</code>{' '}
              instance holds <code className="rounded bg-slate-100 px-1 py-0.5 text-xs">apiToken</code> and{' '}
              <code className="rounded bg-slate-100 px-1 py-0.5 text-xs">serverURL</code>.
            </p>
            <StepCode>{SNIPPET_CLIENT}</StepCode>
          </li>

          <li>
            <p className="font-medium text-slate-900">Call the Chat API</p>
            <p className="mt-1">
              Send at least one user message via{' '}
              <code className="rounded bg-slate-100 px-1 py-0.5 text-xs">
                fragments
              </code>
              ; read the assistant reply from{' '}
              <code className="rounded bg-slate-100 px-1 py-0.5 text-xs">
                result.messages
              </code>{' '}
              (or <code className="rounded bg-slate-100 px-1 py-0.5 text-xs">text</code> when present).
            </p>
            <StepCode>{SNIPPET_CHAT}</StepCode>
          </li>

          <li>
            <p className="font-medium text-slate-900">
              Optional: dev proxy for CORS
            </p>
            <p className="mt-1">
              Browsers block cross-origin calls unless Glean allows your origin.
              With{' '}
              <code className="rounded bg-slate-100 px-1 py-0.5 text-xs">
                VITE_GLEAN_USE_PROXY=1
              </code>
              , this demo sets <code className="rounded bg-slate-100 px-1 py-0.5 text-xs">serverURL</code> to{' '}
              <code className="rounded bg-slate-100 px-1 py-0.5 text-xs">
                /glean-api
              </code>{' '}
              on the Vite dev server; Vite forwards to your Glean host.
            </p>
            <StepCode>{SNIPPET_PROXY}</StepCode>
          </li>
        </ol>
      </div>
    </details>
  )
}
