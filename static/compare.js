// Compare any two cards, from /static/cards.json (built from the card master).
(async () => {
  const cards = await (await fetch('/static/cards.json')).json();
  const a = document.getElementById('ca'), b = document.getElementById('cb'), out = document.getElementById('out');
  const opts = cards.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
  a.innerHTML = '<option value="">First card…</option>' + opts;
  b.innerHTML = '<option value="">Second card…</option>' + opts;
  const q = new URLSearchParams(location.search);
  if (q.get('a')) a.value = q.get('a');
  if (q.get('b')) b.value = q.get('b');
  const rs = n => n == null ? 'Not listed' : '₹' + Number(n).toLocaleString('en-IN');
  const fx = f => (f.forex_markup_pct == null || f.forex_markup_pct === '') ? 'Not listed' : f.forex_markup_pct + '%';
  const esc = s => String(s ?? '').replace(/[&<>"]/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[ch]));
  function render() {
    const x = cards.find(c => c.id === a.value), y = cards.find(c => c.id === b.value);
    if (!x || !y) { out.innerHTML = ''; return; }
    history.replaceState(null, '', `?a=${x.id}&b=${y.id}`);
    const f = c => c.fees || {};
    const row = (label, p, q, win) => `<tr><th>${label}</th><td class="${win === 1 ? 'win' : ''}">${p}</td><td class="${win === 2 ? 'win' : ''}">${q}</td></tr>`;
    let rows = row('Annual fee', rs(f(x).annual), rs(f(y).annual)) + row('Fee waived on', rs(f(x).waiver_spend), rs(f(y).waiver_spend))
      + row('Forex markup', fx(f(x)), fx(f(y)));
    x.rates.forEach((r, i) => { const s = y.rates[i]; rows += row(r.category, r.rate + '%', s.rate + '%', r.rate > s.rate ? 1 : s.rate > r.rate ? 2 : 0); });
    out.innerHTML = `<table class="cmp"><thead><tr><th></th><th><a href="${x.url}">${esc(x.name)}</a></th><th><a href="${y.url}">${esc(y.name)}</a></th></tr></thead><tbody>${rows}</tbody></table><p class="small">Headline rates; caps and merchant lists apply. Open each card for details.</p>`;
  }
  a.onchange = b.onchange = render; render();
})();
