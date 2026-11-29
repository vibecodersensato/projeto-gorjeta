(function () {
  "use strict";

  var calc = window.CalculadoraGorjeta;
  if (!calc) {
    return;
  }

  var form = document.getElementById("form-calculadora");
  var inputConta = document.getElementById("valor-conta");
  var inputGorjeta = document.getElementById("percentual-gorjeta");
  var inputPessoas = document.getElementById("numero-pessoas");
  var botoesAtalho = document.querySelectorAll(".btn-atalho");
  var btnLimpar = document.getElementById("btn-limpar");

  var erroConta = document.getElementById("erro-conta");
  var erroGorjeta = document.getElementById("erro-gorjeta");
  var erroPessoas = document.getElementById("erro-pessoas");

  var areaResultado = document.getElementById("area-resultado");
  var resGorjeta = document.getElementById("res-gorjeta");
  var resTotal = document.getElementById("res-total");
  var resPorPessoa = document.getElementById("res-por-pessoa");
  var resSobra = document.getElementById("res-sobra");
  var btnCopiar = document.getElementById("btn-copiar");
  var feedbackCopia = document.getElementById("feedback-copia");

  var ultimoResultadoValido = null;

  function atualizarEstadoAtalhos(valorTexto) {
    var limpo = String(valorTexto || "").trim().replace(/%$/, "").trim();
    for (var i = 0; i < botoesAtalho.length; i++) {
      var botao = botoesAtalho[i];
      var selecionado = botao.getAttribute("data-percentual") === limpo;
      botao.classList.toggle("ativo", selecionado);
      botao.setAttribute("aria-pressed", selecionado ? "true" : "false");
    }
  }

  function definirErro(inputEl, erroEl, mensagem) {
    if (mensagem) {
      inputEl.setAttribute("aria-invalid", "true");
      erroEl.textContent = mensagem;
      erroEl.hidden = false;
    } else {
      inputEl.setAttribute("aria-invalid", "false");
      erroEl.textContent = "";
      erroEl.hidden = true;
    }
  }

  function limparFeedbackCopia() {
    if (!feedbackCopia) {
      return;
    }
    feedbackCopia.textContent = "";
    feedbackCopia.classList.remove("sucesso", "erro");
    feedbackCopia.hidden = true;
  }

  function exibirFeedbackCopia(mensagem, sucesso) {
    if (!feedbackCopia) {
      return;
    }
    feedbackCopia.textContent = mensagem;
    feedbackCopia.classList.toggle("sucesso", Boolean(sucesso));
    feedbackCopia.classList.toggle("erro", !sucesso);
    feedbackCopia.hidden = false;
  }

  function ocultarResultado() {
    ultimoResultadoValido = null;
    areaResultado.hidden = true;
    resGorjeta.textContent = "";
    resTotal.textContent = "";
    resPorPessoa.textContent = "";
    resSobra.textContent = "";
    resSobra.hidden = true;
    limparFeedbackCopia();
  }

  function textoPessoas(quantidade) {
    return quantidade === 1 ? "1 pessoa paga" : quantidade + " pessoas pagam";
  }

  function exibirResultado(resultado) {
    var gorjetaFmt = calc.formatarMoedaBRL(resultado.gorjetaCentavos);
    var totalFmt = calc.formatarMoedaBRL(resultado.totalComGorjetaCentavos);
    var baseFmt = calc.formatarMoedaBRL(resultado.valorBasePessoaCentavos);

    ultimoResultadoValido = resultado;
    resGorjeta.textContent = gorjetaFmt;
    resTotal.textContent = totalFmt;

    if (resultado.pessoasComCentavoExtra > 0) {
      var extraFmt = calc.formatarMoedaBRL(resultado.valorPessoaComExtraCentavos);
      resPorPessoa.textContent = extraFmt + " ou " + baseFmt;
      resSobra.textContent =
        "Centavos de sobra: " +
        textoPessoas(resultado.pessoasComCentavoExtra) + " " + extraFmt +
        " e " +
        textoPessoas(resultado.pessoasValorBase) + " " + baseFmt +
        ". Os R$ 0,01 extras foram distribuídos nas primeiras pessoas para a soma fechar exatamente em " +
        totalFmt + ".";
      resSobra.hidden = false;
    } else {
      resPorPessoa.textContent = baseFmt;
      resSobra.textContent = "";
      resSobra.hidden = true;
    }

    limparFeedbackCopia();
    areaResultado.hidden = false;
  }

  function atualizarCalculo(opcoes) {
    var silenciosoContaVazia = Boolean(opcoes && opcoes.silenciosoContaVazia);
    var focarPrimeiroErro = Boolean(opcoes && opcoes.focarPrimeiroErro);

    var resultado = calc.calcularDivisao({
      valorContaTexto: inputConta.value,
      percentualTexto: inputGorjeta.value,
      pessoasTexto: inputPessoas.value
    });

    if (!resultado.ok) {
      ocultarResultado();
      var contaVazia = String(inputConta.value || "").trim() === "";
      var erroContaExibir = (silenciosoContaVazia && contaVazia)
        ? ""
        : (resultado.erros.conta || "");

      definirErro(inputConta, erroConta, erroContaExibir);
      definirErro(inputGorjeta, erroGorjeta, resultado.erros.gorjeta || "");
      definirErro(inputPessoas, erroPessoas, resultado.erros.pessoas || "");

      if (focarPrimeiroErro) {
        if (erroContaExibir) {
          inputConta.focus();
        } else if (resultado.erros.gorjeta) {
          inputGorjeta.focus();
        } else if (resultado.erros.pessoas) {
          inputPessoas.focus();
        }
      }
      return;
    }

    definirErro(inputConta, erroConta, "");
    definirErro(inputGorjeta, erroGorjeta, "");
    definirErro(inputPessoas, erroPessoas, "");
    exibirResultado(resultado);
  }

  function copiarViaTextarea(texto) {
    var area = document.createElement("textarea");
    area.value = texto;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.top = "-9999px";
    area.style.left = "-9999px";
    document.body.appendChild(area);
    area.select();
    area.setSelectionRange(0, texto.length);

    var copiou = false;
    try {
      copiou = Boolean(document.execCommand("copy"));
    } catch (_erro) {
      copiou = false;
    }

    document.body.removeChild(area);
    return copiou;
  }

  function copiarResumo() {
    if (!ultimoResultadoValido) {
      return;
    }

    var texto = calc.formatarResumoTexto(ultimoResultadoValido);
    if (!texto) {
      return;
    }

    var msgSucesso = "Resumo copiado! Agora é só colar na mensagem.";
    var msgErro = "Não foi possível copiar automaticamente neste navegador. Copie os valores exibidos acima.";

    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function" && window.isSecureContext) {
      navigator.clipboard.writeText(texto).then(function () {
        exibirFeedbackCopia(msgSucesso, true);
      }).catch(function () {
        if (copiarViaTextarea(texto)) {
          exibirFeedbackCopia(msgSucesso, true);
        } else {
          exibirFeedbackCopia(msgErro, false);
        }
      });
      return;
    }

    if (copiarViaTextarea(texto)) {
      exibirFeedbackCopia(msgSucesso, true);
    } else {
      exibirFeedbackCopia(msgErro, false);
    }
  }

  function limparCalculadora() {
    inputConta.value = "";
    inputGorjeta.value = "10";
    inputPessoas.value = "1";
    atualizarEstadoAtalhos("10");
    definirErro(inputConta, erroConta, "");
    definirErro(inputGorjeta, erroGorjeta, "");
    definirErro(inputPessoas, erroPessoas, "");
    ocultarResultado();
    inputConta.focus();
  }

  for (var i = 0; i < botoesAtalho.length; i++) {
    botoesAtalho[i].addEventListener("click", function (evento) {
      var valor = evento.currentTarget.getAttribute("data-percentual");
      inputGorjeta.value = valor;
      atualizarEstadoAtalhos(valor);
      atualizarCalculo({ silenciosoContaVazia: true });
    });
  }

  inputConta.addEventListener("input", function () {
    atualizarCalculo({ silenciosoContaVazia: true });
  });

  inputGorjeta.addEventListener("input", function () {
    atualizarEstadoAtalhos(inputGorjeta.value);
    atualizarCalculo({ silenciosoContaVazia: true });
  });

  inputPessoas.addEventListener("input", function () {
    atualizarCalculo({ silenciosoContaVazia: true });
  });

  form.addEventListener("submit", function (evento) {
    evento.preventDefault();
    atualizarCalculo({ silenciosoContaVazia: false, focarPrimeiroErro: true });
  });

  if (btnLimpar) {
    btnLimpar.addEventListener("click", limparCalculadora);
  }

  if (btnCopiar) {
    btnCopiar.addEventListener("click", copiarResumo);
  }

  atualizarEstadoAtalhos(inputGorjeta.value);
})();
