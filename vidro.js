/* Capa: logo da Z4 Assessoria em vidro fosco 3D, desenhada ao vivo (WebGL2, sem bibliotecas).
   A forma vem do próprio arquivo da logo. Sem WebGL2, fica a logo branca normal. */
(function () {
  // ajustes fáceis
  var EMPURRAO = 1;     // força com que a logo se afasta do mouse
  var BALANCO = 1;      // movimento suave em repouso
  var TAMANHO = 0.80;   // largura da logo em relação à área

  var el = document.getElementById('vidro');
  if (!el) return;
  // só na versão de computador: no celular a logo 3D não existe nem é carregada
  var celular = matchMedia('(max-width: 899.98px), (pointer: coarse) and (max-height: 500px)');
  if (celular.matches) {
    celular.addEventListener('change', function (e) { if (!e.matches && !el.classList.contains('pronto')) iniciar(); }, { once: true });
    return;
  }
  iniciar();
  function iniciar() {
  var img = el.querySelector('img'), cv = document.createElement('canvas');
  var gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!gl) return;
  var reduzido = matchMedia('(prefers-reduced-motion: reduce)').matches;

  var vs = '#version 300 es\nin vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  var fs = `#version 300 es
precision highp float;
uniform sampler2D S;            // distâncias: r=Z  g=4  b=ASSESSORIA
uniform vec2 R,E;               // tela, meia largura/altura do campo
uniform float T,V;              // tempo, meia largura do mundo visível
uniform mat3 M;                 // rotação da logo
uniform vec3 D,Pz,P,Q;          // posição, recuo de cada peça, mouse (x,y,força), onda (x,y,idade)
out vec4 O;
const float CAM=5.2,B=.034;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+1.),f.x),f.y);}
float ext(float d,float z,float h,float b){vec2 w=vec2(d+b,abs(z)-h+b);return min(max(w.x,w.y),0.)+length(max(w,0.))-b;}
float map(vec3 p){
 vec2 q=clamp(p.xy,-E,E);float fora=length(p.xy-q);
 vec3 s=texture(S,vec2(q.x,-q.y)/E*.5+.5).rgb+fora;
 return min(min(ext(s.r,p.z-Pz.x,.135,B),ext(s.g,p.z-Pz.y,.135,B)),ext(s.b,p.z-Pz.z,.05,.012));}
vec3 nor(vec3 p,float e){vec2 k=vec2(1,-1);
 return normalize(k.xyy*map(p+k.xyy*e)+k.yyx*map(p+k.yyx*e)+k.yxy*map(p+k.yxy*e)+k.xxx*map(p+k.xxx*e));}
// luz macia retangular vista na direção d
float luz(vec3 d,vec3 c,vec3 u,float a,float b,float r){
 vec3 w=normalize(cross(c,u)),v=cross(w,c);float k=dot(d,c);if(k<=0.)return 0.;
 vec2 q=vec2(dot(d,w),dot(d,v))/k;
 return smoothstep(a+r,a-r,abs(q.x))*smoothstep(b+r,b-r,abs(q.y));}
// o mesmo ambiente de luz do site: violeta em cima à direita, índigo embaixo à esquerda
vec3 amb(vec3 d,float r){
 vec3 c=mix(vec3(.020,.006,.075),vec3(.075,.025,.21),smoothstep(-.7,.9,d.y));
 c+=vec3(.50,.20,1.05)*pow(max(dot(d,normalize(vec3(.75,.55,.25))),0.),3.)*1.05;
 c+=vec3(.22,.12,.95)*pow(max(dot(d,normalize(vec3(-.80,-.55,.15))),0.),3.)*.95;
 c+=vec3(.62,.35,1.)*pow(max(dot(d,normalize(vec3(.35,.25,-1.))),0.),4.)*.75;
 float o=T*.22;
 c+=vec3(1.,.97,1.)*luz(d,normalize(vec3(-.55+.12*sin(o),.75,.62)),vec3(0,0,1),.42,.13,.05+r)*2.3;
 c+=vec3(.80,.66,1.)*luz(d,normalize(vec3(.95,.10+.1*cos(o),.35)),vec3(0,1,0),.09,.95,.04+r)*2.1;
 c+=vec3(.52,.36,1.)*luz(d,normalize(vec3(-.95,-.05,.30)),vec3(0,1,0),.07,.8,.04+r)*1.6;
 c+=vec3(.95,.85,1.)*luz(d,normalize(vec3(.25,-.9,.45)),vec3(0,0,1),.6,.05,.04+r)*.8;
 return c;}
// luz por trás do vidro: orbe violeta que a logo refrata
vec3 fundo(vec2 q){
 vec2 a=q-vec2(.62+.10*sin(T*.31),.52+.08*cos(T*.27)),b=q+vec2(.72+.08*cos(T*.23),.55+.1*sin(T*.29));
 vec3 c=vec3(.050,.016,.155);
 c+=vec3(.56,.22,1.08)*exp(-dot(a,a)*1.9);
 c+=vec3(.24,.13,.98)*exp(-dot(b,b)*1.7);
 c+=vec3(.34,.17,.72)*exp(-dot(q,q)*1.1)*.35;
 return c;}
void main(){
 vec2 px=(gl_FragCoord.xy*2.-R)/R.x*V;float pix=2.*V/R.x;
 vec3 ro=vec3(0,0,CAM),rd=normalize(vec3(px,-CAM));
 mat3 I=transpose(M);vec3 o=I*(ro-D),d=I*rd;
 float raio=length(E)+.25,bq=dot(o,d),cq=dot(o,o)-raio*raio,ds=bq*bq-cq;
 if(ds<0.){O=vec4(0);return;}
 // só percorre a fatia onde a logo existe
 float zt=.26,t0=(sign(-d.z)*zt-o.z)/d.z,t1=(-sign(-d.z)*zt-o.z)/d.z,t=max(t0,0.),mr=1e3,mt=t;bool ok=false;
 for(int i=0;i<56;i++){float m=map(o+d*t);float q=m/(pix*t/CAM);if(q<mr){mr=q;mt=t;}
  if(m<.0009){ok=true;break;}t+=m*.92;if(t>t1)break;}
 float cob=1.;if(!ok){cob=clamp(1.-mr,0.,1.);if(cob<=0.){O=vec4(0);return;}t=mt;}
 vec3 p=o+d*t,n=nor(p,p.y<-.52?.004:.007);
 vec3 sd=texture(S,vec2(p.x,-p.y)/E*.5+.5).rgb;float bd=max(-min(min(sd.r,sd.g),sd.b),0.); // distância até a borda
 // textura fosca: granulado muito fino
 vec2 g=p.xy*150.+p.z*90.;vec3 gr=vec3(vn(g),vn(g+17.),vn(g+41.))-.5;
 // superfície levemente abaulada: os reflexos correm pela face quando a logo se mexe
 vec3 nf=normalize(n+gr*.007+vec3(p.x*.20,p.y*.24,0.)*smoothstep(.6,1.,abs(n.z))*sign(n.z+.001));
 // onda de luz e ondulação depois do toque
 float rq=length(p.xy-Q.xy),fr=Q.z*1.75,on=exp(-pow((rq-fr)/.13,2.))*exp(-Q.z*1.9)*step(0.,Q.z);
 vec2 dirq=(p.xy-Q.xy)/(rq+.001);nf=normalize(nf+vec3(dirq,0.)*on*.38);
 vec3 N=M*nf,W=rd,Pw=M*p+D;
 float fres=.045+.955*pow(1.-max(dot(-W,N),0.),5.);
 vec3 refl=amb(reflect(W,N),.13);
 // refração: atravessa o vidro até a outra face
 vec3 di=refract(d,nf,1./1.46);if(dot(di,di)<.1)di=d;
 float s=.03;for(int i=0;i<22;i++){float m=-map(p+di*s);if(m<.0012)break;s+=max(m,.004);if(s>1.4)break;}
 vec3 p2=p+di*s,n2=-nor(p2,.005);n2=normalize(n2+gr*.02);
 vec3 r1=refract(di,n2,1.44),r2=refract(di,n2,1.47),r3=refract(di,n2,1.50);vec3 tir=reflect(di,n2);
 if(dot(r1,r1)<.1)r1=tir;if(dot(r2,r2)<.1)r2=tir;if(dot(r3,r3)<.1)r3=tir;
 vec3 p3=M*p2+D;r1=M*r1;r2=M*r2;r3=M*r3;
 #define ATRAS(r) (r.z<-.12?fundo(p3.xy+r.xy/-r.z*.85):amb(r,.16))
 vec3 tr=vec3(ATRAS(r1).r,ATRAS(r2).g,ATRAS(r3).b);
 // corpo do vidro: absorve um pouco e espalha luz (fosco)
 tr*=exp(-s*vec3(.95,1.5,.35));
 float cima=.5+.5*dot(N,normalize(vec3(-.45,.75,.55)));
 float face=smoothstep(.75,.99,abs(nf.z)),esp=1.-exp(-s*5.);
 float txtm=step(p.y,-.52);
 float grad=smoothstep(-.75,.8,Pw.y*.75-Pw.x*.45);
 vec3 leite=mix(vec3(.33,.17,.80),vec3(.90,.84,1.),grad*.75+.25*cima)*mix(.34,.70,grad);
 vec3 c=tr*mix(.40,.36,grad)+leite*mix(.45,1.,esp)*.25;
 // laterais mais fundas, para dar volume
 float lat=1.-smoothstep(.10,.60,abs(n.z));
 c=mix(c,tr*.75+vec3(.12,.045,.34)+refl*.35,lat*.80);
 // luz presa dentro do vidro, perto da borda
 c+=vec3(.66,.46,1.)*exp(-bd*19.)*face*.50;
 // reflexos largos e difusos (janela de luz), que correm quando a logo gira
 vec3 rv=reflect(W,N);float fa=rv.x*.80+rv.y*.60;
 float jan=smoothstep(-.06,.16,fa)*smoothstep(.48,.22,fa)+.45*smoothstep(-.42,-.27,fa)*smoothstep(-.08,-.22,fa);
 c+=vec3(.80,.72,1.)*jan*face*.40*(1.-txtm);
 // faixa de brilho que atravessa a face
 float fx=dot(reflect(W,N),normalize(vec3(-.35,.62,.70)));
 c+=vec3(1.,.96,1.)*face*(pow(max(fx,0.),26.)*.34+pow(max(fx,0.),6.)*.10);
 // letras de ASSESSORIA mais leitosas, para ler bem
 float txt=step(p.y,-.52);c=mix(c,vec3(.88,.83,1.)*mix(.72,1.02,cima),txt*.70);
 c=mix(c,refl,clamp(fres*1.15,0.,1.));
 c+=refl*.10*face;
 // aresta polida: contorno claro que desenha a logo
 float ar=1.-smoothstep(.0,.75,abs(abs(nf.z)-.62));
 c+=ar*(vec3(.80,.68,1.)*.40+amb(reflect(W,N),.05)*.55);
 // luz do mouse passando por dentro do vidro
 vec2 mq=Pw.xy-P.xy;float ml=exp(-dot(mq,mq)*5.5)*P.z;
 c+=vec3(.62,.38,1.)*ml*(.34+.5*ar)+vec3(1.,.95,1.)*exp(-dot(mq,mq)*26.)*P.z*.16;
 c+=vec3(.72,.52,1.)*on*(.42+.6*ar);
 c+=(h21(gl_FragCoord.xy+fract(T))-.5)*.022;
 c=c/(1.+max(max(c.r,c.g),c.b)*.16)*1.12;
 float op=mix(1.,.80,face*(1.-txtm)*smoothstep(.0,.10,bd));
 O=vec4(clamp(c,0.,1.)*cob,cob*op);
}`;

  function compilar(tipo, src) {
    var s = gl.createShader(tipo); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }

  /* ---- forma da logo: campo de distância feito a partir do SVG ---- */
  var LARG = 1024, MARGEM = 60, ESC = 295; // 295 unidades do SVG = 1 unidade no mundo
  var CW = 590 + MARGEM * 2, CH = 478 + MARGEM * 2, ALT = Math.round(LARG * CH / CW);
  function edt(f, n, m) { // distância euclidiana exata (Felzenszwalb)
    var L = Math.max(n, m), d = new Float32Array(L), g = new Float32Array(L), v = new Int32Array(L), z = new Float32Array(L + 1);
    function linha(q0, passo, len) {
      var k = 0, q; v[0] = 0; z[0] = -1e20; z[1] = 1e20;
      for (q = 0; q < len; q++) g[q] = f[q0 + q * passo];
      for (q = 1; q < len; q++) {
        var s;
        do { var r = v[k]; s = (g[q] - g[r] + q * q - r * r) / (q - r) / 2; } while (s <= z[k] && --k > -1);
        k++; v[k] = q; z[k] = s; z[k + 1] = 1e20;
      }
      for (q = 0, k = 0; q < len; q++) { while (z[k + 1] < q) k++; var w = q - v[k]; d[q] = w * w + g[v[k]]; }
      for (q = 0; q < len; q++) f[q0 + q * passo] = d[q];
    }
    for (var x = 0; x < n; x++) linha(x, n, m);
    for (var y = 0; y < m; y++) linha(y * n, 1, n);
  }
  function campo(caminho) {
    var c = document.createElement('canvas'); c.width = LARG; c.height = ALT;
    var x = c.getContext('2d', { willReadFrequently: true }), k = LARG / CW, i;
    x.setTransform(k, 0, 0, k, MARGEM * k, MARGEM * k); x.fill(new Path2D(caminho), 'evenodd');
    var a = x.getImageData(0, 0, LARG, ALT).data, n = LARG * ALT, fo = new Float32Array(n), de = new Float32Array(n), r = new Float32Array(n);
    for (i = 0; i < n; i++) {
      var v = a[i * 4 + 3] / 255;
      fo[i] = v >= 1 ? 0 : v <= 0 ? 1e20 : Math.pow(Math.max(0, 0.5 - v), 2);
      de[i] = v <= 0 ? 0 : v >= 1 ? 1e20 : Math.pow(Math.max(0, v - 0.5), 2);
    }
    edt(fo, LARG, ALT); edt(de, LARG, ALT);
    for (i = 0; i < n; i++) r[i] = (Math.sqrt(fo[i]) - Math.sqrt(de[i])) / k / ESC;
    // suaviza de leve: tira o serrilhado do contorno sem mudar o desenho
    var t = new Float32Array(n), passo = caminho.length > 1500 ? 1 : 3;
    for (var v2 = 0; v2 < passo; v2++) {
      for (i = 2; i < n - 2; i++) t[i] = (r[i - 2] + 4 * r[i - 1] + 6 * r[i] + 4 * r[i + 1] + r[i + 2]) / 16;
      for (i = 2 * LARG; i < n - 2 * LARG; i++) r[i] = (t[i - 2 * LARG] + 4 * t[i - LARG] + 6 * t[i] + 4 * t[i + LARG] + t[i + 2 * LARG]) / 16;
    }
    return r;
  }

  var u = {}, pronto = false, escala = Math.min(devicePixelRatio || 1, 2) * (innerWidth < 900 ? 0.8 : 1);
  if ((devicePixelRatio || 1) < 1.5) escala = 1.9; // telas comuns: desenha maior e suaviza
  function preparar(texto) {
    var svg = new DOMParser().parseFromString(texto, 'image/svg+xml');
    var cs = ['.z', '.quatro', '.assessoria'].map(function (k) { return campo(svg.querySelector(k).getAttribute('d')); });
    var n = LARG * ALT, dados = new Float32Array(n * 4);
    for (var i = 0; i < n; i++) { dados[i * 4] = cs[0][i]; dados[i * 4 + 1] = cs[1][i]; dados[i * 4 + 2] = cs[2][i]; }
    var pr = gl.createProgram();
    gl.attachShader(pr, compilar(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, compilar(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error('link');
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var l = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, LARG, ALT, 0, gl.RGBA, gl.FLOAT, dados);
    [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(function (p) { gl.texParameteri(gl.TEXTURE_2D, p[0], p[1]); });
    ['R', 'E', 'T', 'V', 'M', 'D', 'Pz', 'P', 'Q'].forEach(function (k) { u[k] = gl.getUniformLocation(pr, k); });
    gl.uniform2f(u.E, CW / ESC / 2, CH / ESC / 2);
    el.appendChild(cv); pronto = true; medir(); el.classList.add('pronto'); ligar();
  }

  /* ---- movimento ---- */
  function mola(k, c) { return { x: 0, v: 0, k: k, c: c }; }
  function andar(m, alvo, dt) { m.v += ((alvo - m.x) * m.k - m.v * m.c) * dt; m.x += m.v * dt; }
  var X = mola(62, 6.2), Y = mola(62, 6.2), Z = mola(80, 8), RX = mola(58, 5.4), RY = mola(58, 5.4), RZ = mola(50, 5.5);
  var PZ = [mola(95, 7), mola(95, 7), mola(95, 7)], CENTROS = [[-0.42, 0.18], [0.36, 0.18], [0, -0.72]];
  var L = mola(40, 12), tempo = 0, V = 1.3 / TAMANHO, larg = 1;
  var mx = 0, my = 0, tem = false, ux = 0, uy = 0, vx = 0, vy = 0, dentro = false, onda = [0, 0, -1];

  function apontar(e, novo) {
    var r = cv.getBoundingClientRect(); if (!r.width) return;
    var x = ((e.clientX - r.left) / r.width * 2 - 1) * V, y = -((e.clientY - r.top) / r.height * 2 - 1) * V * r.height / r.width;
    if (tem && !novo) { vx = vx * 0.5 + (x - mx) * 0.5; vy = vy * 0.5 + (y - my) * 0.5; }
    var vm = Math.hypot(vx, vy); if (vm > 0.16) { vx *= 0.16 / vm; vy *= 0.16 / vm; } // movimento brusco não exagera
    mx = x; my = y; tem = true;
  }
  function soltar() { tem = false; vx = vy = 0; }
  addEventListener('pointermove', function (e) { apontar(e); }, { passive: true });
  addEventListener('pointerdown', function (e) { apontar(e, true); dentro = false; }, { passive: true });
  addEventListener('pointerup', function (e) { if (e.pointerType !== 'mouse') setTimeout(soltar, 160); }, { passive: true });
  addEventListener('pointercancel', soltar, { passive: true });
  document.documentElement.addEventListener('pointerleave', soltar);

  function suave(a, b, x) { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }
  function mover(dt) {
    var f = 0, dx = 0, dy = 0;
    if (tem) {
      // distância do mouse até a caixa da logo (0 = em cima dela)
      var lx = mx - X.x, ly = my - Y.x, bx = Math.max(0, Math.abs(lx) - 0.95), by = Math.max(0, Math.abs(ly) - 0.76);
      f = 1 - suave(0, 0.42, Math.hypot(bx, by));
      var c = Math.hypot(lx, ly); dx = -lx / (c + 0.22); dy = -ly / (c + 0.22);
      if (f > 0.9 && !dentro) { dentro = true; onda = [lx, ly, 0]; }
      if (f < 0.3) dentro = false;
      var g = f * EMPURRAO;
      // foge do mouse, recua do lado tocado e leva um impulso conforme a velocidade
      X.v += vx * g * 2; Y.v += vy * g * 2; RY.v += vx * g * 3.6; RX.v += -vy * g * 3.6; RZ.v += (lx * vy - ly * vx) * g * 2.2;
      vx *= 0.8; vy *= 0.8;
      andar(X, dx * g * 0.17, dt); andar(Y, dy * g * 0.15, dt); andar(Z, -g * 0.22, dt);
      andar(RY, Math.max(-1, Math.min(1, lx)) * g * 0.46, dt); andar(RX, -Math.max(-1, Math.min(1, ly / 0.8)) * g * 0.38, dt);
      PZ.forEach(function (m, i) { var q = Math.hypot(lx - CENTROS[i][0], ly - CENTROS[i][1]); andar(m, -g * 0.085 * Math.exp(-q * q * 3.2), dt); });
      ux += (mx - ux) * Math.min(1, dt * 14); uy += (my - uy) * Math.min(1, dt * 14);
    } else {
      [X, Y, Z, RX, RY].concat(PZ).forEach(function (m) { andar(m, 0, dt); }); dentro = false;
    }
    andar(RZ, 0, dt); andar(L, f, dt);
    if (onda[2] >= 0) { onda[2] += dt; if (onda[2] > 2.6) onda[2] = -1; }
  }
  function limite(v, m) { return m * Math.tanh(v / m); } // giro máximo, com freio suave: a logo continua legível
  function desenhar() {
    if (!pronto) return;
    var b = BALANCO, ry = limite(RY.x, 0.62) + b * (-0.20 + 0.17 * Math.sin(tempo * 0.52)), rx = limite(RX.x, 0.5) + b * (0.07 + 0.06 * Math.sin(tempo * 0.71 + 1)), rz = limite(RZ.x, 0.12) + b * 0.012 * Math.sin(tempo * 0.4);
    var cy = Math.cos(ry), sy = Math.sin(ry), cx = Math.cos(rx), sx = Math.sin(rx), cz = Math.cos(rz), sz = Math.sin(rz);
    // Rx * Ry * Rz, por colunas
    gl.uniformMatrix3fv(u.M, false, [cy * cz, cx * sz + sx * sy * cz, sx * sz - cx * sy * cz, -cy * sz, cx * cz - sx * sy * sz, sx * cz + cx * sy * sz, sy, -sx * cy, cx * cy]);
    gl.uniform2f(u.R, cv.width, cv.height); gl.uniform1f(u.V, V); gl.uniform1f(u.T, tempo + 4);
    gl.uniform3f(u.D, limite(X.x, 0.24), limite(Y.x, 0.2) + b * 0.022 * Math.sin(tempo * 0.9), Z.x);
    gl.uniform3f(u.Pz, PZ[0].x, PZ[1].x, PZ[2].x);
    gl.uniform3f(u.P, ux, uy, Math.max(0, L.x)); gl.uniform3f(u.Q, onda[0], onda[1], onda[2]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function medir() {
    if (!pronto) return;
    larg = cv.clientWidth; cv.width = Math.round(larg * escala); cv.height = Math.round(cv.clientHeight * escala);
    gl.viewport(0, 0, cv.width, cv.height); desenhar();
  }

  var visivel = true, rodando = false, antes = 0, lentos = 0, contados = 0;
  function passo(t) {
    if (!visivel || document.hidden) { rodando = false; return; }
    var bruto = (t - antes) / 1000 || 0.016, dt = Math.min(0.04, bruto); antes = t; tempo += dt;
    for (var i = 0; i < 3; i++) mover(dt / 3);
    desenhar();
    // aparelho lento: baixa a resolução sozinho
    contados++; if (bruto > 0.024 && bruto < 0.3) lentos++;
    if (contados === 45) { if (lentos > 22 && escala > 0.65) { escala *= 0.78; medir(); } contados = lentos = 0; }
    requestAnimationFrame(passo);
  }
  function ligar() { if (pronto && !rodando && !reduzido && visivel && !document.hidden) { rodando = true; antes = performance.now(); requestAnimationFrame(passo); } }
  addEventListener('resize', medir);
  new IntersectionObserver(function (e) { visivel = e[0].isIntersecting; ligar(); }).observe(el);
  document.addEventListener('visibilitychange', ligar);
  cv.addEventListener('webglcontextlost', function () { pronto = false; el.classList.remove('pronto'); });

  fetch(img.src).then(function (r) { return r.text(); }).then(preparar).catch(function (e) { console.warn('vidro:', e.message); });
  }
})();
