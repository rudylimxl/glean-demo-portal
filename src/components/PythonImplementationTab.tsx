const DOCS = 'https://developers.glean.com/libraries/api-clients/python'
const REPO = 'https://github.com/gleanwork/api-client-python'

const INSTALL = `pip install glean-api-client`

const QUICKSTART = `export GLEAN_SERVER_URL="https://your-server-id-be.glean.com"
export GLEAN_API_TOKEN="your-token-here"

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
        timeout_millis=30000
    )
    print(response)`

export function PythonImplementationTab() {
  return (
    <div className="space-y-6">
      <p className="text-sm leading-relaxed text-slate-600">
        The official Python client is{' '}
        <code className="rounded bg-slate-100 px-1 py-0.5 text-xs text-slate-800">
          glean-api-client
        </code>
        . Use it from scripts, services, or notebooks—same Client API as the
        TypeScript tab, without browser CORS. Full guide:{' '}
        <a
          className="font-medium text-indigo-600 underline decoration-indigo-300 underline-offset-2 hover:text-indigo-800"
          href={DOCS}
          target="_blank"
          rel="noopener noreferrer"
        >
          Python API client
        </a>
        , source:{' '}
        <a
          className="font-medium text-indigo-600 underline decoration-indigo-300 underline-offset-2 hover:text-indigo-800"
          href={REPO}
          target="_blank"
          rel="noopener noreferrer"
        >
          api-client-python
        </a>
        .
      </p>

      <div>
        <h2 className="text-sm font-semibold text-slate-900">Installation</h2>
        <pre className="mt-2 overflow-x-auto rounded-lg border border-slate-200 bg-slate-950 p-4 text-left text-xs leading-relaxed text-slate-100">
          <code>{INSTALL}</code>
        </pre>
      </div>

      <div>
        <h2 className="text-sm font-semibold text-slate-900">
          Quick start (from the docs)
        </h2>
        <pre className="mt-2 overflow-x-auto rounded-lg border border-slate-200 bg-slate-950 p-4 text-left text-xs leading-relaxed text-slate-100">
          <code>{QUICKSTART}</code>
        </pre>
      </div>
    </div>
  )
}
