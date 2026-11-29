(function (root) {
  "use strict";

  var calc = typeof module !== "undefined" && module.exports
    ? require("../js/calc.js")
    : root.CalculadoraGorjeta;

  var resultados = [];

  function assertEqual(atual, esperado, mensagem) {
    if (atual !== esperado) {
      throw new Error(
        (mensagem ? mensagem + " — " : "") +
        "esperado: " + JSON.stringify(esperado) +
        ", obtido: " + JSON.stringify(atual)
      );
    }
  }

  function assertTrue(condicao, mensagem) {
    if (!condicao) {
      throw new Error(mensagem || "Esperado verdadeiro, obtido falso.");
    }
  }

  function teste(nome, fn) {
    try {
      fn();
      resultados.push({ nome: nome, ok: true });
    } catch (erro) {
      resultados.push({ nome: nome, ok: false, erro: erro.message });
    }
  }

  // --- Validacao do valor da conta ---
  teste("Aceita valor com virgula decimal (100,50)", function () {
    var r = calc.parseValorConta("100,50");
    assertTrue(r.ok);
    assertEqual(r.valor, 10050);
  });

  teste("Aceita valor com ponto decimal (100.50)", function () {
    var r = calc.parseValorConta("100.50");
    assertTrue(r.ok);
    assertEqual(r.valor, 10050);
  });

  teste("Aceita separador de milhar brasileiro com centavos (1.250,50)", function () {
    var r = calc.parseValorConta("1.250,50");
    assertTrue(r.ok);
    assertEqual(r.valor, 125050);
  });

  teste("Aceita separador de milhar brasileiro sem centavos (1.250)", function () {
    var r = calc.parseValorConta("1.250");
    assertTrue(r.ok);
    assertEqual(r.valor, 125000);
  });

  teste("Aceita limites minimo (0,01) e maximo (99.999,99)", function () {
    var min = calc.parseValorConta("0,01");
    var max = calc.parseValorConta("99.999,99");
    assertTrue(min.ok);
    assertEqual(min.valor, 1);
    assertTrue(max.ok);
    assertEqual(max.valor, 9999999);
  });

  teste("Recusa conta vazia ou zero", function () {
    assertEqual(calc.parseValorConta("").ok, false);
    assertEqual(calc.parseValorConta("   ").ok, false);
    assertEqual(calc.parseValorConta("0").ok, false);
    assertEqual(calc.parseValorConta("0,00").ok, false);
  });

  teste("Recusa letras, valor negativo, mais de 2 casas decimais e acima do maximo", function () {
    assertEqual(calc.parseValorConta("abc").ok, false);
    assertEqual(calc.parseValorConta("-10,00").ok, false);
    assertEqual(calc.parseValorConta("100,555").ok, false);
    assertEqual(calc.parseValorConta("0.555").ok, false);
    assertEqual(calc.parseValorConta("100000,00").ok, false);
    assertEqual(calc.parseValorConta("100,").ok, false);
  });

  // --- Validacao do percentual de gorjeta ---
  teste("Aceita percentuais inteiros de 0 a 100", function () {
    assertEqual(calc.validarPercentual("0").valor, 0);
    assertEqual(calc.validarPercentual("10").valor, 10);
    assertEqual(calc.validarPercentual("15").valor, 15);
    assertEqual(calc.validarPercentual("20").valor, 20);
    assertEqual(calc.validarPercentual("100").valor, 100);
  });

  teste("Recusa percentual vazio, negativo, acima de 100, decimal ou letras", function () {
    assertEqual(calc.validarPercentual("").ok, false);
    assertEqual(calc.validarPercentual("-5").ok, false);
    assertEqual(calc.validarPercentual("101").ok, false);
    assertEqual(calc.validarPercentual("12,5").ok, false);
    assertEqual(calc.validarPercentual("12.5").ok, false);
    assertEqual(calc.validarPercentual("dez").ok, false);
  });

  // --- Validacao do numero de pessoas ---
  teste("Aceita numero inteiro de pessoas de 1 a 50", function () {
    assertEqual(calc.validarNumeroPessoas("1").valor, 1);
    assertEqual(calc.validarNumeroPessoas("3").valor, 3);
    assertEqual(calc.validarNumeroPessoas("50").valor, 50);
  });

  teste("Recusa numero de pessoas vazio, zero, negativo, acima de 50 ou decimal", function () {
    assertEqual(calc.validarNumeroPessoas("").ok, false);
    assertEqual(calc.validarNumeroPessoas("0").ok, false);
    assertEqual(calc.validarNumeroPessoas("-2").ok, false);
    assertEqual(calc.validarNumeroPessoas("51").ok, false);
    assertEqual(calc.validarNumeroPessoas("2,5").ok, false);
    assertEqual(calc.validarNumeroPessoas("2.5").ok, false);
  });

  // --- Calculo de gorjeta e divisao exata ---
  teste("Calcula conta individual: R$ 100,00 + 10% para 1 pessoa", function () {
    var r = calc.calcularDivisao({
      valorContaTexto: "100,00",
      percentualTexto: "10",
      pessoasTexto: "1"
    });
    assertTrue(r.ok);
    assertEqual(r.gorjetaCentavos, 1000);
    assertEqual(r.totalComGorjetaCentavos, 11000);
    assertEqual(r.valorBasePessoaCentavos, 11000);
    assertEqual(r.pessoasComCentavoExtra, 0);
  });

  teste("Distribui centavos de sobra: R$ 100,00 + 10% para 3 pessoas", function () {
    var r = calc.calcularDivisao({
      valorContaTexto: "100,00",
      percentualTexto: "10",
      pessoasTexto: "3"
    });
    assertTrue(r.ok);
    assertEqual(r.totalComGorjetaCentavos, 11000);
    assertEqual(r.pessoasComCentavoExtra, 2);
    assertEqual(r.valorPessoaComExtraCentavos, 3667);
    assertEqual(r.pessoasValorBase, 1);
    assertEqual(r.valorBasePessoaCentavos, 3666);

    var soma = r.pessoasComCentavoExtra * r.valorPessoaComExtraCentavos +
      r.pessoasValorBase * r.valorBasePessoaCentavos;
    assertEqual(soma, r.totalComGorjetaCentavos, "Soma deve fechar ao centavo");
  });

  teste("Caso extremo: R$ 0,01 com 0% de gorjeta para 3 pessoas", function () {
    var r = calc.calcularDivisao({
      valorContaTexto: "0,01",
      percentualTexto: "0",
      pessoasTexto: "3"
    });
    assertTrue(r.ok);
    assertEqual(r.totalComGorjetaCentavos, 1);
    assertEqual(r.pessoasComCentavoExtra, 1);
    assertEqual(r.valorPessoaComExtraCentavos, 1);
    assertEqual(r.pessoasValorBase, 2);
    assertEqual(r.valorBasePessoaCentavos, 0);
  });

  teste("Invariante de soma exata (0 centavos de diferenca) em multiplas divisoes", function () {
    var contas = ["0,01", "19,99", "87,45", "100,00", "333,33", "1.250,50", "99.999,99"];
    var percentuais = ["0", "7", "10", "15", "20", "100"];
    var grupos = ["1", "2", "3", "7", "9", "13", "50"];

    for (var i = 0; i < contas.length; i++) {
      for (var j = 0; j < percentuais.length; j++) {
        for (var k = 0; k < grupos.length; k++) {
          var r = calc.calcularDivisao({
            valorContaTexto: contas[i],
            percentualTexto: percentuais[j],
            pessoasTexto: grupos[k]
          });
          assertTrue(r.ok);
          var soma = r.pessoasComCentavoExtra * r.valorPessoaComExtraCentavos +
            r.pessoasValorBase * r.valorBasePessoaCentavos;
          assertEqual(
            soma,
            r.totalComGorjetaCentavos,
            "Falha na soma exata para " + contas[i] + " + " + percentuais[j] + "% / " + grupos[k]
          );
        }
      }
    }
  });

  teste("Nao calcula e retorna erros quando qualquer campo e invalido", function () {
    var r = calc.calcularDivisao({
      valorContaTexto: "0",
      percentualTexto: "150",
      pessoasTexto: "0"
    });
    assertEqual(r.ok, false);
    assertTrue(Boolean(r.erros.conta));
    assertTrue(Boolean(r.erros.gorjeta));
    assertTrue(Boolean(r.erros.pessoas));
  });

  // --- Formatacao em reais ---
  teste("Formata centavos no padrao brasileiro de moeda", function () {
    assertEqual(calc.formatarMoedaBRL(0), "R$ 0,00");
    assertEqual(calc.formatarMoedaBRL(1), "R$ 0,01");
    assertEqual(calc.formatarMoedaBRL(3667), "R$ 36,67");
    assertEqual(calc.formatarMoedaBRL(125050), "R$ 1.250,50");
    assertEqual(calc.formatarMoedaBRL(9999999), "R$ 99.999,99");
  });

  // --- Formatacao do resumo em texto ---
  teste("Formata resumo em linhas separadas para conta individual (1 pessoa)", function () {
    var r = calc.calcularDivisao({
      valorContaTexto: "100,00",
      percentualTexto: "10",
      pessoasTexto: "1"
    });
    var esperado = [
      "Conta: R$ 100,00",
      "Gorjeta (10%): R$ 10,00",
      "Total com gorjeta: R$ 110,00",
      "Valor por pessoa (1 pessoa): R$ 110,00"
    ].join("\n");
    assertEqual(calc.formatarResumoTexto(r), esperado);
  });

  teste("Formata resumo em linhas separadas para grupo com divisao exata", function () {
    var r = calc.calcularDivisao({
      valorContaTexto: "100,00",
      percentualTexto: "10",
      pessoasTexto: "2"
    });
    var esperado = [
      "Conta: R$ 100,00",
      "Gorjeta (10%): R$ 10,00",
      "Total com gorjeta: R$ 110,00",
      "Valor por pessoa (2 pessoas): R$ 55,00"
    ].join("\n");
    assertEqual(calc.formatarResumoTexto(r), esperado);
  });

  teste("Formata resumo com centavos de sobra (plural extra e singular base)", function () {
    var r = calc.calcularDivisao({
      valorContaTexto: "100,00",
      percentualTexto: "10",
      pessoasTexto: "3"
    });
    var esperado = [
      "Conta: R$ 100,00",
      "Gorjeta (10%): R$ 10,00",
      "Total com gorjeta: R$ 110,00",
      "Valor por pessoa (3 pessoas): 2 pessoas pagam R$ 36,67 e 1 pessoa paga R$ 36,66 (R$ 0,01 a mais nas primeiras pessoas)"
    ].join("\n");
    assertEqual(calc.formatarResumoTexto(r), esperado);
  });

  teste("Formata resumo com centavos de sobra (singular extra e plural base)", function () {
    var r = calc.calcularDivisao({
      valorContaTexto: "0,01",
      percentualTexto: "0",
      pessoasTexto: "3"
    });
    var esperado = [
      "Conta: R$ 0,01",
      "Gorjeta (0%): R$ 0,00",
      "Total com gorjeta: R$ 0,01",
      "Valor por pessoa (3 pessoas): 1 pessoa paga R$ 0,01 e 2 pessoas pagam R$ 0,00 (R$ 0,01 a mais nas primeiras pessoas)"
    ].join("\n");
    assertEqual(calc.formatarResumoTexto(r), esperado);
  });

  teste("Retorna texto vazio ao tentar formatar resumo de resultado invalido ou nulo", function () {
    assertEqual(calc.formatarResumoTexto(null), "");
    assertEqual(calc.formatarResumoTexto({ ok: false, erros: { conta: "Erro" } }), "");
  });

  // --- Execucao / exibicao ---
  var total = resultados.length;
  var falhas = resultados.filter(function (item) { return !item.ok; });

  if (typeof module !== "undefined" && module.exports) {
    resultados.forEach(function (item) {
      if (item.ok) {
        console.log("PASSOU: " + item.nome);
      } else {
        console.error("FALHOU: " + item.nome + " -> " + item.erro);
      }
    });
    console.log("Resumo: " + (total - falhas.length) + "/" + total + " testes aprovados.");
    if (falhas.length > 0) {
      process.exit(1);
    }
  } else if (typeof document !== "undefined") {
    root.ResultadosTestesCalculadora = {
      total: total,
      falhas: falhas.length,
      itens: resultados
    };
  }
})(typeof window !== "undefined" ? window : globalThis);
