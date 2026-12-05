const KW = new Set('False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield match case'.split(' '));
const BI = new Set('print len range int str float list dict set tuple bool input open type isinstance enumerate zip map filter sum min max abs sorted reversed super object Exception ValueError TypeError KeyError RuntimeError'.split(' '));
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const RE = /(#[^\n]*)|((?:[rRbBfFuU]{0,2})(?:"""[\s\S]*?(?:"""|$)|'''[\s\S]*?(?:'''|$)|"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?))|(@[\w.]+)|(\b\d[\d_]*\.?\d*(?:[eE][+-]?\d+)?\b)|(\b[A-Za-z_]\w*\b)/g;
const wrap = (c, t) => `<span class="${c}">${t}</span>`;

export function highlight(src) {
  const t = esc(src);
  return t.replace(RE, (...a) => {
    const [m, com, str, dec, num, word] = a;
    const off = a[a.length - 2], full = a[a.length - 1];
    if (com) return wrap('c', m);
    if (str) return wrap('s', m);
    if (dec) return wrap('d', m);
    if (num) return wrap('n', m);
    if (KW.has(word)) return wrap('k', m);
    if (/(?:def|class)\s+$/.test(full.slice(Math.max(0, off - 12), off))) return wrap('f', m);
    if (word === 'self' || word === 'cls') return wrap('m', m);
    if (BI.has(word)) return wrap('b', m);
    return m;
  });
}
