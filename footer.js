// Shared footer: copyright + contact details (edit CONTACT in config.js)
(function () {
  var C = (window.SWIM_CONFIG && window.SWIM_CONFIG.CONTACT) || {};
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var digits = function (s) { return String(s || '').replace(/\D/g, ''); };
  var wa = digits(C.WHATSAPP);
  if (wa.charAt(0) === '0' && wa.length === 10) wa = '254' + wa.slice(1);
  var items = [];
  if (C.EMAIL) items.push('<a href="mailto:' + esc(C.EMAIL) + '">' + esc(C.EMAIL) + '</a>');
  if (C.PHONE) items.push('<a href="tel:' + esc(String(C.PHONE).replace(/\s/g, '')) + '">' + esc(C.PHONE) + '</a>');
  if (wa) items.push('<a href="https://wa.me/' + wa + '" target="_blank" rel="noopener">WhatsApp ' + esc(C.WHATSAPP) + '</a>');
  if (!items.length) items.push('<a href="https://github.com/halemaa" target="_blank" rel="noopener">github.com/halemaa</a>');
  var f = document.createElement('footer');
  f.className = 'site-foot';
  f.innerHTML =
    '<svg class="site-foot-wave" viewBox="0 0 1200 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 20 C150 40 300 0 450 20 S750 40 900 20 1050 0 1200 20 V40 H0Z"/></svg>' +
    '<div class="site-foot-in">' +
    '<div><b>SwimDesk</b><br><span>Run your swim club from your phone.</span></div>' +
    '<div><b>Contact</b><br>' + items.join('<br>') + (C.LOCATION ? '<br><span>' + esc(C.LOCATION) + '</span>' : '') + '</div>' +
    '<div class="site-foot-copy">&copy; ' + new Date().getFullYear() + ' ' + esc(C.NAME || 'Halima Said') + '. All rights reserved.<br>SwimDesk and its software are protected by copyright. Unauthorised copying or use is not allowed.</div>' +
    '</div>';
  var st = document.createElement('style');
  st.textContent =
    '.site-foot{position:relative;background:#0a2a78;color:#fff;margin-top:40px;border-bottom:8px solid #d7232e;font:15px/1.6 Barlow,system-ui,sans-serif}' +
    '.site-foot-wave{position:absolute;left:0;right:0;top:-39px;width:100%;height:40px;fill:#0a2a78}' +
    '.site-foot-in{max-width:1100px;margin:0 auto;padding:26px 16px 30px;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px}' +
    '.site-foot b{font:700 20px "Barlow Condensed",sans-serif;letter-spacing:.01em}' +
    '.site-foot a{color:#fff;text-underline-offset:3px}.site-foot span{opacity:.85}' +
    '.site-foot-copy{opacity:.85;font-size:14px}' +
    '@media(max-width:700px){.site-foot-in{grid-template-columns:minmax(0,1fr)}}';
  document.head.appendChild(st);
  var go = function () { document.body.appendChild(f); };
  if (document.body) go(); else document.addEventListener('DOMContentLoaded', go);
})();
