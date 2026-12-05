import { highlight } from './highlight.js';

export class Editor {
  constructor(project) {
    const $ = id => document.getElementById(id);
    this.ta = $('ta'); this.hl = $('hl'); this.gut = $('gutter'); this.sc = $('scroller'); this.band = $('errBand');
    this.project = project; this.errLine = 0; this._n = 0;
    let fs = 14;
    try { fs = +localStorage.getItem('risportal.fs') || 14; } catch (e) {}
    this.setFont(fs);
    this.ta.value = project.code;
    this.render();
    this.ta.addEventListener('input', () => { project.code = this.ta.value; this.clearError(); this.render(); });
    this.ta.addEventListener('beforeinput', e => {
      if (e.inputType === 'insertLineBreak' || e.inputType === 'insertParagraph') { e.preventDefault(); this.newline(); }
    });
    this.ta.addEventListener('keydown', e => {
      if (e.key === 'Tab') { e.preventDefault(); e.shiftKey ? this.dedent() : this.insert('    '); }
    });
    this._pinch();
  }
  get value() { return this.ta.value; }
  get lh() { return parseInt(getComputedStyle(document.documentElement).getPropertyValue('--lh')); }
  insert(t) {
    this.ta.focus();
    if (!document.execCommand('insertText', false, t)) {
      this.ta.setRangeText(t, this.ta.selectionStart, this.ta.selectionEnd, 'end');
      this.ta.dispatchEvent(new Event('input'));
    }
  }
  newline() {
    const v = this.ta.value, p = this.ta.selectionStart;
    const ls = p ? v.lastIndexOf('\n', p - 1) + 1 : 0;
    const line = v.slice(ls, p);
    let ind = line.match(/^[ \t]*/)[0];
    if (/:\s*(#.*)?$/.test(line)) ind += '    ';
    this.insert('\n' + ind);
  }
  dedent() {
    const v = this.ta.value, p = this.ta.selectionStart;
    const ls = p ? v.lastIndexOf('\n', p - 1) + 1 : 0;
    const m = v.slice(ls).match(/^ {1,4}/);
    if (!m) return;
    this.ta.setSelectionRange(ls, ls + m[0].length);
    document.execCommand('delete');
    const np = Math.max(ls, p - m[0].length);
    this.ta.setSelectionRange(np, np);
  }
  render() {
    const code = this.ta.value;
    this.hl.innerHTML = highlight(code) + '\n';
    this._gutter(code.split('\n').length);
  }
  _gutter(n) {
    if (n === this._n && this._e === this.errLine) return;
    this._n = n; this._e = this.errLine;
    let h = '';
    for (let i = 1; i <= n; i++) h += `<i${i === this.errLine ? ' class="err"' : ''}>${i}</i>`;
    this.gut.innerHTML = h;
  }
  setFont(px) {
    this.fs = Math.min(26, Math.max(10, Math.round(px * 10) / 10));
    const r = document.documentElement.style;
    r.setProperty('--fs', this.fs + 'px');
    r.setProperty('--lh', Math.round(this.fs * 1.55) + 'px');
    try { localStorage.setItem('risportal.fs', this.fs); } catch (e) {}
  }
  markError(line) {
    if (!line) return;
    this.errLine = line;
    this.band.hidden = false;
    this.band.style.setProperty('--ln', line);
    this._gutter(this._n);
    this.sc.scrollTo({ top: Math.max(0, (line - 1) * this.lh - 60), behavior: 'smooth' });
  }
  clearError() {
    if (!this.errLine) return;
    this.errLine = 0; this.band.hidden = true; this._gutter(this._n);
  }
  _pinch() {
    let d0 = 0, f0 = 0;
    const dist = t => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
    this.sc.addEventListener('touchstart', e => { if (e.touches.length === 2) { d0 = dist(e.touches); f0 = this.fs; } }, { passive: true });
    this.sc.addEventListener('touchmove', e => {
      if (e.touches.length === 2 && d0) { e.preventDefault(); this.setFont(f0 * dist(e.touches) / d0); }
    }, { passive: false });
    this.sc.addEventListener('touchend', () => { d0 = 0; });
  }
}
