# Marca do Bycord

Folha com tudo: [`folha-marca.png`](folha-marca.png) (código em `folha.html`). Os arquivos finais estão em [`svg/`](svg/).

Os SVGs são gerados por script. Para mudar alguma coisa, edite o gerador e rode de novo:

```sh
node docs/marca/gerar-marca.mjs   # logo, nome e ícones
node docs/marca/gerar-byto.mjs    # Byto e as expressões
```

## Logo

- **Símbolo:** um B feito de um cabo só, com espessura constante, terminando numa tomada. Os **pinos em limão** são a assinatura. É o único ponto de cor do logo.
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
- Fundo escuro: traço `#fafafa` e pinos `#a3e635`. Fundo claro: traço `#0b0b0d` e pinos `#65a30d` (o limão normal some no branco).
- Não esticar, não girar, não trocar a cor dos pinos por outra, não pôr contorno nem sombra.

## Cores

| Nome | Hex | Uso |
|---|---|---|
| Grafite | `#0b0b0d` | Fundo principal |
| Painel | `#18181b` | Cartões, ícone de app |
| Claro | `#fafafa` | Texto e traço em fundo escuro |
| Limão | `#a3e635` | Destaque: botões, pinos, olhos do Byto |
| Limão escuro | `#65a30d` | Destaque em fundo claro |

## Byto

Bichinho-tomada: as orelhas são os pinos (metal, com o furinho na ponta), o rabo é o cabo enrolado (termina numa tomada com pinos limão acesos, como no logo) e os olhos são limão. Desenho orgânico: corpo em pera feito com curvas, luz de cima à esquerda, barriga mais clara, bochechas, pálpebras que mudam com a expressão, mãozinhas com polegar e pezinhos. Contorno branco só por fora, como adesivo.

| Pose | Arquivo | Onde usar |
|---|---|---|
| Acenando | `byto-acenando.svg` | Primeira abertura, Início |
| Neutro | `byto-neutro.svg` | Cabeçalhos, avatar |
| Feliz | `byto-feliz.svg` | Tudo certo, plugin ligado |
| Pensando | `byto-pensando.svg` | Carregando, buscando atualização |
| Com lupa | `byto-lupa.svg` | Busca sem resultado |
| Dormindo | `byto-dormindo.svg` | Lista vazia |
| Assustado | `byto-assustado.svg` | Plugin quebrado, modo de segurança, erro |
| Comemorando | `byto-comemorando.svg` | Atualização instalada |

## Arquivos antigos

`bycord-logo.png`, `bycord-icone.png` e `bycord-mascote*.png` são a versão anterior (imagem gerada e contornada). Continuam aqui até o Discord, o site e o instalador passarem a usar os SVGs. As opções antigas estão em `opcoes/`.
