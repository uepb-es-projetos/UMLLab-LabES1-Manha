import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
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
  onNext,
}) => {
  const id = workspace.identification;
  const [error, setError] = useState('');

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
