"use server";

import type { EstadoAcao } from "@/components/form-acao";
import { createClient } from "@/lib/supabase/server";

const SENHA_MINIMA = 8;

/** Qualquer usuário troca a própria senha (precisa informar a senha atual) */
export async function trocarMinhaSenha(_: EstadoAcao, formData: FormData): Promise<EstadoAcao> {
  const atual = String(formData.get("atual") ?? "");
  const nova = String(formData.get("nova") ?? "");
  const confirmar = String(formData.get("confirmar") ?? "");

  if (!atual) return { erro: "Informe sua senha atual." };
  if (nova.length < SENHA_MINIMA) return { erro: `A nova senha precisa ter pelo menos ${SENHA_MINIMA} caracteres.` };
  if (nova !== confirmar) return { erro: "A confirmação não é igual à nova senha." };
  if (nova === atual) return { erro: "A nova senha precisa ser diferente da atual." };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user?.email) return { erro: "Sessão expirada. Entre de novo." };

  // confere a senha atual (evita que alguém troque a senha num computador esquecido logado)
  const { error: erroAtual } = await supabase.auth.signInWithPassword({ email: user.email, password: atual });
  if (erroAtual) return { erro: "Senha atual incorreta." };

  const { error } = await supabase.auth.updateUser({ password: nova });
  if (error) {
    return {
      erro: error.message.toLowerCase().includes("weak")
        ? "Senha fraca demais. Misture letras, números e símbolos."
        : "Não foi possível trocar a senha.",
    };
  }
  return { ok: "Senha alterada. Use a nova senha no próximo login." };
}
