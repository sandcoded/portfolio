(function () {
  var isLocal = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  try { if (/[?&]review\b/.test(location.search)) sessionStorage.setItem('pf-review', '1'); } catch (e) {}
  var isReview = false; try { isReview = sessionStorage.getItem('pf-review') === '1'; } catch (e) {}
  if (!isLocal && !isReview) return;
  var KEY = 'pf-notes';
  var page = location.pathname.split('/').pop() || 'index.html';
  function load() { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { return []; } }
  function save(n) { try { localStorage.setItem(KEY, JSON.stringify(n)); } catch (e) {} }

  var css = document.createElement('style');
  css.textContent =
    '.fb-btn{position:fixed;right:18px;bottom:18px;z-index:9999;background:#1B6F7E;color:#fff;border:0;border-radius:999px;padding:12px 18px;font:600 15px system-ui;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.2)}' +
    '.fb-on .fb-btn{background:#9A4A2E}' +
    '.fb-on [data-fb-hover]{outline:2px dashed #E08A2E;outline-offset:3px;cursor:crosshair}' +
    '.fb-box{position:absolute;z-index:10000;background:#fff;border:1px solid #ccc;border-radius:10px;padding:10px;width:300px;box-shadow:0 4px 18px rgba(0,0,0,.18);font:14px system-ui}' +
    '.fb-box textarea{width:100%;height:80px;font:15px system-ui;border:1px solid #ccc;border-radius:6px;padding:6px}' +
    '.fb-box .row{display:flex;gap:8px;justify-content:flex-end;margin-top:8px}' +
    '.fb-box button{border:0;border-radius:6px;padding:7px 12px;font:600 13px system-ui;cursor:pointer}' +
    '.fb-save{background:#1B6F7E;color:#fff}.fb-cancel{background:#eee}' +
    '.fb-pin{position:absolute;z-index:9998;width:24px;height:24px;border-radius:50%;background:#E08A2E;color:#fff;font:700 12px system-ui;display:flex;align-items:center;justify-content:center;cursor:pointer}' +
    '.fb-clear{position:fixed;right:18px;bottom:150px;z-index:9999;background:#fff;color:#9A2B2B;border:1px solid #D9A3A3;border-radius:999px;padding:7px 14px;font:600 13px system-ui;cursor:pointer}' +
    '.fb-copy{position:fixed;right:18px;bottom:110px;z-index:9999;background:#fff;color:#1B6F7E;border:1px solid #1B6F7E;border-radius:999px;padding:7px 14px;font:600 13px system-ui;cursor:pointer}' +
    '.fb-count{position:fixed;right:18px;bottom:70px;z-index:9999;background:#fff;border:1px solid #ddd;border-radius:8px;padding:6px 10px;font:13px system-ui;color:#333}';
  document.head.appendChild(css);

  if (isReview && !isLocal) {
    var bn = document.createElement('div');
    bn.style.cssText = 'position:sticky;top:0;z-index:9997;background:#F2E8D9;color:#5A4A36;font:14px/1.45 system-ui;padding:10px 16px;text-align:center;border-bottom:1px solid #E4D7C4;';
    bn.textContent = 'Review mode: click "Add comment" (bottom right), click anything on the page, type your note, and hit Save. Comment on any page. When you are done, click "Copy all comments" and paste them into an email to Sandra. Thank you!';
    document.body.insertBefore(bn, document.body.firstChild);
  }
  var btn = document.createElement('button');
  btn.className = 'fb-btn'; btn.type = 'button'; btn.textContent = 'Add comment';
  var count = document.createElement('div'); count.className = 'fb-count';
  var copy = document.createElement('button'); copy.type = 'button'; copy.className = 'fb-copy'; copy.textContent = 'Copy all comments';
  document.body.appendChild(btn); document.body.appendChild(count); document.body.appendChild(copy);
  var clr = document.createElement('button'); clr.type = 'button'; clr.className = 'fb-clear'; clr.textContent = 'Clear all comments';
  document.body.appendChild(clr);
  var armed = false, armTimer = null;
  clr.addEventListener('click', function () {
    if (!armed) {
      armed = true; clr.textContent = 'Click again to delete all';
      clr.style.background = '#9A2B2B'; clr.style.color = '#fff';
      armTimer = setTimeout(function () { armed = false; clr.textContent = 'Clear all comments'; clr.style.background = ''; clr.style.color = ''; }, 4000);
      return;
    }
    clearTimeout(armTimer); armed = false;
    save([]); refreshCount();
    clr.textContent = 'All comments cleared'; clr.style.background = ''; clr.style.color = '';
    setTimeout(function () { clr.textContent = 'Clear all comments'; }, 3000);
  });
  copy.addEventListener('click', function () {
    var all = load();
    var txt = 'Comments on Sandra Atchison\'s portfolio\n\n' + all.map(function (n, i) { return (i + 1) + '. [' + n.page + '] On: "' + n.on.slice(0, 90) + '"\n' + n.note; }).join('\n\n') || 'No comments saved.';
    function done(ok) { copy.textContent = ok ? 'Copied ' + all.length + ' comments' : 'Select the text below and copy'; setTimeout(function () { copy.textContent = 'Copy all comments'; }, 4000); }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(function () { done(true); }, function () { fallback(); });
    } else { fallback(); }
    function fallback() {
      var ta = document.createElement('textarea'); ta.value = txt; ta.style.cssText = 'position:fixed;left:18px;bottom:120px;width:420px;height:220px;z-index:10001;font:13px system-ui;';
      document.body.appendChild(ta); ta.focus(); ta.select();
      try { done(document.execCommand('copy')); } catch (e) { done(false); }
    }
  });

  var on = false, hovered = null, box = null;
  function refreshCount() {
    var all = load(); var here = all.filter(function (n) { return n.page === page; }).length;
    count.textContent = here + ' comment' + (here === 1 ? '' : 's') + ' on this page · ' + all.length + ' total';
    drawPins();
  }
  function snippet(el) { return (el.innerText || el.alt || el.getAttribute('aria-label') || el.tagName).replace(/\s+/g, ' ').trim().slice(0, 140); }
  function pick(el) {
    while (el && el !== document.body && !/^(P|LI|H1|H2|H3|TD|TH|FIGURE|IMG|BLOCKQUOTE|A|DIV)$/.test(el.tagName)) el = el.parentElement;
    return el;
  }
  btn.addEventListener('click', function () {
    on = !on; document.documentElement.classList.toggle('fb-on', on);
    btn.textContent = on ? 'Done commenting' : 'Add comment';
    if (!on && hovered) { hovered.removeAttribute('data-fb-hover'); hovered = null; }
  });
  document.addEventListener('mouseover', function (e) {
    if (!on || box) return;
    if (e.target.closest('.fb-btn,.fb-count,.fb-box,.fb-pin')) return;
    var el = pick(e.target); if (!el) return;
    if (hovered) hovered.removeAttribute('data-fb-hover');
    hovered = el; el.setAttribute('data-fb-hover', '');
  });
  document.addEventListener('click', function (e) {
    if (!on || box) return;
    if (e.target.closest('.fb-btn,.fb-count,.fb-box,.fb-pin')) return;
    e.preventDefault(); e.stopPropagation();
    var el = pick(e.target); if (!el) return;
    openBox(el, e.pageX, e.pageY);
  }, true);
  function openBox(el, x, y) {
    box = document.createElement('div'); box.className = 'fb-box';
    box.style.left = Math.max(8, Math.min(x, document.documentElement.scrollWidth - 320)) + 'px';
    box.style.top = (y + 12) + 'px';
    var label = document.createElement('div'); label.style.cssText = 'color:#666;font-size:12px;margin-bottom:6px;';
    label.textContent = 'On: "' + snippet(el).slice(0, 70) + '"';
    var ta = document.createElement('textarea'); ta.placeholder = 'What should change?';
    var row = document.createElement('div'); row.className = 'row';
    var c = document.createElement('button'); c.className = 'fb-cancel'; c.type = 'button'; c.textContent = 'Cancel';
    var s = document.createElement('button'); s.className = 'fb-save'; s.type = 'button'; s.textContent = 'Save';
    row.appendChild(c); row.appendChild(s);
    box.appendChild(label); box.appendChild(ta); box.appendChild(row);
    document.body.appendChild(box); ta.focus();
    c.onclick = close;
    s.onclick = function () {
      var t = ta.value.trim(); if (!t) { ta.style.borderColor = '#c0392b'; return; }
      var all = load();
      all.push({ page: page, on: snippet(el), note: t, y: Math.round(el.getBoundingClientRect().top + window.scrollY), x: Math.round(el.getBoundingClientRect().left + window.scrollX), at: new Date().toLocaleString() });
      save(all); close(); refreshCount();
    };
  }
  function close() { if (box) box.remove(); box = null; }
  function drawPins() {
    document.querySelectorAll('.fb-pin').forEach(function (p) { p.remove(); });
    load().forEach(function (n, i) {
      if (n.page !== page) return;
      var p = document.createElement('div'); p.className = 'fb-pin'; p.textContent = i + 1;
      p.title = n.note; p.style.left = Math.max(2, n.x - 30) + 'px'; p.style.top = n.y + 'px';
      document.body.appendChild(p);
    });
  }
  refreshCount();
})();
