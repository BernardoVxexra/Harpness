// Troca de senha via código de recuperação (CLAUDE.md seção 8/9).
//
// Por que Edge Function e não RPC: trocar a senha de um usuário sem ele estar
// logado exige a Admin API do Supabase Auth, que só pode correr num ambiente
// de servidor confiável — a chave secreta nunca pode chegar ao client nem a
// uma função Postgres comum. `ctx.supabaseAdmin` já vem com essa chave.
//
// Fluxo:
//   1. chama core.verificar_chave_recuperacao (RPC restrita a service_role);
//   2. se validar, troca a senha via auth.admin.updateUserById;
//   3. marca o código como usado (uso único — decisão na Biblioteca de Alexandria).
//
// Chamada esperada: POST { email, codigo, nova_senha }. Endpoint client-facing
// (publishable key basta — quem chama não tem sessão).

import "@supabase/functions-js/edge-runtime.d.ts";
import { withSupabase } from "@supabase/server";

function respostaErro(mensagem: string, status = 400) {
  return Response.json({ ok: false, erro: mensagem }, { status });
}

export default {
  fetch: withSupabase({ auth: ["publishable"] }, async (req, ctx) => {
    if (req.method !== "POST") {
      return respostaErro("Método não permitido.", 405);
    }

    const corpo = await req.json().catch(() => null);
    const email = corpo?.email;
    const codigo = corpo?.codigo;
    const novaSenha = corpo?.nova_senha;

    if (!email || !codigo || !novaSenha) {
      return respostaErro("E-mail, código e nova senha são obrigatórios.");
    }
    if (typeof novaSenha !== "string" || novaSenha.length < 6) {
      return respostaErro("A nova senha precisa ter pelo menos 6 caracteres.");
    }

    const { data: usuarioId, error: erroVerificacao } = await ctx.supabaseAdmin
      .schema("core")
      .rpc("verificar_chave_recuperacao", { p_email: email, p_codigo: codigo });

    // Mensagem genérica de propósito: não revela se o e-mail existe, se o
    // código está errado ou se já foi usado.
    if (erroVerificacao || !usuarioId) {
      return respostaErro("Código ou e-mail inválidos.");
    }

    const { error: erroSenha } = await ctx.supabaseAdmin.auth.admin.updateUserById(usuarioId, {
      password: novaSenha,
    });

    if (erroSenha) {
      return respostaErro("Não foi possível trocar a senha. Tente de novo.", 500);
    }

    await ctx.supabaseAdmin
      .schema("core")
      .from("chave_recuperacao")
      .update({ usado_em: new Date().toISOString() })
      .eq("usuario_id", usuarioId);

    return Response.json({ ok: true });
  }),
};
