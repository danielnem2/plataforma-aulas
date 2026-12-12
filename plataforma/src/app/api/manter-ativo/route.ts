import { createClient } from "@supabase/supabase-js";
import { connection } from "next/server";
import { SUPABASE_KEY, SUPABASE_URL } from "@/lib/supabase/config";

/**
 * "Despertador" do banco: a Vercel chama esta rota 1x por dia (vercel.json → crons).
 * Faz uma consulta mínima no Postgres para o plano gratuito do Supabase não pausar
 * o projeto por inatividade (férias, feriados). Não lê nem grava dados de ninguém.
 */
export async function GET() {
  await connection(); // sempre na hora do pedido, nunca pré-renderizado

  const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: false } });
  const { data, error } = await supabase.rpc("ping");

  if (error) {
    return Response.json({ ok: false, erro: error.message }, { status: 503 });
  }
  return Response.json({ ok: data === 1, em: new Date().toISOString() });
}
