// NRT Mediações — camada de efeitos: rolagem suave, luz, profundidade e movimento ligado à rolagem.
// É acabamento: se este arquivo não carregar, o site continua completo e legível.
(function () {
  "use strict";

  var raiz = document.documentElement;
  var reduz = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var ponteiroFino = matchMedia("(hover: hover) and (pointer: fine)").matches;
  var limitar = function (v, a, b) { return Math.min(b === undefined ? 1 : b, Math.max(a || 0, v)); };

  /* ---------- Menu marca a seção atual (vale mesmo com movimento reduzido) ---------- */
  var links = document.querySelectorAll(".menu a");
  if ("IntersectionObserver" in window) {
    var obsSecoes = new IntersectionObserver(function (ens) {
      ens.forEach(function (en) {
        if (!en.isIntersecting) return;
        links.forEach(function (l) { l.classList.toggle("is-atual", l.getAttribute("href") === "#" + en.target.id); });
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    document.querySelectorAll("main section[id]").forEach(function (s) { obsSecoes.observe(s); });
  }

  if (reduz) {
    document.querySelectorAll(".manifesto__palavra").forEach(function (p) { p.style.setProperty("--preenche", "1"); });
    return;
  }

  var tarefas = [];
  var lenis = null;

  /* ---------- Rolagem suave com inércia (mouse e trackpad; no toque fica a nativa) ---------- */
  if (window.Lenis && ponteiroFino) {
    lenis = new window.Lenis({ duration: 1.1, smoothWheel: true, wheelMultiplier: 0.95 });
    document.addEventListener("click", function (e) {
      var a = e.target.closest('a[href^="#"]');
      if (!a) return;
      var id = a.getAttribute("href");
      var alvo = id.length > 1 ? document.querySelector(id) : null;
      if (!alvo) return;
      e.preventDefault();
      lenis.scrollTo(alvo, { offset: -88 });
      history.replaceState(null, "", id);
    });
    new MutationObserver(function () {
      document.body.style.overflow === "hidden" ? lenis.stop() : lenis.start();
    }).observe(document.body, { attributes: true, attributeFilter: ["style"] });
  }

  function quadro(t) {
    if (lenis) lenis.raf(t);
    for (var i = 0; i < tarefas.length; i++) tarefas[i](t);
    requestAnimationFrame(quadro);
  }
  requestAnimationFrame(quadro);

  /* ---------- Luz dourada que segue o cursor ---------- */
  if (ponteiroFino) {
    var luz = document.createElement("div");
    luz.className = "luz-cursor";
    luz.setAttribute("aria-hidden", "true");
    document.body.appendChild(luz);
    var mx = innerWidth / 2, my = innerHeight / 2, lx = mx, ly = my;
    addEventListener("pointermove", function (e) { mx = e.clientX; my = e.clientY; raiz.classList.add("com-cursor"); }, { passive: true });
    document.documentElement.addEventListener("pointerleave", function () { raiz.classList.remove("com-cursor"); });
    tarefas.push(function () {
      lx += (mx - lx) * 0.12; ly += (my - ly) * 0.12;
      luz.style.transform = "translate3d(" + (lx - 380).toFixed(1) + "px," + (ly - 380).toFixed(1) + "px,0)";
    });
  }

  /* ---------- Títulos que sobem palavra por palavra ---------- */
  document.querySelectorAll(".titulo-secao, .abertura__titulo").forEach(function (titulo) {
    var palavras = titulo.textContent.trim().split(/\s+/);
    titulo.setAttribute("aria-label", titulo.textContent.trim());
    titulo.textContent = "";
    palavras.forEach(function (p, i) {
      var fora = document.createElement("span");
      fora.className = "palavra";
      fora.setAttribute("aria-hidden", "true");
      var dentro = document.createElement("span");
      dentro.textContent = p;
      dentro.style.transitionDelay = (i * 60) + "ms";
      fora.appendChild(dentro);
      titulo.appendChild(fora);
      if (i < palavras.length - 1) titulo.appendChild(document.createTextNode(" "));
    });
    titulo.classList.add("titulo-anima");
  });
  var obsTitulos = new IntersectionObserver(function (ens) {
    ens.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("titulo-visivel"); obsTitulos.unobserve(en.target); } });
  }, { rootMargin: "0px 0px -6% 0px" });
  document.querySelectorAll(".titulo-anima").forEach(function (t) { obsTitulos.observe(t); });

  /* ---------- Cartões: borda que acende sob o cursor e leve relevo 3D ---------- */
  if (ponteiroFino) {
    document.querySelectorAll(".modalidade").forEach(function (el) {
      var ax = 0, ay = 0, tx = 0, ty = 0, ativo = false;
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        el.style.setProperty("--mx", (x * 100).toFixed(1) + "%");
        el.style.setProperty("--my", (y * 100).toFixed(1) + "%");
        tx = (x - 0.5) * 2; ty = (y - 0.5) * 2; ativo = true;
      });
      el.addEventListener("pointerleave", function () { tx = 0; ty = 0; });
      tarefas.push(function () {
        if (!ativo) return;
        ax += (tx - ax) * 0.1; ay += (ty - ay) * 0.1;
        el.style.transform = "perspective(1000px) rotateX(" + (-ay * 3.5).toFixed(2) + "deg) rotateY(" + (ax * 5).toFixed(2) + "deg) translateY(-4px)";
        if (tx === 0 && ty === 0 && Math.abs(ax) < 0.003 && Math.abs(ay) < 0.003) { el.style.transform = ""; ativo = false; }
      });
    });

    /* botões magnéticos com brilho sob o cursor */
    document.querySelectorAll(".botao").forEach(function (b) {
      b.addEventListener("pointermove", function (e) {
        var r = b.getBoundingClientRect();
        var dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
        b.style.transform = "translate3d(" + (dx * 0.16).toFixed(1) + "px," + (dy * 0.26).toFixed(1) + "px,0)";
        b.style.setProperty("--brilho-x", ((e.clientX - r.left) / r.width * 100).toFixed(1) + "%");
      });
      b.addEventListener("pointerleave", function () { b.style.transform = ""; });
    });

    /* luminária do contato acompanha o cursor */
    var contato = document.querySelector(".contato");
    if (contato) contato.addEventListener("pointermove", function (e) {
      var r = contato.getBoundingClientRect();
      contato.style.setProperty("--lx", ((e.clientX - r.left) / r.width * 100).toFixed(1) + "%");
      contato.style.setProperty("--ly", ((e.clientY - r.top) / r.height * 100).toFixed(1) + "%");
    });
  }

  /* ---------- Movimentos ligados à rolagem ---------- */
  var vh = innerHeight;
  addEventListener("resize", function () { vh = innerHeight; });
  var naTela = function (r) { return r.bottom > -80 && r.top < vh + 80; };
  var progresso = function (r) { return limitar((vh - r.top) / (vh + r.height)); };

  var paralaxe = [];
  document.querySelectorAll(".etapa__foto img, .manifesto__fotos img, .modalidade__foto img, .sobre__foto img, .pre__foto img, .duvidas__foto img, .contato__fundo").forEach(function (img) {
    var fundo = img.classList.contains("contato__fundo");
    // o fundo do contato fica dentro de um <picture> sem caixa própria: a referência é a seção
    paralaxe.push({ img: img, ref: fundo ? img.closest(".contato") : img.parentElement, forca: fundo ? 70 : 40 });
  });

  var lista = document.querySelector(".processo__lista");
  var etapas = Array.prototype.slice.call(document.querySelectorAll(".etapa"));
  var contador = document.querySelector(".processo__atual");
  if (lista) {
    var linha = document.createElement("span");
    linha.className = "processo__linha";
    linha.setAttribute("aria-hidden", "true");
    lista.prepend(linha);
  }
  var contrato = document.querySelector(".contrato");
  var manifesto = document.querySelector(".manifesto");
  var palavras = Array.prototype.slice.call(document.querySelectorAll(".manifesto__palavra"));
  var ultimaEtapa = 1;

  tarefas.push(function () {
    paralaxe.forEach(function (p) {
      var r = p.ref.getBoundingClientRect();
      if (!naTela(r)) return;
      p.img.style.transform = "translate3d(0," + ((progresso(r) - 0.5) * p.forca).toFixed(1) + "px,0) scale(1.14)";
    });

    if (lista) {
      var rl = lista.getBoundingClientRect();
      if (naTela(rl)) {
        lista.style.setProperty("--andamento", limitar((vh * 0.62 - rl.top) / rl.height).toFixed(3));
        var ativa = 1;
        etapas.forEach(function (et, i) {
          var acesa = et.getBoundingClientRect().top < vh * 0.62;
          et.classList.toggle("etapa--ativa", acesa);
          if (acesa) ativa = i + 1;
        });
        if (contador && ativa !== ultimaEtapa) { contador.textContent = ativa; ultimaEtapa = ativa; }
      }
    }

    if (contrato && innerWidth > 760) {
      var rc = contrato.getBoundingClientRect();
      if (naTela(rc)) contrato.style.setProperty("--ergue", (1 - limitar(progresso(rc) * 1.9)).toFixed(3));
    }

    if (manifesto) {
      var rm = manifesto.getBoundingClientRect();
      if (naTela(rm)) {
        var pm = progresso(rm);
        manifesto.style.setProperty("--varredura", pm.toFixed(3));
        // cada palavra do lema se enche de ouro, uma depois da outra
        palavras.forEach(function (p, i) {
          var ini = 0.18 + i * 0.12;
          p.style.setProperty("--preenche", limitar((pm - ini) / 0.16).toFixed(3));
        });
      }
    }
  });
})();
