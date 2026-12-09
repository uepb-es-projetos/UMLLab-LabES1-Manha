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
    id.projectName.trim().length >= 2;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canAdvance) {
      setError('Informe seu nome completo e matrícula para iniciar os diagramas.');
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
    <div className="mx-auto max-w-4xl">
      <div className="rounded border border-[#E2E8F0] bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] pb-4">
          <div>
            <h2 className="text-[15px] font-bold text-[#0F172A]">
              Identificação do Aluno
            </h2>
            <p className="mt-0.5 text-xs text-[#64748B]">
              Informe seu nome e matrícula. Os dados do projeto já foram preenchidos e aparecerão no relatório PDF.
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
              className="inline-flex items-center gap-1.5 rounded border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs font-semibold text-[#334155] hover:bg-slate-50"
            >
              <Upload className="h-3.5 w-3.5" />
              Importar Backup
            </button>
          </div>
        </div>

        {error && (
          <div className="mt-4 rounded border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-800">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-5">
          {/* Dados do aluno em destaque */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                Seu nome completo *
              </label>
              <input
                type="text"
                value={id.fullName}
                onChange={(e) => onUpdateIdentification({ fullName: e.target.value })}
                placeholder="Ex.: Maria Clara Silva"
                className="w-full rounded border border-[#CBD5E1] bg-white px-3 py-2 text-sm focus:border-[#9E1B22] focus:outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                Sua matrícula *
              </label>
              <input
                type="text"
                value={id.registration}
                onChange={(e) => onUpdateIdentification({ registration: e.target.value })}
                placeholder="Ex.: 202600001"
                className="w-full rounded border border-[#CBD5E1] bg-white px-3 py-2 text-sm font-mono focus:border-[#9E1B22] focus:outline-none"
                required
              />
            </div>
          </div>

          {/* Dados do projeto */}
          <div className="grid gap-4 sm:grid-cols-3 border-t border-[#E2E8F0] pt-4">
            <div>
              <span className="block text-xs font-semibold text-[#334155] mb-1">Turma</span>
              <div className="grid grid-cols-2 gap-2">
                {CLASS_SHIFTS.map((shift) => (
                  <label
                    key={shift.id}
                    className={`cursor-pointer rounded border px-3 py-1.5 text-center text-xs font-semibold transition ${
                      id.classShift === shift.id
                        ? 'border-[#9E1B22] bg-[#FEF2F2] text-[#9E1B22]'
                        : 'border-[#CBD5E1] bg-white text-[#334155] hover:bg-slate-50'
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
                rows={2}
                value={id.systemDescription}
                onChange={(e) => onUpdateIdentification({ systemDescription: e.target.value })}
                className="w-full rounded border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs focus:border-[#9E1B22] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#334155] mb-1">
                Problema que o sistema resolve
              </label>
              <textarea
                rows={2}
                value={id.problemStatement}
                onChange={(e) => onUpdateIdentification({ problemStatement: e.target.value })}
                placeholder="Ex.: Falta de centralização e organização das informações..."
                className="w-full rounded border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs focus:border-[#9E1B22] focus:outline-none"
              />
            </div>
          </div>

          {/* Requisitos opcionais */}
          <div className="border-t border-[#E2E8F0] pt-4">
            <label className="block text-xs font-semibold text-[#334155] mb-2">
              Requisitos Funcionais / Histórias de Usuário (opcional, para vincular aos diagramas)
            </label>
            <div className="flex flex-wrap gap-2">
              <select
                value={reqKind}
                onChange={(e) => setReqKind(e.target.value as 'RF' | 'HU')}
                className="rounded border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs font-semibold"
              >
                <option value="RF">RF</option>
                <option value="HU">HU</option>
              </select>
              <input
                type="text"
                value={reqCode}
                onChange={(e) => setReqCode(e.target.value)}
                className="w-20 rounded border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs font-mono"
              />
              <input
                type="text"
                value={reqTitle}
                onChange={(e) => setReqTitle(e.target.value)}
                placeholder="Ex.: Permitir cadastro de usuário no sistema"
                className="flex-1 min-w-[200px] rounded border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs"
              />
              <button
                type="button"
                onClick={handleAddReq}
                className="inline-flex items-center gap-1 rounded border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs font-semibold text-[#334155] hover:bg-slate-50"
              >
                <Plus className="h-3.5 w-3.5" /> Adicionar
              </button>
            </div>

            {workspace.requirements.length > 0 && (
              <ul className="mt-2.5 space-y-1">
                {workspace.requirements.map((r) => (
                  <li
                    key={r.id}
                    className="flex items-center justify-between rounded border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-xs"
                  >
                    <span>
                      <strong className="font-mono text-[#9E1B22] mr-2">[{r.code}]</strong>
                      {r.title}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateRequirements(workspace.requirements.filter((item) => item.id !== r.id))
                      }
                      className="text-slate-400 hover:text-red-600 p-0.5"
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
              className="inline-flex items-center gap-2 rounded bg-[#9E1B22] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#7E1218] transition"
            >
              Começar Modelagem UML (LAB 01)
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
