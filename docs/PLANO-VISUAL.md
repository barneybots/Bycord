# Plano: abas, marca e temas do Bycord

Objetivo: as telas do Bycord dentro do Discord com cara própria, logo e Byto refeitos com acabamento profissional e um catálogo de temas que aparece no site e no Discord sem pesar a build.

Ordem: **1 Marca → 2 Kit visual → 3 Abas → 4 Catálogo de temas → 5 Temas novos → 6 Testes e lançamento.** Cada fase termina com você testando no Canary antes de seguir.

---

## O que está hoje (prints de 27/11 e código)

| Onde | Situação |
|---|---|
| Logo (`docs/marca/bycord-logo.png`, `bycord-icone.png`) | Veio de imagem gerada e foi contornada: bordas tremidas, o B tem espessura irregular, a tomada é pequena e briga com o traço, a palavra "Bycord" é uma fonte genérica que não conversa com o B, e não tem o limão. Só existe em PNG. |
| Byto (`bycord-mascote*.png`, `src/bycord/ui/byto.ts`) | Mesmo problema: contorno branco grosso e irregular, braços que são só linhas, mãos e tomada confusas, corpo sem volume. No Discord vai como PNG de 31 KB embutido e borra com zoom. Tem uma pose só. |
| Configurações | É a tela do Vencord traduzida. Tem o cartão "Support the Project" pedindo doação para o Vencord, com o mascote **deles** (muda a cada abertura), interruptores azuis do Discord, opções soltas sem grupo e a dica "settings of the Settings plugin". |
| Nuvem | Título "Vencord Cloud" e servidor `api.vencord.dev`. O texto fala do Vencord. |
| Backup | Já é nosso (27/11), mas no visual padrão. |
| Temas | Galeria nossa com 4 temas dentro da build (≈10 KB de CSS) e miniaturas desenhadas em CSS. As abas "Local themes" e "Online themes" são do Vencord. |
| Início, Plugins | Já são nossas. Faltam os toques do kit novo (Byto nos estados vazios, cabeçalhos iguais). |
| Barra lateral | Seção "Bycord Settings" com ícones do Vencord. |

---

## Fase 1 — Marca refeita em vetor

Tudo desenhado em **SVG** (geometria limpa, traço com espessura constante). Fica nítido em qualquer tamanho e pesa poucos KB.

**Logo**
- O B como **um cabo só**, com espessura constante, terminando numa tomada clara. Os **pinos da tomada em limão** são o único toque de cor e a assinatura da marca.
- A palavra "Bycord" em **Geist** (a fonte do site e do instalador), com o espaçamento ajustado à mão para casar com o B.
- Versões: símbolo sozinho, horizontal (símbolo + nome), ícone de app (16, 32, 256 px, com o desenho simplificado nos tamanhos pequenos), monocromática clara e escura.
- Página de regras (`docs/marca/README.md`): área de respiro, tamanho mínimo, fundos permitidos, o que não fazer.

**Byto**
- Mantém a ideia (bichinho-tomada: orelhas são os pinos, o rabo é o cabo, olhos limão), mas redesenhado: corpo em forma de pílula com volume (uma sombra de um tom só), traço único, olhos com brilho, mãozinhas simples e a tomada legível.
- **Kit de expressões**, usado em cada tela no lugar certo:

| Pose | Onde aparece |
|---|---|
| Acenando | Primeira abertura, Início |
| Feliz | Tudo certo, plugin ligado |
| Pensando | Carregando, buscando atualização |
| Com lupa | Busca sem resultado |
| Dormindo | Lista vazia ("nenhum tema local ainda") |
| Assustado | Plugin quebrado, modo de segurança, erro |
| Comemorando | Atualização instalada |

**Como fazer:** 3 direções em rascunho para você escolher (o Codex pode gerar os conceitos, como da outra vez). Depois eu finalizo em SVG na direção escolhida, ajustando à mão o que precisar.
**Onde troca:** Discord (`byto.ts` vira SVG), instalador (ícone do .exe e telas), site (logo, favicon, 404), README do GitHub.

---

## Fase 2 — Kit visual do Bycord (`src/bycord/ui`)

Peças prontas para todas as abas ficarem com a mesma cara:
- **Cores e medidas:** grafite, limão, raios, espaçamentos e tipografia como variáveis CSS. Funciona também com o tema claro do Discord.
- **Componentes:** cabeçalho de página (título, subtítulo e o Byto da situação), cartão, seção com ícone, **interruptor limão** (só nas telas do Bycord), botões (primário limão, secundário), blocos de ação rápida, estado vazio com o Byto e aviso.
- **Ícones próprios** de traço fino (como os do instalador) no menu e nas seções.
- Animações discretas de entrada, sem pesar.

---

## Fase 3 — Abas reformuladas

**Menu lateral:** a seção vira só "Bycord", com os ícones do kit. Ordem: **Início, Plugins, Temas, Configurações, Backup e nuvem.**

- **Início:** saudação do Byto, status (versão e se está atualizado), atalhos, novidades e plugins com problema.
- **Configurações** (sai a tela do Vencord):
  - Topo: cartão do Bycord com o Byto, a versão, um botão "Buscar atualização" e links (site, GitHub, comunidade).
  - **Sai o cartão de doação do Vencord** e o mascote deles. Entram **créditos** discretos e permanentes: "Feito sobre o Vencord e o Equicord", com links. O crédito continua, como pede a licença.
  - Ações rápidas viram blocos com ícone (registro de notificações, QuickCSS, reiniciar, pasta de configurações, código).
  - Opções em grupos: **Aparência** (CSS personalizado), **Janela** (barra de título, transparência, tamanho mínimo, Ctrl+Q), **Privacidade** (bloquear análise do Discord), **Desempenho** (otimização em segundo plano), **Avançado**. Interruptores limão e textos nossos em PT/EN.
- **Plugins:** a Central já é nossa. Recebe o kit (Byto nos estados vazios, cabeçalho igual às outras abas).
- **Temas:** abas internas **Galeria** (o catálogo da Fase 4), **Meus temas** (os arquivos locais) e **Links** (os "online themes" do Vencord, na parte avançada).
- **Backup e nuvem:** junta as duas abas. Backup em cima (o caso comum). Nuvem embaixo, com texto honesto: "usa o servidor do Vencord", traduzido e no nosso visual.

---

## Fase 4 — Catálogo de temas (site + prévia no Discord, nada baixado até ligar)

**Uma fonte só para o site e o Discord.** Uma pasta `temas/` no Bycord-Site, com um tema por pasta:
- `tema.css`: o tema em si;
- `meta.json`: nome, autor, descrição PT/EN, etiquetas, versão, opções (cor de destaque, papel de parede) e se é paleta inteira;
- `previa.webp`: 1280×800, ~80 KB;
- `mini.webp`: 480×300, ~15 KB.

O build do site gera `eqp.wtf/bycord/temas/catalogo.json` e publica tudo junto.

**No site:** a página Temas lê o catálogo e mostra cartões com a miniatura, filtro por etiqueta e uma página por tema com a prévia grande, a descrição e "como ligar no Bycord".

**No Discord (leve):**
- A Galeria só busca o catálogo (poucos KB) quando você abre a aba. As miniaturas só carregam quando aparecem na tela, e "Ver prévia" abre a imagem grande. **Nada fica salvo.**
- **"Experimentar"** aplica o tema por alguns segundos sem salvar nada, para ver ao vivo no seu Discord.
- **"Ligar"** baixa só o CSS daquele tema (poucos KB) e guarda, para funcionar sem internet. Quando o catálogo trouxer uma versão nova, ele atualiza sozinho.
- O Bycord passa a liberar `eqp.wtf` no CSP (é o nosso domínio).
- A build fica mais leve: os temas saem dela.

**Prévias padronizadas:** um comando só para desenvolvimento, "Capturar prévia". Ele aplica o tema, esconde nomes, avatares e mensagens reais (troca por um texto de exemplo) e salva a imagem no tamanho certo. Assim nenhuma prévia mostra os seus servidores ou conversas, e todas ficam iguais.

---

## Fase 5 — Temas novos (mudam o layout, não só a cor)

Primeira leva escolhida: **Balões, Papel, Coluna única e Editorial**. Os outros ficam para depois:

| Tema | O que muda |
|---|---|
| **Dock** | Servidores numa barra flutuante embaixo, como uma dock |
| **Foco** | Lista de membros e canais escondidas até passar o mouse; chat largo e centralizado |
| **Balões** | Mensagens em balões (as suas de um lado, as dos outros do outro) |
| **Papel** | Tema **claro** quente, com textura leve (hoje não temos nenhum claro) |
| **Coluna única** | Servidores e canais numa coluna só, com abas |
| **Editorial** | Tipografia grande, mensagens em cartões, visual de revista |
| **Retrô 98** | Janelas, botões e barras no estilo Windows 98 |
| **Mono** | Preto e branco, só o limão de cor, cantos retos |

Cada tema passa pelo seu teste no Canary (tema claro e escuro do Discord, zoom de 90% a 125%, chamada de voz, configurações abertas) antes de entrar no catálogo.

---

## Fase 6 — Testes e lançamento

- Antes de cada cópia para o Canary: `pnpm test`, que inclui o teste de carregamento do renderer.
- Prints das abas novas no Canary, nos temas claro e escuro do Discord.
- Site: conferir catálogo, prévias e páginas, no celular e no computador.
- Lançamento só com o seu OK: push do Bycord (vai para todo mundo pelo devbuild), deploy do site e novo instalador com o ícone novo.

---

## Decisões (27/11)

1. **Byto:** refinar o atual. Mesma ideia, redesenhado em SVG com traço profissional e o kit de expressões.
2. **Cor de destaque:** limão `#a3e635` confirmado como cor oficial.
3. **Os 4 temas atuais:** todos vão para o catálogo e a build fica sem temas. Quem já tem um ligado não pode perceber a troca: na primeira abertura da versão nova, o Bycord baixa o CSS dos temas que estavam ligados e guarda (migração automática).
4. **Primeira leva de temas novos:** Balões, Papel, Coluna única e Editorial.
5. **Nuvem:** por enquanto continua no servidor do Vencord, com texto honesto (recomendação; dá para rever depois).
