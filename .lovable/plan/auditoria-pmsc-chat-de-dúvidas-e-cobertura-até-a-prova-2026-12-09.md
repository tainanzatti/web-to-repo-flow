# Auditoria PMSC, chat de dúvidas e cobertura até a prova

## 1. Conferência do edital e dos gabaritos

- Usar como referência o Edital 002/CCP/2026 retificado em 03/12/2026 e a legislação/jurisprudência vigente.
- Manter os tópicos que coincidem com o Anexo II, corrigir nomes ou alcance quando necessário e sinalizar conteúdo antigo fora do programa.
- Auditar as questões dos 3 simulados concluídos, os 53 erros de flashcards e os 2 materiais de questões salvos.
- Corrigir gabarito/explicação quando houver erro comprovável; marcar como invalidada uma questão ambígua, sem resposta correta ou fora do edital, sem apagar o histórico do usuário.
- Impedir que novas questões e flashcards sejam aceitos quando a revisão independente discordar do gabarito ou identificar ambiguidade. Corrigir também o identificador retirado do modelo revisor atual.

## 2. Nova aba “Dúvidas IA”

- Conversas separadas, com lista lateral, nova conversa e página própria por conversa.
- Histórico salvo na conta e disponível em qualquer aparelho.
- Respostas em streaming, com markdown, indicação de digitação e foco preservado no campo de texto.
- A IA responderá em português, com foco no edital PMSC/AOCP, e deixará claro quando uma referência legal precisar de conferência oficial.
- Cada conversa e mensagem ficará restrita ao usuário autenticado.

## 3. Revisar tudo até 11/12/2026

- Substituir o filtro que exclui assuntos novos de baixo peso na reta final por uma fila de cobertura completa.
- Priorizar primeiro o que nunca foi visto ou está vencido, sem abandonar os assuntos de maior peso e menor desempenho.
- Mostrar no Painel quantos tópicos faltam, ritmo diário necessário e previsão de cobertura até 11/12.
- Ajustar os flashcards para permitir revisar toda a fila pendente até a data limite, sem limite diário.

## 4. Verificação

- Adicionar testes das regras de cobertura, fila de revisão e cálculos alterados.
- Corrigir os erros de tipagem já existentes no acesso ao banco.
- Rodar TypeScript, testes, lint e build; testar na tela o chat com duas conversas, recarregamento do histórico e o novo painel de cobertura.

## Detalhes técnicos

- Novas tabelas `chat_threads` e `chat_messages`, com RLS e permissões por usuário.
- Rotas dedicadas `/duvidas` e `/duvidas/$threadId`; a tela atual continuará disponível.
- Chamadas novas usarão `@lovable.dev/ai-gateway` com `openai/gpt-6.1-sol` na superfície Responses.
- Componentes AI Elements já instalados para conversa, mensagens, composer e estado de carregamento.
