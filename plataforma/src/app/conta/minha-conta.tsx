import { KeyRound, UserRound } from "lucide-react";
import { FormAcao } from "@/components/form-acao";
import { Campo, Cartao, estiloInput, TituloPagina } from "@/components/ui";
import { ROTULO_PAPEL } from "@/lib/rotulos";
import type { PerfilAtual } from "@/lib/supabase/server";
import { trocarMinhaSenha } from "./actions";

/** Tela "Minha conta" — a mesma para aluno, professor, coordenador e admin */
export function MinhaConta({ perfil, email }: { perfil: PerfilAtual; email: string }) {
  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <TituloPagina icone={UserRound}>Minha conta</TituloPagina>

      <Cartao titulo="Meus dados" icone={UserRound}>
        <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
          <dt className="text-texto-suave">Nome</dt>
          <dd className="font-medium">{perfil.nome}</dd>
          <dt className="text-texto-suave">E-mail (login)</dt>
          <dd className="font-medium">{email}</dd>
          <dt className="text-texto-suave">Perfil</dt>
          <dd className="font-medium">{ROTULO_PAPEL[perfil.papel]}</dd>
        </dl>
        {perfil.papel !== "admin" && (
          <p className="mt-3 text-sm text-texto-suave">
            Para mudar nome ou e-mail, fale com {perfil.papel === "diretor" ? "o ADM" : "a coordenação"}.
          </p>
        )}
      </Cartao>

      <Cartao titulo="Trocar minha senha" icone={KeyRound}>
        <FormAcao acao={trocarMinhaSenha} botao="Trocar senha" limparAoSalvar>
          {/* campo oculto de usuário: ajuda o gerenciador de senhas do navegador */}
          <input type="hidden" name="usuario" autoComplete="username" value={email} readOnly />
          <Campo rotulo="Senha atual *">
            <input name="atual" type="password" required autoComplete="current-password" className={estiloInput} />
          </Campo>
          <Campo rotulo="Nova senha * (mínimo 8 caracteres)">
            <input name="nova" type="password" required minLength={8} autoComplete="new-password" className={estiloInput} />
          </Campo>
          <Campo rotulo="Repita a nova senha *">
            <input name="confirmar" type="password" required minLength={8} autoComplete="new-password" className={estiloInput} />
          </Campo>
        </FormAcao>
      </Cartao>
    </div>
  );
}
