# Plugins do Equicord no Bycord

O Bycord traz quase todos os plugins do [Equicord](https://github.com/Equicord/Equicord) (GPL-3.0). Eles aparecem misturados com os outros na lista de plugins, com o selo **Equicord**, e todos vêm **desligados**. Os créditos são os mesmos do Equicord: cada plugin mostra os autores (lista em `src/utils/equicordDevs.ts`).

## Como atualizar

```sh
node scripts/syncEquicord.mjs                 # versão mais nova do Equicord
node scripts/syncEquicord.mjs --ref <commit>  # versão específica
node scripts/syncEquicord.mjs --add nomeA     # traz mais um plugin
```

Depois de sincronizar, rode `pnpm test`.

Todo dia, o workflow `.github/workflows/sync-upstream.yml` faz isso sozinho no GitHub:
1. merge do Vencord;
2. sincronização do Equicord;
3. checagem de tipos, lint e build;
4. pull request com o resultado.

Nada vai para os usuários até alguém aceitar o pull request.

## O que o script faz

Tudo é configurado em `src/bycordplugins/_equicord.json`:

| Campo | O que é |
|---|---|
| `plugins` | Plugins copiados para `src/bycordplugins` |
| `core` | Arquivos do núcleo do Equicord que o Vencord não tem (APIs, componentes, tipos). Entram inteiros, sem conflito com o Vencord |
| `compat` | Coisas que o Equicord acrescentou **dentro** de arquivos que o Vencord também tem. O script gera um arquivo ao lado (`Icons.tsx` → `Icons.equicord.tsx`) só com o que foi pedido e coloca **uma linha** `export * from "./Icons.equicord";` no arquivo do Vencord (gerador: `scripts/equicordCompat.mjs`) |
| `reexports` | Linhas `export * from` extras nos índices de `packages/discord-types` |
| `typeLoose` | Plugins que usam tipos que o Vencord descreve diferente do Equicord (funcionam igual). Ganham `// @ts-nocheck` no topo dos arquivos |

Os imports `@equicordplugins/...` viram `@bycordplugins/...`.

## Ficaram de fora

| Plugin | Motivo |
|---|---|
| equicordHelper, equicordToolbox, newPluginsManager | Ferramentas da marca/suporte do Equicord |
| saveFavoriteGIFs | Depende do equicordToolbox |
| discordDevBanner | Usa a detecção de cliente do suporte do Equicord |
| equibopStreamFixes, screenRecorder | Só para o Equibop (app do Equicord) |
| userpluginInstaller | Só para desenvolvimento e depende do núcleo do Equicord |
| quickThemeSwitcher | Usa opções de temas que só o núcleo do Equicord tem (`enabledThemeLinks`, `themeNames`) |
| keyboardNavigation | Usa uma função nativa que só o Equicord tem (`getSettingsDir`) |
| hideServers | Usa uma posição da lista de servidores que só o Equicord tem (`ServerListRenderPosition.Below`) |

## Mudanças feitas à mão em arquivos do Vencord

O `compat` cuida da maioria. Estas são as poucas mudanças manuais, para lembrar no merge semanal:

- `scripts/build/common.mjs`: pastas `bycordplugins`, `bycordplugins/_api` e `bycordplugins/_core` no glob de plugins, e o campo `source` (selo de origem) no `PluginMeta`.
- `scripts/build/build.mjs`: pasta `bycordplugins` no glob dos `native.ts`, e o define `IS_EQUIBOP: false`.
- `scripts/build/buildWeb.mjs`: o define `IS_EQUIBOP: false`.
- `src/globals.d.ts`: declaração de `IS_EQUIBOP`.
- `src/modules.d.ts`: o tipo do campo `source`.
- `src/webpack/webpack.ts`: `findLazy(filter, warning = true)`. O segundo parâmetro vem do Equicord e só afeta o reporter.
- `src/components/settings/AddonCard.tsx`, `PluginBadge.tsx` e `tabs/plugins/PluginCard.tsx`: o selo de origem.
- `src/components/settings/tabs/plugins/index.tsx` e `styles.css`: o contador de plugins ligados e o total.
- `.oxlintrc.json`: regra `path-alias/no-relative` desligada em `src/bycordplugins`.
