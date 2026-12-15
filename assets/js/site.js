// NRT Mediações — comportamento do site (sem dependências).
(function () {
  "use strict";

  var WHATSAPP = "5511951381479";
  var reduzMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Palavra que gira no título ---------- */
  var giro = document.querySelector(".giro");
  if (giro && !reduzMovimento) {
    var palavras = giro.getAttribute("data-palavras").split("|");
    var alvo = giro.querySelector(".giro__palavra");
    var i = 0;
    setInterval(function () {
      if (document.hidden) return;
      alvo.classList.add("is-saindo");
      setTimeout(function () {
        i = (i + 1) % palavras.length;
        alvo.textContent = palavras[i];
        alvo.classList.remove("is-saindo");
        alvo.classList.add("is-entrando");
        void alvo.offsetWidth; // força o recálculo para a entrada animar
        alvo.classList.remove("is-entrando");
      }, 420);
    }, 2800);
  }

  /* ---------- Topo: esconde ao descer, volta ao subir ---------- */
  var topo = document.querySelector(".topo");
  var menu = document.getElementById("menu");
  var botaoMenu = document.querySelector(".topo__abrir");
  var barra = document.querySelector(".barra-celular");
  var ultimoY = window.scrollY;
  var pedido = false;

  function aoRolar() {
    var y = window.scrollY;
    var menuAberto = menu.classList.contains("is-aberto");
    topo.classList.toggle("is-rolado", y > 40);
    if (!menuAberto) topo.classList.toggle("is-escondido", y > ultimoY && y > 400);
    if (barra) barra.classList.toggle("is-visivel", y > window.innerHeight * 0.6);
    ultimoY = y;
    pedido = false;
  }
  window.addEventListener("scroll", function () {
    if (!pedido) { pedido = true; requestAnimationFrame(aoRolar); }
  }, { passive: true });

  function fecharMenu() {
    menu.classList.remove("is-aberto");
    botaoMenu.setAttribute("aria-expanded", "false");
    botaoMenu.textContent = "Menu";
    document.body.style.overflow = "";
  }
  botaoMenu.addEventListener("click", function () {
    var abrir = !menu.classList.contains("is-aberto");
    if (!abrir) return fecharMenu();
    menu.classList.add("is-aberto");
    botaoMenu.setAttribute("aria-expanded", "true");
    botaoMenu.textContent = "Fechar";
    document.body.style.overflow = "hidden";
  });
  menu.addEventListener("click", function (e) { if (e.target.closest("a")) fecharMenu(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && menu.classList.contains("is-aberto")) fecharMenu(); });

  /* ---------- Entradas ao rolar ---------- */
  ["#titulo-processo", ".prancha__titulo", ".prancha__intro", ".contratos__cabeca", ".pre__texto", ".sobre__titulo", ".duvidas__titulo", ".contato__frase"]
    .forEach(function (s) { var el = document.querySelector(s); if (el) el.classList.add("revela"); });
  [".abertura__texto", ".fatos", ".notas--esq", ".notas--dir", ".escada__fotos", ".fileira"]
    .forEach(function (s) { var el = document.querySelector(s); if (el) el.classList.add("entra-filho"); });

  if ("IntersectionObserver" in window) {
    var observador = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-visivel"); observador.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    document.querySelectorAll(".revela, .entra-filho").forEach(function (el) { observador.observe(el); });
  } else {
    document.querySelectorAll(".revela, .entra-filho").forEach(function (el) { el.classList.add("is-visivel"); });
  }

  /* ---------- Escada: cada linha acende ao passar do meio da tela ---------- */
  var linhas = document.querySelectorAll(".escada__linha");
  function acender() {
    var limite = window.innerHeight * 0.62;
    linhas.forEach(function (l) {
      l.classList.toggle("is-acesa", reduzMovimento || l.getBoundingClientRect().top < limite);
    });
  }
  if (linhas.length) {
    acender();
    window.addEventListener("scroll", function () { requestAnimationFrame(acender); }, { passive: true });
  }

  /* ---------- Fileira: arrastar com o mouse (toque e trackpad já são nativos) ---------- */
  var fileira = document.querySelector(".fileira");
  if (fileira) {
    var arrastando = false, inicioX = 0, inicioScroll = 0, moveu = false;
    fileira.addEventListener("pointerdown", function (e) {
      if (e.pointerType !== "mouse") return;
      arrastando = true; moveu = false;
      inicioX = e.clientX; inicioScroll = fileira.scrollLeft;
    });
    window.addEventListener("pointermove", function (e) {
      if (!arrastando) return;
      var dx = e.clientX - inicioX;
      if (Math.abs(dx) > 4) { moveu = true; fileira.classList.add("is-arrastando"); }
      fileira.scrollLeft = inicioScroll - dx;
    });
    window.addEventListener("pointerup", function () {
      if (!arrastando) return;
      arrastando = false;
      fileira.classList.remove("is-arrastando");
    });
    fileira.addEventListener("click", function (e) { if (moveu) { e.preventDefault(); moveu = false; } }, true);
  }

  /* ---------- Prancha: nota acende a linha do contrato ---------- */
  var contrato = document.querySelector(".contrato");
  var notas = document.querySelectorAll(".nota");
  function focar(alvoItem, nota) {
    notas.forEach(function (n) { n.classList.toggle("is-ativa", n === nota); });
    if (!alvoItem) { contrato.classList.remove("tem-foco"); return; }
    contrato.classList.add("tem-foco");
    contrato.querySelectorAll("[data-item]").forEach(function (l) {
      l.classList.toggle("is-destaque", l.getAttribute("data-item") === alvoItem);
    });
  }
  notas.forEach(function (n) {
    var item = n.getAttribute("data-alvo");
    n.addEventListener("mouseenter", function () { focar(item, n); });
    n.addEventListener("mouseleave", function () { focar(null); });
    n.addEventListener("focus", function () { focar(item, n); });
    n.addEventListener("blur", function () { focar(null); });
    n.addEventListener("click", function () {
      var ativa = n.classList.contains("is-ativa") && contrato.classList.contains("tem-foco");
      focar(ativa ? null : item, ativa ? null : n);
    });
  });

  /* ---------- Pré-análise ---------- */
  var quiz = document.getElementById("quiz");
  if (!quiz) return;

  var TIPOS = [
    { valor: "veiculo", rotulo: "Financiamento de veículo" },
    { valor: "imovel", rotulo: "Financiamento de imóvel" },
    { valor: "emprestimo", rotulo: "Empréstimo pessoal ou cartão" },
    { valor: "consignado", rotulo: "Consignado" },
    { valor: "empresa", rotulo: "Crédito para empresa" }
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
        return '<button type="button" class="quiz__opcao' + (valor === o.valor ? " is-escolhida" : "") + '" data-valor="' + o.valor + '">' + o.rotulo + "</button>";
      }).join("") + "</div>";
    } else {
      var numerico = p.tipo !== "texto";
      html += '<label class="quiz__campo">' + (p.tipo === "moeda" ? '<span class="quiz__prefixo">R$</span>' : "") +
        '<input class="quiz__entrada" aria-labelledby="quiz-pergunta" type="text" ' +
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
    var acima = somaParcelas - financiado;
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

    var destaque = acima > 0
      ? '<div class="quiz__destaque"><strong>' + moeda(acima) + "</strong><span>é quanto as " + total + " parcelas somam além do valor financiado, entre juros, tarifas, seguros e impostos. A análise mostra quanto disso está de acordo com o contrato.</span></div>"
      : '<div class="quiz__destaque"><span>Pelos números informados, a soma das parcelas não passa do valor financiado. Vale conferir os dados no contrato; a equipe da NRT ajuda nisso.</span></div>';

    quiz.innerHTML =
      '<div class="quiz__progresso"><div class="quiz__barra" style="transform:scaleX(1)"></div></div>' +
      '<div class="quiz__corpo"><p class="quiz__pergunta">' + escapar(primeiro) + ", este é o resumo do seu contrato.</p>" +
      '<dl class="quiz__resumo">' +
        "<div><dt>Contrato</dt><dd>" + escapar(tipo) + "</dd></div>" +
        "<div><dt>Instituição</dt><dd>" + escapar(resp.instituicao) + "</dd></div>" +
        "<div><dt>Valor financiado</dt><dd>" + moeda(financiado) + "</dd></div>" +
        "<div><dt>Parcela</dt><dd>" + moeda(parcela) + "</dd></div>" +
        "<div><dt>Parcelas pagas</dt><dd>" + pagas + " de " + total + "</dd></div>" +
        "<div><dt>Ainda a pagar</dt><dd>" + moeda(restante) + "</dd></div>" +
      "</dl>" + destaque +
      '<p class="quiz__nota">' + (resp.atraso === "sim" ? "Como há parcelas em atraso, fale com a NRT antes de qualquer renegociação. " : "") +
      "O valor exato só sai do diagnóstico do contrato completo.</p></div>" +
      '<div class="quiz__nav"><button type="button" class="quiz__voltar">← Editar respostas</button>' +
      '<a class="botao" href="' + link + '" target="_blank" rel="noopener">Enviar resumo no WhatsApp</a></div>';

    quiz.querySelector(".quiz__voltar").addEventListener("click", function () { indice = 0; desenharPergunta(true); });
  }

  desenharPergunta(false);
})();
