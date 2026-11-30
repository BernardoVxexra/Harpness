# AGENT.md — Tlife (Harpness)

Contexto rápido para qualquer agente de IA que trabalhe neste repositório. A especificação completa e já decidida vive em `CLAUDE.md` (fonte de verdade do que foi fechado) — leia-o antes de qualquer mudança de arquitetura. O histórico de *como* se chegou a cada decisão (opções consideradas, motivo, o que ficou de fora) fica na Biblioteca de Alexandria, pasta `Projetos/Ecossistema Harpness/` do vault, acessível via skill `biblioteca-de-alexandria` — não duplicar esse histórico aqui nem no `CLAUDE.md`.

## O que é

**Tlife** (chamado de **LifeOS** nas conversas): sistema pessoal de gestão de vida, de uso único (uma pessoa só), descentralizado. Uma **casca** pequena e sem regra de negócio, onde **serviços plugáveis** (Tasks, Financeiro, Academia, Conteúdo, Metas...) se conectam. Web e app, com notificações. Faz parte de um ecossistema maior com o **Hermes Agent** (agente "cérebro"), fora deste repositório.

Decisão de produto mais recente: **retroceder e construir só a casca** primeiro; cada seção da versão web antiga volta depois como serviço.

## Estado atual do repositório

Fase: **Fase 1 (Casca), back quase pronto, front iniciado (item 1/13 do checklist Front).** Confirme sempre com `git log` e o filesystem antes de assumir que algo foi feito — este arquivo pode ficar desatualizado.

- `supabase/migrations/20261125023505_core_schema.sql` — schema `core` completo (9 tabelas), RLS testada localmente com dois usuários.
- `supabase/migrations/20261130143034_chave_recuperacao_rpc.sql` — RPC `core.gerar_chave_recuperacao()` (autenticada) e `core.verificar_chave_recuperacao()` (restrita a `service_role`).
- `supabase/functions/recuperar-acesso/` — primeira Edge Function do projeto (troca de senha via código de recuperação). Usa o padrão `@supabase/server`/`withSupabase` (ver "Edge Functions" abaixo) — testada ponta a ponta em localhost e na nuvem (405/401/400/200, código de uso único, RPC de verificação negado ao client).
- `supabase/seed.sql` — usuário de dev (`dev@tlife.local` / `dev123456`), 4 áreas padrão (Pessoal/Freelas/FATEC/Garimpou), serviço `hello` ativo. Roda sozinho em todo `supabase db reset`.
- `supabase/database.types.ts` — tipos TS gerados do banco local (`npm run gen:types`). Regenerar depois de toda migração nova.
- Projeto Expo + Expo Router + TypeScript criado na raiz do repositório (`app/`, `app.json`, `assets/`, `tsconfig.json`) — Expo + Expo Router confirmado com o Bernardo, decisão registrada na Biblioteca de Alexandria. Rotas ficam em `app/` na raiz (não `src/app/`), pra bater com a estrutura da seção 9 do `CLAUDE.md`. `src/core/` e `src/services/` ainda não existem (próximos itens do checklist Front).
- `.env.example` define `EXPO_PUBLIC_SUPABASE_URL` e `EXPO_PUBLIC_SUPABASE_ANON_KEY` (valores vêm de `npx supabase status`).
- Checklist detalhado e vivo em `CHECKLIST.md` — consulte-o para saber exatamente o próximo item, ele é mais granular que a seção 10 do `CLAUDE.md`.

**Nuvem:** projeto Supabase **Harpness** (ref `zygpelogrzzmaysnrvew`, sa-east-1), já linkado (`supabase/.temp`, fora do git). As 2 migrações foram aplicadas, `core` está em *Exposed schemas* (configurado no Dashboard, **não** via `supabase config push`, que mandaria `site_url` 127.0.0.1 e confirmações desligadas), a confirmação de e-mail está ligada e `recuperar-acesso` está publicada. Chaves da nuvem nunca vão para arquivo versionado.

Pendências imediatas conhecidas: seguir o checklist Front item a item (ESLint + Jest/RNTL, client Supabase, tema/i18n, auth, registro de serviços, layout, eventos/inbox, painel, configurações, perfil, busca global, serviço `hello`).

## Edge Functions

A versão instalada do Supabase CLI (3.4.0) usa um padrão próprio, **não** o `Deno.serve()` clássico:

```ts
import "@supabase/functions-js/edge-runtime.d.ts";
import { withSupabase } from "@supabase/server";

export default {
  fetch: withSupabase({ auth: ["publishable"] }, async (req, ctx) => {
    // ctx.supabaseAdmin já vem com a chave secreta (bypassa RLS)
    // ctx.authMode diz se quem chamou usou a chave pública ("publishable") ou a secreta ("secret")
  }),
};
```

Cada function precisa de um `deno.json` próprio (`imports` pra `jsr:@supabase/functions-js` e `npm:@supabase/server`) e de um bloco em `supabase/config.jsonc` (`functions.<nome>`: `enabled`, `verify_jwt`, `import_map`, `entrypoint`) — `verify_jwt: false` é o padrão quando a function faz a própria checagem de chave via `withSupabase`. `npx supabase functions new <nome>` já gera tudo isso certo.

**SELinux (Fedora, Enforcing):** arquivos em `supabase/functions` com rótulo `user_home_t` dão Permission denied no container do edge runtime — sintoma: `worker boot error: failed to determine entrypoint` e o `edge_runtime` parado no `supabase start`. Correção rápida (não sobrevive a `restorecon`): `chcon -Rt container_file_t supabase/functions`. Persistente: `sudo semanage fcontext -a -t container_file_t "/home/jovemrico/Projetos/Harpness/supabase/functions(/.*)?"` e depois `restorecon -Rv supabase/functions`.

**Deploy na nuvem:** `npx supabase functions deploy <nome> --use-api` — faz o bundling no servidor; sem `--use-api` o bundling local em Docker também esbarra no SELinux (`Permission denied (os error 13)`). Na nuvem o runtime injeta `SUPABASE_PUBLISHABLE_KEYS`/`SUPABASE_SECRET_KEYS`, então o `withSupabase` funciona sem secret configurado.

**Ambiente de teste:** o edge runtime sobe junto com `npx supabase start`. Funções em `http://127.0.0.1:54321/functions/v1/<nome>`, Studio em `http://127.0.0.1:54323`, página de teste `dev/index.html` em `http://127.0.0.1:4000` (`python3 -m http.server 4000 --bind 127.0.0.1 --directory dev`).

## Stack decidida

| Camada | Tecnologia |
|---|---|
| App | React Native, **Expo + Expo Router**, TypeScript (mobile primeiro, web depois via React Native Web) |
| Backend | Supabase (Auth + Postgres, **RLS em tudo**) — local via CLI/Docker no dev, nuvem em produção |
| Estado de servidor | TanStack Query |
| Estado local/efêmero | Zustand |
| Validação/tipos | Zod (schema gera o tipo TS) |
| Gráficos | react-native-svg |
| Notificações | expo-notifications (push), Web Push (fase web), Telegram via Hermes |
| i18n | i18next + expo-localization (pt/en) |
| Sessão | expo-secure-store |
| Testes | Jest + React Native Testing Library |
| Ambiente | Fedora Linux; Android compila local, iOS só via EAS Build ou Mac |

## Regra de ouro da arquitetura

**Um serviço nunca importa nada de dentro do núcleo.** Ele só fala com cada módulo do core pela interface pública que esse módulo expõe (`@core/eventos/controller`, `@core/inbox/controller`, etc.) — nunca um SDK único (`tlife.`*). Essa fronteira é travada por regra de ESLint (`no-restricted-imports`), não só por convenção.

Cada módulo do core e cada serviço segue **MVC por módulo**: `model.ts` (Zod + hooks TanStack Query sobre o Supabase), `controller.ts`/`controller/` (lógica e estado local, Zustand), `view/` (telas/componentes, só quando tem UI própria). De fora só `controller` e `manifest.ts` (de serviço) são importáveis — `model.ts` e os componentes internos de `view/`, não.

Todo serviço declara um manifesto (`ServicoTlife`): telas, widgets, configurações, eventos que publica, ações pro Hermes, o que a busca global indexa, notificações.

Convenção de banco (vale para `core` e para todo `svc_<id>` futuro): RLS em todas as tabelas com policy `usuario_id = auth.uid()`, `usuario_id default auth.uid()`, grants explícitos para `authenticated`/`service_role` (nunca `anon` — o Tlife não tem superfície anônima).

## Ordem de construção (seção 10 do CLAUDE.md)

1. **Casca** — login, layout, registro de serviços, painel, inbox, módulos do núcleo, serviço de exemplo "hello" ← **estamos aqui**
2. Notificações e app (despachante)
3. Serviço Tasks
4. Hermes (conversa e ações, servidor MCP)
5. Financeiro, Email, demais serviços
6. Ponte com o Obsidian

Critério de pronto da casca: um serviço "hello" aparece no menu/painel só por existir; desligá-lo em Configurações tira ele de ambos; ele publica um evento e o evento aparece na inbox.

## O que NÃO fazer

- Não colocar regra de negócio na casca — ela só monta layout, roteia e expõe módulos.
- Não criar um SDK único que agregue todos os módulos do core.
- Não pular RLS, grants ou o default `auth.uid()` em tabela nova.
- Não assumir Obsidian/Maestri/n8n como requisito do produto — isso é uso pessoal do dono do projeto com o Hermes, fora do Tlife (ver seção 2 do `CLAUDE.md`).
- Não propor mudança de arquitetura sem antes consultar o Hub e as notas de `Decisoes/` na Biblioteca de Alexandria — e, depois de decidir com o usuário, registrar lá primeiro, só depois atualizar o `CLAUDE.md`.
- Cada decisão deve ser consultada com o Bernardo, e decisões importantes e bugs devem ser documentados.

## Comandos úteis

```bash
npx supabase start                        # stack local (Docker)
npx supabase status                       # URL/chaves locais pro .env
npx supabase db reset                     # reaplica migrações + seed.sql do zero (local)
npx supabase stop                         # necessário + start de novo após mudar api.schemas no config.jsonc
npx supabase db push --remote             # aplica migrações na nuvem (CLI 3.4 mira o local sem --remote; em modo agente pede --yes)
npx supabase migration new <nome>         # cria migração nova com timestamp certo
npx supabase functions new <nome>         # cria Edge Function com deno.json + config.jsonc certos
npx supabase functions serve <nome>       # serve uma function localmente (requer Docker)
npm run gen:types                         # tipos TS do banco → supabase/database.types.ts (formatado com oxfmt)
```

## Documentação relacionada

- `CLAUDE.md` — especificação completa e estável do projeto (fonte de verdade).
- `CHECKLIST.md` — checklist granular, fase a fase.
- Biblioteca de Alexandria, pasta `Projetos/Ecossistema Harpness/` — Hub, decisões, histórico de arquitetura (skill `biblioteca-de-alexandria`).
