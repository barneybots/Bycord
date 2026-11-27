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
| Cor de destaque | **A definir**. Sugestão: um verde-limão (`#a3e635`) só em detalhes: botões ativos, badge do Bycord e o "olho" do mascote |
| Mascote | **"Byto"**, um pluguezinho fofo com o cabo fazendo as vezes de rabo, porque *cord* é cabo. Original: não é gato (o mascote do Vencord), não é pássaro (o Sunbird) e não lembra o Wumpus do Discord |
| Logo | Um "B" formado pelo cabo do plugue, monocromático, que funciona em 16 px |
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
- [ ] Barney escolhe o logo, o mascote e a cor de destaque

### 0.2: no GitHub, com atualização funcionando
- [x] Criar `barneybots/Bycord` (público) e subir (26/11/2026)
- [ ] GitHub Actions: o `build.yml` herdado só publica o release `devbuild` quando o repositório é `Vendicated/Vencord`. Trocar a condição para `barneybots/Bycord` e criar o release `devbuild`, que é de onde o atualizador baixa
- [ ] Testar o atualizador: instalar a 0.2, lançar a 0.2.1 e ver se ele atualiza sozinho
- [ ] Ícone e mascote aplicados no tray, na aba Bycord e no README

### 0.3: plugins do Bycord
- [ ] **Presença EQP** (EQPCallPresence) trazido do Equicord local para `bycordplugins`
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
- [ ] Instalador próprio: fork do instalador oficial do Vencord (Go), com a marca Bycord e apontando para os releases do Bycord
- [ ] Página de download no lowrender.xyz ou no eqp.wtf (decidir), com passo a passo e aviso dos Termos
- [ ] Aviso do SmartScreen explicado (sem certificado de assinatura, como no CodingParty)

### 1.0: lançamento público
- [ ] README em PT e EN: o que é, instalação, créditos ao Vencord, aviso dos Termos do Discord
- [ ] Servidor ou canal de suporte do Bycord
- [ ] Post e vídeo de lançamento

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

- [ ] Cor de destaque (sugestão: verde-limão `#a3e635`)
- [ ] Logo e mascote finais (opções em `docs/marca/`)
- [ ] Nome do mascote ("Byto" é provisório)
- [ ] Criar o repositório `barneybots/Bycord` agora ou depois
- [ ] Página de download: lowrender.xyz ou eqp.wtf
- [ ] Lista de plugins do Equicord para a 0.4
