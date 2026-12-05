import { MinhaConta } from "@/app/conta/minha-conta";
import { exigirPapel } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Minha conta" };
// Depende do usuário logado: renderiza a cada requisição
export const instant = false;

export default async function ContaAlunoPage() {
  const perfil = await exigirPapel(["aluno"]);
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return <MinhaConta perfil={perfil} email={user?.email ?? ""} />;
}
