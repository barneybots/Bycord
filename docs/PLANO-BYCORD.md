# Plano do Bycord

Bycord é o client mod do Barney: um fork do [Vencord](https://github.com/Vendicated/Vencord) com marca, visual e plugins próprios. É gratuito e de código aberto (GPL-3.0-or-later, a mesma licença do Vencord).

Criado em 26/11/2026 a partir do Vencord **1.15.19** (commit `ff5810de`).

---

## 1. Identidade

| Item | Decisão |
|---|---|
| Nome | **Bycord**, sempre com B maiúsculo e o resto minúsculo |
| Frase | "Seu Discord, do seu jeito." (EN: "Your Discord, your way.") |
| Visual | Graphite/preto, a mesma linha do CodingParty: fundo `#18181b`, superfícies `#27272a`, texto `#fafafa` |
| Cor de destaque | Verde-limão `#a3e635`, só em detalhes: o card do Bycord nas configurações, botões ativos e os olhos do mascote |
| Mascote | **"Byto"**, um pluguezinho fofo com o cabo fazendo as vezes de rabo, porque *cord* é cabo. Original: não é gato (o mascote do Vencord), não é pássaro (o Sunbird) e não lembra o Wumpus do Discord. **Escolhido: a opção B** (sentado, segurando o próprio plugue): `docs/marca/bycord-mascote.png`, com versão de fundo transparente em `bycord-mascote-transparente.png` |
| Logo | **Escolhido: a opção C**, o "B" de cabo + a palavra "Bycord" (`docs/marca/bycord-logo.png`). Para ícones pequenos usa-se só o símbolo, que é o mesmo "B" (`docs/marca/bycord-icone.png`) |
| Proibido | Nome "Discord", logo do Discord ou do Wumpus, qualquer coisa que pareça oficial |

O logo e o mascote são gerados com o Codex CLI (arte original) e ficam em `docs/marca/`. A versão final escolhida vira o ícone do tray, a imagem da aba de configurações e a do README.

---

## 2. Como o fork está organizado

### Repositório
- Pasta: `D:\Projetos\Bycord`.
- Remoto `upstream` = `Vendicated/Vencord`, de onde vêm as atualizações.
- Remoto `origin` = `barneybots/Bycord` no GitHub. **Ainda não existe**: só será criado com o OK do Barney.
- Enquanto não houver `origin`, a build usa `barneybots/Bycord` como repositório padrão (ou a variável `BYCORD_REMOTE`, se definida).

### O que muda e o que não muda
**Muda (o que o usuário vê):**
- Nome em toda a interface: aba das configurações, tray, avisos de atualização, notificações, tela de QuickCSS, botões do chat e prefixo dos logs.
- Pasta de dados própria: `%APPDATA%\Bycord`. Não mistura configurações com Vencord nem com Equicord instalados na mesma máquina.
- O atualizador aponta para os releases do Bycord no GitHub.
- `package.json`: nome, autor, descrição e repositório.

**Não muda (de propósito):**
- Nomes internos `window.Vencord`, `VencordNative`, classes CSS `vc-`, chaves de configuração `vencord_*` e nomes de arquivo como `Vencord.ts`.
  - **Motivo 1:** os plugins do Vencord e do Equicord dependem desses nomes, então portar plugins vira copiar e colar.
  - **Motivo 2:** quanto menos linhas mudam, menos conflito dá no merge semanal com o Vencord.
- Créditos e licença. O cabeçalho "Vencord, a modification for Discord's desktop app" continua nos arquivos que vieram do Vencord. A aba Sobre do Bycord diz "baseado no Vencord" com link.
- Vencord Cloud (sincronizar configurações). Continua usando o servidor do Vencord, com o nome deles, porque o serviço é deles.

### Plugins
- `src/plugins`: plugins oficiais do Vencord, intocados.
- `src/bycordplugins`: **plugins do Bycord**, versionados no repositório. É onde entram os meus e os portados do Equicord.
- `src/userplugins`: continua existindo para plugins pessoais que não vão no repositório.

---

## 3. Roadmap

### 0.1: fork com a marca (26/11/2026)
- [x] Clonar o Vencord com `upstream`
- [x] Plano (este arquivo)
- [x] Marca Bycord na interface, pasta de dados própria e atualizador apontando para o Bycord
- [x] Pasta `src/bycordplugins` funcionando na build
- [x] Primeiras opções de logo e mascote (Codex)
- [x] Barney escolheu o logo C e o mascote B (26/11/2026)
- [x] Card do Bycord, com o Byto, no topo da aba de configurações do Bycord

### 0.2: no GitHub, com atualização funcionando
- [x] Criar `barneybots/Bycord` (público) e subir (26/11/2026)
- [x] GitHub Actions: o `build.yml` agora também publica o release `devbuild` em `barneybots/Bycord` a cada push na `main` que mexa no código. O atualizador lê o release mais recente, compara o hash no título ("DevBuild <hash>") e baixa os arquivos (26/11/2026)
- [ ] Testar o atualizador: instalar a 0.2, lançar a 0.2.1 e ver se ele atualiza sozinho
- [ ] Ícone e mascote aplicados no tray, na aba Bycord e no README

### 0.3: plugins do Bycord
- [ ] Tema "Bycord Graphite" embutido (QuickCSS/tema padrão opcional)
- [ ] Integração com o eqp.wtf (ex.: botão ou badge do perfil eqp.wtf no perfil do Discord)
- [ ] Aba "Sobre o Bycord" com mascote, versão, créditos e links (lowrender.xyz, eqp.wtf)

### 0.4: plugins escolhidos do Equicord
Os critérios para trazer um plugin:
1. É útil para muita gente, não só para nichos.
2. Não depende de muitos outros plugins do Equicord.
3. Não é selfbot nem automação de conta (risco de ban para quem usa).
4. Está mantido no Equicord, ou seja, não quebrou recentemente.

Para cada plugin trazido:
- Manter o autor original em `authors`.
- Manter o comentário de cabeçalho com a origem.
- Registrar em `docs/plugins-portados.md` (nome, origem, commit do Equicord).

- [ ] Fazer a lista inicial (Barney escolhe a partir de uma lista curta que eu preparo)

### 0.5: instalador e página de download
- [ ] **Bycord Installer**, um instalador próprio com visual completo (detalhes abaixo)
- [ ] Página de download no lowrender.xyz ou no eqp.wtf (decidir), com passo a passo e aviso dos Termos
- [ ] Aviso do SmartScreen explicado (sem certificado de assinatura, como no CodingParty)

### 1.0: lançamento público
- [ ] README em PT e EN: o que é, instalação, créditos ao Vencord, aviso dos Termos do Discord
- [ ] Servidor ou canal de suporte do Bycord
- [ ] Post e vídeo de lançamento

---

## 3.1 Bycord Installer (proposta de 26/11/2026)

Um instalador com interface bonita, na identidade do Bycord, que deixa a pessoa escolher entre instalar **só o Bycord pronto** ou **o repositório inteiro** no PC.

### Tecnologia
- **Go + Wails**: o "motor" em Go e a interface em HTML/CSS/React, desenhada pela WebView2 que já vem no Windows. O `.exe` fica pequeno (~10–15 MB) e quem usa não precisa ter Node instalado.
- A parte que mexe no Discord é adaptada do instalador oficial do Vencord ([Vencord/Installer](https://github.com/Vencord/Installer), em Go e GPL), mantendo os créditos:
  - achar as instalações do Discord;
  - trocar o `app.asar` por um que carrega o Bycord e guardar o original como `_app.asar`;
  - desfazer tudo isso ao desinstalar.
- Repositório separado: [`barneybots/Bycord-Installer`](https://github.com/barneybots/Bycord-Installer), em `D:\Projetos\Bycord-Installer`. Assim o merge semanal com o Vencord não é afetado.

### Os dois modos
| | **Rápido** (recomendado) | **Completo** (desenvolvedor) |
|---|---|---|
| O que baixa | Só os arquivos prontos do release `devbuild` | O repositório inteiro (`git clone`) |
| Onde fica | `%APPDATA%\Bycord\dist` | Pasta que a pessoa escolher (ex.: `Documentos\Bycord`) |
| Precisa de | Nada | Git, Node e pnpm. O instalador confere e mostra o que falta |
| Como atualiza | Atualizador do Bycord baixa do release | Atualizador do Bycord faz `git pull` e recompila |
| Para quem | Quem só quer usar | Quem quer mexer no código ou usar `userplugins` |

O Bycord já tem os dois atualizadores, herdados do Vencord: a build do release usa o de download, e a build feita a partir do repositório usa o do git. O instalador só escolhe qual caminho seguir.

### Telas
1. **Boas-vindas:** logo, o Byto, aviso dos Termos do Discord e um botão "Começar".
2. **Escolher o Discord:** o instalador mostra o que achou (Stable, PTB, Canary, Development) e o estado de cada um: *limpo*, *com Bycord*, *com outro mod (Vencord/Equicord)*. O Phoenix aparece como *não suportado*.
3. **Escolher o modo:** dois cards grandes, Rápido × Completo. No Completo, aparecem a escolha de pasta e a checagem de Git/Node/pnpm.
4. **Instalando:** barra de progresso por etapa, com um "ver detalhes" que mostra o log, como num terminal.
5. **Pronto:** "Abrir o Discord" e o Byto comemorando.
6. **Gerenciar** (quando já está instalado): reparar (útil quando o Discord atualiza e o patch some), trocar de modo, atualizar e desinstalar.

### Cuidados
- O Discord precisa estar fechado para aplicar o patch. O instalador pede para fechar e reabre no fim.
- Se o Discord já tem Vencord ou Equicord, avisar e só substituir com confirmação, porque os dois usam o mesmo `_app.asar`.
- Nunca mexer no Discord Phoenix.
- Sem certificado de assinatura: o Windows mostra o aviso do SmartScreen, e a página de download explica isso.
- O instalador se atualiza sozinho pelos releases do `Bycord-Installer`.

### Etapas
1. ✅ Esqueleto Wails com a marca e as 6 telas navegáveis. A instalação ainda é só demonstração (27/11/2026, commit `c11ed7c`).
2. ✅ Detectar as instalações do Discord e o estado de cada uma, e checar Git/Node/pnpm. Só lê o sistema. O patch do Equicord aponta para `...\Equicord\dist\desktop\patcher.js`; o do Vencord/Bycord, para `dist\patcher.js`.
3. ✅ Modo Rápido: baixar o `devbuild`, aplicar o patch, reparar, atualizar e desinstalar (instalador 0.2, 27/11/2026). O `app.asar` é um asar de verdade, como o do Vencord, porque o Bycord o copia sozinho para a versão nova quando o Discord atualiza. Para saber se o patch é do Bycord, o instalador procura `[Bycord] Starting up` dentro do `patcher.js`.
4. Modo Completo: checar Git/Node/pnpm, clonar, `pnpm install`, `pnpm build` e aplicar o patch.
5. Tela Gerenciar (reparar, trocar modo, atualizar).
6. Release no GitHub e link na página de download.

---

## 4. Discord Phoenix

O Phoenix é nativo (Rust + GPUI), então o Bycord, que é JavaScript dentro do Electron, **não roda nele**. Detalhes na nota "Mod do Discord (fork + Phoenix)" do Segundo Cérebro.

O plano para o Phoenix:
1. **Plugins `.js` para o Sunbird**, o mod de terceiros que já injeta no Phoenix, com a marca "Bycord for Phoenix". Começar estudando a API `phoenix` pelo DevTools do Sunbird (`Ctrl+Shift+I`, `Object.keys(phoenix)`).
2. **App companheiro** que usa o `discord-ipc` (Rich Presence), que funciona nos dois clientes.
3. **Conteúdo:** comparativos Phoenix × cliente antigo para atrair público para o Bycord.
4. **Injetor próprio** (DLL em Rust + QuickJS): só se o Sunbird provar que existe público. É um projeto grande.

Cuidados: o Sunbird é um binário sem assinatura de autor desconhecido. Testes no Phoenix só com conta secundária.

---

## 5. Manutenção

- **Toda semana:** `git fetch upstream` e `git merge upstream/main`. Resolver conflitos (devem ser poucos, só nas linhas de marca) e rodar `pnpm build --dev`, `pnpm test:ts` e `pnpm lint`.
- **Quando o Discord atualiza e algo quebra:** primeiro ver se o Vencord já corrigiu, porque o merge resolve. Os plugins do `bycordplugins` são responsabilidade nossa.
- **Versão:** os releases do Bycord têm versão própria nas tags do Git (`v0.1.0`, `v0.2.0`…). O `version` do `package.json` continua sendo o do Vencord em que o Bycord se baseia (hoje 1.15.19). Assim o merge não dá conflito toda vez e fica claro qual Vencord está por baixo.

---

## 6. Regras

- GPL-3.0: o código do Bycord é público e os créditos ao Vencord e aos autores dos plugins são mantidos.
- Sem selfbot, mass-DM, auto-join ou qualquer automação de conta nos plugins públicos. O EQP Painel/SelfBot fica de fora.
- Sem nome ou logo do Discord.
- Client mod viola os Termos do Discord, e o README avisa isso claramente.
- Ninguém injeta o Bycord no Discord do Barney sem ele pedir. Ele usa o Equicord no dia a dia, e o teste é feito por ele.

---

## 7. Decisões pendentes

- [ ] Cor de destaque: em uso o verde-limão `#a3e635` (o mesmo dos olhos do Byto), falta o Barney confirmar
- [x] Logo C e mascote B (as outras opções ficam em `docs/marca/opcoes/`)
- [ ] Nome do mascote ("Byto" é provisório)
- [x] Repositório `barneybots/Bycord` criado (26/11/2026)
- [ ] Página de download: lowrender.xyz ou eqp.wtf
- [ ] Lista de plugins do Equicord para a 0.4
