// NRT Mediações — comportamento essencial do site (sem dependências).
// Menu, topo, notas do contrato e pré-análise. Efeitos visuais ficam em efeitos.js.
(function () {
  "use strict";

  var WHATSAPP = "5511951381479";
  var reduzMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Topo: fica de vidro ao rolar, esconde ao descer, volta ao subir ---------- */
  var topo = document.querySelector(".topo");
  var menu = document.getElementById("menu");
  var botaoMenu = document.querySelector(".topo__abrir");
  var barra = document.querySelector(".barra-celular");
  var ultimoY = window.scrollY;
  var pedido = false;

  function aoRolar() {
    var y = window.scrollY;
    var menuAberto = menu.classList.contains("is-aberto");
    topo.classList.toggle("is-rolado", y > 24);
    document.documentElement.classList.toggle("rolou", y > 80);
    if (!menuAberto && Math.abs(y - ultimoY) > 4) topo.classList.toggle("is-escondido", y > ultimoY && y > 480);
    if (barra) barra.classList.toggle("is-visivel", y > window.innerHeight * 0.7);
    ultimoY = y;
    pedido = false;
  }
  window.addEventListener("scroll", function () {
    if (!pedido) { pedido = true; requestAnimationFrame(aoRolar); }
  }, { passive: true });
  aoRolar();

  // libera a entrada em sequência do texto da abertura (depois da vinheta, se houver)
  setTimeout(function () { document.documentElement.classList.add("pronto"); }, document.documentElement.classList.contains("intro-pendente") ? 1150 : 120);

  function fecharMenu() {
    menu.classList.remove("is-aberto");
    topo.classList.remove("menu-aberto");
    botaoMenu.setAttribute("aria-expanded", "false");
    botaoMenu.setAttribute("aria-label", "Abrir menu");
    document.body.style.overflow = "";
  }
  botaoMenu.addEventListener("click", function () {
    if (menu.classList.contains("is-aberto")) return fecharMenu();
    menu.classList.add("is-aberto");
    topo.classList.add("menu-aberto");
    botaoMenu.setAttribute("aria-expanded", "true");
    botaoMenu.setAttribute("aria-label", "Fechar menu");
    document.body.style.overflow = "hidden";
  });
  menu.addEventListener("click", function (e) { if (e.target.closest("a")) fecharMenu(); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && menu.classList.contains("is-aberto")) { fecharMenu(); botaoMenu.focus(); }
  });
  window.addEventListener("resize", function () { if (window.innerWidth > 1024 && menu.classList.contains("is-aberto")) fecharMenu(); });

  /* ---------- Entradas ao rolar ---------- */
  [".painel__lista", ".processo__intro", ".prancha__cabeca p", ".contratos__cabeca p", ".pre__texto > p", ".pre__garantias",
   ".quiz", ".pre__foto", ".sobre__visual", ".sobre__texto > p", ".sobre__valores", ".duvidas__lado p", ".duvida", ".contato__frase",
   ".contato__canais", ".manifesto__base", ".etapa", ".modalidade", ".nota", ".entrega__lista li", ".entrega__cartao", ".compromissos__lista li", ".duvidas__foto"]
    .forEach(function (s) { document.querySelectorAll(s).forEach(function (el) { el.classList.add("revela"); }); });
  // atraso escalonado dentro de cada grupo
  document.querySelectorAll(".mosaico, .duvidas__lista, .notas, .entrega__lista, .compromissos__lista").forEach(function (grupo) {
    Array.prototype.forEach.call(grupo.children, function (filho, i) {
      var alvo = filho.classList.contains("revela") ? filho : filho.querySelector(".revela");
      if (alvo) alvo.style.transitionDelay = (i * 70) + "ms";
    });
  });

  if ("IntersectionObserver" in window && !reduzMovimento) {
    var observador = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-visivel"); observador.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.06 });
    document.querySelectorAll(".revela").forEach(function (el) { observador.observe(el); });
  } else {
    document.querySelectorAll(".revela").forEach(function (el) { el.classList.add("is-visivel"); });
  }

  /* ---------- Carrossel de contratos no celular: pontos de posição ---------- */
  var mosaico = document.querySelector(".mosaico");
  var pontos = document.querySelector(".mosaico__pontos");
  if (mosaico && pontos) {
    var cartoes = mosaico.querySelectorAll(".modalidade");
    cartoes.forEach(function () { pontos.appendChild(document.createElement("span")); });
    var marcar = function () {
      var largura = cartoes[0].getBoundingClientRect().width + 12;
      var atual = Math.round(mosaico.scrollLeft / largura);
      Array.prototype.forEach.call(pontos.children, function (p, i) { p.classList.toggle("is-atual", i === atual); });
    };
    mosaico.addEventListener("scroll", function () { requestAnimationFrame(marcar); }, { passive: true });
    marcar();
  }

  /* ---------- Prancha: nota acende a linha do contrato ---------- */
  var contrato = document.querySelector(".contrato");
  var notas = document.querySelectorAll(".nota");
  function focar(alvoItem, nota) {
    notas.forEach(function (n) { n.classList.toggle("is-ativa", n === nota); n.setAttribute("aria-pressed", n === nota ? "true" : "false"); });
    if (!alvoItem) { contrato.classList.remove("tem-foco"); return; }
    contrato.classList.add("tem-foco");
    contrato.querySelectorAll("[data-item]").forEach(function (l) {
      l.classList.toggle("is-destaque", l.getAttribute("data-item") === alvoItem);
    });
  }
  var ponteiroFino = window.matchMedia("(hover: hover)").matches;
  notas.forEach(function (n) {
    var item = n.getAttribute("data-alvo");
    n.setAttribute("aria-pressed", "false");
    if (ponteiroFino) {
      n.addEventListener("mouseenter", function () { focar(item, n); });
      n.addEventListener("mouseleave", function () { focar(null); });
    }
    n.addEventListener("focus", function () { focar(item, n); });
    n.addEventListener("blur", function () { focar(null); });
    n.addEventListener("click", function () {
      var ativa = n.classList.contains("is-ativa") && contrato.classList.contains("tem-foco");
      focar(ativa ? null : item, ativa ? null : n);
      // no celular o contrato fica acima das notas: leva a pessoa até a linha acesa
      if (!ativa && !ponteiroFino) {
        var linha = contrato.querySelector(".is-destaque");
        if (linha) linha.scrollIntoView({ block: "center", behavior: reduzMovimento ? "auto" : "smooth" });
      }
    });
  });

  /* ---------- Pré-análise ---------- */
  var quiz = document.getElementById("quiz");
  if (!quiz) return;

  var TIPOS = [
    { valor: "veiculo", rotulo: "Financiamento de veículo", icone: "carro" },
    { valor: "imovel", rotulo: "Financiamento de imóvel", icone: "casa" },
    { valor: "emprestimo", rotulo: "Empréstimo pessoal ou cartão", icone: "cartao" },
    { valor: "consignado", rotulo: "Consignado", icone: "carteira" },
    { valor: "empresa", rotulo: "Crédito para empresa", icone: "empresa" }
  ];
  var PERGUNTAS = [
    { chave: "nome", pergunta: "Como podemos chamar você?", tipo: "texto", dica: "Seu nome" },
    { chave: "tipo", pergunta: "Qual é o tipo de contrato?", tipo: "opcoes", opcoes: TIPOS },
    { chave: "instituicao", pergunta: "Com qual banco ou financeira?", tipo: "texto", dica: "Ex.: Banco do Brasil, Santander, Aymoré" },
    { chave: "financiado", pergunta: "Qual foi o valor financiado ou emprestado?", tipo: "moeda", dica: "45.000" },
    { chave: "parcela", pergunta: "Qual é o valor da parcela mensal?", tipo: "moeda", dica: "1.250" },
    { chave: "total", pergunta: "Quantas parcelas o contrato tem ao todo?", tipo: "inteiro", dica: "48" },
    { chave: "pagas", pergunta: "Quantas parcelas você já pagou?", tipo: "inteiro", dica: "12" },
    { chave: "atraso", pergunta: "Há parcelas em atraso?", tipo: "opcoes", opcoes: [{ valor: "nao", rotulo: "Não" }, { valor: "sim", rotulo: "Sim" }] },
    { chave: "qtdAtraso", pergunta: "Quantas parcelas estão em atraso?", tipo: "inteiro", dica: "2", se: function (r) { return r.atraso === "sim"; } }
  ];

  var resp = {};
  var indice = 0;

  function visiveis() { return PERGUNTAS.filter(function (p) { return !p.se || p.se(resp); }); }

  function lerNumero(txt) {
    if (txt == null) return NaN;
    var s = String(txt).replace(/[^\d.,]/g, "");
    if (!s) return NaN;
    if (s.indexOf(",") > -1) s = s.replace(/\./g, "").replace(",", ".");
    else if ((s.match(/\./g) || []).length > 1 || /\.\d{3}$/.test(s)) s = s.replace(/\./g, "");
    return Number(s);
  }
  function moeda(n) { return n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }); }
  function escapar(t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function validar(p, valor) {
    if (p.tipo === "texto") return valor.trim().length >= 2 ? "" : "Preencha para continuar.";
    var n = lerNumero(valor);
    if (!(n > 0) && !(p.chave === "pagas" && n === 0) && !(p.chave === "qtdAtraso" && n > 0)) return "Informe um número maior que zero.";
    if (p.tipo === "inteiro" && Math.round(n) !== n) return "Use um número inteiro.";
    if (p.chave === "pagas" && n > lerNumero(resp.total)) return "Não pode passar do total de parcelas.";
    return "";
  }

  function desenharPergunta(foco) {
    var lista = visiveis();
    var p = lista[indice];
    var valor = resp[p.chave] || "";
    var progresso = (indice + 1) / lista.length;
    var html = '<div class="quiz__progresso" role="progressbar" aria-label="Pergunta ' + (indice + 1) + " de " + lista.length + '" aria-valuenow="' + (indice + 1) + '" aria-valuemin="1" aria-valuemax="' + lista.length + '"><div class="quiz__barra" style="transform:scaleX(' + progresso + ')"></div></div>' +
      '<div class="quiz__corpo"><p class="quiz__pergunta" id="quiz-pergunta">' + p.pergunta + "</p>";
    if (p.tipo === "opcoes") {
      html += '<div class="quiz__opcoes" role="group" aria-labelledby="quiz-pergunta">' + p.opcoes.map(function (o) {
        return '<button type="button" class="quiz__opcao' + (valor === o.valor ? " is-escolhida" : "") + '" data-valor="' + o.valor + '">' + (o.icone ? '<img src="assets/img/icone-' + o.icone + '.webp" alt="" width="40" height="40">' : "") + "<span>" + o.rotulo + "</span></button>";
      }).join("") + "</div>";
    } else {
      var numerico = p.tipo !== "texto";
      html += '<label class="quiz__campo">' + (p.tipo === "moeda" ? '<span class="quiz__prefixo">R$</span>' : "") +
        '<input class="quiz__entrada" name="' + p.chave + '" aria-labelledby="quiz-pergunta" type="text" spellcheck="false" ' +
        (numerico ? 'inputmode="' + (p.tipo === "moeda" ? "decimal" : "numeric") + '" ' : 'autocomplete="' + (p.chave === "nome" ? "given-name" : "off") + '" ') +
        'placeholder="' + p.dica + '" value="' + escapar(valor) + '"></label><p class="quiz__erro" role="alert"></p>';
    }
    html += "</div>";
    var ultima = indice === lista.length - 1;
    html += '<div class="quiz__nav"><button type="button" class="quiz__voltar"' + (indice === 0 ? " hidden" : "") + ">← Voltar</button>" +
      '<span class="quiz__passo">' + (indice + 1) + " de " + lista.length + "</span>" +
      (p.tipo === "opcoes" ? "" : '<button type="button" class="botao quiz__avancar">' + (ultima ? "Ver meu resumo" : "Continuar") + "</button>") + "</div>";
    quiz.innerHTML = html;

    var entrada = quiz.querySelector(".quiz__entrada");
    if (entrada && foco) entrada.focus({ preventScroll: true });
    if (entrada) {
      entrada.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); avancar(); } });
      if (p.tipo === "moeda") entrada.addEventListener("blur", function () {
        var n = lerNumero(entrada.value);
        if (n > 0) entrada.value = n.toLocaleString("pt-BR", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
      });
    }
    quiz.querySelectorAll(".quiz__opcao").forEach(function (b) {
      b.addEventListener("click", function () {
        resp[p.chave] = b.getAttribute("data-valor");
        quiz.querySelectorAll(".quiz__opcao").forEach(function (x) { x.classList.toggle("is-escolhida", x === b); });
        setTimeout(function () { proxima(); }, 200);
      });
    });
    var av = quiz.querySelector(".quiz__avancar");
    if (av) av.addEventListener("click", avancar);
    quiz.querySelector(".quiz__voltar").addEventListener("click", function () { if (indice > 0) { indice--; desenharPergunta(true); } });
  }

  function avancar() {
    var p = visiveis()[indice];
    var entrada = quiz.querySelector(".quiz__entrada");
    var erro = validar(p, entrada.value);
    if (erro) { quiz.querySelector(".quiz__erro").textContent = erro; entrada.focus(); return; }
    resp[p.chave] = entrada.value.trim();
    proxima();
  }

  function proxima() {
    if (indice + 1 < visiveis().length) { indice++; desenharPergunta(true); }
    else desenharResumo();
  }

  function desenharResumo() {
    var tipo = (TIPOS.filter(function (t) { return t.valor === resp.tipo; })[0] || {}).rotulo || "";
    var financiado = lerNumero(resp.financiado);
    var parcela = lerNumero(resp.parcela);
    var total = lerNumero(resp.total);
    var pagas = lerNumero(resp.pagas) || 0;
    var somaParcelas = parcela * total;
    var restante = parcela * Math.max(0, total - pagas);
    var atraso = resp.atraso === "sim" ? "Sim, " + resp.qtdAtraso + " parcela(s)" : "Não";
    var primeiro = resp.nome.trim().split(/\s+/)[0];

    var mensagem = [
      "Olá! Me chamo " + resp.nome.trim() + " e fiz a pré-análise no site da NRT.",
      "",
      "Contrato: " + tipo,
      "Instituição: " + resp.instituicao,
      "Valor financiado: " + moeda(financiado),
      "Parcela: " + moeda(parcela),
      "Parcelas: " + pagas + " pagas de " + total,
      "Em atraso: " + atraso,
      "",
      "Gostaria de uma análise do meu contrato."
    ].join("\n");
    var link = "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(mensagem);

    var destaque = '<div class="quiz__destaque"><strong>' + moeda(somaParcelas) + '</strong><span>é a soma das parcelas que você informou. Esse total não é uma estimativa de economia nem indica, por si só, cobrança indevida. A análise depende do contrato completo.</span></div>';

    quiz.innerHTML =
      '<div class="quiz__progresso"><div class="quiz__barra" style="transform:scaleX(1)"></div></div>' +
      '<div class="quiz__corpo"><p class="quiz__pergunta">' + escapar(primeiro) + ", este é o resumo do seu contrato.</p>" +
      '<dl class="quiz__resumo">' +
        "<div><dt>Contrato</dt><dd>" + escapar(tipo) + "</dd></div>" +
        "<div><dt>Instituição</dt><dd>" + escapar(resp.instituicao) + "</dd></div>" +
        "<div><dt>Valor financiado</dt><dd>" + moeda(financiado) + "</dd></div>" +
        "<div><dt>Parcela</dt><dd>" + moeda(parcela) + "</dd></div>" +
        "<div><dt>Parcelas pagas</dt><dd>" + pagas + " de " + total + "</dd></div>" +
        "<div><dt>Soma das parcelas restantes</dt><dd>" + moeda(restante) + "</dd></div>" +
      "</dl>" + destaque +
      '<p class="quiz__nota">' + (resp.atraso === "sim" ? "Como há parcelas em atraso, fale com a NRT antes de qualquer renegociação. " : "") +
      "O diagnóstico do contrato completo é necessário para avaliar cobranças e próximos passos.</p></div>" +
      '<div class="quiz__nav"><button type="button" class="quiz__voltar">← Editar respostas</button>' +
      '<a class="botao" href="' + link + '" target="_blank" rel="noopener">Enviar resumo no WhatsApp</a></div>';

    quiz.querySelector(".quiz__voltar").addEventListener("click", function () { indice = 0; desenharPergunta(true); });
  }

  desenharPergunta(false);
})();
