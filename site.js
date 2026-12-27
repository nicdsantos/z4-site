/* Movimento da página. Sem este arquivo, todo o conteúdo continua visível. */
(function () {
  var reduzido = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var raiz = document.documentElement;
  var $ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  // abertura: sai sozinha; qualquer toque ou rolagem pula
  var abertura = document.getElementById('abertura');
  function fimAbertura() { raiz.classList.add('aberto'); }
  if (abertura) {
    if (reduzido || scrollY > 40) abertura.remove();
    else {
      setTimeout(fimAbertura, 1250);
      ['pointerdown', 'wheel', 'keydown', 'touchstart'].forEach(function (e) {
        addEventListener(e, fimAbertura, { once: true, passive: true });
      });
      setTimeout(function () { abertura.remove(); }, 2300);
    }
  }

  // títulos palavra por palavra
  if (!reduzido) $('[data-palavras]').forEach(function (el) {
    var i = 0;
    (function quebrar(no) {
      Array.prototype.slice.call(no.childNodes).forEach(function (f) {
        if (f.nodeType === 3) {
          var frag = document.createDocumentFragment();
          f.textContent.split(/(\s+)/).forEach(function (p) {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(' ')); return; }
            var s = document.createElement('span');
            s.className = 'palavra'; s.textContent = p; s.style.setProperty('--i', i++);
            frag.appendChild(s);
          });
          no.replaceChild(frag, f);
        } else if (f.nodeType === 1 && f.tagName !== 'BR') quebrar(f);
      });
    })(el);
  });

  // cada elemento anima uma vez ao entrar na tela
  var ver = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('visto'); ver.unobserve(e.target);
      if (e.target.matches('[data-anel]')) contar(e.target);
    });
  }, { threshold: 0.2 });
  $('[data-entra], [data-palavras], [data-anel]').forEach(function (el) { ver.observe(el); });

  function contar(el) {
    var n = el.querySelector('[data-num]'), t0;
    if (reduzido) return;
    requestAnimationFrame(function passo(t) {
      t0 = t0 || t;
      var k = Math.min(1, (t - t0) / 1400), v = 1 - Math.pow(1 - k, 3);
      n.textContent = Math.round(v * 100);
      el.style.setProperty('--p', v * 100);
      if (k < 1) requestAnimationFrame(passo);
    });
  }

  // a luz do fundo muda conforme a seção; o cabeçalho ganha o botão depois da capa
  var secoes = $('[data-luz]'), topo = document.querySelector('.topo'), brancas = $('.frase, .final'), cena = -1;
  function aoRolar() {
    var meio = innerHeight * 0.5, n = 0;
    secoes.forEach(function (s) { if (s.getBoundingClientRect().top < meio) n = +s.dataset.luz; });
    if (n !== cena) { cena = n; if (window.irPara) irPara(n); }
    topo.classList.toggle('fundo', scrollY > 24);
    var caixas = brancas.map(function (b) { return b.getBoundingClientRect(); });
    topo.classList.toggle('claro', caixas.some(function (r) { return r.top < 115 && r.bottom > 0; }));
    topo.classList.toggle('logo-escura', caixas.some(function (r) { return r.top < 58 && r.bottom > 58; }));
    topo.classList.toggle('rolou', scrollY > innerHeight * 0.6);
  }
  addEventListener('scroll', aoRolar, { passive: true }); aoRolar();

  // objetos que reagem ao mouse
  if (!reduzido && matchMedia('(pointer: fine)').matches) {
    var alvos = $('[data-inclina]');
    addEventListener('pointermove', function (e) {
      var x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
      alvos.forEach(function (el) {
        el.style.setProperty('--rx', (-y * 7).toFixed(2) + 'deg');
        el.style.setProperty('--ry', (x * 14).toFixed(2) + 'deg');
      });
    }, { passive: true });
  }

  // vídeo da moldura de câmera: só carrega e toca quando a seção está perto da tela
  var filme = document.querySelector('.camera video');
  if (filme) {
    filme.muted = true;
    if (reduzido || !('IntersectionObserver' in window)) filme.controls = true;
    else new IntersectionObserver(function (e) {
      if (e[e.length - 1].isIntersecting) { var p = filme.play(); if (p) p.catch(function () {}); }
      else filme.pause();
    }, { rootMargin: '200px 0px' }).observe(filme);
  }

  // cronômetro da moldura de câmera
  var rec = document.getElementById('tempo'), s = 0;
  if (rec && !reduzido) setInterval(function () {
    s = (s + 1) % 3600;
    rec.textContent = String(s / 60 | 0).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
  }, 1000);
})();
