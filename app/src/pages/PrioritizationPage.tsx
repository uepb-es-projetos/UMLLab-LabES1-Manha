import React from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { FeaturePriority, UseCaseItem } from '../types/uml';

interface PrioritizationPageProps {
  projectName: string;
  useCases: UseCaseItem[];
  onChangePriority: (useCaseId: string, priority: FeaturePriority) => void;
  onPrev: () => void;
  onNext: () => void;
}

export const PrioritizationPage: React.FC<PrioritizationPageProps> = ({
  projectName,
  useCases,
  onChangePriority,
  onPrev,
  onNext,
}) => {
  const essentialCount = useCases.filter((u) => (u.priority ?? 'essential') === 'essential').length;
  const complementaryCount = useCases.filter((u) => u.priority === 'complementary').length;
  const futureCount = useCases.filter((u) => u.priority === 'future').length;

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="rounded border border-[#E2E8F0] bg-white p-6 space-y-4">
        <div className="border-b border-[#E2E8F0] pb-3.5">
          <h2 className="text-[15px] font-bold text-[#0F172A]">
            Priorização de funcionalidades
          </h2>
          <p className="mt-0.5 text-xs text-[#64748B]">
            Projeto: <strong className="text-[#0F172A]">{projectName || 'Projeto da Equipe'}</strong> &middot;
            Classifique o que será implementado em fevereiro (sugestão: 2 a 3 essenciais).
          </p>
        </div>

        {useCases.length === 0 ? (
          <div className="rounded border border-[#E2E8F0] bg-[#F8FAFC] p-5 text-center text-xs text-[#64748B]">
            Nenhuma funcionalidade cadastrada ainda.{' '}
            <button
              type="button"
              onClick={onPrev}
              className="font-semibold text-[#9E1B22] hover:underline"
            >
              Voltar para Casos de Uso
            </button>{' '}
            para adicionar as funcionalidades do sistema.
          </div>
        ) : (
          <div className="divide-y divide-[#E2E8F0] border-b border-[#E2E8F0]">
            {useCases.map((uc) => {
              const priority: FeaturePriority = uc.priority ?? 'essential';
              return (
                <div
                  key={uc.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3"
                >
                  <span className="text-xs font-medium text-[#0F172A]">{uc.name}</span>

                  <select
                    value={priority}
                    onChange={(e) =>
                      onChangePriority(uc.id, e.target.value as FeaturePriority)
                    }
                    className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold focus:outline-none ${
                      priority === 'essential'
                        ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                        : priority === 'complementary'
                        ? 'border-amber-300 bg-amber-50 text-amber-900'
                        : 'border-[#CBD5E1] bg-[#F8FAFC] text-[#475569]'
                    }`}
                  >
                    <option value="essential">Essencial (fevereiro)</option>
                    <option value="complementary">Complementar (se houver tempo)</option>
                    <option value="future">Futura (próxima etapa)</option>
                  </select>
                </div>
              );
            })}
          </div>
        )}

        {/* Contadores */}
        <div className="grid grid-cols-3 gap-4 pt-2">
          <div>
            <div className="text-xs text-[#64748B]">Obrigatórias (Essenciais)</div>
            <div className="mt-0.5 text-lg font-bold text-emerald-700">{essentialCount}</div>
          </div>
          <div>
            <div className="text-xs text-[#64748B]">Opcionais (Complementares)</div>
            <div className="mt-0.5 text-lg font-bold text-[#0F172A]">{complementaryCount}</div>
          </div>
          <div>
            <div className="text-xs text-[#64748B]">Futuras</div>
            <div className="mt-0.5 text-lg font-bold text-[#0F172A]">{futureCount}</div>
          </div>
        </div>
      </div>

      <div className="flex justify-between gap-2">
        <button
          type="button"
          onClick={onPrev}
          className="inline-flex items-center gap-1.5 rounded border border-[#CBD5E1] bg-white px-4 py-2 text-xs font-semibold text-[#334155] hover:bg-slate-50"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Casos de Uso
        </button>
        <button
          type="button"
          onClick={onNext}
          className="inline-flex items-center gap-1.5 rounded bg-[#9E1B22] px-4 py-2 text-xs font-bold text-white hover:bg-[#7E1218]"
        >
          Próximo: Classes <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
};
