import { Coins, GraduationCap, KeyRound, LogOut } from "lucide-react";
import Link from "next/link";
import { sair } from "@/app/login/actions";
import { AvisoSessao } from "@/components/aviso-sessao";
import { BotaoTema } from "@/components/botao-tema";
import { botao, Icone } from "@/components/ui";
import { ICONE_PAPEL, ROTULO_PAPEL } from "@/lib/rotulos";
import type { PerfilAtual } from "@/lib/supabase/server";
import type { MarcaEscola } from "@/components/tema-da-escola";

export function Cabecalho({ perfil, marca }: { perfil: PerfilAtual; marca?: MarcaEscola | null }) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-3 border-b border-borda bg-superficie px-6 py-3">
      {marca?.logo ? (
        <span className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={marca.logo} alt={marca.nome} className="h-10 w-auto max-w-48 object-contain" />
          <span className="sr-only">{marca.nome}</span>
        </span>
      ) : (
        <span className="flex items-center gap-2 text-lg font-bold text-primaria-texto">
          <Icone icone={GraduationCap} tamanho={24} />
          {marca?.nome ?? "Plataforma de Aulas"}
        </span>
      )}
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <AvisoSessao loginEm={perfil.ultimo_login_em} />
        <BotaoTema />
        {perfil.papel === "aluno" && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-aviso-suave px-3 py-1 font-semibold text-aviso">
            <Icone icone={Coins} tamanho={16} />
            {perfil.gold_saldo}
            <span className="sr-only">Gold</span>
          </span>
        )}
        <Link
          href={perfil.papel === "aluno" ? "/aluno/conta" : "/painel/conta"}
          title="Minha conta e trocar senha"
          className="inline-flex min-h-10 items-center gap-2 rounded-lg px-2 text-texto-medio hover:bg-elevado hover:text-texto"
        >
          <Icone icone={ICONE_PAPEL[perfil.papel]} tamanho={16} className="text-texto-suave" />
          <span>
            {perfil.nome} <span className="text-texto-suave">· {ROTULO_PAPEL[perfil.papel]}</span>
          </span>
          <Icone icone={KeyRound} tamanho={16} className="text-texto-suave" />
          <span className="sr-only">— minha conta e trocar senha</span>
        </Link>
        <form action={sair}>
          <button className={botao("secundario", "pequeno")}>
            <Icone icone={LogOut} tamanho={16} />
            Sair
          </button>
        </form>
      </div>
    </header>
  );
}
