# Plano: Bycord no Discord Phoenix

Começado em 27/11/2026. Ainda é plano: nada foi feito no Phoenix.

## Em uma frase

O Bycord de hoje não roda no Phoenix e não dá para adaptar. O caminho é um **pacote de plugins e temas do Bycord feito para o Sunbird**, o mod do Phoenix que já existe e é código aberto, distribuído pelo nosso site e pelo nosso instalador. Um mod próprio, com injetor nosso, só se o Sunbird deixar de servir.

## Por que o Bycord não roda no Phoenix

- O Bycord, como o Vencord e o Equicord, funciona trocando pedaços do JavaScript do Discord. O Phoenix é um programa nativo em Rust: não tem JavaScript, React, CSS nem página web. Os 357 plugins do Bycord dependem disso, então **nenhum funciona lá**.
- Cada plugin para o Phoenix precisa ser escrito de novo, para outra API.
- Os temas também mudam: no Phoenix um tema só troca **10 cores e o arredondamento**. Temas que mexem no layout, como Balões, Coluna única, Editorial e Compact, não têm como existir lá. Os de cor, como Graphite, Terminal e Papel, dá para refazer.

## O que existe hoje (pesquisado em 27/11)

**Phoenix**
- Versão instalada no seu PC: 0.1.0.2208, em `%LOCALAPPDATA%\DiscordPhoenix\app`.
- Ainda está em teste fechado: o Discord diz que o próximo passo é testar com usuários de verdade, mas não deu data. Um post não oficial (Wumpus Central) fala em acesso antecipado para assinantes Nitro talvez em dezembro e liberação para todos em 2027.
- Ou seja: hoje quase ninguém usa o Phoenix sem burlar a trava de acesso.

**Sunbird** (https://github.com/sunbird-tools/sunbird, site https://sunbird.tools)
- Virou público em 22/11/2026, tem licença **EUPL-1.2** e já passou de 500 estrelas. Recebe commits todo dia.
- No Windows, ele injeta uma DLL em Rust no `Discord.exe` do Phoenix e roda plugins em **TypeScript** num motor JavaScript pequeno (QuickJS). Ele se atualiza sozinho a cada abertura.
- Ele também abre a trava de acesso do Phoenix. Tem um atalho que só abre a trava, sem plugins.
- **A API dos plugins** (`crates/runtime/phoenix.d.ts`, 1.600 linhas) permite:
  - ouvir e alterar eventos do gateway (mensagens, presença...);
  - interceptar as chamadas que o Discord faz à própria API;
  - botões no topo do chat e na caixa de mensagem;
  - textos e ícones ao lado de nomes, embaixo de mensagens e no cabeçalho delas;
  - ações no menu de mensagem, seções e abas no perfil, janelas de escolha;
  - comandos de barra, uma página de ajustes por plugin e armazenamento próprio;
  - consultas de leitura ao cache do Phoenix e `fetch` para outros sites;
  - temas de cor (`phoenix.themes`).
- Cada plugin declara permissões (`gateway`, `discord`, `http`, `messages`, `hooks`), e o Sunbird mostra isso antes de instalar.
- Já vem com 27 plugins. Entre eles: message-logger, translate, reviewdb, platform-indicators, clear-urls, silent-typing, permissions-viewer, view-raw, text-replace, no-reply-mention e temas de cor.
- Plugins são instalados por URL ou arquivo, pela página "Sunbird" dentro das Configurações do Discord.

## Os caminhos

| | A. Pacote do Bycord para o Sunbird | B. Mod próprio (fork do Sunbird) |
|---|---|---|
| O que é | Plugins e temas com a marca do Bycord que rodam dentro do Sunbird | Copiar o Sunbird, trocar a marca e manter nós mesmos |
| Linguagem | TypeScript, o mesmo que já usamos | Rust, injeção de DLL, busca por padrões no binário |
| Tempo para a primeira versão | Dias | Semanas |
| Manutenção | Pouca: quando o Phoenix atualiza, quem conserta a injeção é o Sunbird | Pesada: cada atualização do Phoenix pode quebrar a injeção, e o conserto é nosso |
| Risco | Depender de um projeto de terceiros | Ficar para trás do Sunbird e parecer "só uma cópia com outro nome" |
| Licença | Nossos plugins são nossos (GPL, como o Bycord) | Tem que manter a EUPL e os créditos do Sunbird, e o código continua aberto |

**Recomendação: caminho A.** Ele entrega algo do Bycord no Phoenix rápido e com pouca manutenção, e o nome Bycord aparece em quem migrar. O caminho B fica guardado para quando houver motivo (veja "Quando repensar").

## O que o Bycord **não** vai fazer

- **Não distribuir nem automatizar a abertura da trava de acesso.** Burlar o acesso a um app que o Discord ainda não liberou é outra coisa além de mod de interface, e é o tipo de coisa que dá ban de conta. O pacote do Bycord para o Phoenix é para quem já tem acesso de verdade (hoje, testadores; logo, o acesso antecipado; em 2027, todo mundo).
- Não fazer plugin de selfbot nem de Nitro falso, igual ao Bycord de hoje.

## Fases do caminho A

### Fase 0: estudar (1 a 2 dias)
- Ler o `phoenix.d.ts` inteiro e o plugin `example` do Sunbird.
- Montar a tabela "plugins do Bycord → dá para fazer no Phoenix?", começando pelos mais usados.
- Testar o plugin de exemplo no seu Phoenix. **De preferência com uma conta secundária**, porque o Sunbird abre a trava de acesso na sua conta principal.
- Conferir como o Sunbird atualiza plugins instalados por URL, para o nosso catálogo atualizar sozinho também.

### Fase 1: pacote Bycord 0.1 para o Phoenix
Repositório novo `Bycord-Phoenix` (TypeScript + esbuild, com os tipos do `phoenix.d.ts`), separado do Bycord.

Primeiros plugins, escolhidos pelo que o Sunbird **ainda não tem** e pelo que é a cara do Bycord:
- **Temas Bycord:** Graphite, Terminal, Papel e um tema roxo da eqp, todos de cor (via `phoenix.themes.setCss`).
- **Perfil eqp.wtf:** seção no perfil mostrando o perfil eqp.wtf da pessoa, quando houver.
- **NoTrack:** bloqueia a telemetria do Discord, interceptando os envios para `/science`. Já existe no Bycord, e no Phoenix ainda não.
- **Bycord:** página de ajustes com versão, novidades, links para o site e a comunidade, e o aviso de atualização do pacote.
- Mais 2 ou 3 vindos da tabela da fase 0, só os que o Sunbird não cobre.

### Fase 2: distribuir
- **Catálogo em `eqp.wtf/bycord/phoenix/`:** cada plugin com o cabeçalho `// @` que o Sunbird lê, para instalar por URL.
- **Página "Phoenix" no site**, explicando o que funciona, o que não funciona e os riscos.
- **No instalador**, o cartão do Phoenix, que hoje aparece como "não suportado", passa a:
  - detectar se o Sunbird está instalado;
  - se estiver, copiar os plugins do Bycord para `%LOCALAPPDATA%\DiscordPhoenix\sunbird\plugins`;
  - se não estiver, só mandar para o site do Sunbird. O instalador do Bycord não instala o Sunbird.

### Fase 3: manter
- Usar o campo `minSunbird` do manifesto para não quebrar em versões antigas do Sunbird.
- A cada versão nova do Phoenix ou do Sunbird, testar os plugins do pacote.
- Acompanhar o Phoenix abrir para o público e, quando abrir, divulgar junto.

## Quando repensar (caminho B)
- O Sunbird for abandonado, mudar de licença ou fechar o código.
- Precisarmos de um recurso que o Sunbird não aceita e que só dá para fazer com um gancho no binário.
- Nesse caso, o fork mantém a EUPL e os créditos, e sai **sem** a abertura da trava de acesso.

## Riscos
- Mod de cliente viola os Termos do Discord, no Phoenix e no Electron.
- Burlar a trava de acesso do Phoenix chama mais atenção e tem risco maior de ban do que um mod comum.
- O Sunbird é uma DLL de terceiros, sem assinatura digital, que roda com acesso total à conta e se atualiza sozinha.
- Os temas no Phoenix são bem mais limitados: o argumento de que os temas do Bycord mudam o layout não vale lá.

## Decisões pendentes
- [ ] Caminho A (recomendado) ou B
- [ ] Testar com conta secundária?
- [ ] Quais plugins entram na 0.1 além dos 4 acima
- [ ] Nome: "Bycord para Phoenix" ou outro
