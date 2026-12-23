// Shared footer: one copyright line (name from CONTACT.NAME in config.js)
(function () {
  var C = (window.SWIM_CONFIG && window.SWIM_CONFIG.CONTACT) || {};
  var name = String(C.NAME || 'Halima Said').replace(/[&<>"']/g, '');
  var f = document.createElement('footer');
  f.className = 'site-foot';
  f.innerHTML = '<svg class="site-foot-wave" viewBox="0 0 1200 30" preserveAspectRatio="none" aria-hidden="true"><path d="M0 15 C150 30 300 0 450 15 S750 30 900 15 1050 0 1200 15 V30 H0Z"/></svg>' +
    '<p>&copy; ' + new Date().getFullYear() + ' ' + name + ' &middot; SwimDesk</p>';
  var st = document.createElement('style');
  st.textContent = '.site-foot{position:relative;background:#0a2a78;color:#fff;margin-top:36px;border-bottom:6px solid #d7232e;text-align:center;font:14px/1.5 Barlow,system-ui,sans-serif}' +
    '.site-foot p{margin:0;padding:14px 16px;opacity:.9}' +
    '.site-foot-hq{color:inherit;text-decoration:none;opacity:.3;font-size:11px;padding:6px 4px;margin-left:2px}.site-foot-hq:hover,.site-foot-hq:focus-visible{opacity:.8}' +
    '.site-foot-wave{position:absolute;left:0;right:0;top:-29px;width:100%;height:30px;fill:#0a2a78}';
  document.head.appendChild(st);
  // Small admin dot: only in the footer of the sign-in page
  if (/signin\.html$/.test(location.pathname)) {
    var d = document.createElement('a'); d.className = 'site-foot-hq'; d.href = 'hq-7jaaoqdgi6kb.html?r=202612231724'; d.rel = 'nofollow'; d.setAttribute('aria-label', 'Admin'); d.innerHTML = '&bull;';
    f.querySelector('p').appendChild(d);
  }
  var go = function () { document.body.appendChild(f); };
  if (document.body) go(); else document.addEventListener('DOMContentLoaded', go);
})();
