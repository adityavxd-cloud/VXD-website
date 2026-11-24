/* ===== Liquid Glass Checkout (vanilla JS port — form layout only) =====
 * Auto-inits on elements with class .liquid-checkout.
 * Data attributes: data-amount, data-currency, data-locale, data-merchant, data-tone, data-reset-after
 */
(function () {
  'use strict';

  var PAD = 14;

  /* ===================== card shader ===================== */
  var CARD_VERT = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  var CARD_FRAG = 'precision highp float;' +
    'uniform vec2 uRes;uniform float uDpr;uniform float uTime;uniform vec2 uTilt;uniform float uLevel;uniform float uSlope;uniform float uWave;' +
    'uniform vec3 uA;uniform vec3 uB;uniform vec3 uW;uniform float uR;uniform float uBub;uniform float uOk;uniform vec4 uRip[4];' +
    'float sdRB(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}' +
    'float caus(vec2 p,float t){vec2 q=p;float c=0.;for(int i=0;i<3;i++){q+=vec2(sin(q.y*1.1+t),cos(q.x*1.3-t*.7))*.6;c+=1./(1.+16.*abs(sin(q.x)*sin(q.y)));}return c/3.;}' +
    'float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}' +
    'float surfY(float x){' +
    ' float rip=0.;for(int i=0;i<4;i++){vec4 R=uRip[i];if(R.w>0.){float dx=abs(x-R.x)-R.z*240.;rip+=R.w*exp(-R.z*1.8)*sin(dx*.13)*exp(-dx*dx/700.);}}' +
    ' return uRes.y*(1.-uLevel)+uSlope*(x-uRes.x*.5)+uWave*sin(x*.045+uTime*2.6)+(.9+uWave*.25)*sin(x*.11-uTime*1.7)+rip*4.;}' +
    'void main(){' +
    ' vec2 p=vec2(gl_FragCoord.x,uRes.y*uDpr-gl_FragCoord.y)/uDpr;' +
    ' vec2 c=uRes*.5;float d=sdRB(p-c,c-.5,uR);float m=smoothstep(.8,-.8,d);' +
    ' if(m<=0.){gl_FragColor=vec4(0.);return;}' +
    ' vec2 uv=p/uRes;' +
    ' vec3 col=mix(uA,uB,clamp(uv.y*.75+uv.x*.4,0.,1.));' +
    ' vec2 lp=vec2(.22-uTilt.x*.3,.15-uTilt.y*.3);vec2 q=(uv-lp)*vec2(1.5,2.3);' +
    ' col+=.16*exp(-dot(q,q)*2.5);' +
    ' float s=surfY(p.x);' +
    ' float sd=p.y-s;' +
    ' float under=smoothstep(-.8,.8,sd);' +
    ' float depth=clamp(sd/uRes.y,0.,1.);' +
    ' vec2 n=vec2(surfY(p.x+1.)-s,1.);' +
    ' vec3 wc=mix(uW,uW*vec3(.35,.6,.85),depth*1.3);' +
    ' float cs=caus(p*.042+vec2(uSlope*3.,uTime*.05),uTime*.9);' +
    ' wc+=vec3(.8,.96,1.)*smoothstep(.55,1.,cs)*.38*(1.-depth*.7);' +
    ' float bub=0.;' +
    ' for(int i=0;i<7;i++){float fi=float(i);float bx=uRes.x*(.1+.8*hash(vec2(fi,3.1)));float sp=30.+40.*hash(vec2(fi,7.7));' +
    '  float by=uRes.y-mod(uTime*sp+hash(vec2(fi,1.3))*uRes.y,uRes.y*1.2);float br=1.2+2.2*hash(vec2(fi,9.1));' +
    '  vec2 bp=p-vec2(bx+sin(uTime*2.+fi)*3.,by);float bd=length(bp)-br;' +
    '  bub+=(smoothstep(.8,-.8,bd)*.25+smoothstep(.8,0.,abs(bd))*.5)*step(s+br,by);}' +
    ' wc+=vec3(1.)*bub*uBub;' +
    ' col=mix(col,mix(col,wc,.74),under);' +
    ' col+=vec3(1.)*(exp(-pow(sd+1.,2.)/2.)*.75+exp(-pow(sd-3.5,2.)/12.)*.14);' +
    ' col=mix(col,col+vec3(-.02,.06,.03),uOk);' +
    ' float ang=dot(uv-.5,normalize(vec2(1.,.55)))+uTilt.x*.32-uTilt.y*.22;' +
    ' vec3 irid=.5+.5*cos(6.2831*(vec3(0.,.33,.67)+ang*1.7+uTime*.03));' +
    ' float sheen=exp(-pow((ang-.06)/.07,2.))*.2+exp(-pow((ang+.3)/.025,2.))*.1;' +
    ' col+=mix(vec3(1.),irid,.5)*sheen;' +
    ' float rim=smoothstep(-7.,0.,d);' +
    ' col=mix(col,mix(vec3(1.),irid,.65),rim*.16);' +
    ' col+=smoothstep(-1.6,0.,d)*.35*(.35+.65*(1.-uv.y));' +
    ' col+=(hash(p+fract(uTime))-.5)*.014;' +
    ' gl_FragColor=vec4(col*m,m);}';

  var CARD_THEMES = {
    sky: { a: [0.2, 0.62, 1], b: [0.0, 0.3, 0.82], w: [0.5, 0.92, 1], fg: '#FFFFFF', soft: 'rgba(255,255,255,.72)', back: 'linear-gradient(160deg,#2E9BFF,#0050CC)' },
    glass: { a: [0.93, 0.97, 1], b: [0.72, 0.87, 0.99], w: [0.2, 0.74, 1], fg: '#0B132B', soft: 'rgba(11,19,43,.62)', back: 'linear-gradient(160deg,#EEF7FF,#B9DCF8)' },
    deep: { a: [0.09, 0.15, 0.32], b: [0.02, 0.04, 0.12], w: [0.0, 0.6, 1], fg: '#F1F7FF', soft: 'rgba(241,247,255,.66)', back: 'linear-gradient(160deg,#16244A,#050A1C)' }
  };

  function initCardGL(canvas) {
    var gl = canvas.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false });
    if (!gl) return null;
    function sh(t, src) {
      var s = gl.createShader(t);
      if (!s) return null;
      gl.shaderSource(s, src); gl.compileShader(s);
      return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
    }
    var vs = sh(gl.VERTEX_SHADER, CARD_VERT), fs = sh(gl.FRAGMENT_SHADER, CARD_FRAG), p = gl.createProgram();
    if (!vs || !fs || !p) return null;
    gl.attachShader(p, vs); gl.attachShader(p, fs); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
    gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(p, 'a');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    var u = {};
    ['uRes','uDpr','uTime','uTilt','uLevel','uSlope','uWave','uA','uB','uW','uR','uBub','uOk','uRip'].forEach(function (n) { u[n] = gl.getUniformLocation(p, n); });
    return { gl: gl, u: u };
  }

  /* ===================== WaterCard ===================== */
  function WaterCard(opts) {
    // opts: {theme, number, name, expiry, cvc, brand, width, level, bubbles, success, onSplash}
    var T = CARD_THEMES[opts.theme] || CARD_THEMES.sky;
    var W = opts.width || 340, H = Math.round(W / 1.586), R = Math.round(W * 0.052);
    var self = this;
    self.opts = opts; self.T = T; self.W = W; self.H = H; self.R = R;

    self.el = document.createElement('div');
    self.el.className = 'nc-scene';
    self.el.setAttribute('data-theme', opts.theme || 'sky');
    self.el.style.width = W + 'px';
    self.el.style.height = H + 'px';
    self.el.style.fontSize = (W * 0.042) + 'px';
    self.el.style.setProperty('--nc-fg', T.fg);
    self.el.style.setProperty('--nc-soft', T.soft);
    self.el.style.setProperty('--nc-back', T.back);
    self.el.style.setProperty('--nc-r', R + 'px');

    self.shadow = document.createElement('div');
    self.shadow.className = 'nc-shadow';
    self.shadow.setAttribute('aria-hidden', 'true');
    self.el.appendChild(self.shadow);

    self.card = document.createElement('div');
    self.card.className = 'nc-card';
    self.el.appendChild(self.card);

    // front
    var front = document.createElement('div');
    front.className = 'nc-face nc-front';
    var edge = document.createElement('div');
    edge.className = 'nc-edge'; edge.setAttribute('aria-hidden', 'true');
    front.appendChild(edge);
    self.canvas = document.createElement('canvas');
    self.canvas.className = 'nc-water';
    self.canvas.setAttribute('aria-hidden', 'true');
    front.appendChild(self.canvas);
    var fb = document.createElement('div');
    fb.className = 'nc-fallback';
    fb.setAttribute('aria-hidden', 'true');
    fb.style.background = 'linear-gradient(160deg,rgb(' + T.a.map(function(v){return Math.round(v*255)}).join(',') + '),rgb(' + T.b.map(function(v){return Math.round(v*255)}).join(',') + '))';
    var fbSpan = document.createElement('span');
    fb.appendChild(fbSpan);
    front.appendChild(fb);
    self.fbSpan = fbSpan;
    var ui = document.createElement('div');
    ui.className = 'nc-ui';
    ui.innerHTML =
      '<div class="nc-top"><span class="nc-logo"><span class="nc-cloud"><svg viewBox="0 0 28 18" width="100%" height="100%"><path d="M7.5 17h13.2a5.3 5.3 0 0 0 .8-10.5A7.2 7.2 0 0 0 7.8 5.4 5.8 5.8 0 0 0 7.5 17Z" fill="currentColor" opacity=".92"/></svg></span>visionxd</span>' +
      '<span class="nc-cl"><svg viewBox="0 0 24 24" width="100%" height="100%" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M7.5 8.5a5 5 0 0 1 0 7M11 6a8.5 8.5 0 0 1 0 12M14.5 3.5a12 12 0 0 1 0 17"/></svg></span></div>' +
      '<span class="nc-chip"><svg viewBox="0 0 40 30" width="100%" height="100%"><defs><linearGradient id="nc-chip-' + Math.random().toString(36).slice(2,7) + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F6E7B0"/><stop offset=".5" stop-color="#D9B865"/><stop offset="1" stop-color="#F3DE98"/></linearGradient></defs><rect x=".5" y=".5" width="39" height="29" rx="6" fill="url(#nc-chip-' + Math.random().toString(36).slice(2,7) + ')" stroke="rgba(120,90,20,.35)"/><path d="M14 .5v29M26 .5v29M.5 10h13.5M26 10h13.5M.5 20h13.5M26 20h13.5M14 15h12" stroke="rgba(120,90,20,.38)" fill="none"/></svg></span>' +
      '<div class="nc-num"></div>' +
      '<div class="nc-bottom"><div class="nc-field"><span class="nc-lbl">Card holder</span><span class="nc-val nc-name"></span></div>' +
      '<div class="nc-field"><span class="nc-lbl">Expires</span><span class="nc-val nc-exp"></span></div>' +
      '<span class="nc-brand"></span></div>';
    front.appendChild(ui);
    self.numEl = ui.querySelector('.nc-num');
    self.nameEl = ui.querySelector('.nc-name');
    self.expEl = ui.querySelector('.nc-exp');
    self.brandEl = ui.querySelector('.nc-brand');
    self.card.appendChild(front);

    // back
    var back = document.createElement('div');
    back.className = 'nc-face nc-back';
    back.setAttribute('aria-hidden', 'true');
    back.innerHTML = '<div class="nc-stripe"></div><div class="nc-sigrow"><div class="nc-sig"></div><div class="nc-cvc"></div></div><p class="nc-fine">VisionXD demo card · not a real payment card</p>';
    self.cvcEl = back.querySelector('.nc-cvc');
    self.card.appendChild(back);

    // state
    self.st = {
      tilt: { x: 0, y: 0, vx: 0, vy: 0 },
      aim: { x: 0, y: 0, on: false },
      flip: { a: 0, v: 0 },
      slope: { s: 0, v: 0 },
      lvl: { l: opts.level != null ? opts.level : 0.42, v: 0 },
      ok: 0,
      rips: [],
      time: 0, last: 0, raf: 0, visible: true, reduce: false,
      glc: null, flipped: false
    };
    self.reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    // events
    self.el.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      var r = self.el.getBoundingClientRect();
      self.st.aim.x = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2));
      self.st.aim.y = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - 0.5) * 2));
      self.st.aim.on = true;
      self.loop();
    });
    self.el.addEventListener('pointerleave', function () { self.st.aim.on = false; self.loop(); });
    self.el.addEventListener('pointerdown', function (e) {
      var r = self.el.getBoundingClientRect();
      self.st.rips.push({ x: e.clientX - r.left, age: 0, amp: 0.8 });
      self.loop();
    });

    // GL init
    self.st.glc = initCardGL(self.canvas);
    if (!self.st.glc) self.el.setAttribute('data-gl', 'off'); else self.el.setAttribute('data-gl', 'on');
    self.canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); self.st.glc = null; self.el.setAttribute('data-gl', 'off'); });

    // canvas size
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    self.canvas.width = Math.round(W * dpr);
    self.canvas.height = Math.round(H * dpr);
    self.canvas.style.width = W + 'px';
    self.canvas.style.height = H + 'px';

    // visibility
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (en) {
        self.st.visible = en[0].isIntersecting;
        if (self.st.visible) self.loop();
      });
      io.observe(self.el);
    }
    self.update();
    self.loop();
  }

  WaterCard.prototype.update = function () {
    var o = this.opts;
    this.numEl.textContent = o.number || '•••• •••• •••• ••••';
    this.nameEl.textContent = o.name || 'Your name';
    this.expEl.textContent = o.expiry || 'MM/YY';
    this.brandEl.textContent = o.brand || '';
    this.cvcEl.textContent = o.cvc || '•••';
    this.fbSpan.style.height = Math.round((o.level != null ? o.level : 0.42) * 100) + '%';
    this.fbSpan.style.background = 'rgba(' + this.T.w.map(function(v){return Math.round(v*255)}).join(',') + ',.55)';
  };

  WaterCard.prototype.setFlipped = function (f) { this.st.flipped = f; this.loop(); };
  WaterCard.prototype.setLevel = function (l) { this.opts.level = l; this.update(); this.loop(); };
  WaterCard.prototype.setBubbles = function (b) { this.opts.bubbles = b; this.loop(); };
  WaterCard.prototype.setSuccess = function (s) { this.opts.success = s; this.loop(); };
  WaterCard.prototype.setTheme = function (t) {
    this.opts.theme = t;
    var T = CARD_THEMES[t] || CARD_THEMES.sky;
    this.T = T;
    this.el.setAttribute('data-theme', t);
    this.el.style.setProperty('--nc-fg', T.fg);
    this.el.style.setProperty('--nc-soft', T.soft);
    this.el.style.setProperty('--nc-back', T.back);
    this.update();
    this.loop();
  };
  WaterCard.prototype.splash = function (x, amp) {
    var s = this.st;
    if (s.reduce) return;
    s.rips.push({ x: x != null ? x : this.W / 2, age: 0, amp: amp || 1 });
    s.lvl.v += 0.25 * (amp || 1);
    this.loop();
  };

  WaterCard.prototype.draw = function () {
    var s = this.st, g = s.glc;
    if (!g) return;
    var tx = s.tilt.x, ty = s.tilt.y;
    var roll = tx * 2.2;
    this.card.style.transform = 'rotateX(' + (-ty * 13).toFixed(3) + 'deg) rotateY(' + (tx * 17 + s.flip.a).toFixed(3) + 'deg) rotateZ(' + roll.toFixed(3) + 'deg)';
    this.shadow.style.transform = 'translate(' + (tx * 14).toFixed(2) + 'px,' + (18 + ty * 8).toFixed(2) + 'px) scale(' + (0.92 - Math.abs(ty) * 0.04).toFixed(3) + ')';
    var c = g.gl, u = g.u, P = this.opts, T = this.T;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    c.viewport(0, 0, c.drawingBufferWidth, c.drawingBufferHeight);
    c.uniform2f(u.uRes, this.W, this.H);
    c.uniform1f(u.uDpr, dpr);
    c.uniform1f(u.uTime, s.time);
    c.uniform2f(u.uTilt, tx, ty);
    c.uniform1f(u.uLevel, s.lvl.l);
    c.uniform1f(u.uSlope, s.slope.s);
    c.uniform1f(u.uWave, s.reduce ? 0 : Math.min(1.2 + Math.abs(s.slope.v) * 6 + Math.abs(s.lvl.v) * 30, 6));
    c.uniform3fv(u.uA, T.a);
    c.uniform3fv(u.uB, T.b);
    c.uniform3fv(u.uW, T.w);
    c.uniform1f(u.uR, this.R);
    c.uniform1f(u.uBub, (P.bubbles && !s.reduce) ? 1 : 0);
    c.uniform1f(u.uOk, s.ok);
    var rips = new Float32Array(16);
    s.rips.slice(-4).forEach(function (r, i) { rips.set([r.x, 0, r.age, r.amp], i * 4); });
    c.uniform4fv(u.uRip, rips);
    c.clearColor(0, 0, 0, 0);
    c.clear(c.COLOR_BUFFER_BIT);
    c.drawArrays(c.TRIANGLES, 0, 3);
  };

  WaterCard.prototype.step = function (dt) {
    var s = this.st, P = this.opts;
    s.time += dt;
    var ax = s.aim.on ? s.aim.x : (s.reduce ? 0 : Math.sin(s.time * 0.7) * 0.18);
    var ay = s.aim.on ? s.aim.y : (s.reduce ? 0 : Math.sin(s.time * 0.53 + 1) * 0.12);
    if (s.reduce) { s.tilt.x = ax; s.tilt.y = ay; } else {
      s.tilt.vx += (60 * (ax - s.tilt.x) - 11 * s.tilt.vx) * dt;
      s.tilt.vy += (60 * (ay - s.tilt.y) - 11 * s.tilt.vy) * dt;
      s.tilt.x += s.tilt.vx * dt;
      s.tilt.y += s.tilt.vy * dt;
    }
    var fa = s.flipped ? 180 : 0;
    if (s.reduce) s.flip.a = fa; else {
      var before = s.flip.a;
      s.flip.v += (150 * (fa - s.flip.a) - 17 * s.flip.v) * dt;
      s.flip.a += s.flip.v * dt;
      if (Math.abs(fa - before) > 1) s.slope.v += (s.flip.v > 0 ? 1 : -1) * dt * 1.4;
    }
    var slopeT = -s.tilt.x * 0.075;
    if (s.reduce) s.slope.s = slopeT; else {
      s.slope.v += (26 * (slopeT - s.slope.s) - 1.6 * s.slope.v) * dt;
      s.slope.s += s.slope.v * dt;
    }
    s.slope.s = Math.max(-0.35, Math.min(0.35, s.slope.s));
    if (s.reduce) s.lvl.l = P.level != null ? P.level : 0.42; else {
      s.lvl.v += (14 * ((P.level != null ? P.level : 0.42) - s.lvl.l) - 5 * s.lvl.v) * dt;
      s.lvl.l += s.lvl.v * dt;
    }
    s.ok += (((P.success ? 1 : 0) - s.ok) * Math.min(1, dt * 4));
    s.rips.forEach(function (r) { r.age += dt; });
    s.rips = s.rips.filter(function (r) { return r.age < 2; });
  };

  WaterCard.prototype.loop = function () {
    var self = this, s = self.st;
    if (s.raf) return;
    s.last = performance.now();
    function tick(now) {
      var dt = Math.min((now - s.last) / 1000, 1 / 30);
      s.last = now;
      self.step(dt);
      self.draw();
      var settling = Math.abs(s.flip.v) > 0.5 || Math.abs(s.lvl.v) > 0.002 || s.rips.length > 0 || s.aim.on;
      if (s.visible && (!s.reduce || settling)) s.raf = requestAnimationFrame(tick);
      else s.raf = 0;
    }
    s.raf = requestAnimationFrame(tick);
  };

  /* ===================== panel water shader ===================== */
  var VERT = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  var FRAG = 'precision highp float;' +
    'uniform vec2 uRes;uniform float uDpr;uniform float uTime;uniform vec4 uCard;uniform float uCardR;' +
    'uniform vec4 uBox[2];uniform float uBoxR[2];uniform vec4 uSat[4];uniform vec4 uRip[6];uniform vec3 uMouse;uniform vec3 uFront;' +
    'uniform float uDark;uniform float uAmb;uniform float uBlue;' +
    'float sdRB(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}' +
    'float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}' +
    'float dropD(vec2 p){float d=1e4;' +
    ' for(int i=0;i<2;i++){vec4 B=uBox[i];if(B.z>.5){vec2 q=p;' +
    '  if(i==0){float f=exp(-pow(q.x-uFront.x,2.)/200.);q.x+=f*uFront.y*(sin(q.y*.2+uTime*7.)+.5*sin(q.y*.37-uTime*5.));}' +
    '  d=smin(d,sdRB(q-B.xy,B.zw,uBoxR[i]),12.);}}' +
    ' for(int i=0;i<4;i++){vec4 S=uSat[i];if(S.z>.5){d=smin(d,length(p-S.xy)-S.z,12.);}}' +
    ' return d;}' +
    'float cardD(vec2 p){vec2 h=uCard.zw*.5;return sdRB(p-uCard.xy-h,h,uCardR);}' +
    'float lens(float d,float w){float t=clamp(-d/w,0.,1.);return sqrt(1.-(1.-t)*(1.-t));}' +
    'float waves(vec2 p){float w=0.;' +
    ' for(int i=0;i<6;i++){vec4 R=uRip[i];if(R.w>0.){float x=length(p-R.xy)-R.z*240.;w+=R.w*exp(-R.z*1.7)*sin(x*.3)*exp(-x*x/700.);}}' +
    ' vec2 m=p-uMouse.xy;w+=uMouse.z*3.6*exp(-dot(m,m)/1400.);' +
    ' w+=uAmb*(sin(p.x*.04+p.y*.02+uTime*1.1)*.45+sin(p.x*.11-uTime*.8+p.y*.13)*.25);return w;}' +
    'float H(vec2 p){float dc=cardD(p);return lens(dc,18.)*2.4+lens(dropD(p),11.)*7.5+waves(p)*smoothstep(0.,9.,-dc);}' +
    'float caus(vec2 p,float t){vec2 q=p;float c=0.;for(int i=0;i<3;i++){q+=vec2(sin(q.y*1.1+t),cos(q.x*1.3-t*.7))*.6;c+=1./(1.+16.*abs(sin(q.x)*sin(q.y)));}return c/3.;}' +
    'void main(){' +
    ' vec2 p=vec2(gl_FragCoord.x,uRes.y*uDpr-gl_FragCoord.y)/uDpr;' +
    ' float dp=cardD(p);if(dp>16.){gl_FragColor=vec4(0.);return;}' +
    ' float dd=dropD(p);' +
    ' float h0=H(p);vec3 n=normalize(vec3(h0-H(p+vec2(1.,0.)),h0-H(p+vec2(0.,1.)),1.));' +
    ' vec3 V=vec3(0.,0.,1.);' +
    ' float spec=pow(max(dot(reflect(-normalize(vec3(-.45,-.8,.85)),n),V),0.),70.);' +
    ' float spec2=pow(max(dot(reflect(-normalize(vec3(.6,.75,.7)),n),V),0.),22.)*.3;' +
    ' float fres=clamp((1.-n.z)*4.,0.,1.);' +
    ' vec3 irid=.5+.5*cos(6.2831*(vec3(0.,.33,.67)+fres*.85+p.x*.0028+p.y*.0015+uTime*.035));' +
    ' float pm=smoothstep(1.,-1.,dp);float dm=smoothstep(1.,-1.,dd)*smoothstep(1.,-2.,dp);' +
    ' float sh=smoothstep(9.,-9.,dropD(p-vec2(0.,5.)))*(1.-dm)*pm*(.11+.07*uDark+.08*uBlue);' +
    ' vec3 c=vec3(0.,.14,.36)*sh;float a=sh;' +
    ' float pa=clamp(pm*(fres*.5+spec*.9+spec2),0.,1.);' +
    ' c=mix(vec3(1.),irid,.5*fres)*pa+c*(1.-pa);a=pa+a*(1.-pa);' +
    ' float th=lens(dd,11.);' +
    ' float cs=caus((p+n.xy*th*18.)*.085,uTime*.9);' +
    ' vec3 tint=mix(vec3(.80,.95,1.),vec3(.55,.82,1.),uDark);' +
    ' float rim=dm*(1.-smoothstep(0.,8.,-dd));' +
    ' float cres=dm*smoothstep(.12,.55,dot(n.xy,normalize(vec2(.55,.85))))*smoothstep(0.,3.,-dd);' +
    ' float body=.5+.5*clamp(-n.y*3.,-1.,1.);' +
    ' float da=dm*(.26+.14*body)*(1.-.35*uDark);vec3 dc=mix(tint,vec3(1.),body*.6);' +
    ' vec3 bw=mix(vec3(.35,.86,1.),vec3(0.,.52,.98),clamp(.5-n.y*2.+th*.3,0.,1.));' +
    ' dc=mix(dc,bw,uBlue);da=mix(da,dm*.9,uBlue);' +
    ' float la=rim*.22;vec3 lc=mix(vec3(0.,.42,.78),vec3(.1,.55,.95),uDark);dc=lc*la+dc*da*(1.-la);da=la+da*(1.-la);' +
    ' la=clamp(cres*.7+smoothstep(.6,1.,cs)*(.28+.25*uBlue)*th*dm,0.,1.);dc=vec3(1.)*la+dc*(1.-la);da=la+da*(1.-la);' +
    ' la=clamp(dm*(spec*1.2+spec2*.5),0.,1.);dc=vec3(1.)*la+dc*(1.-la);da=la+da*(1.-la);' +
    ' la=dm*smoothstep(-2.,0.,dd)*.4;dc=mix(vec3(1.),irid,.35)*la+dc*(1.-la);da=la+da*(1.-la);' +
    ' c=dc+c*(1.-da);a=da+a*(1.-da);' +
    ' gl_FragColor=vec4(c,a);}';

  function initPanelGL(canvas) {
    var gl = canvas.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false });
    if (!gl) return null;
    function sh(t, src) {
      var s = gl.createShader(t);
      if (!s) return null;
      gl.shaderSource(s, src); gl.compileShader(s);
      return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
    }
    var vs = sh(gl.VERTEX_SHADER, VERT), fs = sh(gl.FRAGMENT_SHADER, FRAG), p = gl.createProgram();
    if (!vs || !fs || !p) return null;
    gl.attachShader(p, vs); gl.attachShader(p, fs); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
    gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(p, 'a');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    var u = {};
    ['uRes','uDpr','uTime','uCard','uCardR','uBox','uBoxR','uSat','uRip','uMouse','uFront','uDark','uAmb','uBlue'].forEach(function (n) { u[n] = gl.getUniformLocation(p, n); });
    return { gl: gl, u: u };
  }

  function mkBox() { return { x: 0, y: 0, w: 0, h: 0, vx: 0, vy: 0, vw: 0, vh: 0 }; }

  /* ===================== card helpers ===================== */
  function brandOf(d) {
    if (/^3[47]/.test(d)) return { name: 'AMEX', theme: 'deep', groups: [4, 6, 5], cvc: 4 };
    if (/^(5[1-5]|2[2-7])/.test(d)) return { name: 'Mastercard', theme: 'glass', groups: [4, 4, 4, 4], cvc: 3 };
    if (/^4/.test(d)) return { name: 'VISA', theme: 'sky', groups: [4, 4, 4, 4], cvc: 3 };
    return { name: '', theme: 'sky', groups: [4, 4, 4, 4], cvc: 3 };
  }
  function maxLen(b) { return b.groups.reduce(function (a, n) { return a + n; }, 0); }
  function group(d, b, fill) {
    var out = [], i = 0;
    b.groups.forEach(function (n) {
      var g = d.slice(i, i + n);
      if (fill) g = (g + fill.repeat(n)).slice(0, n);
      if (g) out.push(g);
      i += n;
    });
    return out.join(' ');
  }
  function luhn(d) {
    var sum = 0;
    for (var i = 0; i < d.length; i++) {
      var n = +d[d.length - 1 - i];
      if (i % 2) { n *= 2; if (n > 9) n -= 9; }
      sum += n;
    }
    return d.length > 11 && sum % 10 === 0;
  }
  function expiryOk(v) {
    var m = /^(\d{2})\/(\d{2})$/.exec(v);
    if (!m) return false;
    var mm = +m[1], yy = 2000 + +m[2];
    if (mm < 1 || mm > 12) return false;
    var now = new Date();
    return yy > now.getFullYear() || (yy === now.getFullYear() && mm >= now.getMonth() + 1);
  }

  /* ===================== LiquidCheckout (form only) ===================== */
  function LiquidCheckout(root) {
    var cfg = {
      amount: parseFloat(root.getAttribute('data-amount')) || 42,
      currency: root.getAttribute('data-currency') || 'USD',
      locale: root.getAttribute('data-locale') || 'en-US',
      merchant: root.getAttribute('data-merchant') || 'VisionXD Store',
      tone: root.getAttribute('data-tone') || 'light',
      resetAfter: parseInt(root.getAttribute('data-reset-after'), 10)
    };
    if (isNaN(cfg.resetAfter)) cfg.resetAfter = 3200;

    var money;
    try { money = new Intl.NumberFormat(cfg.locale, { style: 'currency', currency: cfg.currency }).format(cfg.amount); }
    catch (e) { money = cfg.amount.toFixed(2) + ' ' + cfg.currency; }

    root.classList.add('nimbus-pay');
    root.setAttribute('data-tone', cfg.tone);
    root.setAttribute('data-layout', 'form');

    /* ---- build stage: water card ---- */
    var stage = document.createElement('div');
    stage.className = 'lc-stage';
    root.appendChild(stage);
    var cardWrap = document.createElement('div');
    stage.appendChild(cardWrap);

    var cardW = Math.min(340, Math.max(260, root.clientWidth - 480));
    if (root.clientWidth < 900) cardW = Math.min(340, Math.max(260, root.clientWidth - 40));
    var card = new WaterCard({
      theme: 'sky', number: '•••• •••• •••• ••••', name: 'Your name',
      expiry: 'MM/YY', cvc: '•••', brand: '', width: cardW, level: 0.42
    });
    cardWrap.appendChild(card.el);

    /* ---- build panel ---- */
    var panel = document.createElement('div');
    panel.className = 'lc-panel';
    root.appendChild(panel);
    var glass = document.createElement('span');
    glass.className = 'lc-glass'; glass.setAttribute('aria-hidden', 'true');
    panel.appendChild(glass);
    var waterCanvas = document.createElement('canvas');
    waterCanvas.className = 'lc-water';
    waterCanvas.setAttribute('aria-hidden', 'true');
    panel.appendChild(waterCanvas);

    var head = document.createElement('div');
    head.className = 'lc-head';
    head.innerHTML = '<div class="lc-merchant"><span class="lc-kicker">Pay to</span><span class="lc-mname"></span></div><div class="lc-amount"></div>';
    head.querySelector('.lc-mname').textContent = cfg.merchant;
    head.querySelector('.lc-amount').textContent = money;
    panel.appendChild(head);

    var status = document.createElement('span');
    status.className = 'lc-status';
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');
    root.appendChild(status);

    var form = document.createElement('form');
    form.className = 'lc-form';
    form.noValidate = true;
    panel.appendChild(form);

    var fields = [
      { k: 'number', label: 'Card number', wide: true, ac: 'cc-number', ph: '1234 1234 1234 1234', im: 'numeric' },
      { k: 'name', label: 'Name on card', wide: true, ac: 'cc-name', ph: 'Alex Rivera', im: null },
      { k: 'exp', label: 'Expiry', wide: false, ac: 'cc-exp', ph: 'MM/YY', im: 'numeric' },
      { k: 'cvc', label: 'CVC', wide: false, ac: 'cc-csc', ph: '123', im: 'numeric' }
    ];
    var boxRefs = {}, inputRefs = {}, errRefs = {};
    fields.forEach(function (f) {
      var wrap = document.createElement('div');
      wrap.className = 'lc-f' + (f.wide ? ' lc-wide' : '');
      var lab = document.createElement('label');
      lab.className = 'lc-l'; lab.textContent = f.label;
      lab.setAttribute('for', 'lc-' + f.k);
      var box = document.createElement('div');
      box.className = 'lc-box';
      var inp = document.createElement('input');
      inp.className = 'lc-in';
      inp.id = 'lc-' + f.k;
      inp.name = f.k;
      inp.autocomplete = f.ac;
      inp.placeholder = f.ph;
      if (f.im) inp.inputMode = f.im;
      var tag = null;
      if (f.k === 'number') {
        tag = document.createElement('span');
        tag.className = 'lc-tag';
        tag.setAttribute('data-on', 'false');
        box.appendChild(tag);
      }
      box.appendChild(inp);
      var err = document.createElement('span');
      err.className = 'lc-err';
      err.id = 'lc-' + f.k + '-err';
      wrap.appendChild(lab); wrap.appendChild(box); wrap.appendChild(err);
      form.appendChild(wrap);
      boxRefs[f.k] = box; inputRefs[f.k] = inp; errRefs[f.k] = err;
      if (tag) boxRefs.numberTag = tag;
    });

    var payWrap = document.createElement('div');
    payWrap.className = 'lc-f lc-wide';
    var payBtn = document.createElement('button');
    payBtn.type = 'submit';
    payBtn.className = 'lc-pay';
    payBtn.setAttribute('data-phase', 'edit');
    payBtn.innerHTML = '<span class="lc-pay-label">Pay ' + money + '</span>';
    payWrap.appendChild(payBtn);
    var declinedEl = document.createElement('span');
    declinedEl.className = 'lc-err';
    declinedEl.setAttribute('role', 'alert');
    declinedEl.style.textAlign = 'center';
    declinedEl.style.display = 'none';
    payWrap.appendChild(declinedEl);
    form.appendChild(payWrap);

    var foot = document.createElement('div');
    foot.className = 'lc-foot';
    foot.setAttribute('data-ok', 'false');
    foot.innerHTML = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="9" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg><span>Demo checkout · no real payment</span>';
    panel.appendChild(foot);

    /* ---- state ---- */
    var state = {
      num: '', name: '', exp: '', cvc: '',
      focus: 'number', phase: 'edit', errors: {}, declined: '',
      brand: brandOf(''), flipped: false
    };

    /* ---- panel water (drop follows focused field) ---- */
    var wst = {
      a: mkBox(), b: mkBox(), lead: 0, lagUntil: 0, sats: [], rips: [],
      mouse: { x: 0, y: 0, s: 0, on: false }, blue: 0, blueT: 0,
      moving: false, split: false, ready: false,
      w: 0, h: 0, ch: 0, visible: true, reduce: false, raf: 0, last: 0, time: 0, glc: null
    };
    wst.reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    wst.glc = initPanelGL(waterCanvas);
    if (!wst.glc) root.setAttribute('data-gl', 'off'); else root.setAttribute('data-gl', 'on');
    waterCanvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); wst.glc = null; root.setAttribute('data-gl', 'off'); });

    function getTarget() {
      var pr = panel.getBoundingClientRect();
      function rel(el, r, grow) {
        if (!el) return null;
        var b = el.getBoundingClientRect();
        var h = b.height / 2 + (grow || 0);
        return { x: PAD + b.left - pr.left + b.width / 2, y: PAD + b.top - pr.top + b.height / 2, w: b.width / 2 + (grow || 0), h: h, r: r === 'pill' ? h : r };
      }
      if (state.phase === 'processing' || state.phase === 'success') {
        var b = payBtn.getBoundingClientRect();
        var hh = b.height / 2;
        if (state.phase === 'success') {
          var rr = hh * 0.92;
          return { x: PAD + b.left - pr.left + b.width / 2, y: PAD + b.top - pr.top + hh, w: rr, h: rr, r: rr };
        }
        var p = prog.p;
        var w = Math.max(hh, (b.width / 2) * p);
        return { x: PAD + b.left - pr.left + w, y: PAD + b.top - pr.top + hh, w: w, h: hh, r: hh };
      }
      return rel(boxRefs[state.focus] || boxRefs.number, 14, 2);
    }

    function waterDraw() {
      var g = wst.glc;
      if (!g) return;
      var head = wst.lead === 0 ? wst.a : wst.b, tail = wst.lead === 0 ? wst.b : wst.a;
      var gap = Math.hypot(head.x - tail.x, head.y - tail.y) - (Math.min(head.w, head.h) + Math.min(tail.w, tail.h));
      var thin = Math.max(0, Math.min(1, (gap + 40) / 60));
      var T = getTarget();
      var R0 = T ? T.r : 14;
      function shape(B, k) {
        var w = B.w * (1 - k * thin), h = B.h * (1 - k * 0.4 * thin);
        return { w: w, h: h, r: Math.max(0, Math.min(R0 + (Math.min(w, h) - R0) * thin, w, h)) };
      }
      var hs = shape(head, 0.25), ts = shape(tail, 0.55);
      var c = g.gl, u = g.u;
      var dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      c.viewport(0, 0, c.drawingBufferWidth, c.drawingBufferHeight);
      c.uniform2f(u.uRes, wst.w + PAD * 2, wst.ch);
      c.uniform1f(u.uDpr, dpr);
      c.uniform1f(u.uTime, wst.time);
      c.uniform4f(u.uCard, PAD, PAD, wst.w, wst.h);
      c.uniform1f(u.uCardR, 28);
      function on(B) { return B.w > 1 && B.h > 1; }
      c.uniform4fv(u.uBox, new Float32Array([head.x, head.y, on(hs) ? hs.w : 0, hs.h, tail.x, tail.y, on(ts) ? ts.w : 0, ts.h]));
      c.uniform1fv(u.uBoxR, new Float32Array([hs.r, ts.r]));
      var sats = new Float32Array(16);
      wst.sats.slice(0, 4).forEach(function (d, i) { sats.set([d.x, d.y, d.r, 0], i * 4); });
      c.uniform4fv(u.uSat, sats);
      var rips = new Float32Array(24);
      wst.rips.slice(-6).forEach(function (p, i) { rips.set([p.x, p.y, p.age, p.amp], i * 4); });
      c.uniform4fv(u.uRip, rips);
      c.uniform3f(u.uMouse, wst.mouse.x, wst.mouse.y, wst.mouse.s);
      c.uniform3f(u.uFront, head.x + head.w, wst.reduce ? 0 : Math.min(Math.abs(head.vw) * 0.01, 3.5), 0);
      c.uniform1f(u.uDark, cfg.tone === 'dark' ? 1 : 0);
      c.uniform1f(u.uAmb, wst.reduce ? 0 : 1);
      c.uniform1f(u.uBlue, wst.blue);
      c.clearColor(0, 0, 0, 0);
      c.clear(c.COLOR_BUFFER_BIT);
      c.drawArrays(c.TRIANGLES, 0, 3);
    }

    function waterStep(dt, now) {
      wst.time += dt;
      var T = getTarget();
      var still = true;
      wst.blue += (wst.blueT - wst.blue) * Math.min(1, dt * 5);
      if (Math.abs(wst.blueT - wst.blue) > 0.01) still = false;
      if (T) {
        if (!wst.ready) {
          ['a','b'].forEach(function (k) { wst[k].x = T.x; wst[k].y = T.y; wst[k].w = T.w; wst[k].h = T.h; wst[k].vx = wst[k].vy = wst[k].vw = wst[k].vh = 0; });
          wst.ready = true;
        }
        var bodies = [wst.a, wst.b];
        if (wst.reduce) {
          bodies.forEach(function (B) { B.x = T.x; B.y = T.y; B.w = T.w; B.h = T.h; B.vx = B.vy = B.vw = B.vh = 0; });
          wst.sats = [];
        } else {
          bodies.forEach(function (B, i) {
            var lead = i === wst.lead;
            var k = lead ? 210 : 60, cc = lead ? 25 : 13;
            var f = (!lead && now < wst.lagUntil) ? 0.04 : 1;
            B.vx += (k * (T.x - B.x) - cc * B.vx) * dt * f;
            B.vy += (k * (T.y - B.y) - cc * B.vy) * dt * f;
            B.vw += (k * (T.w - B.w) - cc * B.vw) * dt * f;
            B.vh += (k * (T.h - B.h) - cc * B.vh) * dt * f;
            B.x += B.vx * dt; B.y += B.vy * dt; B.w = Math.max(0, B.w + B.vw * dt); B.h = Math.max(0, B.h + B.vh * dt);
            if (Math.abs(T.x - B.x) + Math.abs(T.y - B.y) + Math.abs(T.w - B.w) + Math.abs(T.h - B.h) > 0.6 || Math.abs(B.vx) + Math.abs(B.vy) + Math.abs(B.vw) > 4) still = false;
          });
          var head = bodies[wst.lead], tail = bodies[1 - wst.lead];
          var dist = Math.hypot(head.x - tail.x, head.y - tail.y);
          if (!wst.split && wst.moving && dist > Math.min(head.w, head.h) + Math.min(tail.w, tail.h) + 6) {
            wst.split = true;
            [0.3, 0.55, 0.8].forEach(function (t, j) {
              wst.sats.push({
                x: tail.x + (head.x - tail.x) * t + (Math.random() - 0.5) * 20,
                y: tail.y + (head.y - tail.y) * t + (Math.random() - 0.5) * 10,
                vx: (head.vx + tail.vx) * 0.3, vy: (head.vy + tail.vy) * 0.3,
                r: 7.5 - j * 1.2 + Math.random() * 1.5, k: 60 + Math.random() * 70
              });
            });
          }
          wst.sats = wst.sats.filter(function (d) {
            d.vx += (d.k * (head.x - d.x) - 9 * d.vx) * dt;
            d.vy += (d.k * (head.y - d.y) - 9 * d.vy) * dt;
            d.x += d.vx * dt; d.y += d.vy * dt;
            if (Math.abs(head.x - d.x) < head.w * 0.8 && Math.abs(head.y - d.y) < head.h * 0.9) d.r -= dt * 30;
            return d.r > 0.6;
          });
          if (wst.sats.length) still = false;
        }
        if (wst.moving && still) {
          wst.moving = false;
          if (!wst.reduce) wst.rips.push({ x: T.x, y: T.y, age: 0, amp: wst.split ? 1 : 0.5 });
        }
      }
      wst.rips.forEach(function (p) { p.age += dt; });
      wst.rips = wst.rips.filter(function (p) { return p.age < 2.4; });
      wst.mouse.s += ((wst.mouse.on ? 1 : 0) - wst.mouse.s) * Math.min(1, dt * 7);
    }

    function waterLoop() {
      if (wst.raf) return;
      wst.last = performance.now();
      function tick(now) {
        var dt = Math.min((now - wst.last) / 1000, 1 / 30);
        wst.last = now;
        waterStep(dt, now);
        waterDraw();
        var busy = wst.moving || wst.rips.length || wst.sats.length || wst.mouse.s > 0.01;
        if (wst.visible && (!wst.reduce || busy)) wst.raf = requestAnimationFrame(tick);
        else wst.raf = 0;
      }
      wst.raf = requestAnimationFrame(tick);
    }

    function waterResize() {
      wst.w = panel.offsetWidth;
      wst.h = panel.offsetHeight;
      var cv = waterCanvas;
      var dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      var W = wst.w + PAD * 2;
      var Hc = Math.ceil((wst.h + PAD * 2) / 96) * 96;
      if (Hc !== wst.ch || cv.width !== Math.round(W * dpr)) {
        wst.ch = Hc;
        cv.width = Math.round(W * dpr); cv.height = Math.round(Hc * dpr);
        cv.style.width = W + 'px'; cv.style.height = Hc + 'px';
      }
      waterLoop();
    }

    function waterFlow(lag) {
      var T = getTarget();
      if (T) {
        wst.lead = Math.hypot(T.x - wst.a.x, T.y - wst.a.y) <= Math.hypot(T.x - wst.b.x, T.y - wst.b.y) ? 0 : 1;
      }
      wst.lagUntil = performance.now() + (lag || 90);
      wst.moving = true;
      wst.split = false;
      waterLoop();
    }
    function waterRipple(x, y, amp) {
      if (wst.reduce) return;
      wst.rips.push({ x: x, y: y, age: 0, amp: amp });
      waterLoop();
    }
    function waterShake() {
      if (wst.reduce) return;
      var head = wst.lead === 0 ? wst.a : wst.b;
      head.vx += 420; head.vw -= 160;
      wst.moving = true;
      waterLoop();
    }
    function waterSetBlue(v) { wst.blueT = v; waterLoop(); }
    function waterPointer(x, y, on) {
      wst.mouse.x = x; wst.mouse.y = y; wst.mouse.on = on;
      waterLoop();
    }

    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (en) { wst.visible = en[0].isIntersecting; if (wst.visible) waterLoop(); });
      io.observe(panel);
    }
    if ('ResizeObserver' in window) {
      var ro = new ResizeObserver(waterResize);
      ro.observe(panel);
    }
    waterResize();

    /* panel pointer events */
    panel.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      var pr = panel.getBoundingClientRect();
      waterPointer(e.clientX - pr.left + PAD, e.clientY - pr.top + PAD, true);
    });
    panel.addEventListener('pointerleave', function () { waterPointer(0, 0, false); });
    panel.addEventListener('pointerdown', function (e) {
      var pr = panel.getBoundingClientRect();
      waterRipple(e.clientX - pr.left + PAD, e.clientY - pr.top + PAD, 0.6);
    });

    /* ---- input handlers ---- */
    var lastBrand = '';
    function refreshCard() {
      card.opts.number = state.num ? group(state.num, state.brand, '•') : '•••• •••• •••• ••••';
      card.opts.name = state.name || 'Your name';
      card.opts.expiry = state.exp || 'MM/YY';
      card.opts.cvc = state.cvc || '•'.repeat(state.brand.cvc);
      card.opts.brand = state.brand.name;
      card.opts.level = state.phase === 'processing' ? 0.9 : 0.42;
      card.opts.bubbles = state.phase === 'processing';
      card.opts.success = state.phase === 'success';
      card.update();
      card.loop();
      if (state.brand.name && state.brand.name !== lastBrand) { card.splash(undefined, 1); lastBrand = state.brand.name; }
    }

    inputRefs.number.addEventListener('input', function () {
      var d = this.value.replace(/\D/g, '');
      var b = brandOf(d);
      state.num = d.slice(0, maxLen(b));
      state.brand = b;
      this.value = state.num ? group(state.num, b) : '';
      state.errors.number = '';
      errRefs.number.textContent = '';
      boxRefs.number.setAttribute('data-invalid', 'false');
      if (boxRefs.numberTag) {
        boxRefs.numberTag.textContent = b.name;
        boxRefs.numberTag.setAttribute('data-on', b.name ? 'true' : 'false');
      }
      card.setTheme(b.theme);
      refreshCard();
    });
    inputRefs.name.addEventListener('input', function () {
      state.name = this.value.slice(0, 26);
      state.errors.name = '';
      errRefs.name.textContent = '';
      boxRefs.name.setAttribute('data-invalid', 'false');
      refreshCard();
    });
    inputRefs.exp.addEventListener('input', function () {
      var v = this.value.replace(/\D/g, '').slice(0, 4);
      var deleting = this.value.length < (state.exp || '').length + 1 && v.length <= (state.exp.replace(/\D/g, '') || '').length;
      if (v.length === 1 && +v > 1) v = '0' + v;
      var out = (v.length > 2 || (v.length === 2 && !deleting)) ? v.slice(0, 2) + '/' + v.slice(2) : v;
      state.exp = out;
      this.value = out;
      state.errors.exp = '';
      errRefs.exp.textContent = '';
      boxRefs.exp.setAttribute('data-invalid', 'false');
      refreshCard();
    });
    inputRefs.cvc.addEventListener('input', function () {
      state.cvc = this.value.replace(/\D/g, '').slice(0, state.brand.cvc);
      this.value = state.cvc;
      state.errors.cvc = '';
      errRefs.cvc.textContent = '';
      boxRefs.cvc.setAttribute('data-invalid', 'false');
      refreshCard();
    });

    fields.forEach(function (f) {
      inputRefs[f.k].addEventListener('focus', function () {
        state.focus = f.k;
        state.flipped = f.k === 'cvc';
        card.setFlipped(state.flipped);
        waterFlow(90);
      });
      inputRefs[f.k].addEventListener('blur', function () {
        if (f.k === 'cvc') { state.flipped = false; card.setFlipped(false); }
      });
    });

    /* ---- pay flow ---- */
    var prog = { p: 0, raf: 0 };
    var resetTimer = null;

    function runProgress(to, ms, done) {
      cancelAnimationFrame(prog.raf);
      var from = prog.p, t0 = performance.now();
      function tick(now) {
        var t = Math.min(1, (now - t0) / ms);
        var e = 1 - Math.pow(1 - t, 3);
        prog.p = from + (to - from) * e;
        waterLoop();
        if (t < 1) prog.raf = requestAnimationFrame(tick);
        else { prog.raf = 0; if (done) done(); }
      }
      prog.raf = requestAnimationFrame(tick);
    }

    function setPhase(ph) {
      state.phase = ph;
      payBtn.setAttribute('data-phase', ph);
      payBtn.setAttribute('aria-busy', ph === 'processing' ? 'true' : 'false');
      var busy = ph === 'processing' || ph === 'success';
      fields.forEach(function (f) { inputRefs[f.k].disabled = busy; });
      foot.setAttribute('data-ok', ph === 'success' ? 'true' : 'false');
      if (ph === 'processing') {
        payBtn.innerHTML = '<span class="lc-pay-label">Processing<span class="lc-dots" aria-hidden="true"><i></i><i></i><i></i></span></span>';
        status.textContent = 'Processing payment';
      } else if (ph === 'success') {
        payBtn.innerHTML = '<span class="lc-pay-label"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path class="lc-check" d="m5.5 12.5 4.2 4.2L18.5 7.8"/></svg></span>';
        status.textContent = 'Payment of ' + money + ' complete';
        foot.innerHTML = '<span class="lc-ok-ico"><svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="m5.5 12.5 4.2 4.2L18.5 7.8"/></svg></span><span>Paid ' + money + ' to ' + cfg.merchant + '</span>';
      } else {
        payBtn.innerHTML = '<span class="lc-pay-label">Pay ' + money + '</span>';
        status.textContent = state.declined || '';
        foot.innerHTML = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="9" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg><span>Demo checkout · no real payment</span>';
      }
      refreshCard();
      waterFlow(ph === 'processing' ? 140 : 90);
    }

    function validate() {
      var e = {};
      if (!luhn(state.num) || state.num.length < maxLen(state.brand) - (state.brand.name === '' ? 3 : 0)) e.number = 'Check the card number';
      if (state.name.trim().length < 2) e.name = 'Add the name on the card';
      if (!expiryOk(state.exp)) e.exp = 'Invalid date';
      if (state.cvc.length !== state.brand.cvc) e.cvc = state.brand.cvc + ' digits';
      return e;
    }

    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      if (state.phase === 'processing' || state.phase === 'success') return;
      state.declined = '';
      declinedEl.style.display = 'none';
      declinedEl.textContent = '';
      var errs = validate();
      state.errors = errs;
      var first = ['number', 'name', 'exp', 'cvc'].filter(function (k) { return errs[k]; })[0];
      if (first) {
        fields.forEach(function (f) {
          var bad = !!errs[f.k];
          boxRefs[f.k].setAttribute('data-invalid', bad ? 'true' : 'false');
          errRefs[f.k].textContent = errs[f.k] || '';
        });
        state.focus = first;
        inputRefs[first].focus();
        setTimeout(waterShake, 60);
        return;
      }
      if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
      state.flipped = false;
      card.setFlipped(false);
      prog.p = 0;
      setPhase('processing');
      waterSetBlue(1);
      runProgress(0.88, 1500);
      var started = performance.now();
      // demo: simulate async payment (~1.5s), always succeeds
      setTimeout(function () {
        var wait = Math.max(0, 1150 - (performance.now() - started));
        setTimeout(function () {
          runProgress(1, 260, function () {
            setPhase('success');
            var b = payBtn.getBoundingClientRect(), pr = panel.getBoundingClientRect();
            waterRipple(PAD + b.left - pr.left + b.width / 2, PAD + b.top - pr.top + b.height / 2, 1.6);
            card.splash(undefined, 1.4);
            if (navigator.vibrate) { try { navigator.vibrate(12); } catch (e) {} }
            if (cfg.resetAfter > 0) {
              resetTimer = setTimeout(function () {
                setPhase('edit');
                waterSetBlue(0);
                prog.p = 0;
              }, cfg.resetAfter);
            }
          });
        }, wait);
      }, 1500);
    });

    /* initial draw */
    refreshCard();
    waterLoop();
  }

  /* ===================== init ===================== */
  function init() {
    document.querySelectorAll('.liquid-checkout').forEach(function (el) {
      if (el._lcInit) return;
      el._lcInit = true;
      new LiquidCheckout(el);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
