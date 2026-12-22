// SwimDesk swimmer: crosses a lane from left to right doing breaststroke or freestyle.
// Usage: SwimDeskSwimmer(element, 'breast' | 'free', { width: 260, seconds: 12 })
(function () {
  var css = [
    '.sd-lane{position:absolute;left:0;right:0;pointer-events:none;overflow:visible}',
    '.sd-sw{position:absolute;left:0;top:0;filter:drop-shadow(0 10px 18px rgba(0,20,70,.35));transform:translateX(-110%);animation:sdcross var(--sd-time,12s) linear infinite}',
    '@keyframes sdcross{0%{transform:translateX(-110%)}85%{transform:translateX(calc(100vw + 10%))}100%{transform:translateX(calc(100vw + 10%))}}',
    /* ---- breaststroke: pull, breathe, kick, glide ---- */
    '.sd-breast .body{animation:brBody 1.9s ease-in-out infinite;transform-origin:200px 150px}',
    '@keyframes brBody{0%,100%{transform:translateY(0) rotate(0)}30%{transform:translateY(-10px) rotate(-5deg)}55%{transform:translateY(2px) rotate(1deg)}}',
    '.sd-breast .head{animation:brHead 1.9s ease-in-out infinite;transform-origin:262px 152px}',
    '@keyframes brHead{0%,100%{transform:translateY(4px)}30%{transform:translateY(-10px)}55%{transform:translateY(5px)}}',
    '.sd-breast .armA{transform-origin:232px 152px;animation:brArm 1.9s ease-in-out infinite}',
    '.sd-breast .armB{transform-origin:232px 160px;animation:brArm 1.9s ease-in-out infinite}',
    '@keyframes brArm{0%,100%{transform:rotate(0) scaleX(1)}20%{transform:rotate(28deg) scaleX(.9)}38%{transform:rotate(60deg) scaleX(.45)}55%{transform:rotate(0) scaleX(1)}}',
    '.sd-breast .legA{transform-origin:118px 158px;animation:brLeg 1.9s ease-in-out infinite}',
    '.sd-breast .legB{transform-origin:118px 168px;animation:brLeg 1.9s ease-in-out infinite}',
    '@keyframes brLeg{0%,30%,100%{transform:scaleX(1) rotate(0)}45%{transform:scaleX(.55) rotate(-24deg)}58%{transform:scaleX(1.05) rotate(10deg)}}',
    /* ---- freestyle: alternating arms, flutter kick, body roll ---- */
    '.sd-free .body{animation:frRoll 1.4s ease-in-out infinite;transform-origin:200px 160px}',
    '@keyframes frRoll{0%,100%{transform:rotate(-1.5deg)}50%{transform:rotate(1.5deg) translateY(2px)}}',
    '.sd-free .armA{transform-origin:228px 150px;animation:frArm 1.4s linear infinite}',
    '.sd-free .armB{transform-origin:228px 160px;animation:frArm 1.4s linear infinite;animation-delay:-.7s}',
    '@keyframes frArm{from{transform:rotate(0)}to{transform:rotate(360deg)}}',
    '.sd-free .legA{transform-origin:118px 160px;animation:frKick .35s ease-in-out infinite alternate}',
    '.sd-free .legB{transform-origin:118px 168px;animation:frKick .35s ease-in-out infinite alternate-reverse}',
    '@keyframes frKick{from{transform:rotate(-9deg)}to{transform:rotate(9deg)}}',
    '.sd-free .head{animation:frBreath 2.8s ease-in-out infinite;transform-origin:262px 152px}',
    '@keyframes frBreath{0%,70%,100%{transform:rotate(0)}80%{transform:rotate(-14deg)}}',
    '.sd-trail{animation:sdTrail 1.2s ease-in-out infinite}@keyframes sdTrail{50%{opacity:.25;transform:translateX(-8px)}}',
    '@media (prefers-reduced-motion:reduce){.sd-sw{animation:none;transform:translateX(calc(50vw - 50%))}.sd-sw *{animation:none!important}}'
  ].join('\n');
  var svg = function (stroke) {
    return '<svg class="sd-sw sd-' + stroke + '" viewBox="0 0 400 260" role="img" aria-label="Swimmer doing ' + (stroke === 'breast' ? 'breaststroke' : 'freestyle') + '">' +
      '<g class="sd-trail"><circle cx="44" cy="150" r="7" fill="none" stroke="#fff" stroke-width="2" opacity=".75"/><circle cx="26" cy="168" r="5" fill="none" stroke="#fff" stroke-width="2" opacity=".6"/><circle cx="16" cy="140" r="3.5" fill="none" stroke="#fff" stroke-width="2" opacity=".5"/>' +
      '<path d="M0 194 C40 184 80 204 120 194" stroke="#fff" stroke-width="3" fill="none" opacity=".5"/></g>' +
      '<g class="body">' +
      '<path class="legA" d="M120 158 C96 156 74 158 52 156" stroke="#f0b48a" stroke-width="16" stroke-linecap="round" fill="none"/>' +
      '<path class="legB" d="M120 170 C96 170 74 172 52 170" stroke="#e8a77c" stroke-width="16" stroke-linecap="round" fill="none"/>' +
      '<path d="M112 148 C152 134 202 132 238 144 C248 150 246 166 234 170 C198 180 150 180 112 174 Z" fill="#d7232e"/>' +
      '<path d="M152 138 C172 134 192 134 212 137 L208 174 C188 177 168 177 148 175 Z" fill="#fff" opacity=".9"/>' +
      '<path d="M172 136 C180 135 188 135 196 135 L194 176 C186 177 178 177 170 176 Z" fill="#1446b8"/>' +
      '<g class="armB"><path d="M230 160 C262 162 292 162 320 158" stroke="#e8a77c" stroke-width="14" stroke-linecap="round" fill="none"/><circle cx="324" cy="158" r="7.5" fill="#e8a77c"/></g>' +
      '<g class="head"><circle cx="264" cy="152" r="23" fill="#f0b48a"/><path d="M243 150 C243 131 260 123 276 127 C289 131 291 144 287 152 Z" fill="#1446b8"/>' +
      '<rect x="265" y="144" width="21" height="10" rx="5" fill="#0b1633"/><rect x="269" y="146" width="13" height="6" rx="3" fill="#7fd3ff"/></g>' +
      '<g class="armA"><path d="M230 150 C262 148 292 144 320 138" stroke="#f0b48a" stroke-width="14" stroke-linecap="round" fill="none"/><circle cx="324" cy="138" r="7.5" fill="#f0b48a"/></g>' +
      '</g></svg>';
  };
  var styled = false;
  window.SwimDeskSwimmer = function (el, stroke, opt) {
    if (!el) return;
    opt = opt || {};
    if (!styled) { var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st); styled = true; }
    var lane = document.createElement('div');
    lane.className = 'sd-lane';
    lane.setAttribute('aria-hidden', 'true');
    lane.style.cssText = (opt.top != null ? 'top:' + opt.top + ';' : '') + (opt.bottom != null ? 'bottom:' + opt.bottom + ';' : '') + 'height:' + (opt.height || '120px') + ';z-index:' + (opt.z == null ? 1 : opt.z);
    lane.innerHTML = svg(stroke === 'breast' ? 'breast' : 'free');
    var s = lane.firstChild;
    s.style.width = (opt.width || 260) + 'px';
    s.style.setProperty('--sd-time', (opt.seconds || 12) + 's');
    if (opt.delay) s.style.animationDelay = opt.delay;
    el.appendChild(lane);
  };
})();
