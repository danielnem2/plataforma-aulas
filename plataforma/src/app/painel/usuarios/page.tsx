import Link from "next/link";
import { CamposContrato } from "@/components/campos-contrato";
import { FormAcao } from "@/components/form-acao";
import { CalendarX, FlaskConical, Trash2, UserCheck, UserMinus, UserPlus, Users, UserX } from "lucide-react";
import { Aviso, botao, Campo, Cartao, estiloInput, Etiqueta, Expansivel, Icone, pilula, Selo, TituloPagina, TOM_TEXTO } from "@/components/ui";
import { exigirPapel } from "@/lib/auth";
import {
  agoraLocalInput,
  COR_SITUACAO,
  hojeLocal,
  statusContrato,
  type DadosContrato,
} from "@/lib/contrato";
import { ICONE_PAPEL, ROTULO_PAPEL } from "@/lib/rotulos";
import type { Papel } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import {
  criarUsuario,
  editarUsuario,
  excluirAlunoPermanente,
  reativarUsuario,
  redefinirSenha,
  removerDaEscola,
} from "./actions";

export const metadata = { title: "Usuários" };
// Depende do usuário logado: renderiza a cada requisição
export const instant = false;

type Usuario = {
  id: string;
  nome: string;
  email: string;
  papel: Papel;
  escola_id: string | null;
  turma_id: string | null;
  ativo: boolean;
} & DadosContrato;

const texto = (v: string | string[] | undefined) => (typeof v === "string" ? v : "");

export default async function UsuariosPage({ searchParams }: PageProps<"/painel/usuarios">) {
  const perfil = await exigirPapel(["admin", "diretor"]);
  const ehAdmin = perfil.papel === "admin";
  const filtros = await searchParams;
  const fPapel = texto(filtros.papel);
  const fEscola = texto(filtros.escola);
  const fTurma = texto(filtros.turma);
  const fBusca = texto(filtros.busca).trim();
  const abaFora = texto(filtros.aba) === "fora";

  const supabase = await createClient();
  let consulta = supabase
    .from("perfis")
    .select("id, nome, email, papel, escola_id, turma_id, ativo, tipo_acesso, acesso_inicio, acesso_fim, contrato_meses")
    .order("papel")
    .order("nome");
  if (fPapel) consulta = consulta.eq("papel", fPapel);
  if (fEscola) consulta = consulta.eq("escola_id", fEscola);
  if (fTurma) consulta = consulta.eq("turma_id", fTurma);
  if (fBusca) consulta = consulta.or(`nome.ilike.%${fBusca.replace(/[%,()]/g, "")}%,email.ilike.%${fBusca.replace(/[%,()]/g, "")}%`);

  const [{ data: escolas }, { data: turmas }, { data: usuarios }] = await Promise.all([
    supabase.from("escolas").select("id, nome").order("nome"),
    supabase.from("turmas").select("id, nome, escola_id").eq("ativa", true).order("nome"),
    consulta,
  ]);

  // "Fora da escola": desativados manualmente ou alunos com contrato vencido
  const vencido = (u: Usuario) => u.papel === "aluno" && statusContrato(u).situacao === "vencido";
  const fora = (u: Usuario) => !u.ativo || vencido(u);
  const todos = (usuarios ?? []) as Usuario[];
  const lista = todos.filter((u) => fora(u) === abaFora);
  const totalFora = todos.filter(fora).length;
  const linkAba = (fora: boolean) => {
    const p = new URLSearchParams();
    if (fPapel) p.set("papel", fPapel);
    if (fEscola) p.set("escola", fEscola);
    if (fTurma) p.set("turma", fTurma);
    if (fBusca) p.set("busca", fBusca);
    if (fora) p.set("aba", "fora");
    const q = p.toString();
    return `/painel/usuarios${q ? "?" + q : ""}`;
  };

  const papeisCriaveis: Papel[] = ehAdmin ? ["diretor", "professor", "aluno", "admin"] : ["professor", "aluno"];
  const nomeEscola = (id: string | null) => escolas?.find((e) => e.id === id)?.nome ?? "—";
  const nomeTurma = (id: string | null) => turmas?.find((t) => t.id === id)?.nome ?? "—";

  const selectTurma = (padrao?: string | null) => (
    <Campo rotulo="Turma (só para aluno)">
      <select name="turma_id" defaultValue={padrao ?? ""} className={estiloInput}>
        <option value="">— sem turma —</option>
        {escolas?.map((e) => {
          const ts = turmas?.filter((t) => t.escola_id === e.id) ?? [];
          if (!ts.length) return null;
          return (
            <optgroup key={e.id} label={e.nome}>
              {ts.map((t) => (
                <option key={t.id} value={t.id}>{t.nome}</option>
              ))}
            </optgroup>
          );
        })}
      </select>
    </Campo>
  );

  const selectEscola = (padrao?: string | null) =>
    ehAdmin ? (
      <Campo rotulo="Escola (exceto admin)">
        <select name="escola_id" defaultValue={padrao ?? ""} className={estiloInput}>
          <option value="">— nenhuma —</option>
          {escolas?.map((e) => (
            <option key={e.id} value={e.id}>{e.nome}</option>
          ))}
        </select>
      </Campo>
    ) : (
      <Campo rotulo="Escola">
        <input value={nomeEscola(perfil.escola_id)} disabled className={estiloInput} />
      </Campo>
    );

  const contagem = (p: Papel) => lista.filter((u) => u.papel === p).length;

  return (
    <div className="flex max-w-6xl flex-col gap-6">
      <TituloPagina icone={Users}>Usuários</TituloPagina>

      <Cartao titulo="Novo usuário" icone={UserPlus}>
        <FormAcao acao={criarUsuario} botao="Cadastrar" limparAoSalvar>
          <div className="grid gap-3 sm:grid-cols-3">
            <Campo rotulo="Papel *">
              <select name="papel" defaultValue="" required className={estiloInput}>
                <option value="" disabled>Selecione...</option>
                {papeisCriaveis.map((p) => (
                  <option key={p} value={p}>{ROTULO_PAPEL[p]}</option>
                ))}
              </select>
            </Campo>
            <Campo rotulo="Nome *">
              <input name="nome" required className={estiloInput} />
            </Campo>
            <Campo rotulo="E-mail (login) *">
              <input name="email" type="email" required autoComplete="off" className={estiloInput} />
            </Campo>
            <Campo rotulo="Senha inicial * (mín. 8)">
              <input name="senha" type="password" required minLength={8} autoComplete="new-password" className={estiloInput} />
            </Campo>
            {selectEscola()}
            {selectTurma()}
          </div>
          <CamposContrato
            titulo="Acesso (só para aluno)"
            data={hojeLocal()}
            dataHora={agoraLocalInput()}
          />
        </FormAcao>
      </Cartao>

      <Cartao titulo="Usuários cadastrados" icone={Users}>
        <div className="mb-4 flex flex-wrap gap-2">
          <a href={linkAba(false)} className={pilula(!abaFora)} aria-current={!abaFora ? "page" : undefined}>
            <Icone icone={Users} tamanho={16} /> Na escola ({todos.length - totalFora})
          </a>
          <a href={linkAba(true)} className={pilula(abaFora)} aria-current={abaFora ? "page" : undefined}>
            <Icone icone={UserX} tamanho={16} /> Fora da escola ({totalFora})
          </a>
        </div>
        {abaFora && (
          <Aviso tom="info" icone={UserX} className="mb-4">
            Aqui ficam quem foi removido da escola e os alunos com contrato vencido (entram aqui sozinhos ao vencer).
            Eles não conseguem entrar na plataforma. Renovar o contrato ou reativar traz de volta.
          </Aviso>
        )}
        <form className="mb-4 grid gap-2 sm:grid-cols-5">
          {abaFora && <input type="hidden" name="aba" value="fora" />}
          <Campo rotulo="Buscar">
            <input name="busca" defaultValue={fBusca} placeholder="Nome ou e-mail" className={estiloInput} />
          </Campo>
          <Campo rotulo="Papel">
            <select name="papel" defaultValue={fPapel} className={estiloInput}>
              <option value="">Todos</option>
              {(["admin", "diretor", "professor", "aluno"] as Papel[]).map((p) => (
                <option key={p} value={p}>{ROTULO_PAPEL[p]}</option>
              ))}
            </select>
          </Campo>
          {ehAdmin && (
            <Campo rotulo="Escola">
              <select name="escola" defaultValue={fEscola} className={estiloInput}>
                <option value="">Todas</option>
                {escolas?.map((e) => (
                  <option key={e.id} value={e.id}>{e.nome}</option>
                ))}
              </select>
            </Campo>
          )}
          <Campo rotulo="Turma">
            <select name="turma" defaultValue={fTurma} className={estiloInput}>
              <option value="">Todas</option>
              {turmas?.map((t) => (
                <option key={t.id} value={t.id}>
                  {ehAdmin ? `${nomeEscola(t.escola_id)} — ` : ""}{t.nome}
                </option>
              ))}
            </select>
          </Campo>
          <div className="flex items-end gap-2">
            <button className={botao("secundario")}>Filtrar</button>
            <a href="/painel/usuarios" className={botao("fantasma")}>Limpar</a>
          </div>
        </form>

        <p className="mb-3 text-sm text-texto-suave">
          {lista.length} usuário(s) ·{" "}
          {(["admin", "diretor", "professor", "aluno"] as Papel[])
            .map((p) => `${ROTULO_PAPEL[p]}: ${contagem(p)}`)
            .join(" · ")}
        </p>

        <ul className="flex flex-col divide-y divide-borda">
          {!lista.length && <li className="py-3 text-sm text-texto-suave">Ninguém aqui.</li>}
          {lista.map((u) => {
            const podeEditar = ehAdmin || (u.papel === "professor" || u.papel === "aluno");
            return (
              <li key={u.id} className="flex flex-col gap-2 py-3">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-medium">{u.nome}</span>
                  <span className="text-sm text-texto-suave">{u.email}</span>
                  <span className="inline-flex items-center gap-1 text-sm text-texto-medio">
                    <Icone icone={ICONE_PAPEL[u.papel]} tamanho={16} /> {ROTULO_PAPEL[u.papel]}
                  </span>
                  {!u.ativo ? (
                    <Etiqueta tom="neutro" icone={UserMinus}>Removido da escola</Etiqueta>
                  ) : vencido(u) ? (
                    <Etiqueta tom="neutro" icone={CalendarX}>Contrato vencido</Etiqueta>
                  ) : (
                    <Selo ativo sim="Ativo" />
                  )}
                  <span className="text-sm text-texto-suave">
                    {u.papel !== "admin" && nomeEscola(u.escola_id)}
                    {u.papel === "aluno" && ` · ${nomeTurma(u.turma_id)}`}
                  </span>
                  {u.papel === "aluno" && (() => {
                    const st = statusContrato(u);
                    const cor = COR_SITUACAO[st.situacao];
                    return (
                      <Link href={`/painel/alunos/${u.id}#contrato`} className={`inline-flex items-center gap-1 text-sm font-medium hover:underline ${TOM_TEXTO[cor.tom]}`}>
                        <Icone icone={cor.icone} tamanho={16} />
                        {u.tipo_acesso === "experimental" && <Icone icone={FlaskConical} tamanho={16} />}
                        {st.texto}
                      </Link>
                    );
                  })()}
                </div>
                {podeEditar && abaFora && u.id !== perfil.id && (
                  <div className="flex flex-wrap items-start gap-6">
                    {!u.ativo ? (
                      <FormAcao acao={reativarUsuario} botao="Reativar" variante="secundario">
                        <input type="hidden" name="id" value={u.id} />
                      </FormAcao>
                    ) : (
                      <Link href={`/painel/alunos/${u.id}#contrato`} className={botao("secundario", "pequeno")}>
                        <Icone icone={UserCheck} tamanho={16} /> Renovar contrato
                      </Link>
                    )}
                    {u.papel === "aluno" && (
                      <Expansivel rotulo="Excluir permanentemente">
                        <FormAcao acao={excluirAlunoPermanente} botao="Excluir para sempre" variante="perigo">
                          <input type="hidden" name="id" value={u.id} />
                          <Aviso tom="perigo" icone={Trash2}>
                            Apaga o login de <strong>{u.nome}</strong> e todo o histórico: tarefas entregues, presenças,
                            Gold e compras. <strong>Não dá para desfazer.</strong>
                          </Aviso>
                          <label className="flex min-h-10 items-center gap-2 text-sm text-texto-medio">
                            <input type="checkbox" name="confirmar" required /> Tenho certeza que quero excluir{" "}
                            {u.nome} permanentemente
                          </label>
                        </FormAcao>
                      </Expansivel>
                    )}
                  </div>
                )}
                {podeEditar && !abaFora && (
                  <div className="flex flex-wrap gap-6">
                    <Expansivel rotulo="Editar">
                      <FormAcao acao={editarUsuario}>
                        <input type="hidden" name="id" value={u.id} />
                        <div className="grid gap-3 sm:grid-cols-2">
                          <Campo rotulo="Nome *">
                            <input name="nome" defaultValue={u.nome} required className={estiloInput} />
                          </Campo>
                          <Campo rotulo="Papel *">
                            <select name="papel" defaultValue={u.papel} className={estiloInput}>
                              {papeisCriaveis.map((p) => (
                                <option key={p} value={p}>{ROTULO_PAPEL[p]}</option>
                              ))}
                            </select>
                          </Campo>
                          {selectEscola(u.escola_id)}
                          {selectTurma(u.turma_id)}
                        </div>
                        <label className="flex min-h-10 items-center gap-2 text-sm text-texto-medio">
                          <input type="checkbox" name="ativo" defaultChecked={u.ativo} /> Usuário ativo
                          <span className="text-texto-suave">(desativado não consegue entrar)</span>
                        </label>
                      </FormAcao>
                    </Expansivel>
                    {u.id !== perfil.id && (
                      <Expansivel rotulo="Redefinir senha">
                        <FormAcao acao={redefinirSenha} botao="Trocar senha" limparAoSalvar>
                          <input type="hidden" name="id" value={u.id} />
                          <Campo rotulo="Nova senha (mín. 8)">
                            <input name="senha" type="password" required minLength={8} autoComplete="new-password" className={estiloInput} />
                          </Campo>
                        </FormAcao>
                      </Expansivel>
                    )}
                    {u.id !== perfil.id && (
                      <Expansivel rotulo="Remover da escola">
                        <FormAcao acao={removerDaEscola} botao="Remover da escola" variante="perigo">
                          <input type="hidden" name="id" value={u.id} />
                          <p className="text-sm text-texto-medio">
                            {u.nome} perde o acesso e vai para “Fora da escola”. O histórico fica guardado e dá para
                            reativar depois.
                          </p>
                        </FormAcao>
                      </Expansivel>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </Cartao>
    </div>
  );
}
