# Recursos próprios do Bycord

O código fica em `src/bycord/`. O plugin interno que liga tudo é `src/bycordplugins/bycord/index.tsx`: ele é obrigatório, fica escondido e guarda as configurações do Bycord.

| Recurso | Onde | Resumo |
|---|---|---|
| Idioma | `src/bycord/i18n/` | Textos da interface em `strings.ts` (pt/en). Descrições dos plugins e das opções em `plugins.pt.json`. Em "Automático", segue o idioma do Discord. |
| Central de Plugins | `src/bycord/hub/` | Aba Plugins com categorias, busca (Ctrl+K), grade ou lista, favoritos, filtro por origem e painel lateral. "Visual clássico" volta para a tela do Vencord. |
| Detector de quebrados | `src/bycord/health.ts` | Registra quando o ajuste de um plugin não tem efeito, dá erro, ou quando o plugin falha ao iniciar. Avisa uma vez por versão do Discord e pode desligar o plugin sozinho. |
| Modo de segurança | `src/main/bycordSafeMode.ts`, `src/bycord/safeMode.ts` | Se 2 aberturas seguidas não chegam a confirmar que o Discord abriu, a próxima abre só com os plugins obrigatórios. O estado fica em `%APPDATA%\Bycord\bycord-boot.json`. |
| Início | `src/bycord/home/` | Saudação, números, atualização, atalhos e novidades (`src/bycord/changelog.ts`). |
| Primeira abertura | `src/bycord/onboarding/` | Abre uma vez: idioma e tema. Dá para rever no Início. |
| Temas | `src/bycord/themes/` | Graphite, Glass, Compact e Terminal. Vêm dentro da build e ligam na hora, sem reiniciar. Só um tema de paleta por vez. |

## Traduções

Quando entram plugins novos (por exemplo, depois de sincronizar o Equicord), o que falta traduzir aparece com:

```sh
node scripts/extractPluginTexts.mjs faltando.json --missing
```

Traduza o arquivo e junte em `src/bycord/i18n/plugins.pt.json`. O que não tiver tradução aparece em inglês.

## Mudanças à mão em arquivos do Vencord

Para lembrar no merge semanal (além das listadas em `docs/EQUICORD.md`):

- `src/webpack/patchWebpack.ts`: duas chamadas a `reportPluginIssue`, no "had no effect" e no erro do patch.
- `src/api/PluginManager.ts`:
  - `isPluginEnabled` respeita o modo de segurança;
  - `reportPluginIssue` quando um plugin falha ao iniciar.
- `src/plugins/_core/settings.tsx`: abas Início, Ajustes, Plugins (Central) e Temas, com os títulos traduzidos.
- `src/components/settings/tabs/themes/index.tsx`: aba Galeria (agora a primeira).
- `src/main/index.ts`, `src/shared/IpcEvents.ts`, `src/VencordNative.ts` e `browser/VencordNativeStub.ts`: o modo de segurança.
- `src/utils/constants.ts`: reexporta `BycordDevs`.
