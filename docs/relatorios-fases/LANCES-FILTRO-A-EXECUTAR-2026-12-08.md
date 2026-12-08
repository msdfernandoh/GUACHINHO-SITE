# Filtro A Executar e total de cotas

O filtro **A Executar** lista e conta cotas com número oficial e revisão
salva cujo primeiro lance ou alteração aguarda envio. O botão e o seletor
controlam a mesma lista. As cotas pendentes sem número continuam sinalizadas
na contagem de bloqueios.

Uma cota contemplada ou cancelada fica fora dos filtros de situação operacional
e da seleção para execução. A cota 1173/0159 pode ser consultada pelo filtro de
status **Contemplada**, inclusive quando uma estratégia anterior consta como
ativa. Cada cota ocupa uma única categoria nos cards. **Canceladas** é exibido
como subtotal separado.

O teste no Chrome verificou os dois filtros, a filtragem por consultor
e a exclusão de contempladas e canceladas com estratégia antiga ativa.
Os testes direcionados também verificaram que os subtotais somam
exatamente o total de cotas.
