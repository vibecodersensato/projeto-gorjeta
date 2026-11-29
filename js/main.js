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

  var erroConta = document.getElementById("erro-conta");
  var erroGorjeta = document.getElementById("erro-gorjeta");
  var erroPessoas = document.getElementById("erro-pessoas");

  var areaResultado = document.getElementById("area-resultado");
  var resGorjeta = document.getElementById("res-gorjeta");
  var resTotal = document.getElementById("res-total");
  var resPorPessoa = document.getElementById("res-por-pessoa");
  var resSobra = document.getElementById("res-sobra");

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

  function ocultarResultado() {
    areaResultado.hidden = true;
    resGorjeta.textContent = "";
    resTotal.textContent = "";
    resPorPessoa.textContent = "";
    resSobra.textContent = "";
    resSobra.hidden = true;
  }

  function textoPessoas(quantidade) {
    return quantidade === 1 ? "1 pessoa paga" : quantidade + " pessoas pagam";
  }

  function exibirResultado(resultado) {
    var gorjetaFmt = calc.formatarMoedaBRL(resultado.gorjetaCentavos);
    var totalFmt = calc.formatarMoedaBRL(resultado.totalComGorjetaCentavos);
    var baseFmt = calc.formatarMoedaBRL(resultado.valorBasePessoaCentavos);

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

    areaResultado.hidden = false;
  }

  for (var i = 0; i < botoesAtalho.length; i++) {
    botoesAtalho[i].addEventListener("click", function (evento) {
      var valor = evento.currentTarget.getAttribute("data-percentual");
      inputGorjeta.value = valor;
      atualizarEstadoAtalhos(valor);
      definirErro(inputGorjeta, erroGorjeta, "");
    });
  }

  inputGorjeta.addEventListener("input", function () {
    atualizarEstadoAtalhos(inputGorjeta.value);
  });

  form.addEventListener("submit", function (evento) {
    evento.preventDefault();

    var resultado = calc.calcularDivisao({
      valorContaTexto: inputConta.value,
      percentualTexto: inputGorjeta.value,
      pessoasTexto: inputPessoas.value
    });

    if (!resultado.ok) {
      ocultarResultado();
      definirErro(inputConta, erroConta, resultado.erros.conta || "");
      definirErro(inputGorjeta, erroGorjeta, resultado.erros.gorjeta || "");
      definirErro(inputPessoas, erroPessoas, resultado.erros.pessoas || "");

      if (resultado.erros.conta) {
        inputConta.focus();
      } else if (resultado.erros.gorjeta) {
        inputGorjeta.focus();
      } else if (resultado.erros.pessoas) {
        inputPessoas.focus();
      }
      return;
    }

    definirErro(inputConta, erroConta, "");
    definirErro(inputGorjeta, erroGorjeta, "");
    definirErro(inputPessoas, erroPessoas, "");
    exibirResultado(resultado);
  });

  atualizarEstadoAtalhos(inputGorjeta.value);
})();
