# Marca do Bycord

O Bycord é feito pela eqp e usa a identidade dela: o **roxo da eqp** e o **mascote da eqp** (no Bycord ele se chama Byto).

Folha com tudo: [`folha-marca.png`](folha-marca.png) (código em `folha.html`). Os arquivos finais do logo estão em [`svg/`](svg/), e os do mascote em [`mascote/`](mascote/).

O logo é gerado por script. Para mudar alguma coisa, edite o gerador e rode de novo:

```sh
node docs/marca/gerar-marca.mjs
```

## Logo

- **Símbolo:** um B feito de um cabo só, com espessura constante, terminando numa tomada. Os **pinos em roxo** são a assinatura e o único ponto de cor do logo.
- **Nome:** "bycord" em letra minúscula e traço único (monoline), com a mesma ponta arredondada do cabo. É desenhado à mão, sem fonte.
- **Horizontal:** símbolo + nome. O B vai do topo do "b" e do "d" até a linha de base.

| Arquivo | Uso |
|---|---|
| `logo-horizontal.svg` / `-escuro.svg` | Site, README, instalador (fundo escuro / claro) |
| `simbolo.svg` / `-escuro.svg` / `-mono.svg` | Onde o nome já aparece ao lado, ou falta espaço |
| `icone-app.svg` | Ícone a partir de 48 px |
| `icone-pequeno.svg` | 16 a 32 px (favicon, barra de tarefas): traço mais grosso e pinos maiores |
| `nome.svg` / `-escuro.svg` | Só o nome, quando o símbolo já está por perto |

**Regras**
- Deixe em volta do logo um espaço livre de pelo menos a largura da tomada.
- Tamanho mínimo: logo horizontal com 96 px de largura; abaixo disso, use só o símbolo.
- Fundo escuro: traço `#fafafa` e pinos `#8b5cf6`. Fundo claro: traço `#0b0b0d` e pinos `#6d28d9`.
- Não esticar, não girar, não trocar a cor dos pinos, não pôr contorno nem sombra.

## Cores (as mesmas da eqp)

| Nome | Hex | Uso |
|---|---|---|
| Grafite | `#0b0b0d` | Fundo principal |
| Painel | `#18181b` | Cartões, ícone de app |
| Claro | `#fafafa` | Texto e traço em fundo escuro |
| Roxo | `#8b5cf6` | Cor da marca: pinos do logo, destaques |
| Roxo botão | `#7c3aed` | Fundo de botões e selos, sempre com **texto branco** |
| Roxo claro | `#a78bfa` | Texto, ícones e contornos de foco sobre fundo escuro |
| Roxo escuro | `#6d28d9` | Texto e destaque sobre fundo claro |

`#8b5cf6` sozinho como texto pequeno em fundo escuro fica no limite da leitura: para texto, use o roxo claro.

## Mascote (Byto)

É o mascote da eqp: corpo em 3D fofinho com orelhinhas, olhos grandes e bochechas. As artes vêm de `eqp-perfis/public/hub/art/`, foram desenhadas no Codex, e as novas poses devem seguir o mesmo estilo.

| Arte | Arquivo | Onde usar |
|---|---|---|
| Acenando | `mascote-acenando.webp` | Primeira abertura, Início, Configurações |
| Dormindo | `mascote-dormindo.webp` | Lista vazia, página não encontrada |
| Caixa | `mascote-caixa.webp` | Novidades, tema novo |
| Moeda | `mascote-moeda.webp` | (ainda sem uso no Bycord) |
| Troféu | `mascote-trofeu.webp` | Atualização instalada, conquistas |
| Pensando | `mascote-pensando.webp` | Carregando, buscando atualização |
| Com lupa | `mascote-lupa.webp` | Busca sem resultado |
| Assustado | `mascote-assustado.webp` | Modo de segurança, erro |
| Corpo sem rosto | `mascote-corpo.webp` | Rosto em SVG por cima, que segue o mouse, pisca e fica feliz (veja `eqp-perfis/public/hub/mascot.js`) |

Pensando, com lupa e assustado foram geradas no Codex em 27/11/2026 com o mesmo prompt das poses da eqp (`mascote/codex/prompt.md`), usando a arte original como referência. Novas poses seguem o mesmo caminho.

No Bycord, só o acenando vem embutido na build; as outras poses são carregadas de `eqp.wtf/bycord/assets/img/byto-<pose>.webp` quando aparecem.

## Arquivos antigos

`bycord-logo.png`, `bycord-icone.png` e `bycord-mascote*.png` são da primeira versão. O Byto antigo em SVG (bichinho-tomada) está no histórico do git (commit `db502544`).
