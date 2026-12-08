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

O `"name": "bycord"` do `package.json` fica na linha colada na `"version"` do Vencord, e o git trataria toda versão nova do Vencord como conflito. Por isso o workflow liga o driver `scripts/mergePackageJson.mjs` (via `.gitattributes`), que faz o merge com o nome do Vencord e depois devolve o nosso. Quando o merge dá conflito de verdade, o robô não falha: ele abre uma issue "Sync com o Vencord travado" com a lista dos arquivos, atualiza a lista nos dias seguintes e fecha a issue sozinho quando o merge volta a passar. Para resolver no PC: `git fetch upstream && git merge upstream/main`, resolver os arquivos, `pnpm test` e push na `main`.

## O que o script faz

Tudo é configurado em `src/bycordplugins/_equicord.json`:

| Campo | O que é |
|---|---|
| `plugins` | Plugins copiados para `src/bycordplugins` |
| `core` | Arquivos do núcleo do Equicord que o Vencord não tem (APIs, componentes, tipos). Entram inteiros, sem conflito com o Vencord |
| `compat` | Coisas que o Equicord acrescentou **dentro** de arquivos que o Vencord também tem. O script gera um arquivo ao lado (`Icons.tsx` → `Icons.equicord.tsx`) só com o que foi pedido e coloca **uma linha** `export * from "./Icons.equicord";` no arquivo do Vencord (gerador: `scripts/equicordCompat.mjs`). `"*"` pega tudo que o Equicord exporta a mais naquele arquivo; `"!nome"` tira um nome. Em `.d.ts` o companheiro (`components.equicord.d.ts`) é exportado pelo índice do pacote, via `reexports` |
| `reexports` | Linhas `export * from` extras nos índices de `packages/discord-types`. `"./Arquivo#A,B"` exporta só esses nomes (quando algum já existe em outro arquivo) |
| `typeLoose` | Plugins que usam tipos que o Vencord descreve diferente do Equicord (funcionam igual). Ganham `// @ts-nocheck` no topo dos arquivos |

Os imports `@equicordplugins/...` viram `@bycordplugins/...`.

O script também gera `src/main/csp/equicord.ts`: os domínios que o Equicord libera no CSP do Discord e o Vencord não (APIs de letras, tradução, fuso horário, Spotify...). Sem eles, os plugins que buscam coisas nesses sites falham calados.

## Plugins feitos para o Equicord

O Bycord roda plugins escritos para o Equicord (de `src/userplugins` ou portados) sem adaptação:

- **Imports:** `@equicordplugins/*` aponta para `src/bycordplugins` e, se não achar, para `src/userplugins` (`tsconfig.json`; o esbuild lê de lá).
- **Campos de plugin:** `headerBarButton`, `userAreaButton`, `renderNicknameIcon`, `audioProcessor`, `renderProfileCollection`, `renderProfileSection`, `chatBarButtonWrapper` e `userProfileBadges` são registrados ao ligar/desligar, como no Equicord (`src/api/PluginManager.equicord.ts`; tipos em `src/utils/equicordPluginDef.ts`). Antes disso, os botões e seções desses plugins não apareciam.
- **APIs do núcleo:** tudo que o Equicord exporta a mais em ícones, lojas (31 lojas novas), utilitários do webpack, `Text`, `Link`, `modal`, `misc`, `constants`, `Settings` e `ChatButtons` (via `compat`).
- **Comportamentos:** `ServerListRenderPosition.Below` e prioridade na lista de servidores; `fetchUserProfile(id, options, cache)`; `VencordNative.settings.getSettingsDir()`; `VencordNative.csp.requestAddOverride` aceitando uma lista de endereços, e `isDomainAllowed` entendendo curingas; `<Card variant="primary" | "brand" outline>`; o define `IS_COMPANION_TEST`.

Para conferir: copie plugins do Equicord para `src/userplugins` e rode `pnpm build`. O que ainda falta são peças das telas de configuração e do suporte do Equicord (`detectClient`, `PluginDependencyList`, temas online), usadas só pelos plugins da marca deles.

## Ficaram de fora

| Plugin | Motivo |
|---|---|
| equicordHelper, equicordToolbox, newPluginsManager | Ferramentas da marca/suporte do Equicord |
| saveFavoriteGIFs | Depende do equicordToolbox |
| discordDevBanner | Usa a detecção de cliente do suporte do Equicord |
| equibopStreamFixes, screenRecorder | Só para o Equibop (app do Equicord) |
| userpluginInstaller | Só para desenvolvimento e depende do núcleo do Equicord |
| quickThemeSwitcher | Usa os temas online do Equicord (`enabledThemeLinks`, `themeNames`), que o Bycord não tem |

## Conferir os patches contra o Discord

`pnpm check:patches` (ou `node scripts/checkPatches.mjs --branch stable --all-chunks`) baixa os arquivos públicos do Discord (canary, ptb ou stable), aplica os patches de todos os plugins na mesma ordem do build e mostra o que não encaixa mais: "sem módulo", "sem efeito" ou "conflito" (funciona sozinho, mas quebra depois dos patches das APIs). Os arquivos ficam em `.cache/discord-js/<branch>/`; `--offline` usa só o que já foi baixado.

## Correções do Bycord em plugins do Equicord

Quando o Discord muda e o Equicord ainda não corrigiu na `main`, a correção fica em `bycordFixes` no `_equicord.json` (troca de um trecho exato). A sincronização reaplica depois de copiar; se o Equicord já corrigiu, ela avisa para tirar da lista, e se o trecho sumiu, avisa também.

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
- `tsconfig.json`: o caminho `@equicordplugins/*`.
- `src/api/PluginManager.ts`: três chamadas para `PluginManager.equicord.ts` (ligar, desligar, APIs necessárias) e `isPluginRequired`.
- `src/api/ServerList.tsx` e `src/plugins/_api/serverList.ts`: a posição `Below` e a prioridade.
- `src/plugins/_api/chatButtons.ts`: o patch do `_wrapButtons` (`chatBarButtonWrapper`).
- `src/utils/discord.tsx`: o parâmetro `cache` do `fetchUserProfile`.
- `src/main/csp/index.ts`: `addEquicordCsp(CspPolicies)`, `ImageMediaAndCssSrc` e o export de `isHostAllowed`.
- `src/main/csp/manager.ts`: pedido de liberação com lista de endereços e `isHostAllowed` com curingas.
- `src/shared/IpcEvents.ts`, `src/main/settings.ts`, `src/VencordNative.ts` e `browser/VencordNativeStub.ts`: `getSettingsDir`.
- `src/components/Card.tsx` e `Card.css`: as variantes `primary`, `brand` e `outline`.
- `src/plugins/_api/serverList.ts`: o patch do Equicord que exporta o item sem servidor (para o `ServerListItem`).
- Patches que convivem com as APIs do Equicord: `accountPanelServerProfile` e `gameActivityToggle` (UserAreaAPI), `reviewDB` (ProfileCollectionsAPI).
- `scripts/build/build.mjs`, `buildWeb.mjs` e `src/globals.d.ts`: o define `IS_COMPANION_TEST: false`.
- `src/api/SettingsSync/offline.ts` (baseado no do Equicord) e `tabs/sync/BackupAndRestoreTab.tsx`: backup junta em vez de substituir, leva os dados dos plugins (DataStore) e aceita backups do Vencord e do Equicord, completos ou parciais. A nuvem continua sem os dados dos plugins (`syncDataStore` é `false` por padrão).
