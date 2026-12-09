import React, { useState } from 'react';
import { ArrowRight, ChevronDown, ChevronUp, Plus, Trash2 } from 'lucide-react';
import { createId } from '../storage/labStorage';
import type { ProjectRequirement, StudentIdentification, UmlLabWorkspace } from '../types/uml';

interface IdentificationStepProps {
  workspace: UmlLabWorkspace;
  onUpdateIdentification: (patch: Partial<StudentIdentification>) => void;
  onUpdateRequirements?: (reqs: ProjectRequirement[]) => void;
  onImportWorkspace?: (ws: UmlLabWorkspace) => void;
  onNext: () => void;
}

export const IdentificationStep: React.FC<IdentificationStepProps> = ({
  workspace,
  onUpdateIdentification,
  onUpdateRequirements,
  onNext,
}) => {
  const id = workspace.identification;
  const [error, setError] = useState('');
  const [showReqs, setShowReqs] = useState(workspace.requirements.length > 0);
  const [reqKind, setReqKind] = useState<'RF' | 'RNF'>('RF');
  const [reqCode, setReqCode] = useState('');
  const [reqTitle, setReqTitle] = useState('');

  const addRequirement = () => {
    const cleanTitle = reqTitle.trim();
    if (!cleanTitle || !onUpdateRequirements) return;
    const nextNum =
      workspace.requirements.filter((r) => r.kind === reqKind).length + 1;
    const code =
      reqCode.trim() || `${reqKind}${String(nextNum).padStart(2, '0')}`;
    onUpdateRequirements([
      ...workspace.requirements,
      { id: createId('req'), code, title: cleanTitle, kind: reqKind },
    ]);
    setReqCode('');
    setReqTitle('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!id.teamName.trim() || !id.projectName.trim()) {
      setError('Informe a equipe e o nome do projeto para continuar.');
      return;
    }
    setError('');
    onNext();
  };

  return (
    <div className="mx-auto max-w-4xl">
      <div className="rounded border border-[#E2E8F0] bg-white p-6">
        <div className="border-b border-[#E2E8F0] pb-4">
          <h2 className="text-[15px] font-bold text-[#0F172A]">
            Contexto do Projeto da Equipe
          </h2>
          <p className="mt-0.5 text-xs text-[#64748B]">
            Revise os dados da equipe. Na próxima etapa (Casos de Uso), você vai listar quem usa o sistema e suas principais funcionalidades.
          </p>
        </div>

        {error && (
          <div className="mt-4 rounded border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-800">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[#334155] mb-1">
                Equipe
              </label>
              <input
                type="text"
                value={id.teamName}
                onChange={(e) => onUpdateIdentification({ teamName: e.target.value })}
                className="w-full rounded border border-[#CBD5E1] bg-[#F8FAFC] px-3 py-1.5 text-xs font-medium text-[#0F172A] focus:border-[#9E1B22] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#334155] mb-1">
                Projeto
              </label>
              <input
                type="text"
                value={id.projectName}
                onChange={(e) => onUpdateIdentification({ projectName: e.target.value })}
                className="w-full rounded border border-[#CBD5E1] bg-[#F8FAFC] px-3 py-1.5 text-xs font-medium text-[#0F172A] focus:border-[#9E1B22] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[#334155] mb-1">
                Descrição do sistema
              </label>
              <textarea
                rows={3}
                value={id.systemDescription}
                onChange={(e) => onUpdateIdentification({ systemDescription: e.target.value })}
                className="w-full rounded border border-[#CBD5E1] bg-white px-3 py-2 text-xs focus:border-[#9E1B22] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#334155] mb-1">
                Problema que o sistema resolve
              </label>
              <textarea
                rows={3}
                value={id.problemStatement}
                onChange={(e) => onUpdateIdentification({ problemStatement: e.target.value })}
                className="w-full rounded border border-[#CBD5E1] bg-white px-3 py-2 text-xs focus:border-[#9E1B22] focus:outline-none"
              />
            </div>
          </div>

          {/* Requisitos já documentados (consulta / edição opcional) */}
          <div className="rounded border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
            <button
              type="button"
              onClick={() => setShowReqs((v) => !v)}
              className="flex w-full items-center justify-between text-left text-xs font-bold text-[#0F172A]"
            >
              <span>
                Requisitos já documentados ({workspace.requirements.length})
                <span className="ml-1.5 font-normal text-[#64748B]">
                  {workspace.requirements.length > 0
                    ? '— carregados para consulta e uso nos diagramas'
                    : '— opcional: adicione se quiser usá-los como candidatos a Casos de Uso'}
                </span>
              </span>
              {showReqs ? <ChevronUp className="h-4 w-4 text-[#64748B]" /> : <ChevronDown className="h-4 w-4 text-[#64748B]" />}
            </button>

            {showReqs && (
              <div className="mt-3 space-y-2.5 border-t border-[#E2E8F0] pt-3">
                {workspace.requirements.length > 0 && (
                  <div className="grid gap-1.5 sm:grid-cols-2 max-h-56 overflow-y-auto pr-1">
                    {workspace.requirements.map((req) => (
                      <div
                        key={req.id}
                        className="flex items-center justify-between gap-2 rounded border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-[11.5px]"
                      >
                        <div className="min-w-0 flex-1 truncate">
                          <span className="font-mono font-bold text-[#9E1B22] mr-1.5">
                            {req.code}
                          </span>
                          <span className="text-[#0F172A]">{req.title}</span>
                        </div>
                        {onUpdateRequirements && (
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateRequirements(
                                workspace.requirements.filter((r) => r.id !== req.id),
                              )
                            }
                            className="text-slate-400 hover:text-red-600 shrink-0"
                            title="Remover requisito"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {onUpdateRequirements && (
                  <div className="flex flex-wrap gap-2">
                    <select
                      value={reqKind}
                      onChange={(e) => setReqKind(e.target.value as 'RF' | 'RNF')}
                      className="rounded border border-[#CBD5E1] bg-white px-2 py-1.5 text-xs"
                    >
                      <option value="RF">RF</option>
                      <option value="RNF">RNF</option>
                    </select>
                    <input
                      type="text"
                      value={reqCode}
                      onChange={(e) => setReqCode(e.target.value)}
                      placeholder="Código (ex.: RF01)"
                      className="w-28 rounded border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs"
                    />
                    <input
                      type="text"
                      value={reqTitle}
                      onChange={(e) => setReqTitle(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addRequirement())}
                      placeholder="Título do requisito já documentado..."
                      className="flex-1 min-w-[180px] rounded border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs"
                    />
                    <button
                      type="button"
                      onClick={addRequirement}
                      className="inline-flex items-center gap-1 rounded bg-[#0F172A] px-3 py-1.5 text-xs font-semibold text-white"
                    >
                      <Plus className="h-3.5 w-3.5" /> Adicionar
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded bg-[#9E1B22] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#7E1218] transition"
            >
              Começar Modelagem UML (Casos de Uso)
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
