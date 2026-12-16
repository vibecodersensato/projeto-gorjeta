# Calculadora de gorjeta e divisão de conta

Calcula a gorjeta e divide o total em reais de forma rápida e sem diferença de centavos, eliminando a demora e os erros comuns ao fechar a conta no fim de uma refeição.

## Experimente

Acesse https://vibecodersensato.github.io/projeto-gorjeta/ para experimentar o projeto funcionando.

## Para quem é

- **Organizador da conta do grupo:** calcula a gorjeta e divide o total com gorjeta entre as pessoas sem diferença na soma final, deixando claro quem paga um centavo a mais quando houver centavos de sobra.
- **Cliente individual:** calcula com segurança o valor da gorjeta e o total a pagar na própria conta.

## Funcionalidades

- **Valor da conta em reais:** aceita valores de R$ 0,01 a R$ 99.999,99 com vírgula decimal, ponto decimal ou separador de milhar brasileiro (ex.: `1.250,50`), ocultando o resultado e orientando com exemplos quando a entrada for inválida.
- **Escolha rápida ou personalizada da gorjeta:** oferece atalhos de `0%`, `10%` (padrão), `15%` e `20%`, além de campo para qualquer percentual inteiro de `0%` a `100%`.
- **Divisão entre pessoas:** permite dividir o total com gorjeta entre `1` (padrão) e `50` pessoas.
- **Soma exata ao centavo:** exibe a gorjeta, o total com gorjeta e o valor por pessoa, distribuindo os centavos de sobra (+R$ 0,01) nas primeiras pessoas e avisando claramente quantas pessoas pagam cada valor para fechar a soma sem diferença.
- **Atualização imediata:** recalcula os resultados na hora a cada alteração válida nos campos ou nos atalhos de gorjeta (mantendo o botão **Calcular** como apoio), ocultando o resultado imediatamente se algum valor ficar inválido.
- **Cópia do resumo para mensagem:** permite copiar com um clique o resumo completo em linhas separadas (conta, gorjeta, total com gorjeta, valor por pessoa e centavos de sobra, quando houver) pronto para colar no WhatsApp ou outro aplicativo de mensagem.
- **Reinício rápido:** oferece o botão **Limpar** para apagar os valores e voltar imediatamente aos padrões (`10%` de gorjeta e `1` pessoa).

## Tecnologias

- HTML5, CSS3 e JavaScript puro (ES2023+)
- GitHub Pages (hospedagem estática)

## Estrutura do projeto

    index.html          Página principal da calculadora
    css/                Estilos responsivos de alto contraste
    js/                 Lógica de cálculo em centavos inteiros e interações da tela
    tests/              Suíte de testes automatizados executável direto no navegador

## Como rodar

### Pré-requisitos

- Um navegador moderno (Chrome, Safari, Edge ou Firefox). Nenhuma instalação é necessária.

### Comandos

| Ação | Comando |
|---|---|
| Rodar em desenvolvimento | Abrir `index.html` no navegador (ou `npx serve .` opcional) |
| Rodar os testes | Abrir `tests/tests.html` no navegador (ou `node tests/calc.test.js`) |

## Versão atual

1.0.0. O histórico completo está em [CHANGELOG.md](CHANGELOG.md).

## Este projeto foi criado com Urdume

<a href="https://github.com/gustavoguanabara/urdume"><picture><source media="(prefers-color-scheme: dark)" srcset="urdume/imgs/urdume-flat-light.png"><img src="urdume/imgs/urdume-flat-dark.png" width="80" align="left" alt="Símbolo do Urdume"></picture></a>

Este projeto foi especificado e construído com o **Urdume**, uma estrutura para criar software conversando com agentes de IA, com a especificação antes do código. O Urdume foi criado pelo professor Gustavo Guanabara, do Curso em Vídeo. [Conheça o Urdume](https://github.com/gustavoguanabara/urdume).

<br clear="left">
