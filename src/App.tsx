import { useCallback, useEffect, useRef, useState } from 'react'
import { GleanApiChat } from './components/GleanApiChat'
import { GleanApiHowItWorksCollapsible } from './components/GleanApiHowItWorksCollapsible'
import { HowItWorksCollapsible } from './components/HowItWorksCollapsible'
import { PythonImplementationTab } from './components/PythonImplementationTab'
import { waitForEmbeddedSearch } from './lib/waitForEmbeddedSearch'

const GLEAN_APPLICATION_ID =
  import.meta.env.VITE_GLEAN_APPLICATION_ID ??
  'eb3607b3003248b18288ed5ae1777ad5'

type Tab = 'embedded' | 'api' | 'python'

export default function App() {
  const [tab, setTab] = useState<Tab>('embedded')
  const [modalOpen, setModalOpen] = useState(false)
  const [gleanError, setGleanError] = useState<string | null>(null)
  const gleanContainerRef = useRef<HTMLDivElement>(null)

  const closeModal = useCallback(() => {
    setModalOpen(false)
    const el = gleanContainerRef.current
    if (el) el.innerHTML = ''
    setGleanError(null)
  }, [])

  useEffect(() => {
    if (!modalOpen) return

    let cancelled = false

    void (async () => {
      try {
        const EmbeddedSearch = await waitForEmbeddedSearch()
        if (cancelled || !gleanContainerRef.current) return
        gleanContainerRef.current.innerHTML = ''
        EmbeddedSearch.renderChat(gleanContainerRef.current, {
          applicationId: GLEAN_APPLICATION_ID,
        })
      } catch (e) {
        if (!cancelled) {
          setGleanError(
            e instanceof Error ? e.message : 'Failed to load Glean chat',
          )
        }
      }
    })()

    return () => {
      cancelled = true
    }
  }, [modalOpen])

  useEffect(() => {
    if (!modalOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeModal()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [modalOpen, closeModal])

  return (
    <div className="min-h-svh bg-slate-100 text-slate-900 antialiased">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-5xl px-4 py-6">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Glean demo portal
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Explore the Web SDK, Client API, and Python client in one place.
          </p>
        </div>
        <nav
          className="mx-auto flex max-w-5xl flex-wrap gap-1 px-4"
          aria-label="Main tabs"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'embedded'}
            className={`border-b-2 px-4 py-3 text-sm font-medium transition-colors ${
              tab === 'embedded'
                ? 'border-indigo-600 text-indigo-700'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
            onClick={() => setTab('embedded')}
          >
            Web SDK
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'api'}
            className={`border-b-2 px-4 py-3 text-sm font-medium transition-colors ${
              tab === 'api'
                ? 'border-indigo-600 text-indigo-700'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
            onClick={() => setTab('api')}
          >
            Glean API
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'python'}
            className={`border-b-2 px-4 py-3 text-sm font-medium transition-colors ${
              tab === 'python'
                ? 'border-indigo-600 text-indigo-700'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
            onClick={() => setTab('python')}
          >
            Python implementation
          </button>
        </nav>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8">
        {tab === 'embedded' && (
          <div className="space-y-6">
            <p className="text-sm leading-relaxed text-slate-600">
              The Web SDK enables seamless integration of AI-powered search and
              chat functionalities into your existing intranet portal. See more
              examples{' '}
              <a
                className="font-medium text-indigo-600 underline decoration-indigo-300 underline-offset-2 hover:text-indigo-800"
                href="https://developers.glean.com/libraries/web-sdk/overview"
                target="_blank"
                rel="noopener noreferrer"
              >
                here
              </a>
              .
            </p>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <p className="text-xs font-medium tracking-wide text-slate-500 uppercase">
                  Open tasks
                </p>
                <p className="mt-2 text-3xl font-semibold text-slate-900">12</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <p className="text-xs font-medium tracking-wide text-slate-500 uppercase">
                  Docs indexed
                </p>
                <p className="mt-2 text-3xl font-semibold text-emerald-600">
                  1.2k
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <p className="text-xs font-medium tracking-wide text-slate-500 uppercase">
                  Last sync
                </p>
                <p className="mt-2 text-lg font-medium text-slate-900">
                  Just now
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-slate-900">
                Today&apos;s focus
              </h2>
              <ul className="mt-4 list-inside list-disc space-y-2 text-sm text-slate-600">
                <li>Review policy changes with your team lead</li>
                <li>Close out Q1 project checklist items</li>
                <li>Prep for the customer call at 2:00 PM</li>
              </ul>
              <div className="mt-6">
                <button
                  type="button"
                  className="inline-flex items-center justify-center rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
                  onClick={() => setModalOpen(true)}
                >
                  Ask Glean
                </button>
              </div>
            </div>
          </div>
        )}

        {tab === 'api' && (
          <div className="space-y-3">
            <p className="text-sm text-slate-600">
              Client API chat via{' '}
              <a
                className="font-medium text-indigo-600 underline decoration-indigo-300 underline-offset-2 hover:text-indigo-800"
                href="https://developers.glean.com/libraries/api-clients/typescript"
                target="_blank"
                rel="noopener noreferrer"
              >
                @gleanwork/api-client
              </a>
              .
            </p>
            <GleanApiChat />
            <GleanApiHowItWorksCollapsible />
          </div>
        )}

        {tab === 'python' && <PythonImplementationTab />}

        {tab === 'embedded' && <HowItWorksCollapsible />}
      </main>

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeModal()
          }}
        >
          <div
            className="flex w-[90vw] max-w-full flex-col overflow-hidden rounded-2xl bg-white shadow-xl"
            style={{ maxHeight: 'min(90vh, 900px)' }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="glean-modal-title"
          >
            <div className="flex shrink-0 items-center justify-between border-b border-slate-200 px-4 py-3">
              <h2
                id="glean-modal-title"
                className="text-base font-semibold text-slate-900"
              >
                Glean
              </h2>
              <button
                type="button"
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                onClick={closeModal}
                aria-label="Close"
              >
                <span aria-hidden className="text-xl leading-none">
                  ×
                </span>
              </button>
            </div>
            <div className="relative min-h-0 flex-1 p-2">
              {gleanError && (
                <p className="absolute top-2 right-2 left-2 z-10 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
                  {gleanError}
                </p>
              )}
              <div
                ref={gleanContainerRef}
                className="h-[min(80vh,760px)] w-full"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
