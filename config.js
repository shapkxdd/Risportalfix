// Единая точка настройки. Для реального backend: runtime = 'remote' и backendUrl = 'wss://...'
export const CONFIG = {
  runtime: 'pyodide',
  pyodideUrl: 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js',
  timeoutMs: 30000,
  backendUrl: null
};
