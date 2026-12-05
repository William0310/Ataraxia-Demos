/*
  Folio: a small document editor built on the browser's own editing (contenteditable).
  Copy, cut and paste are left entirely to the browser: there are no clipboard handlers here.
  The document is kept in this browser's localStorage only.
*/
(function () {
  const KEY = 'folio.document.v1';
  const doc = document.getElementById('doc');
  const title = document.getElementById('title');
  const saved = document.getElementById('saved');
  const count = document.getElementById('count');
  const sampleHTML = document.getElementById('sample').innerHTML.trim();
  const sampleTitle = document.getElementById('sample-title').innerHTML.trim();

  try { document.execCommand('defaultParagraphSeparator', false, 'p'); } catch (_) {}
  try { document.execCommand('styleWithCSS', false, false); } catch (_) {}

  // ---------- load ----------
  function load(fromSample) {
    let data = null;
    if (!fromSample) { try { data = JSON.parse(localStorage.getItem(KEY)); } catch (_) {} }
    doc.innerHTML = data && typeof data.html === 'string' ? data.html : sampleHTML;
    title.value = data && typeof data.title === 'string' ? data.title : sampleTitle;
    syncTitle(); updateCount(); markEmpty();
  }

  // ---------- save ----------
  let timer = 0;
  function save() {
    clearTimeout(timer);
    saved.textContent = 'Saving…';
    timer = setTimeout(() => {
      try {
        localStorage.setItem(KEY, JSON.stringify({ title: title.value, html: doc.innerHTML, at: Date.now() }));
        saved.textContent = 'Saved on this device';
      } catch (_) {
        saved.textContent = 'Not saved (storage unavailable)';
      }
    }, 400);
  }

  function syncTitle() {
    const t = title.value.trim() || 'Untitled';
    document.title = 'Folio — ' + t;
  }

  // Show the hint only in a quotation that is still empty (kept in sync after every edit).
  function markEmpty() {
    for (const q of doc.querySelectorAll('blockquote[data-hint]')) q.toggleAttribute('data-empty', q.innerText.trim() === '');
  }

  function updateCount() {
    const words = (doc.innerText.match(/[\p{L}\p{N}’']+/gu) || []).length;
    count.textContent = words + (words === 1 ? ' word' : ' words') + ' · ' + Math.max(1, Math.round(words / 230)) + ' min read';
  }

  // ---------- formatting ----------
  function currentBlock() {
    const sel = getSelection();
    if (!sel.rangeCount) return null;
    let n = sel.anchorNode;
    while (n && n !== doc) {
      if (n.nodeType === 1 && /^(P|H1|H2|BLOCKQUOTE|DIV|LI)$/.test(n.nodeName)) {
        // a paragraph inside a quotation counts as the quotation
        const q = n.closest && n.closest('blockquote');
        return q && doc.contains(q) ? q : n;
      }
      n = n.parentNode;
    }
    return null;
  }

  function setBlock(tag) {
    doc.focus();
    const b = currentBlock();
    const now = b ? b.nodeName.toLowerCase() : 'p';
    const target = now === tag && tag !== 'p' ? 'p' : tag;   // pressing an active style again returns to body text
    document.execCommand('formatBlock', false, '<' + target + '>');
    refresh();
  }

  function run(cmd) {
    doc.focus();
    document.execCommand(cmd, false, null);
    markEmpty();
    refresh();
  }

  function refresh() {
    const inDoc = doc.contains(getSelection().anchorNode);
    const b = inDoc ? currentBlock() : null;
    const tag = b ? b.nodeName.toLowerCase() : '';
    for (const btn of document.querySelectorAll('[data-block]')) {
      btn.setAttribute('aria-pressed', String(inDoc && (btn.dataset.block === tag || (btn.dataset.block === 'p' && (tag === 'p' || tag === 'div')))));
    }
    for (const cmd of ['bold', 'italic', 'underline']) {
      let on = false;
      try { on = inDoc && document.queryCommandState(cmd); } catch (_) {}
      document.querySelector(`[data-cmd="${cmd}"]`).setAttribute('aria-pressed', String(on));
    }
  }

  // Toolbar buttons must not take the selection away from the document.
  for (const btn of document.querySelectorAll('.tb')) {
    btn.addEventListener('mousedown', (e) => e.preventDefault());
    btn.addEventListener('click', () => btn.dataset.block ? setBlock(btn.dataset.block) : run(btn.dataset.cmd));
  }

  // Formatting shortcuts. ⌘C, ⌘X and ⌘V are deliberately not handled: the browser does those.
  doc.addEventListener('keydown', (e) => {
    if (!(e.metaKey || e.ctrlKey) || e.altKey) return;
    const k = e.key.toLowerCase();
    const map = { b: 'bold', i: 'italic', u: 'underline' };
    if (map[k] && !e.shiftKey) { e.preventDefault(); run(map[k]); }
    else if (k === 'z') { e.preventDefault(); run(e.shiftKey ? 'redo' : 'undo'); }
    else if (k === 'y' && e.ctrlKey) { e.preventDefault(); run('redo'); }
  });

  doc.addEventListener('input', () => { markEmpty(); updateCount(); save(); });
  title.addEventListener('input', () => { syncTitle(); save(); });
  title.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); doc.focus(); } });
  document.addEventListener('selectionchange', refresh);

  document.getElementById('restore').addEventListener('click', () => {
    load(true);
    try { localStorage.removeItem(KEY); } catch (_) {}
    saved.textContent = 'Sample restored';
  });

  load(false);
  refresh();
})();
