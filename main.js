import { CONFIG } from './config.js';
import { Project } from './project.js';
import { Editor } from './editor.js';
import { Windows } from './windows.js';
import { createRunner } from './runner.js';

const $ = id => document.getElementById(id);
const editor = new Editor(new Project());
const wins = new Windows();

function line(box, text, cls) {
  const d = document.createElement('div');
  if (cls) d.className = cls;
  d.textContent = text; box.append(d); box.scrollTop = box.scrollHeight;
}

// ---- меню ----
const drawer = $('drawer'), scrim = $('scrim');
const menu = on => { drawer.classList.toggle('on', on); scrim.classList.toggle('on', on); };
$('menuBtn').onclick = () => menu(true);
scrim.onclick = () => menu(false);
document.addEventListener('keydown', e => { if (e.key === 'Escape') menu(false); });
drawer.querySelectorAll('[data-win]').forEach(b => b.onclick = () => { menu(false); wins.open(b.dataset.win); });
$('fsUp').onclick = () => editor.setFont(editor.fs + 1);
$('fsDown').onclick = () => editor.setFont(editor.fs - 1);

// ---- Run ----
const rOut = $('runOut'), rState = $('runState');
const setState = (t, c = '') => { rState.textContent = t; rState.className = 'chip ' + c; };
const rPrint = (t, c) => line(rOut, t.replace(/\n$/, ''), c);

const runner = createRunner(CONFIG, {
  onOut: (t, isErr) => rPrint(t, isErr ? 'err' : ''),
  onState: () => {}
});
wins.onClose = id => { if (id === 'run') runner.stop(); };

function report(r) {
  switch (r.status) {
    case 'ok': setState('Готово', 'good'); rPrint('\n[Выполнено без ошибок]', 'sys'); break;
    case 'syntax':
      setState('Ошибка', 'bad');
      rPrint(`ERROR: ${r.type}\nFile: main.py\nLine: ${r.line || 'неизвестна'}\nПричина: ${r.msg}.` +
        (r.text ? `\n    ${r.text.trim()}` : '') + '\n\nКод не был запущен.', 'err');
      editor.markError(r.line); break;
    case 'runtime':
      setState('Ошибка', 'bad');
      rPrint('\n' + r.traceback.trimEnd(), 'err');
      if (r.line) { rPrint(`\nОшибка в строке ${r.line}.`, 'err'); editor.markError(r.line); }
      break;
    case 'timeout':
      setState('Остановлено', 'bad');
      rPrint(`Превышено время выполнения (${CONFIG.timeoutMs / 1000} с). Выполнение остановлено.`, 'err'); break;
    case 'unavailable':
      setState('Недоступно', 'bad');
      rPrint(`Python не загружен: ${r.message || 'неизвестная ошибка'}\nПроверьте подключение к интернету и нажмите Run ещё раз.`, 'err'); break;
  }
}

$('runBtn').onclick = async () => {
  wins.open('run');
  if (runner.running) return;
  rOut.textContent = ''; editor.clearError();
  setState('Выполняется', 'busy');
  if (runner.state === 'loading') rPrint('Загрузка Python (Pyodide)…', 'sys');
  const r = await runner.run(editor.value);
  if (r.status !== 'cancelled') report(r);
};

// ---- Terminal (честный статус: backend не подключён) ----
const tOut = $('termOut'), tIn = $('termIn');
const tPrint = (t, c) => line(tOut, t, c);
tPrint('RisPortal Terminal. Серверная часть не подключена — системные команды недоступны.', 'sys');
tPrint('Введите help.', 'sys');
$('termClear').onclick = () => { tOut.textContent = ''; };
$('termForm').onsubmit = e => {
  e.preventDefault();
  const cmd = tIn.value.trim(); tIn.value = '';
  if (!cmd) return;
  tPrint('$ ' + cmd, 'cmd');
  if (cmd === 'help') tPrint('Доступно: help, clear, status. Команды ОС появятся вместе с backend.', 'sys');
  else if (cmd === 'clear') tOut.textContent = '';
  else if (cmd === 'status') tPrint(`Python (Pyodide): ${{ loading: 'загружается', ready: 'готов', error: 'не загружен' }[runner.state]}. Backend: не подключён.`, 'sys');
  else if (cmd.startsWith('pip')) tPrint('PIP недоступен в этой версии.', 'err');
  else tPrint('Команда не выполнена: терминал пока не подключён к серверу.', 'err');
};
