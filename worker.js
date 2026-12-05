// Web Worker: Python (Pyodide) работает вне основного потока, интерфейс не блокируется.
let py = null;
const post = m => self.postMessage(m);

const PY = `
import ast, sys, json, asyncio, traceback
_FLAGS = ast.PyCF_ALLOW_TOP_LEVEL_AWAIT
async def _execute(src):
    try:
        code = compile(src, 'main.py', 'exec', flags=_FLAGS)
    except SyntaxError as e:
        return json.dumps({'status': 'syntax', 'type': type(e).__name__, 'line': e.lineno or 0,
                           'msg': e.msg or str(e), 'text': (e.text or '').rstrip('\\n')})
    try:
        r = eval(code, {'__name__': '__main__'})
        if asyncio.iscoroutine(r):
            await r
        return json.dumps({'status': 'ok'})
    except SystemExit:
        return json.dumps({'status': 'ok'})
    except BaseException as e:
        tb = e.__traceback__
        lines = [f.lineno for f in traceback.extract_tb(tb) if f.filename == 'main.py']
        shown = tb.tb_next or tb
        return json.dumps({'status': 'runtime', 'type': type(e).__name__, 'line': lines[-1] if lines else 0,
                           'traceback': ''.join(traceback.format_exception(type(e), e, shown))})
    finally:
        sys.stdout.flush(); sys.stderr.flush()
`;

self.onmessage = async e => {
  const m = e.data;
  if (m.type === 'init') {
    try {
      importScripts(m.url);
      py = await loadPyodide();
      py.setStdout({ batched: t => post({ type: 'out', text: t }) });
      py.setStderr({ batched: t => post({ type: 'err', text: t }) });
      await py.runPythonAsync(PY);
      post({ type: 'ready' });
    } catch (err) { post({ type: 'initerror', message: String(err && err.message || err) }); }
  } else if (m.type === 'run') {
    try {
      py.globals.set('_src', m.code);
      post({ type: 'done', result: JSON.parse(await py.runPythonAsync('await _execute(_src)')) });
    } catch (err) { post({ type: 'done', result: { status: 'runtime', type: 'InternalError', line: 0, traceback: String(err) } }); }
  }
};
