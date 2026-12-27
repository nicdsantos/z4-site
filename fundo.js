/* Fundo de luz da Z4: um único fundo para a página inteira.
   Cada seção escolhe a sua posição de luz com data-luz="n" (índice de CENAS). */
(function () {
  // [luz violeta x,y] [luz índigo x,y] [tom vermelho 0..1]  (0,0 = canto superior esquerdo)
  var CENAS = [
    [0.95, 0.06, 0.05, 0.98, 0], // 0 abertura
    [0.05, 0.30, 0.98, 0.80, 0], // 1
    [0.90, 0.20, 0.10, 0.85, 0], // 2
    [0.12, 0.12, 0.90, 0.72, 0], // 3
    [0.98, 0.55, 0.00, 0.20, 0], // 4
    [0.20, 0.95, 0.80, 0.05, 0], // 5
    [0.82, 0.10, 0.10, 0.95, 1], // 6 branding (luz da marca do cliente)
    [0.50, 1.02, 0.50, -0.05, 0] // 7 encerramento
  ];
  var canvas = document.getElementById('fundo');
  var gl = canvas && canvas.getContext('webgl', { antialias: false, powerPreference: 'low-power' });
  var alvo = CENAS[0].slice(), atual = CENAS[0].slice();
  window.irPara = function (n) { alvo = CENAS[n] || CENAS[0]; if (parado) desenhar(0, true); };
  var parado = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!gl) { canvas && canvas.remove(); return; }

  var vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  var fs = [
    'precision mediump float;',
    'uniform vec2 R,A,B;uniform float T,V;',
    'float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}',
    'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);',
    ' return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}',
    'float fbm(vec2 p){return .6*n(p)+.3*n(p*2.03)+.1*n(p*4.01);}',
    'void main(){',
    ' vec2 uv=gl_FragCoord.xy/R;uv.y=1.-uv.y;float asp=R.x/R.y;',
    ' vec2 p=vec2(uv.x*asp,uv.y);float t=T*.045;',
    ' vec2 w=vec2(fbm(p*1.6+vec2(t,-t*.7)),fbm(p*1.6+vec2(4.2-t*.6,1.7+t)))-.5;',
    ' vec2 q=p+w*.75;',
    ' vec2 a=vec2(A.x*asp,A.y)+.07*vec2(sin(t*2.1),cos(t*1.7));',
    ' vec2 b=vec2(B.x*asp,B.y)+.08*vec2(cos(t*1.4),sin(t*1.9));',
    ' float s=max(.62,min(asp,1.1)*.72);',
    ' float la=exp(-pow(length((q-a)*vec2(1.,1.25))/(s*.62),2.));',
    ' float lb=exp(-pow(length((q-b)*vec2(1.25,.95))/(s*.6),2.));',
    // sombra macia cruzando o meio no ângulo da logo (38 graus)
    ' float d=dot(q-vec2(asp*.5,.5),vec2(.788,.616));',
    ' float sombra=1.-.62*exp(-d*d*14.);',
    ' vec3 noite=vec3(.027,.004,.102),funda=vec3(.263,.071,.624);',
    ' vec3 violeta=vec3(.478,.188,.973),indigo=vec3(.29,.125,.878);',
    ' vec3 verm=vec3(.66,.07,.19);',
    ' vec3 c=noite;',
    ' c=mix(c,funda,clamp((la+lb)*.85,0.,1.)*sombra*.8);',
    ' c=mix(c,violeta,pow(la,1.6)*sombra*.85);',
    ' c=mix(c,mix(indigo,verm,V),pow(lb,1.5)*sombra*.8);',
    ' c+=(h(gl_FragCoord.xy+fract(T))-.5)*.014;',
    ' gl_FragColor=vec4(c,1.);}'
  ].join('\n');

  function sh(tipo, src) {
    var s = gl.createShader(tipo); gl.shaderSource(s, src); gl.compileShader(s); return s;
  }
  var pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { canvas.remove(); return; }
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  var loc = gl.getAttribLocation(pr, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  var u = {};
  ['R', 'A', 'B', 'T', 'V'].forEach(function (k) { u[k] = gl.getUniformLocation(pr, k); });

  function tamanho() {
    canvas.width = Math.max(2, Math.round(innerWidth * 0.4));
    canvas.height = Math.max(2, Math.round(innerHeight * 0.4));
    gl.viewport(0, 0, canvas.width, canvas.height);
    if (parado) desenhar(0, true);
  }
  var antes = 0;
  function desenhar(ms, direto) {
    var k = direto ? 1 : Math.min(1, (ms - antes) / 420); antes = ms;
    for (var i = 0; i < 5; i++) atual[i] += (alvo[i] - atual[i]) * k;
    gl.uniform2f(u.R, canvas.width, canvas.height);
    gl.uniform2f(u.A, atual[0], atual[1]);
    gl.uniform2f(u.B, atual[2], atual[3]);
    gl.uniform1f(u.V, atual[4]);
    gl.uniform1f(u.T, parado ? 12 : ms / 1000 + 12);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  // a abertura usa este mesmo fundo: desenha um quadro com a luz pedida e devolve a tela
  window.fundoZ4 = function (ax, ay, bx, by, adianta) {
    gl.uniform2f(u.R, canvas.width, canvas.height);
    gl.uniform2f(u.A, ax, ay); gl.uniform2f(u.B, bx, by); gl.uniform1f(u.V, 0);
    gl.uniform1f(u.T, antes / 1000 + 12 + adianta);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    return canvas;
  };
  addEventListener('resize', tamanho); tamanho();
  if (!parado) requestAnimationFrame(function laco(ms) {
    desenhar(ms); requestAnimationFrame(laco); // o navegador pausa sozinho em aba oculta
  });
})();
