export class Windows {
  constructor() {
    document.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', () => this.close(b.dataset.close)));
    this.onClose = null;
  }
  open(id) {
    const el = document.getElementById('win-' + id);
    clearTimeout(el._t);
    el.hidden = false; void el.offsetWidth; el.classList.add('open');
  }
  close(id) {
    const el = document.getElementById('win-' + id);
    if (el.hidden) return;
    el.classList.remove('open');
    el._t = setTimeout(() => { el.hidden = true; }, 230);
    if (this.onClose) this.onClose(id);
  }
}
