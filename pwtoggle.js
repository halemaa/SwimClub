// Adds a Show / Hide button to every password box on the page
(function () {
  var eye = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
  var shut = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 3l18 18"/><path d="M10.6 5.1A10.8 10.8 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6C3.9 8.4 2 12 2 12s3.6 7 10 7a9.7 9.7 0 0 0 5.4-1.6"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>';
  var st = document.createElement('style');
  st.textContent = '.pwbox{position:relative;display:block}.pwbox input{padding-right:92px!important;width:100%}' +
    '.pwbtn{position:absolute;right:6px;top:50%;transform:translateY(-50%);margin-top:3px;min-height:40px;padding:0 10px;border:0;border-radius:10px;background:transparent;color:#1446b8;color:light-dark(#1446b8,#8fb3ff);font:600 15px Barlow,system-ui,sans-serif;display:inline-flex;gap:6px;align-items:center;cursor:pointer}' +
    '.pwbtn:focus-visible{outline:3px solid #ffd23f}';
  document.head.appendChild(st);
  function add(inp) {
    if (inp.dataset.pw) return; inp.dataset.pw = '1';
    var box = document.createElement('span'); box.className = 'pwbox';
    inp.parentNode.insertBefore(box, inp); box.appendChild(inp);
    var b = document.createElement('button'); b.type = 'button'; b.className = 'pwbtn';
    var set = function (show) { inp.type = show ? 'text' : 'password'; b.innerHTML = (show ? shut : eye) + (show ? 'Hide' : 'Show'); b.setAttribute('aria-label', show ? 'Hide password' : 'Show password'); b.setAttribute('aria-pressed', show); };
    set(false);
    b.addEventListener('click', function () { set(inp.type === 'password'); inp.focus(); });
    box.appendChild(b);
    if (inp.form) inp.form.addEventListener('submit', function () { set(false); });
  }
  function scan() { document.querySelectorAll('input[type=password]').forEach(add); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', scan); else scan();
  new MutationObserver(scan).observe(document.documentElement, { childList: true, subtree: true });
})();
