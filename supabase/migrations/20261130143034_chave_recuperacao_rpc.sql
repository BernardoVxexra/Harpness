-- Código de recuperação: geração e verificação (CLAUDE.md seção 8/9).
-- Ver decisão completa na Biblioteca de Alexandria, pasta "Ecossistema Harpness/Decisoes".

-- ---------------------------------------------------------------------------
-- core.gerar_chave_recuperacao() — chamada autenticada (RPC) na criação da
-- conta (ou ao regenerar, nas Configurações). Roda como o próprio usuário:
-- a policy de core.chave_recuperacao já garante que ele só grava a própria
-- linha, então não precisa ser security definer.
--
-- Código: 10 bytes aleatórios (pgcrypto) = 20 chars hex = 80 bits de entropia,
-- agrupados em 4 blocos de 5 (ex.: A1B2C-D3E4F-56789-0ABCD). Só o hash (bcrypt
-- via pgcrypto, mesmo padrão já usado pra senha) fica guardado; o código em
-- texto puro só existe no retorno desta chamada — mostrar uma vez e descartar.
-- ---------------------------------------------------------------------------
create function core.gerar_chave_recuperacao()
returns text
language plpgsql
security invoker
as $$
declare
  bruto text;
  codigo text;
begin
  bruto := upper(encode(gen_random_bytes(10), 'hex'));
  codigo := substring(bruto from 1 for 5) || '-' || substring(bruto from 6 for 5)
    || '-' || substring(bruto from 11 for 5) || '-' || substring(bruto from 16 for 5);

  insert into core.chave_recuperacao (usuario_id, hash)
  values (auth.uid(), crypt(codigo, gen_salt('bf')))
  on conflict (usuario_id) do update
    set hash = excluded.hash, criado_em = now(), usado_em = null;

  return codigo;
end;
$$;

grant execute on function core.gerar_chave_recuperacao() to authenticated;

-- ---------------------------------------------------------------------------
-- core.verificar_chave_recuperacao(email, codigo) — chamada SEM sessão, só
-- pela Edge Function de troca de senha (nunca direto pelo client/anon: reduz
-- superfície de força bruta, e é a Edge Function que decide throttle/log).
--
-- security definer: precisa ler auth.users por e-mail e comparar o hash de
-- qualquer usuário, o que os grants normais (nem "authenticated", nem muito
-- menos "anon") permitem. Código já usado (usado_em preenchido) é tratado
-- como inválido — uso único, decisão registrada na Biblioteca de Alexandria.
-- Retorna null em qualquer falha (e-mail inexistente, código errado ou já
-- usado) pra nunca revelar qual delas foi.
-- ---------------------------------------------------------------------------
create function core.verificar_chave_recuperacao(p_email text, p_codigo text)
returns uuid
language plpgsql
security definer
set search_path = core, auth, extensions, pg_temp
as $$
declare
  v_usuario_id uuid;
  v_hash text;
begin
  select u.id, c.hash
    into v_usuario_id, v_hash
  from auth.users u
  join core.chave_recuperacao c on c.usuario_id = u.id
  where u.email = p_email
    and c.usado_em is null;

  if v_usuario_id is null or crypt(p_codigo, v_hash) <> v_hash then
    return null;
  end if;

  return v_usuario_id;
end;
$$;

revoke all on function core.verificar_chave_recuperacao(text, text) from public, anon, authenticated;
grant execute on function core.verificar_chave_recuperacao(text, text) to service_role;
