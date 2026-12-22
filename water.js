// Live pool water for the sign-in header: moving caustic light, sun rays, tap ripples, bubbles.
(function () {
  var pool = document.getElementById('pool'), cv = document.getElementById('water');
  if (!pool || !cv) return;
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // bubbles
  if (!calm) {
    var box = document.getElementById('bubbles');
    for (var i = 0; i < 14; i++) {
      var b = document.createElement('span'), s = 6 + Math.random() * 20;
      b.className = 'bub';
      b.style.cssText = 'left:' + (Math.random() * 100) + '%;width:' + s + 'px;height:' + s + 'px;animation-duration:' + (6 + Math.random() * 8) + 's;animation-delay:' + (-Math.random() * 10) + 's';
      box.appendChild(b);
    }
  }

  var gl = cv.getContext('webgl', { antialias: false, premultipliedAlpha: false });
  if (!gl) return; // the blue gradient behind it stays as the fallback

  var vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  var fs = [
    'precision mediump float;',
    'uniform vec2 R;uniform float T;uniform vec3 RP[6];',
    'vec2 h2(vec2 p){p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));return fract(sin(p)*43758.5453);}',
    // animated cell pattern: thin bright lines between cells look like light on a pool floor
    'float cells(vec2 p,float t){vec2 i=floor(p),f=fract(p);float a=8.,b=8.;',
    ' for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y));vec2 o=h2(i+g);o=.5+.45*sin(t+6.2831*o);',
    '  float d=length(g+o-f);if(d<a){b=a;a=d;}else if(d<b){b=d;}}',
    ' return b-a;}',
    'void main(){',
    ' vec2 uv=gl_FragCoord.xy/R;float asp=R.x/R.y;vec2 q=vec2(uv.x*asp,uv.y);',
    ' float rip=0.;',
    ' for(int k=0;k<6;k++){vec3 r=RP[k];float age=T-r.z;if(age>0.&&age<3.){vec2 c=vec2(r.x*asp,r.y);float d=length(q-c);',
    '  float w=sin(34.*d-9.*age)*exp(-2.2*age)*(1.-smoothstep(age*.42-.02,age*.42+.12,d))*smoothstep(0.,.05,d);rip+=w;q+=normalize(q-c+.0001)*w*.012;}}',
    ' vec2 w=q*3.2+vec2(sin(q.y*2.1+T*.35),cos(q.x*1.7-T*.3))*.35;',
    ' float e1=cells(w,T*.9),e2=cells(w*1.7+3.1,T*1.15+1.3);',
    ' float c=pow(1.-smoothstep(0.,.11,e1),2.2)*.9+pow(1.-smoothstep(0.,.08,e2),2.)*.55;',
    ' vec3 deep=vec3(.03,.17,.47),mid=vec3(.07,.36,.77),top=vec3(.2,.6,.92);',
    ' vec3 col=mix(deep,mid,smoothstep(0.,.65,uv.y));col=mix(col,top,smoothstep(.6,1.,uv.y)*.8);',
    ' float rays=pow(max(0.,sin(uv.x*9.+uv.y*2.5+T*.25)*sin(uv.x*5.3-uv.y*1.2-T*.18+1.)),3.)*smoothstep(.1,1.,uv.y)*.35;',
    ' col+=vec3(.6,.9,1.)*c*(.35+.5*uv.y)+vec3(.75,.92,1.)*rays+vec3(.8,.95,1.)*rip*.25;',
    ' col*=1.-.25*pow(length(uv-.5),2.);',
    ' gl_FragColor=vec4(col,1.);}'
  ].join('\n');
  function sh(t, src) { var o = gl.createShader(t); gl.shaderSource(o, src); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; }
  var pr;
  try { pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error('link'); }
  catch (e) { cv.style.display = 'none'; return; }
  gl.useProgram(pr);
  var buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  var loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  var uR = gl.getUniformLocation(pr, 'R'), uT = gl.getUniformLocation(pr, 'T'), uRP = gl.getUniformLocation(pr, 'RP');
  var ripples = new Float32Array(18); for (var k = 0; k < 6; k++) ripples[k * 3 + 2] = -99;
  var next = 0, t0 = performance.now(), visible = true, raf = 0;

  function size() {
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5), w = pool.clientWidth, h = pool.clientHeight;
    cv.width = Math.max(1, Math.round(w * dpr * .75)); cv.height = Math.max(1, Math.round(h * dpr * .75));
    gl.viewport(0, 0, cv.width, cv.height);
  }
  function draw(now) {
    var t = (now - t0) / 1000;
    gl.uniform2f(uR, cv.width, cv.height); gl.uniform1f(uT, t); gl.uniform3fv(uRP, ripples);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (!calm && visible && !document.hidden) raf = requestAnimationFrame(draw); else raf = 0;
  }
  function start() { if (!raf) raf = requestAnimationFrame(draw); }
  new ResizeObserver(function () { size(); if (calm) draw(performance.now()); }).observe(pool);
  size(); draw(performance.now());
  if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { visible = e[0].isIntersecting; if (visible) start(); }).observe(pool);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) start(); });

  // tap or click the water to make ripples
  pool.addEventListener('pointerdown', function (e) {
    if (e.target.closest('a,button')) return;
    var r = pool.getBoundingClientRect();
    ripples[next * 3] = (e.clientX - r.left) / r.width;
    ripples[next * 3 + 1] = 1 - (e.clientY - r.top) / r.height;
    ripples[next * 3 + 2] = (performance.now() - t0) / 1000;
    next = (next + 1) % 6;
    var h = pool.querySelector('.hint-tap'); if (h) h.style.opacity = '0';
    if (calm) { var stop = performance.now() + 2500; (function loop(n) { draw(n); if (n < stop) requestAnimationFrame(loop); })(performance.now()); } else start();
  });
  // a first ripple so people notice the water is alive
  if (!calm) setTimeout(function () { ripples[0] = .72; ripples[1] = .55; ripples[2] = (performance.now() - t0) / 1000; next = 1; }, 900);
})();
