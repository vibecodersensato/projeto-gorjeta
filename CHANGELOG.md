# Histórico de versões

Todas as mudanças relevantes deste projeto são registradas aqui.

## [Não lançado]

### Adicionado

- Agora os resultados (gorjeta, total com gorjeta e valor por pessoa) são atualizados imediatamente a cada alteração válida nas entradas, mantendo o botão **Calcular** como apoio e ocultando o resultado se algum campo ficar inválido.
- Agora é possível copiar o resumo do cálculo em linhas separadas (incluindo o detalhamento de centavos de sobra, quando houver) com confirmação visível e acessível para colar direto em mensagens.
- Agora há o botão **Limpar** para reiniciar a calculadora em um clique, restaurando os padrões (`10%` de gorjeta e `1` pessoa) e devolvendo o foco ao campo do valor da conta.

## [1.0.0] - 2026-11-28

### Adicionado

- Agora é possível informar o valor da conta em reais (de R$ 0,01 a R$ 99.999,99, com vírgula, ponto ou separador de milhar brasileiro) com mensagens claras em caso de erro.
- Agora é possível escolher a gorjeta pelos atalhos `0%`, `10%` (padrão), `15%` e `20%` ou digitar um percentual inteiro de `0%` a `100%`.
- Agora é possível informar o número de pessoas (`1` a `50`) e calcular a gorjeta, o total com gorjeta e o valor por pessoa.
- Agora, quando a divisão não for exata, os centavos de sobra são distribuídos nas primeiras pessoas com aviso explícito de quanto cada pessoa paga, garantindo soma exata ao centavo.
