import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Plus, Trash2, ArrowUp, ArrowDown } from 'lucide-react';
import { DiagramViewport } from '../components/DiagramViewport';
import { ActivitySvg } from '../diagrams/ActivitySvg';
import { createId } from '../storage/labStorage';
import type {
  ActivityLabData,
  DecisionFalseOutcomeMode,
  UseCaseItem,
  ValidationIssue,
} from '../types/uml';

interface Lab02ActivityPageProps {
  data: ActivityLabData;
  useCases: UseCaseItem[];
  issues: ValidationIssue[];
  onChange: (next: ActivityLabData) => void;
  onPrev: () => void;
  onNext: () => void;
}

export const Lab02ActivityPage: React.FC<Lab02ActivityPageProps> = ({
  data,
  useCases,
  issues,
  onChange,
  onPrev,
  onNext,
}) => {
  const [stepMode, setStepMode] = useState<'action' | 'decision'>('action');
  const [actionText, setActionText] = useState('');
  const [decCondition, setDecCondition] = useState('');
  const [decTrueAction, setDecTrueAction] = useState('');
  const [decFalseAction, setDecFalseAction] = useState('');
  const [decFalseMode, setDecFalseMode] = useState<DecisionFalseOutcomeMode>('return_previous');

  const loadExample = () => {
    onChange({
      selectedUseCaseId: useCases[0]?.id ?? '',
      featureName: useCases[0]?.name || 'Registrar frequência',
      startTrigger: 'Professor abre chamada',
      useSwimlanes: false,
      steps: [
        { id: createId('act'), kind: 'action', label: 'Selecionar turma' },
        { id: createId('act'), kind: 'action', label: 'Informar frequência' },
        {
          id: createId('dec'),
          kind: 'decision',
          label: 'Válidos?',
          trueBranchLabel: 'Sim',
          trueAction: 'Salvar frequência',
          falseBranchLabel: 'Não',
          falseAction: 'Informar erro',
          falseOutcomeMode: 'return_previous',
        },
      ],
      endOutcome: 'Confirmação exibida',
    });
  };

  const addAction = () => {
    if (!actionText.trim()) return;
    onChange({
      ...data,
      steps: [...data.steps, { id: createId('actstep'), kind: 'action', label: actionText.trim() }],
    });
    setActionText('');
  };

  const addDecision = () => {
    if (!decCondition.trim() || !decTrueAction.trim() || !decFalseAction.trim()) return;
    onChange({
      ...data,
      steps: [
        ...data.steps,
        {
          id: createId('decstep'),
          kind: 'decision',
          label: decCondition.trim(),
          trueBranchLabel: 'Sim',
          trueAction: decTrueAction.trim(),
          falseBranchLabel: 'Não',
          falseAction: decFalseAction.trim(),
          falseOutcomeMode: decFalseMode,
        },
      ],
    });
    setDecCondition('');
    setDecTrueAction('');
    setDecFalseAction('');
  };

  const moveStep = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= data.steps.length) return;
    const copy = [...data.steps];
    const [removed] = copy.splice(index, 1);
    copy.splice(target, 0, removed);
    onChange({ ...data, steps: copy });
  };

  return (
    <div className="grid gap-5 lg:grid-cols-12 items-start">
      {/* LADO ESQUERDO — SIMPLES E DIRETO */}
      <div className="lg:col-span-5 space-y-3">
        <div className="rounded border border-[#E2E8F0] bg-white p-4 space-y-3.5">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-2.5">
            <h2 className="text-sm font-bold text-[#0F172A]">2. Atividades (Passo a Passo)</h2>
            <button
              type="button"
              onClick={loadExample}
              className="text-xs font-semibold text-[#9E1B22] hover:underline"
            >
              Ver exemplo pronto
            </button>
          </div>

          {/* 1. Funcionalidade */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-[#0F172A]">
              Qual funcionalidade (de Casos de Uso) você vai detalhar?
            </label>
            {useCases.length > 0 ? (
              <select
                value={data.selectedUseCaseId}
                onChange={(e) => {
                  const found = useCases.find((u) => u.id === e.target.value);
                  onChange({
                    ...data,
                    selectedUseCaseId: e.target.value,
                    featureName: found ? found.name : data.featureName,
                  });
                }}
                className="w-full rounded border border-[#CBD5E1] bg-white px-2.5 py-2 text-xs font-semibold"
              >
                <option value="">Escolher funcionalidade cadastrada em Casos de Uso...</option>
                {useCases.map((uc) => (
                  <option key={uc.id} value={uc.id}>
                    {uc.name}
                  </option>
                ))}
              </select>
            ) : (
              <p className="text-[11.5px] text-[#64748B]">
                Nenhuma funcionalidade cadastrada no LAB 01 ainda.{' '}
                <button
                  type="button"
                  onClick={onPrev}
                  className="font-semibold text-[#9E1B22] hover:underline"
                >
                  Cadastrar em Casos de Uso
                </button>{' '}
                ou digite abaixo:
              </p>
            )}
            <input
              type="text"
              value={data.featureName}
              onChange={(e) => onChange({ ...data, featureName: e.target.value })}
              placeholder="Nome da funcionalidade (ex.: Registrar frequência)"
              className="w-full rounded border border-[#CBD5E1] px-3 py-2 text-xs focus:border-[#9E1B22] focus:outline-none"
            />
          </div>

          {/* 2. Passos */}
          <div className="border-t border-[#E2E8F0] pt-3 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#0F172A]">Adicionar ao fluxo:</span>
              <div className="inline-flex rounded border border-[#CBD5E1] bg-[#F8FAFC] p-0.5 text-[11px] font-semibold">
                <button
                  type="button"
                  onClick={() => setStepMode('action')}
                  className={`rounded px-2.5 py-1 ${
                    stepMode === 'action' ? 'bg-white text-[#9E1B22] shadow-sm' : 'text-[#64748B]'
                  }`}
                >
                  Ação
                </button>
                <button
                  type="button"
                  onClick={() => setStepMode('decision')}
                  className={`rounded px-2.5 py-1 ${
                    stepMode === 'decision' ? 'bg-white text-[#9E1B22] shadow-sm' : 'text-[#64748B]'
                  }`}
                >
                  Decisão (Se / Senão)
                </button>
              </div>
            </div>

            {stepMode === 'action' ? (
              <div className="flex gap-2">
                <input
                  type="text"
                  value={actionText}
                  onChange={(e) => setActionText(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addAction())}
                  placeholder="Ex.: Selecionar turma"
                  className="flex-1 rounded border border-[#CBD5E1] px-3 py-2 text-xs focus:border-[#9E1B22] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={addAction}
                  className="inline-flex items-center gap-1 rounded bg-[#9E1B22] px-3.5 py-2 text-xs font-semibold text-white"
                >
                  <Plus className="h-3.5 w-3.5" /> Passo
                </button>
              </div>
            ) : (
              <div className="space-y-2 rounded border border-[#E2E8F0] bg-[#F8FAFC] p-3">
                <input
                  type="text"
                  value={decCondition}
                  onChange={(e) => setDecCondition(e.target.value)}
                  placeholder="Pergunta (Ex.: Dados válidos?)"
                  className="w-full rounded border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs"
                />
                <input
                  type="text"
                  value={decTrueAction}
                  onChange={(e) => setDecTrueAction(e.target.value)}
                  placeholder="Se SIM → (Ex.: Salvar)"
                  className="w-full rounded border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs"
                />
                <input
                  type="text"
                  value={decFalseAction}
                  onChange={(e) => setDecFalseAction(e.target.value)}
                  placeholder="Se NÃO → (Ex.: Mostrar erro)"
                  className="w-full rounded border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs"
                />
                <select
                  value={decFalseMode}
                  onChange={(e) => setDecFalseMode(e.target.value as DecisionFalseOutcomeMode)}
                  className="w-full rounded border border-[#CBD5E1] bg-white px-2 py-1.5 text-xs"
                >
                  <option value="return_previous">Se NÃO: volta para o passo anterior</option>
                  <option value="continue">Se NÃO: continua no fluxo</option>
                  <option value="end_activity">Se NÃO: encerra aqui</option>
                </select>
                <button
                  type="button"
                  onClick={addDecision}
                  disabled={!decCondition.trim() || !decTrueAction.trim() || !decFalseAction.trim()}
                  className="w-full rounded bg-[#9E1B22] py-2 text-xs font-semibold text-white disabled:opacity-40"
                >
                  + Inserir Decisão
                </button>
              </div>
            )}

            {data.steps.length > 0 && (
              <ul className="space-y-1 max-h-48 overflow-y-auto pt-1">
                {data.steps.map((step, idx) => (
                  <li
                    key={step.id}
                    className="flex items-center justify-between gap-2 rounded border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1.5 text-xs"
                  >
                    <span className="truncate">
                      <strong className="font-mono text-[#9E1B22] mr-1.5">{idx + 1}.</strong>
                      {step.kind === 'decision' ? `Se (${step.label})` : step.label}
                    </span>
                    <div className="flex items-center gap-0.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => moveStep(idx, -1)}
                        disabled={idx === 0}
                        className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveStep(idx, 1)}
                        disabled={idx === data.steps.length - 1}
                        className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onChange({ ...data, steps: data.steps.filter((s) => s.id !== step.id) })
                        }
                        className="p-1 text-slate-400 hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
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

      {/* LADO DIREITO */}
      <div className="lg:col-span-7">
        <DiagramViewport
          title="Diagrama de Atividades"
          subtitle={data.featureName || 'Passo a passo'}
          issues={issues}
        >
          <ActivitySvg data={data} />
        </DiagramViewport>
      </div>
    </div>
  );
};
