// Movimento de apoio. O palco 3D pausa fora da abertura.
(function () {
  "use strict";
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const limitar = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const processo = document.querySelector(".processo__lista");
  const etapas = [...document.querySelectorAll(".etapa")];
  const contrato = document.querySelector(".contrato");
  const escada = document.querySelector(".escada");
  const fundoContato = document.querySelector(".contato__fundo");
  let agendado = false;

  if (processo) {
    const linha = document.createElement("span");
    linha.className = "processo__linha";
    linha.setAttribute("aria-hidden", "true");
    processo.appendChild(linha);
  }

  function atualizar() {
    agendado = false;
    const altura = innerHeight;
    if (processo) {
      const r = processo.getBoundingClientRect();
      if (r.bottom >= 0 && r.top <= altura) {
        processo.style.setProperty("--andamento", limitar((altura * 0.64 - r.top) / r.height).toFixed(3));
        etapas.forEach(etapa => etapa.classList.toggle("etapa--ativa", etapa.getBoundingClientRect().top < altura * 0.64));
      }
    }
    if (contrato && innerWidth > 720) {
      const r = contrato.getBoundingClientRect();
      if (r.bottom >= 0 && r.top <= altura) {
        const p = limitar((altura - r.top) / (altura + r.height));
        contrato.style.setProperty("--ergue", (1 - p).toFixed(3));
      }
    }
    if (escada) {
      const r = escada.getBoundingClientRect();
      if (r.bottom >= 0 && r.top <= altura) {
        escada.style.setProperty("--varredura", limitar((altura - r.top) / (altura + r.height)).toFixed(3));
      }
    }
    if (fundoContato) {
      const r = fundoContato.parentElement.getBoundingClientRect();
      if (r.bottom >= 0 && r.top <= altura) {
        const y = (limitar((altura - r.top) / (altura + r.height)) - 0.5) * 38;
        fundoContato.style.transform = "translate3d(0," + y.toFixed(1) + "px,0) scale(1.08)";
      }
    }
  }
  function agendar() {
    if (agendado) return;
    agendado = true;
    requestAnimationFrame(atualizar);
  }
  addEventListener("scroll", agendar, { passive: true });
  addEventListener("resize", agendar);
  agendar();

  const links = [...document.querySelectorAll(".menu a")];
  const observador = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      links.forEach(link => link.classList.toggle("is-atual", link.getAttribute("href") === "#" + entry.target.id));
    });
  }, { rootMargin: "-35% 0px -55% 0px" });
  document.querySelectorAll("main section[id]").forEach(secao => observador.observe(secao));
})();
