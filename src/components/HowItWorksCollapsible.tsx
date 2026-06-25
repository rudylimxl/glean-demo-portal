const FULL_EXAMPLE = `<!-- 1) Glean-hosted bundle → window.EmbeddedSearch (use defer) -->
<script defer src="https://app.glean.com/embedded-search-latest.min.js"></script>

<!-- 2) Empty container for the chat UI -->
<div id="glean-app" class="h-full w-full"></div>

<script>
  const gleanApp = document.getElementById('glean-app');

  function openChat() {
    if (!window.EmbeddedSearch) return;
    const renderOptions = { applicationId: 'ejdrzaoppdhd7aue' };
    // renderOptions.initialMessage = '…'; // optional, e.g. sample "Prepare" buttons
    EmbeddedSearch.renderChat(gleanApp, renderOptions);
  }

  function closeChat() {
    gleanApp.innerHTML = '';
  }

  // document.getElementById('ask-hope-button').addEventListener('click', openChat);
  // document.getElementById('close-chatbot').addEventListener('click', closeChat);
</script>`

export function HowItWorksCollapsible() {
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
          Load Glean&apos;s script, mount a div, call{' '}
          <code className="rounded bg-slate-100 px-1 py-0.5 text-xs text-slate-800">
            EmbeddedSearch.renderChat
          </code>
          , clear the mount on teardown.
        </p>

        <ol className="mt-4 list-decimal space-y-3 pl-5 marker:font-semibold marker:text-indigo-600">
          <li>
            <span className="font-medium text-slate-900">
              Script (Glean-provided):
            </span>{' '}
            <code className="rounded bg-slate-100 px-1 py-0.5 text-xs">
              embedded-search-latest.min.js
            </code>{' '}
            from{' '}
            <code className="rounded bg-slate-100 px-1 py-0.5 text-xs">
              app.glean.com
            </code>
            —loads the SDK that exposes{' '}
            <code className="rounded bg-slate-100 px-1 py-0.5 text-xs">
              window.EmbeddedSearch
            </code>
            . Use{' '}
            <code className="rounded bg-slate-100 px-1 py-0.5 text-xs">defer</code>{' '}
            so DOM is ready before it runs.
          </li>
          <li>
            <span className="font-medium text-slate-900">Mount:</span> a normal
            DOM node Glean will take over.
          </li>
          <li>
            <span className="font-medium text-slate-900">Open:</span>{' '}
            <code className="rounded bg-slate-100 px-1 py-0.5 text-xs">
              EmbeddedSearch.renderChat
            </code>{' '}
            with your{' '}
            <code className="rounded bg-slate-100 px-1 py-0.5 text-xs">applicationId</code>; optional{' '}
            <code className="rounded bg-slate-100 px-1 py-0.5 text-xs">initialMessage</code> pre-seeds the first turn.
          </li>
          <li>
            <span className="font-medium text-slate-900">Close:</span>{' '}
            <code className="rounded bg-slate-100 px-1 py-0.5 text-xs">
              el.innerHTML = &apos;&apos;
            </code>{' '}
            so the next open can re-init cleanly.
          </li>
        </ol>

        <pre className="mt-4 overflow-x-auto rounded-lg border border-slate-200 bg-slate-950 p-3 text-left text-xs leading-relaxed whitespace-pre text-slate-100">
          <code>{FULL_EXAMPLE}</code>
        </pre>
      </div>
    </details>
  )
}
