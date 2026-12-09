import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Plus, Trash2, ArrowUp, ArrowDown } from 'lucide-react';
import { DiagramViewport } from '../components/DiagramViewport';
import { FeedbackBanner, PedagogicalBox } from '../components/PedagogicalBox';
import { ActivitySvg } from '../diagrams/ActivitySvg';
import { createId } from '../storage/labStorage';
import type { ActivityLabData, UseCaseItem, ValidationIssue } from '../types/uml';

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
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadExample = () => {
    onChange({
      selectedUseCaseId: useCases[0]?.id ?? '',
      featureName: useCases[0]?.name || 'Registrar frequência',
      startTrigger: 'Professor abre a lista de chamada',
      steps: [
        { id: createId('act'), kind: 'action', label: 'Selecionar turma e aluno' },
        { id: createId('act'), kind: 'action', label: 'Informar presença ou falta' },
        {
          id: createId('dec'),
          kind: 'decision',
          label: 'Dados válidos?',
          trueBranchLabel: 'Sim',
          trueAction: 'Salvar frequência no sistema',
          falseBranchLabel: 'Não',
          falseAction: 'Exibir erro e pedir correção',
        },
      ],
      endOutcome: 'Confirmação exibida ao professor',
    });
    setFeedback('Exemplo carregado! Veja no diagrama ao lado como os passos e a decisão aparecem.');
  };

  const handleSelectUseCase = (ucId: string) => {
    const found = useCases.find((u) => u.id === ucId);
    onChange({
      ...data,
      selectedUseCaseId: ucId,
      featureName: found ? found.name : data.featureName,
      requirementId: found?.requirementId,
    });
  };

  const addAction = () => {
    if (!actionText.trim()) return;
    onChange({
      ...data,
      steps: [
        ...data.steps,
        { id: createId('actstep'), kind: 'action', label: actionText.trim() },
      ],
    });
    setActionText('');
    setFeedback('Passo adicionado ao fluxo entre Início e Fim.');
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
        },
      ],
    });
    setDecCondition('');
    setDecTrueAction('');
    setDecFalseAction('');
    setFeedback('Decisão (losango): divide o fluxo em dois caminhos conforme a resposta Sim ou Não.');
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
      {/* LADO ESQUERDO — FLUXO SIMPLIFICADO */}
      <div className="lg:col-span-5 space-y-3.5">
        <div className="rounded border border-[#E2E8F0] bg-white p-4 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-[#0F172A]">
              2. Diagrama de Atividades
            </h2>
            <button
              type="button"
              onClick={loadExample}
              className="text-[11px] font-semibold text-[#9E1B22] hover:underline"
            >
              Carregar exemplo
            </button>
          </div>

          <PedagogicalBox
            title="O que é este diagrama?"
            explanation="É o passo a passo de uma funcionalidade: começa no círculo preto, segue cada ação em ordem, verifica decisões (Se / Senão) e termina no círculo final."
            example="1. Selecionar turma → 2. Informar frequência → Dados válidos? (Sim: salvar | Não: corrigir)."
          />

          <FeedbackBanner message={feedback} />

          {/* Funcionalidade */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-[#0F172A]">
              Qual funcionalidade você vai detalhar?
            </label>
            {useCases.length > 0 && (
              <select
                value={data.selectedUseCaseId}
                onChange={(e) => handleSelectUseCase(e.target.value)}
                className="w-full rounded border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs font-semibold"
              >
                <option value="">Escolher do LAB 01...</option>
                {useCases.map((uc) => (
                  <option key={uc.id} value={uc.id}>
                    {uc.name}
                  </option>
                ))}
              </select>
            )}
            <input
              type="text"
              value={data.featureName}
              onChange={(e) => onChange({ ...data, featureName: e.target.value })}
              placeholder="Ou digite o nome da funcionalidade"
              className="w-full rounded border border-[#CBD5E1] px-2.5 py-1.5 text-xs focus:border-[#9E1B22] focus:outline-none"
            />
          </div>

          {/* Adicionar Passo ou Decisão */}
          <div className="border-t border-[#E2E8F0] pt-3.5 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#0F172A]">
                Adicionar ao passo a passo:
              </span>
              <div className="inline-flex rounded border border-[#CBD5E1] bg-[#F8FAFC] p-0.5 text-[11px] font-semibold">
                <button
                  type="button"
                  onClick={() => setStepMode('action')}
                  className={`rounded px-2.5 py-1 ${
                    stepMode === 'action' ? 'bg-white text-[#9E1B22] shadow-sm' : 'text-[#64748B]'
                  }`}
                >
                  Passo normal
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
                  placeholder="Ex.: Preencher dados do formulário"
                  className="flex-1 rounded border border-[#CBD5E1] px-2.5 py-1.5 text-xs focus:border-[#9E1B22] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={addAction}
                  className="inline-flex items-center gap-1 rounded bg-[#9E1B22] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#7E1218]"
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
                  placeholder="Qual pergunta verificar? (Ex.: Dados válidos?)"
                  className="w-full rounded border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs"
                />
                <input
                  type="text"
                  value={decTrueAction}
                  onChange={(e) => setDecTrueAction(e.target.value)}
                  placeholder="Se SIM → o que acontece? (Ex.: Salvar no banco)"
                  className="w-full rounded border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs"
                />
                <input
                  type="text"
                  value={decFalseAction}
                  onChange={(e) => setDecFalseAction(e.target.value)}
                  placeholder="Se NÃO → o que acontece? (Ex.: Mostrar erro)"
                  className="w-full rounded border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs"
                />
                <button
                  type="button"
                  onClick={addDecision}
                  disabled={!decCondition.trim() || !decTrueAction.trim() || !decFalseAction.trim()}
                  className="w-full rounded bg-[#9E1B22] py-1.5 text-xs font-semibold text-white hover:bg-[#7E1218] disabled:opacity-50"
                >
                  + Inserir Decisão no Fluxo
                </button>
              </div>
            )}

            {/* Lista visual do fluxo */}
            {data.steps.length > 0 && (
              <ul className="space-y-1 max-h-48 overflow-y-auto pt-1">
                {data.steps.map((step, idx) => (
                  <li
                    key={step.id}
                    className="flex items-center justify-between gap-2 rounded border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1.5 text-xs"
                  >
                    <div className="min-w-0 truncate">
                      <span className="font-mono font-bold text-[#9E1B22] mr-1.5">{idx + 1}.</span>
                      <span className="font-semibold text-[#0F172A]">
                        {step.kind === 'decision' ? `Se (${step.label})` : step.label}
                      </span>
                    </div>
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

          {/* Fim */}
          <div className="border-t border-[#E2E8F0] pt-3 space-y-1">
            <label className="block text-xs font-bold text-[#0F172A]">
              Como a funcionalidade termina?
            </label>
            <input
              type="text"
              value={data.endOutcome}
              onChange={(e) => onChange({ ...data, endOutcome: e.target.value })}
              className="w-full rounded border border-[#CBD5E1] px-2.5 py-1.5 text-xs"
            />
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
          subtitle={data.featureName || 'Selecione uma funcionalidade'}
          issues={issues}
        >
          <ActivitySvg data={data} />
        </DiagramViewport>
      </div>
    </div>
  );
};
