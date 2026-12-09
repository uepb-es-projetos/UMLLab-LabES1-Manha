import React, { useRef, useState } from 'react';
import { ArrowRight, Plus, Trash2, Upload } from 'lucide-react';
import { CLASS_SHIFTS } from '../config/academic';
import { createId, importWorkspaceBackup } from '../storage/labStorage';
import type { ProjectRequirement, StudentIdentification, UmlLabWorkspace } from '../types/uml';

interface IdentificationStepProps {
  workspace: UmlLabWorkspace;
  onUpdateIdentification: (patch: Partial<StudentIdentification>) => void;
  onUpdateRequirements: (reqs: ProjectRequirement[]) => void;
  onImportWorkspace: (ws: UmlLabWorkspace) => void;
  onNext: () => void;
}

export const IdentificationStep: React.FC<IdentificationStepProps> = ({
  workspace,
  onUpdateIdentification,
  onUpdateRequirements,
  onImportWorkspace,
  onNext,
}) => {
  const id = workspace.identification;
  const [reqCode, setReqCode] = useState('RF01');
  const [reqTitle, setReqTitle] = useState('');
  const [reqKind, setReqKind] = useState<'RF' | 'HU'>('RF');
  const [error, setError] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const canAdvance =
    id.fullName.trim().length >= 3 &&
    id.registration.trim().length >= 3 &&
    id.teamName.trim().length >= 2 &&
    id.projectName.trim().length >= 2 &&
    id.systemDescription.trim().length >= 5 &&
    id.problemStatement.trim().length >= 5;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canAdvance) {
      setError('Preencha todos os campos obrigatórios de identificação e contexto do sistema para iniciar os laboratórios.');
      return;
    }
    setError('');
    onNext();
  };

  const handleAddReq = () => {
    if (!reqTitle.trim()) return;
    const nextNum = workspace.requirements.length + 2;
    onUpdateRequirements([
      ...workspace.requirements,
      {
        id: createId('req'),
        code: reqCode.trim() || `${reqKind}${String(workspace.requirements.length + 1).padStart(2, '0')}`,
        title: reqTitle.trim(),
        kind: reqKind,
      },
    ]);
    setReqCode(`${reqKind}${String(nextNum).padStart(2, '0')}`);
    setReqTitle('');
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const restored = importWorkspaceBackup(text);
      onImportWorkspace(restored);
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha ao importar backup.');
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="rounded-lg border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-3.5">
          <div>
            <h2 className="text-[15px] font-bold text-[#0F172A]">
              Identificação do Aluno e Contexto do Projeto
            </h2>
            <p className="mt-0.5 text-xs text-slate-600">
              Preencha os dados uma única vez. Eles serão reaproveitados nos quatro diagramas e no PDF final.
            </p>
          </div>

          <div>
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImport}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Upload className="h-3.5 w-3.5" />
              Importar Backup (.json)
            </button>
          </div>
        </div>

        {error && (
          <div className="mt-4 rounded border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-800">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-800 mb-1">
                Nome completo *
              </label>
              <input
                type="text"
                value={id.fullName}
                onChange={(e) => onUpdateIdentification({ fullName: e.target.value })}
                placeholder="Ex.: Maria Clara Silva"
                className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#9E1B22] focus:outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-800 mb-1">
                Matrícula *
              </label>
              <input
                type="text"
                value={id.registration}
                onChange={(e) => onUpdateIdentification({ registration: e.target.value })}
                placeholder="Ex.: 202600001"
                className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm font-mono focus:border-[#9E1B22] focus:outline-none"
                required
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <span className="block text-xs font-semibold text-slate-800 mb-1">Turma *</span>
              <div className="grid grid-cols-2 gap-2">
                {CLASS_SHIFTS.map((shift) => (
                  <label
                    key={shift.id}
                    className={`cursor-pointer rounded border px-3 py-2 text-center text-xs font-semibold transition ${
                      id.classShift === shift.id
                        ? 'border-[#9E1B22] bg-[#FEF2F2] text-[#9E1B22]'
                        : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <input
                      type="radio"
                      name="classShift"
                      value={shift.id}
                      checked={id.classShift === shift.id}
                      onChange={() => onUpdateIdentification({ classShift: shift.id })}
                      className="sr-only"
                    />
                    {shift.shortLabel}
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-800 mb-1">
                Nome da equipe *
              </label>
              <input
                type="text"
                value={id.teamName}
                onChange={(e) => onUpdateIdentification({ teamName: e.target.value })}
                placeholder="Ex.: Equipe E1 — Sertão Ágil"
                className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#9E1B22] focus:outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-800 mb-1">
                Nome do projeto *
              </label>
              <input
                type="text"
                value={id.projectName}
                onChange={(e) => onUpdateIdentification({ projectName: e.target.value })}
                placeholder="Ex.: Sistema de Gestão Acadêmica"
                className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#9E1B22] focus:outline-none"
                required
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-800 mb-1">
                Breve descrição do sistema *
              </label>
              <textarea
                rows={3}
                value={id.systemDescription}
                onChange={(e) => onUpdateIdentification({ systemDescription: e.target.value })}
                placeholder="Descreva em poucas linhas o que o sistema faz e quem ele atende."
                className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#9E1B22] focus:outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-800 mb-1">
                Problema que o sistema pretende resolver *
              </label>
              <textarea
                rows={3}
                value={id.problemStatement}
                onChange={(e) => onUpdateIdentification({ problemStatement: e.target.value })}
                placeholder="Qual dificuldade real motivou o desenvolvimento deste projeto?"
                className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#9E1B22] focus:outline-none"
                required
              />
            </div>
          </div>

          {/* Requisitos / Histórias de Usuário (Opcional, para integração) */}
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wide text-slate-800">
                  Requisitos Funcionais / Histórias de Usuário (Opcional)
                </h3>
                <p className="text-[11px] text-slate-600">
                  Cadastre os requisitos já definidos pela equipe para vinculá-los aos diagramas UML.
                </p>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              <select
                value={reqKind}
                onChange={(e) => setReqKind(e.target.value as 'RF' | 'HU')}
                className="rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold"
              >
                <option value="RF">Requisito Funcional (RF)</option>
                <option value="HU">História de Usuário (HU)</option>
              </select>
              <input
                type="text"
                value={reqCode}
                onChange={(e) => setReqCode(e.target.value)}
                placeholder="Código (ex.: RF01)"
                className="w-24 rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-mono"
              />
              <input
                type="text"
                value={reqTitle}
                onChange={(e) => setReqTitle(e.target.value)}
                placeholder="Ex.: Permitir registro de frequência pelo professor"
                className="flex-1 min-w-[200px] rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
              />
              <button
                type="button"
                onClick={handleAddReq}
                className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-100"
              >
                <Plus className="h-3.5 w-3.5" /> Adicionar
              </button>
            </div>

            {workspace.requirements.length > 0 && (
              <ul className="mt-3 space-y-1.5">
                {workspace.requirements.map((r) => (
                  <li
                    key={r.id}
                    className="flex items-center justify-between rounded border border-slate-200 bg-white px-3 py-1.5 text-xs"
                  >
                    <div>
                      <span className="font-mono font-bold text-[#9E1B22] mr-2">[{r.code}]</span>
                      <span className="text-slate-800">{r.title}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateRequirements(workspace.requirements.filter((item) => item.id !== r.id))
                      }
                      className="text-slate-400 hover:text-red-600 p-1"
                      aria-label={`Remover ${r.code}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded bg-[#9E1B22] px-5 py-2.5 text-xs font-bold uppercase tracking-wide text-white hover:bg-[#7E1218] transition"
            >
              Iniciar LAB 01 — Casos de Uso
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
