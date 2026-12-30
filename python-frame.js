// Runs inside the frame made by src/python/sandbox.ts: starts the Python worker and passes messages on.
{
  const url = document.currentScript.dataset.worker
  // A blob worker takes over the content security policy of this frame.
  // Not a module worker: Chromium refuses those from a frame without an origin. So the code is loaded
  // by import(), and what arrives until then waits.
  const code = `const early = []; self.onmessage = (e) => early.push(e)
    import(${JSON.stringify(url)}).then(() => early.forEach((e) => self.onmessage(e)), (e) => setTimeout(() => { throw e }))`
  const w = new Worker(URL.createObjectURL(new Blob([code], { type: 'text/javascript' })))
  w.onmessage = (e) => parent.postMessage({ kind: 'message', data: e.data }, '*')
  w.onerror = (e) => parent.postMessage({ kind: 'error', message: e.message }, '*')
  addEventListener('message', (e) => e.source === parent && w.postMessage(e.data))
  parent.postMessage({ kind: 'there' }, '*')
}
