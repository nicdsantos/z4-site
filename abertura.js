/* Abertura da Z4: cortes na inclinação do Z trocam a cor da tela inteira, sempre da esquerda para a direita.
   "Mais pedidos", "Mais lucro", a logo gigante desenhada em linha, a logo cheia e o site.
   Usa os contornos exatos da logo que já estão na página. Qualquer toque, tecla ou rolagem pula. */
(function () {
  var raiz = document.documentElement, caixa = document.getElementById('abertura');
  function abrir() { raiz.classList.add('aberto'); }
  if (!caixa) { abrir(); return; }
  var nav = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
  var tela = document.createElement('canvas'), c = tela.getContext && tela.getContext('2d');
  if (!c || !window.Path2D || scrollY > 40 || (nav && nav.type === 'back_forward') ||
      matchMedia('(prefers-reduced-motion: reduce)').matches) { caixa.remove(); abrir(); return; }

  function forma(s) { var p = caixa.querySelector(s); return { d: new Path2D(p.getAttribute('d')), n: p.getTotalLength ? p.getTotalLength() : 2200 }; }
  var Z = forma('.z'), QUATRO = forma('.quatro'), NOME = forma('.assessoria');
  caixa.appendChild(tela); caixa.style.animation = 'none';

  var molde = document.createElement('canvas'), mc = molde.getContext('2d');
  var RITMO = 1.08, SAI = 2.95, DURA = 0.55, ESPERA = 1.5; // segundos
  var W, H, d, s, t = 0, antes = 0, inicio = 0, espera = 0, fim = false, fonte = 'Anton, Impact, "Arial Narrow", sans-serif';
  function medir() {
    W = innerWidth; H = innerHeight; d = Math.min(devicePixelRatio || 1, 2);
    tela.width = molde.width = W * d; tela.height = molde.height = H * d; s = Math.min(W * 0.7, H * 0.72, 620) / 590;
  }
  medir(); addEventListener('resize', medir);

  function lim(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function parte(a, b) { return lim((t - a) / (b - a)); }
  function chega(v) { return v >= 1 ? 1 : 1 - Math.pow(2, -10 * v); }
  function corta(v) { return v < 0.5 ? 8 * v * v * v * v : 1 - Math.pow(-2 * v + 2, 4) / 2; }

  // área à esquerda de um corte com a mesma inclinação da diagonal do Z
  var INC = 0.8;
  function area(x) { c.beginPath(); c.moveTo(-9, -9); c.lineTo(x + INC * H / 2, -9); c.lineTo(x - INC * H / 2, H + 9); c.lineTo(-9, H + 9); c.closePath(); }
  function borda(p) { var m = INC * H / 2 + 20; return -m - W * 0.34 + (W * 1.34 + 2 * m) * corta(p); }
  // corte: faixas de cor na frente e a próxima cena logo atrás
  function corte(p, cores, cena) {
    if (p <= 0) return;
    if (p < 1) cores.forEach(function (cor, i) { area(borda(p) + W * 0.34 * (cores.length - i) / cores.length); c.fillStyle = cor; c.fill(); });
    c.save(); if (p < 1) { area(borda(p)); c.clip(); } cena(); c.restore();
  }
  // o mesmo degradê vivo do site: as luzes dão a volta na tela e param onde a página começa
  var luz = null;
  function iluminar() {
    var falta = 1 - parte(0, 2.75), g = -3.6 * Math.pow(falta, 1.5), v = parte(1.9, 2.75), r = 0.52 + 0.48 * v * v * (3 - 2 * v), a = r * Math.cos(g), b = r * Math.sin(g);
    luz = window.fundoZ4 ? window.fundoZ4(0.5 + 0.45 * a + 0.44 * b, 0.5 + 0.45 * b - 0.44 * a,
      0.5 - 0.45 * a - 0.48 * b, 0.5 - 0.45 * b + 0.48 * a, -34 * falta * falta) : null;
  }
  function vivo(x) {
    if (luz) { x.drawImage(luz, 0, 0, W, luz.offsetHeight || H); return; }
    var g = x.createLinearGradient(0, H, W, 0); g.addColorStop(0, '#4a20e0'); g.addColorStop(0.45, '#07011a'); g.addColorStop(1, '#7a30f8');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
  }

  // frase ocupando a tela; cada palavra sobe de trás de uma linha
  function frase(c, a, b, cor, ini) {
    var linhas = W > H * 1.1 ? [a + ' ' + b] : [a, b], maior = 0;
    c.font = '400 100px ' + fonte; c.textBaseline = 'alphabetic'; c.textAlign = 'center';
    linhas.forEach(function (l) { maior = Math.max(maior, c.measureText(l).width); });
    var tam = Math.min(W * 0.88 / maior * 100, H * 0.74 / linhas.length), zoom = 1 + 0.07 * lim((t - ini) / 0.9);
    c.font = '400 ' + tam + 'px ' + fonte; c.fillStyle = cor;
    var alto = c.measureText('M').actualBoundingBoxAscent || tam * 0.86, passo = alto * 1.12, topo = -(alto + passo * (linhas.length - 1)) / 2;
    c.save(); c.translate(W / 2, H / 2); c.scale(zoom, zoom);
    linhas.forEach(function (l, i) {
      var y = topo + i * passo, p = chega(lim((t - ini - i * 0.07) / 0.5));
      c.save(); c.beginPath(); c.rect(-W, y - alto * 0.05, W * 2, alto * 1.1); c.clip();
      c.fillText(l, 0, y + alto + alto * 1.15 * (1 - p)); c.restore();
    });
    c.restore();
  }

  // a câmera só se afasta: começa dentro da logo e termina nela inteira
  function logo(k, cheia) {
    c.save(); c.translate(W / 2, H / 2); c.scale(s * k, s * k); c.translate(-295, -239);
    if (cheia) {
      c.fillStyle = '#fbffff'; c.fill(Z.d, 'evenodd'); c.fill(QUATRO.d, 'evenodd');
      c.beginPath(); c.rect(0, 412, 590, 62); c.clip(); c.translate(0, 66 * (1 - chega(parte(2.2, 2.75)))); c.fill(NOME.d, 'evenodd');
    } else {
      c.strokeStyle = '#fbffff'; c.lineWidth = Math.max(2.4, Math.min(W, H) * 0.0042) / (s * k); c.lineJoin = 'miter';
      [Z, QUATRO].forEach(function (f, i) {
        var p = parte(1.22 + i * 0.08, 1.98); p = p * p * (3 - 2 * p);
        c.setLineDash([f.n * p, f.n]); if (p > 0) c.stroke(f.d);
      });
      c.setLineDash([]);
    }
    c.restore();
  }
  function camera() { return (1 + 4.6 * Math.pow(1 - parte(1.15, 2.15), 3)) * (1 - 0.05 * parte(2.1, 3.6)); }

  function desenhar() {
    c.setTransform(d, 0, 0, d, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    c.clearRect(0, 0, W, H);
    iluminar();
    if (t < 1) { vivo(c); frase(c, 'MAIS', 'PEDIDOS', '#fbffff', 0.02); }
    if (t < 1.65) corte(parte(0.58, 0.98), ['#07011a', '#7a30f8'], function () {
      c.fillStyle = '#fbffff'; c.fillRect(0, 0, W, H);
      // a frase é uma janela para o degradê
      mc.setTransform(d, 0, 0, d, 0, 0); mc.globalCompositeOperation = 'source-over'; mc.clearRect(0, 0, W, H);
      frase(mc, 'MAIS', 'LUCRO', '#000', 0.72);
      mc.globalCompositeOperation = 'source-in'; vivo(mc);
      c.drawImage(molde, 0, 0, W, H);
    });
    if (t < 2.45) corte(parte(1.2, 1.6), ['#7a30f8', '#43129f'], function () {
      vivo(c); c.fillStyle = 'rgba(7,1,26,.35)'; c.fillRect(0, 0, W, H); logo(camera(), false);
    });
    corte(parte(1.95, 2.4), ['#43129f', '#fbffff'], function () {
      vivo(c);
      // a própria logo, gigante, em tom sobre tom
      c.save(); c.translate(W * (0.5 + 0.03 * (t - 2)), H / 2); var g = Math.max(W / 590, H / 360) * 1.35; c.scale(g, g); c.translate(-295, -183);
      c.fillStyle = 'rgba(7,1,26,.26)'; c.fill(Z.d, 'evenodd'); c.fill(QUATRO.d, 'evenodd'); c.restore();
      logo(camera(), true);
    });
    if (inicio) { // último corte: abre para o site
      var p = lim((t - inicio) / DURA), x = borda(p);
      area(x + W * 0.34); c.fillStyle = '#fbffff'; c.fill(); area(x + W * 0.17); c.fillStyle = '#43129f'; c.fill();
      c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000'; area(x); c.fill(); c.globalCompositeOperation = 'source-over';
      if (p > 0.3) abrir();
    }
  }

  function acabar() {
    if (fim) return; fim = true;
    abrir(); caixa.remove(); clearInterval(guarda); removeEventListener('resize', medir);
    PULA.forEach(function (e) { removeEventListener(e, pular); });
  }
  function pular() { if (!inicio) inicio = t || 0.001; }
  var PULA = ['pointerdown', 'wheel', 'keydown', 'touchstart'];
  PULA.forEach(function (e) { addEventListener(e, pular, { passive: true }); });
  // segurança: nunca prende a pessoa, mesmo em aparelho lento
  var vivos = 0, guarda = setInterval(function () { if (!document.hidden && ++vivos > 14) acabar(); }, 500);

  function passo(ms) {
    if (fim) return;
    var dt = antes ? Math.min((ms - antes) / 1000, 0.05) * RITMO : 0; antes = ms;
    // só espera na logo se a página ainda não terminou de carregar
    if (!inicio && t >= SAI) { if (document.readyState === 'complete' || (espera += dt) > ESPERA) inicio = t; }
    t += dt; desenhar();
    caixa.classList.add('viva');
    if (inicio && t - inicio >= DURA) acabar(); else requestAnimationFrame(passo);
  }
  // espera a letra da frase por no máximo meio segundo
  var foi = false; function comecar() { if (!foi) { foi = true; requestAnimationFrame(passo); } }
  if (document.fonts && document.fonts.load) document.fonts.load('400 100px Anton', 'MAIS PEDIDOS LUCRO').then(comecar, comecar);
  setTimeout(comecar, 500);
})();
