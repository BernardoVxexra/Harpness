# AGENT.md — Tlife (Harpness)

Contexto rápido para qualquer agente de IA que trabalhe neste repositório. A especificação completa e já decidida vive em `CLAUDE.md` (fonte de verdade do que foi fechado) — leia-o antes de qualquer mudança de arquitetura. O histórico de *como* se chegou a cada decisão (opções consideradas, motivo, o que ficou de fora) fica na Biblioteca de Alexandria, pasta `Projetos/Ecossistema Harpness/` do vault, acessível via skill `biblioteca-de-alexandria` — não duplicar esse histórico aqui nem no `CLAUDE.md`.

## O que é

**Tlife** (chamado de **LifeOS** nas conversas): sistema pessoal de gestão de vida, de uso único (uma pessoa só), descentralizado. Uma **casca** pequena e sem regra de negócio, onde **serviços plugáveis** (Tasks, Financeiro, Academia, Conteúdo, Metas...) se conectam. Web e app, com notificações. Faz parte de um ecossistema maior com o **Hermes Agent** (agente "cérebro"), fora deste repositório.

Decisão de produto mais recente: **retroceder e construir só a casca** primeiro; cada seção da versão web antiga volta depois como serviço.

## Estado atual do repositório

Fase: **Fase 1 (Casca), back quase pronta, front ainda não iniciado.** Confirme sempre com `git log` e o filesystem antes de assumir que algo foi feito — este arquivo pode ficar desatualizado.

- `supabase/migrations/20261125023505_core_schema.sql` — schema `core` completo (9 tabelas), RLS testada localmente com dois usuários.
- `package.json` só tem `supabase` (CLI) como dev dependency — **o projeto Expo/React Native ainda não existe** (sem `app/`, sem `src/`).
- `.env.example` define `EXPO_PUBLIC_SUPABASE_URL` e `EXPO_PUBLIC_SUPABASE_ANON_KEY` (valores vêm de `npx supabase status`).
- Checklist detalhado e vivo em `CHECKLIST.md` — consulte-o para saber exatamente o próximo item, ele é mais granular que a seção 10 do `CLAUDE.md`.

Pendências imediatas conhecidas: commitar a base, seed local (usuário de dev, áreas padrão, serviço `hello`), RPC/Edge Function do código de recuperação, gerar tipos TS do banco, depois iniciar o projeto Expo.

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
npx supabase start      # stack local (Docker)
npx supabase status     # URL/chaves locais pro .env
npx supabase db reset   # reaplica as migrações do zero (local)
npx supabase stop       # necessário + start de novo após mudar api.schemas no config.jsonc
npx supabase db push    # aplica migrações na nuvem (produção)
npx supabase gen types typescript --local   # tipos TS do banco
```

## Documentação relacionada

- `CLAUDE.md` — especificação completa e estável do projeto (fonte de verdade).
- `CHECKLIST.md` — checklist granular, fase a fase.
- Biblioteca de Alexandria, pasta `Projetos/Ecossistema Harpness/` — Hub, decisões, histórico de arquitetura (skill `biblioteca-de-alexandria`).
