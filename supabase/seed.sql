-- Seed de desenvolvimento local. Roda sozinho após as migrações em `supabase db reset`
-- (config.jsonc: db.seed.enabled = true, sql_paths = ["./seed.sql"]). NUNCA aplicar na nuvem.
--
-- Cria o usuário de dev direto em auth.users/auth.identities (contornando a API de Auth,
-- truque padrão de seed local do Supabase). Isso dispara core.handle_new_user, que já cria
-- a linha de core.perfil sozinha.

-- Credenciais de dev: dev@tlife.local / dev123456
do $$
declare
  dev_user_id uuid := '00000000-0000-0000-0000-000000000001';
begin

  insert into auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, last_sign_in_at,
    raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at,
    confirmation_token, email_change, email_change_token_new, recovery_token
  ) values (
    '00000000-0000-0000-0000-000000000000',
    dev_user_id,
    'authenticated',
    'authenticated',
    'dev@tlife.local',
    crypt('dev123456', gen_salt('bf')),
    now(), now(),
    '{"provider":"email","providers":["email"]}',
    '{}',
    now(), now(),
    '', '', '', ''
  )
  on conflict (id) do nothing;

  insert into auth.identities (
    id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at
  ) values (
    gen_random_uuid(),
    dev_user_id,
    dev_user_id::text,
    jsonb_build_object('sub', dev_user_id::text, 'email', 'dev@tlife.local'),
    'email',
    now(), now(), now()
  )
  on conflict (provider, provider_id) do nothing;

  -- core.perfil já nasceu via trigger; só ajusta o nome.
  update core.perfil set nome = 'Bernardo (dev)' where id = dev_user_id;

  -- Áreas de vida padrão (CLAUDE.md seção 5: Pessoal, Freelas, FATEC, Garimpou).
  -- Cores reaproveitam os tokens de destaque/ok já decididos (seção 8); ordem espaçada
  -- segue a mesma convenção usada pra cards de Tasks.
  insert into core.areas (usuario_id, nome, cor, icone, ordem) values
    (dev_user_id, 'Pessoal', '#5B9BFF', 'home', 0),
    (dev_user_id, 'Freelas', '#3FB950', 'briefcase', 10),
    (dev_user_id, 'FATEC', '#2F5597', 'graduation-cap', 20),
    (dev_user_id, 'Garimpou', '#F47067', 'pickaxe', 30);

  -- Serviço de exemplo "hello" ativo (critério de pronto da casca, CLAUDE.md seção 3).
  insert into core.servicos_ativos (usuario_id, servico_id, ativo) values
    (dev_user_id, 'hello', true)
  on conflict (usuario_id, servico_id) do nothing;

end $$;
