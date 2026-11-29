(function (root) {
  "use strict";

  var VALOR_MINIMO_CENTAVOS = 1;
  var VALOR_MAXIMO_CENTAVOS = 9999999; // R$ 99.999,99
  var PERCENTUAL_MINIMO = 0;
  var PERCENTUAL_MAXIMO = 100;
  var PESSOAS_MINIMO = 1;
  var PESSOAS_MAXIMO = 50;

  /**
   * Converte e valida o valor da conta em centavos inteiros.
   * Aceita: "100", "100,50", "100.50", "1.250,50", "1.250".
   * Rejeita: vazio, zero, negativo, letras, mais de 2 casas decimais ou acima de R$ 99.999,99.
   */
  function parseValorConta(entrada) {
    if (entrada === null || entrada === undefined) {
      return { ok: false, erro: "Informe o valor da conta." };
    }

    var texto = String(entrada).trim();
    if (texto === "") {
      return { ok: false, erro: "Informe o valor da conta." };
    }

    // Remove prefixo opcional "R$" e espacos internos ao redor dele
    texto = texto.replace(/^R\$\s*/i, "").trim();
    if (texto === "") {
      return { ok: false, erro: "Informe o valor da conta." };
    }

    if (texto.charAt(0) === "-") {
      return {
        ok: false,
        erro: "Use apenas valores positivos em reais (exemplo: 100,00)."
      };
    }

    // Permite apenas digitos, pontos e virgulas
    if (!/^[0-9.,]+$/.test(texto)) {
      return {
        ok: false,
        erro: "Digite apenas números em reais (exemplo: 100,00)."
      };
    }

    var parteInteira = "";
    var parteDecimal = "";

    var temVirgula = texto.indexOf(",") !== -1;
    var temPonto = texto.indexOf(".") !== -1;

    if (temVirgula && temPonto) {
      // Padrao brasileiro: pontos como milhar e uma unica virgula decimal (ex.: 1.250,50)
      var partesBr = texto.split(",");
      if (partesBr.length !== 2) {
        return {
          ok: false,
          erro: "Formato inválido para o valor da conta (exemplo: 1.250,50)."
        };
      }
      if (!/^[1-9]\d{0,2}(\.\d{3})+$/.test(partesBr[0])) {
        return {
          ok: false,
          erro: "Formato inválido para o valor da conta (exemplo: 1.250,50)."
        };
      }
      parteInteira = partesBr[0].replace(/\./g, "");
      parteDecimal = partesBr[1];
    } else if (temVirgula) {
      var partesVirgula = texto.split(",");
      if (partesVirgula.length !== 2 || partesVirgula[0] === "") {
        return {
          ok: false,
          erro: "Formato inválido para o valor da conta (exemplo: 100,00)."
        };
      }
      parteInteira = partesVirgula[0];
      parteDecimal = partesVirgula[1];
    } else if (temPonto) {
      // Se for formato de milhar brasileiro sem centavos (ex.: 1.250 ou 12.345)
      if (/^[1-9]\d{0,2}(\.\d{3})+$/.test(texto)) {
        parteInteira = texto.replace(/\./g, "");
        parteDecimal = "";
      } else {
        // Caso contrario, ponto decimal unico (ex.: 100.50)
        var partesPonto = texto.split(".");
        if (partesPonto.length !== 2 || partesPonto[0] === "") {
          return {
            ok: false,
            erro: "Formato inválido para o valor da conta (exemplo: 100,00)."
          };
        }
        parteInteira = partesPonto[0];
        parteDecimal = partesPonto[1];
      }
    } else {
      parteInteira = texto;
      parteDecimal = "";
    }

    if (parteDecimal.length > 2) {
      return {
        ok: false,
        erro: "Use no máximo duas casas decimais para os centavos (exemplo: 100,50)."
      };
    }

    if ((temVirgula || (temPonto && !/^[1-9]\d{0,2}(\.\d{3})+$/.test(texto))) && parteDecimal.length === 0) {
      return {
        ok: false,
        erro: "Informe os centavos após o separador ou remova o separador (exemplo: 100,00)."
      };
    }

    var reais = parseInt(parteInteira, 10);
    var centavosTexto = parteDecimal === "" ? "00" : (parteDecimal.length === 1 ? parteDecimal + "0" : parteDecimal);
    var centavos = parseInt(centavosTexto, 10);
    var totalCentavos = reais * 100 + centavos;

    if (!Number.isFinite(totalCentavos) || totalCentavos < VALOR_MINIMO_CENTAVOS) {
      return { ok: false, erro: "Informe um valor de conta maior que R$ 0,00." };
    }

    if (totalCentavos > VALOR_MAXIMO_CENTAVOS) {
      return {
        ok: false,
        erro: "O valor da conta deve ser de no máximo R$ 99.999,99."
      };
    }

    return { ok: true, valor: totalCentavos };
  }

  /**
   * Valida o percentual de gorjeta: numero inteiro de 0 a 100.
   */
  function validarPercentual(entrada) {
    if (entrada === null || entrada === undefined) {
      return { ok: false, erro: "Informe um percentual inteiro de 0% a 100%." };
    }

    var texto = String(entrada).trim().replace(/%$/, "").trim();
    if (texto === "") {
      return { ok: false, erro: "Informe um percentual inteiro de 0% a 100%." };
    }

    if (!/^\d+$/.test(texto)) {
      return { ok: false, erro: "O percentual de gorjeta deve ser um número inteiro de 0% a 100%." };
    }

    var percentual = parseInt(texto, 10);
    if (percentual < PERCENTUAL_MINIMO || percentual > PERCENTUAL_MAXIMO) {
      return { ok: false, erro: "O percentual de gorjeta deve estar entre 0% e 100%." };
    }

    return { ok: true, valor: percentual };
  }

  /**
   * Valida o numero de pessoas: numero inteiro de 1 a 50.
   */
  function validarNumeroPessoas(entrada) {
    if (entrada === null || entrada === undefined) {
      return { ok: false, erro: "Informe um número inteiro de 1 a 50 pessoas." };
    }

    var texto = String(entrada).trim();
    if (texto === "") {
      return { ok: false, erro: "Informe um número inteiro de 1 a 50 pessoas." };
    }

    if (!/^\d+$/.test(texto)) {
      return { ok: false, erro: "O número de pessoas deve ser um inteiro de 1 a 50." };
    }

    var pessoas = parseInt(texto, 10);
    if (pessoas < PESSOAS_MINIMO || pessoas > PESSOAS_MAXIMO) {
      return { ok: false, erro: "Informe um número inteiro de 1 a 50 pessoas." };
    }

    return { ok: true, valor: pessoas };
  }

  /**
   * Formata um valor inteiro em centavos para o padrao monetario brasileiro (ex.: "R$ 1.250,50").
   */
  function formatarMoedaBRL(centavos) {
    var inteiro = Math.round(Number(centavos) || 0);
    var negativo = inteiro < 0;
    var absoluto = Math.abs(inteiro);
    var reais = Math.floor(absoluto / 100);
    var restoCentavos = absoluto % 100;

    var reaisStr = String(reais).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    var centavosStr = restoCentavos < 10 ? "0" + restoCentavos : String(restoCentavos);

    return (negativo ? "-R$ " : "R$ ") + reaisStr + "," + centavosStr;
  }

  /**
   * Valida todas as entradas e calcula gorjeta, total com gorjeta e divisao exata em centavos inteiros.
   * Os centavos de sobra sao distribuidos (+1 centavo) entre as primeiras pessoas para fechar a soma exata.
   */
  function calcularDivisao(entrada) {
    var dados = entrada || {};
    var resConta = parseValorConta(dados.valorContaTexto);
    var resPercentual = validarPercentual(dados.percentualTexto);
    var resPessoas = validarNumeroPessoas(dados.pessoasTexto);

    var erros = {};
    var temErro = false;

    if (!resConta.ok) {
      erros.conta = resConta.erro;
      temErro = true;
    }
    if (!resPercentual.ok) {
      erros.gorjeta = resPercentual.erro;
      temErro = true;
    }
    if (!resPessoas.ok) {
      erros.pessoas = resPessoas.erro;
      temErro = true;
    }

    if (temErro) {
      return { ok: false, erros: erros };
    }

    var contaCentavos = resConta.valor;
    var percentualGorjeta = resPercentual.valor;
    var numeroPessoas = resPessoas.valor;

    var gorjetaCentavos = Math.round((contaCentavos * percentualGorjeta) / 100);
    var totalComGorjetaCentavos = contaCentavos + gorjetaCentavos;

    var valorBasePessoaCentavos = Math.floor(totalComGorjetaCentavos / numeroPessoas);
    var pessoasComCentavoExtra = totalComGorjetaCentavos % numeroPessoas;
    var pessoasValorBase = numeroPessoas - pessoasComCentavoExtra;
    var valorPessoaComExtraCentavos = pessoasComCentavoExtra > 0
      ? valorBasePessoaCentavos + 1
      : valorBasePessoaCentavos;

    return {
      ok: true,
      contaCentavos: contaCentavos,
      percentualGorjeta: percentualGorjeta,
      gorjetaCentavos: gorjetaCentavos,
      totalComGorjetaCentavos: totalComGorjetaCentavos,
      numeroPessoas: numeroPessoas,
      valorBasePessoaCentavos: valorBasePessoaCentavos,
      pessoasComCentavoExtra: pessoasComCentavoExtra,
      pessoasValorBase: pessoasValorBase,
      valorPessoaComExtraCentavos: valorPessoaComExtraCentavos
    };
  }

  function textoPessoasResumo(quantidade) {
    return quantidade === 1 ? "1 pessoa paga" : quantidade + " pessoas pagam";
  }

  /**
   * Formata um resultado valido em texto de multiplas linhas pronto para envio por mensagem.
   */
  function formatarResumoTexto(resultado) {
    if (!resultado || !resultado.ok) {
      return "";
    }

    var linhas = [
      "Conta: " + formatarMoedaBRL(resultado.contaCentavos),
      "Gorjeta (" + resultado.percentualGorjeta + "%): " + formatarMoedaBRL(resultado.gorjetaCentavos),
      "Total com gorjeta: " + formatarMoedaBRL(resultado.totalComGorjetaCentavos)
    ];

    if (resultado.numeroPessoas === 1) {
      linhas.push("Valor por pessoa (1 pessoa): " + formatarMoedaBRL(resultado.valorBasePessoaCentavos));
    } else if (resultado.pessoasComCentavoExtra === 0) {
      linhas.push(
        "Valor por pessoa (" + resultado.numeroPessoas + " pessoas): " +
        formatarMoedaBRL(resultado.valorBasePessoaCentavos)
      );
    } else {
      linhas.push(
        "Valor por pessoa (" + resultado.numeroPessoas + " pessoas): " +
        textoPessoasResumo(resultado.pessoasComCentavoExtra) + " " +
        formatarMoedaBRL(resultado.valorPessoaComExtraCentavos) +
        " e " +
        textoPessoasResumo(resultado.pessoasValorBase) + " " +
        formatarMoedaBRL(resultado.valorBasePessoaCentavos) +
        " (R$ 0,01 a mais nas primeiras pessoas)"
      );
    }

    return linhas.join("\n");
  }

  var api = {
    VALOR_MINIMO_CENTAVOS: VALOR_MINIMO_CENTAVOS,
    VALOR_MAXIMO_CENTAVOS: VALOR_MAXIMO_CENTAVOS,
    PERCENTUAL_MINIMO: PERCENTUAL_MINIMO,
    PERCENTUAL_MAXIMO: PERCENTUAL_MAXIMO,
    PESSOAS_MINIMO: PESSOAS_MINIMO,
    PESSOAS_MAXIMO: PESSOAS_MAXIMO,
    parseValorConta: parseValorConta,
    validarPercentual: validarPercentual,
    validarNumeroPessoas: validarNumeroPessoas,
    calcularDivisao: calcularDivisao,
    formatarMoedaBRL: formatarMoedaBRL,
    formatarResumoTexto: formatarResumoTexto
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else {
    root.CalculadoraGorjeta = api;
  }
})(typeof window !== "undefined" ? window : globalThis);
