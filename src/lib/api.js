const offline = 'The server is not responding. Check that the backend is running, then try again.'

/* Calls the backend through Vite's /api proxy. Throws an Error with a message fit to show. */
export async function api(path, { method = 'GET', body } = {}) {
  let reply
  try {
    reply = await fetch(`/api${path}`, {
      method,
      headers: body && { 'Content-Type': 'application/json' },
      body: body && JSON.stringify(body),
    })
  } catch {
    throw new Error(offline)
  }
  if (reply.status === 204) return null
  const data = await reply.json().catch(() => null)
  if (!reply.ok) {
    const message = typeof data?.detail === 'string' ? data.detail : reply.status === 422 ? 'Please check what you entered.' : offline
    throw Object.assign(new Error(message), { status: reply.status })
  }
  return data
}

/* Runs an agent. It answers with one JSON object per line; `onStep` gets each one as it arrives. */
export async function runAgent(path, options, onStep) {
  const lost = new Error('The agent stopped before it finished. Please try again.')
  const reply = await fetch(`/api${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...options, timezone: Intl.DateTimeFormat().resolvedOptions().timeZone }),
  }).catch(() => { throw new Error(offline) })
  if (!reply.ok) throw Object.assign(new Error(offline), { status: reply.status })

  const reader = reply.body.pipeThrough(new TextDecoderStream()).getReader()
  let rest = ''
  for (;;) {
    const { done, value } = await reader.read().catch(() => { throw lost })
    if (done) throw lost
    const lines = (rest + value).split('\n')
    rest = lines.pop()
    for (const line of lines) {
      const step = JSON.parse(line)
      if (step.step === 'done') return
      if (step.step === 'error') throw Object.assign(new Error(step.message), { busy: step.busy })
      onStep(step)
    }
  }
}
