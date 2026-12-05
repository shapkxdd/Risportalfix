// Раннеры имеют единый интерфейс: state, running, run(code) -> result, stop().
// Результат: {status:'ok'|'syntax'|'runtime'|'timeout'|'cancelled'|'unavailable', ...}
export class PyodideRunner {
  constructor(cfg, h) { this.cfg = cfg; this.h = h; this.running = false; this.cur = null; this.start(); }
  start() {
    this.state = 'loading'; this.error = '';
    this.ready = new Promise(r => { this._ready = r; });
    this.h.onState('loading');
    try {
      this.worker = new Worker(new URL('./worker.js', import.meta.url));
    } catch (e) { return this._fail('Не удалось создать Worker: ' + e.message); }
    this.worker.onmessage = e => this._msg(e.data);
    this.worker.onerror = e => this._fail('Ошибка загрузки Python: ' + (e.message || 'нет сети?'));
    this.worker.postMessage({ type: 'init', url: this.cfg.pyodideUrl });
  }
  _fail(msg) { this.state = 'error'; this.error = msg; this._ready(false); this.h.onState('error', msg); }
  _msg(m) {
    if (m.type === 'ready') { this.state = 'ready'; this._ready(true); this.h.onState('ready'); }
    else if (m.type === 'initerror') this._fail(m.message);
    else if (m.type === 'out' || m.type === 'err') { if (this.cur) this.h.onOut(m.text, m.type === 'err'); }
    else if (m.type === 'done') this._finish(m.result);
  }
  async run(code) {
    if (this.state === 'error') this.start();
    if (this.state === 'loading') await this.ready;
    if (this.state !== 'ready') return { status: 'unavailable', message: this.error };
    this.running = true;
    return new Promise(resolve => {
      this.cur = resolve;
      this.timer = setTimeout(() => this._kill('timeout'), this.cfg.timeoutMs);
      this.worker.postMessage({ type: 'run', code });
    });
  }
  _finish(result) { clearTimeout(this.timer); this.running = false; const r = this.cur; this.cur = null; if (r) r(result); }
  stop() { if (this.cur) this._kill('cancelled'); }
  _kill(status) {
    clearTimeout(this.timer); this.worker.terminate();
    const r = this.cur; this.cur = null; this.running = false;
    if (r) r({ status });
    this.start(); // свежий интерпретатор для следующего запуска
  }
}

// Заготовка под серверный запуск ботов (WebSocket/HTTP). Протокол задаётся на стороне backend.
export class RemoteRunner {
  constructor(cfg, h) { this.running = false; this.state = 'error'; h.onState('error', 'Backend не подключён'); }
  async run() { return { status: 'unavailable', message: 'Серверная часть не подключена.' }; }
  stop() {}
}

export const createRunner = (cfg, h) => (cfg.runtime === 'remote' ? new RemoteRunner(cfg, h) : new PyodideRunner(cfg, h));
