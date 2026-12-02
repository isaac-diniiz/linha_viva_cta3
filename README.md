# Linha Viva

Atividade digital **cooperativa** para o ensino fundamental: cada estudante recebe um cartão no próprio celular e a turma, junta, monta uma sequência numa trilha projetada na sala. O professor conduz a conversa e, quando decidir, revela a resposta para a turma comparar.

**Versão no ar:** https://linha-viva.onrender.com

Projeto da disciplina **Ciências e Tecnologias Aplicadas 3**.

![Projeção da sala com a resposta revelada: Ovo e Borboleta na casa certa, Crisálida e Lagarta trocadas](docs/imagens/projecao-revelacao.png)

## Proposta

Ordenar etapas, como as fases da metamorfose, os acontecimentos da história do Brasil ou os trechos de uma narrativa, é uma tarefa que fica mais rica quando a turma precisa **explicar, negociar e revisar** a ordem em conjunto. No Linha Viva, ninguém resolve sozinho: cada estudante tem só uma parte da sequência e depende dos colegas para a linha fazer sentido.

O projeto evita de propósito o que transformaria a atividade em competição: não há ranking, pontuação individual, cronômetro nem eliminação, e a projeção nunca associa nomes a acertos ou erros. A correção serve à conversa mediada pelo professor.

## Experimente em 5 minutos

Use um computador (professor e projeção) e um ou mais celulares (alunos). No plano gratuito do Render, o primeiro acesso depois de um tempo parado pode levar cerca de 1 minuto para carregar.

1. **Professor:** abra https://linha-viva.onrender.com/demo/professor, clique em **Criar conta**, informe e-mail e uma senha de pelo menos 8 caracteres. Nas próximas vezes, basta **Entrar**.
2. **Projeção:** no painel, clique em **Abrir projeção**. Ela mostra um QR Code e o código da turma.
3. **Preparação:** em **Preparação da atividade**, escolha o tema (por exemplo, _Metamorfose da borboleta_). Com poucas pessoas, aumente **Cartões por participante**; para só conduzir, desmarque **Participar com cartões**. Também dá para montar a sua própria atividade em **Criar linha**.
4. **Alunos:** no celular, aponte a câmera para o QR Code (ou abra o link do painel) e aguarde o cartão.
5. Clique em **Iniciar atividade**. Cada aluno arrasta o cartão até uma casa da trilha, ou escolhe a casa no controle abaixo dele e confirma. A projeção acompanha o cartão **durante o arraste**.
6. Use **Pausar movimentos** para a conversa e **Revelar referência** para comparar. **Encerrar** fecha a atividade; **Nova rodada** recomeça com a mesma turma.

| Projeção, antes de começar                                  | Celular do aluno, depois da revelação            |
| ----------------------------------------------------------- | ------------------------------------------------ |
| ![QR Code e trilha vazia](docs/imagens/projecao-espera.png) | ![Tela do aluno](docs/imagens/celular-aluno.png) |

## O que a atividade faz

- **Trilha de tabuleiro:** casas numeradas, uma por cartão em jogo. Ao soltar numa casa ocupada, o cartão entra ali e empurra os seguintes. Na projeção, o cartão anda pela trilha enquanto o aluno arrasta;
- **Cartões repetidos viram grupo:** quem tem o mesmo cartão vota onde ele fica, e a caixa vai para o consenso (mediana) do grupo, com marcas anônimas de cada voto;
- **Revelação comparada:** a sequência certa aparece numerada acima da trilha; cada cartão mostra "✓ Pode ficar" (está na casa certa) ou "Mudar de lugar". No celular, cada aluno vê só o resultado dos próprios cartões;
- **Atividades prontas e criadas pelo professor:** Ciências, História e Língua Portuguesa, agrupadas por disciplina e série. Cada professor cria, edita e apaga as próprias linhas, que ficam salvas na conta dele;
- **Entrada simples e tolerante:** QR Code ou código da turma; quem chega atrasado ainda vê o endereço e o código na projeção; quem perde a conexão volta sem duplicar o cartão;
- **Acessibilidade:** alternativa ao arraste (escolher a casa e confirmar), estados sempre em texto e não só em cor, leitura à distância e respeito à opção de reduzir movimento.

![Painel do professor com a referência revelada](docs/imagens/painel-professor.png)

## Como funciona por dentro

```mermaid
flowchart LR
  P[Painel do professor] <-->|WebSocket| S
  J[Projeção da sala] <-->|WebSocket| S
  A[Celulares dos alunos] <-->|WebSocket| S
  S[Servidor Node no Render] -->|contas de professor e linhas criadas| B[(Supabase)]
```

- **Interface:** React e TypeScript, num único aplicativo web com telas de professor, projeção e aluno. Não é preciso instalar nada;
- **Servidor:** Node.js com WebSocket. Ele é a fonte de verdade da sessão: valida quem pode mover cada cartão, a versão da linha e o estado da atividade. Durante o arraste, envia até 6 prévias por segundo, e a projeção anima entre elas para o movimento parecer contínuo;
- **Supabase:** guarda só as contas de professor e as linhas criadas, acessadas apenas pelo servidor;
- **Hospedagem:** Render, plano gratuito, publicado a partir da branch `main`.

## Privacidade

- Nenhum dado de estudante é guardado: o aluno entra com uma identificação temporária, e a sessão, os cartões e os votos ficam só na memória do servidor;
- A projeção nunca mostra nomes, os votos só aparecem como marcas anônimas;
- O Supabase guarda só as contas dos professores (e-mail e senha, protegida pelo Supabase Auth) e o texto das linhas que eles criam;
- Chaves e segredos ficam no painel do Render, nunca no repositório.

## Como foi desenvolvido

- **Testes antes do código:** cada mudança começou por testes que falhavam pela falta do comportamento. Hoje são **324 testes** de unidade e integração (Vitest e Testing Library), **52 verificações pgTAP** da versão Supabase e **24 percursos de navegador** com Playwright, em desktop e celular.
- **Integração contínua:** a cada alteração, a CI roda tipos, lint, formatação, testes, build e os percursos de navegador.
- **IA com revisão humana:** o desenvolvimento usou agentes de IA guiados pelo [AGENTS.md](AGENTS.md), que registra as regras do produto e cada decisão com data e motivo. A equipe validou o objetivo pedagógico e as decisões de escopo, adaptando o método descrito por [Fábio Akita](https://www.youtube.com/watch?v=cWY7iBafw7I).

## Limites conhecidos

- Uma turma por servidor: dois professores conectados ao mesmo tempo conduzem a mesma sessão;
- A sessão fica só na memória: se o servidor reiniciar, a atividade em andamento se perde (as contas e as linhas criadas continuam);
- O plano gratuito do Render "dorme" depois de 15 minutos sem uso; o primeiro acesso demora mais;
- Não há recuperação de senha por e-mail; a equipe redefine a senha pelo Supabase.
- A latência com 40 alunos conectados ainda não foi medida na versão hospedada.

## Rodar no próprio computador

Com Node.js 22 ou mais recente:

```
npm ci
npm run demo
```

Abra `http://localhost:5173` e entre como **Professor**; no celular, no mesmo Wi-Fi, use o IP do computador e o código **DEMO1234**. O passo a passo, o modo pela internet e os comandos de verificação estão em [docs/desenvolvimento.md](docs/desenvolvimento.md).

## Documentos

| Documento                                          | Para quem                                                               |
| -------------------------------------------------- | ----------------------------------------------------------------------- |
| [docs/desenvolvimento.md](docs/desenvolvimento.md) | Quem roda o projeto localmente, testa com celulares e verifica o código |
| [docs/hospedagem.md](docs/hospedagem.md)           | Quem publica a versão da escola no Render e prepara cada aula           |
| [docs/atividades.md](docs/atividades.md)           | Quem cadastra ou revisa atividades                                      |
| [docs/supabase.md](docs/supabase.md)               | Quem retomar a versão Supabase, congelada                               |
| [AGENTS.md](AGENTS.md)                             | Regras de produto, decisões e forma de trabalho com IA                  |

## Equipe
- Isaac Paiva Diniz
- Lucas Henrique Alves de Queiroz
- Luis Gustavo Trindade de Lima
- Matheus Dantas Melo
- Renan de Aquino Pereira
