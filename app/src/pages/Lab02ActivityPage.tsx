import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Plus, Trash2, ArrowUp, ArrowDown } from 'lucide-react';
import { DiagramViewport } from '../components/DiagramViewport';
import { FeedbackBanner, PedagogicalBox } from '../components/PedagogicalBox';
import { ACTIVITY_CONCEPTS } from '../config/umlConcepts';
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

const SWIMLANE_OPTIONS = ['Usuário', 'Sistema', 'Administrador', 'Serviço externo'];

export const Lab02ActivityPage: React.FC<Lab02ActivityPageProps> = ({
  data,
  useCases,
  issues,
  onChange,
  onPrev,
  onNext,
}) => {
  const [stepMode, setStepMode] = useState<'action' | 'decision' | 'fork'>('action');
  const [actionText, setActionText] = useState('');
  const [swimlane, setSwimlane] = useState('Usuário');

  const [decCondition, setDecCondition] = useState('');
  const [decTrueAction, setDecTrueAction] = useState('');
  const [decFalseAction, setDecFalseAction] = useState('');
  const [decFalseMode, setDecFalseMode] = useState<DecisionFalseOutcomeMode>('return_previous');

  const [parallelA, setParallelA] = useState('');
  const [parallelB, setParallelB] = useState('');

  const [feedback, setFeedback] = useState<string | null>(null);

  const loadExample = () => {
    onChange({
      selectedUseCaseId: useCases[0]?.id ?? '',
      featureName: useCases[0]?.name || 'Registrar frequência',
      startTrigger: 'Professor abre a chamada da turma',
      useSwimlanes: false,
      steps: [
        { id: createId('act'), kind: 'action', label: 'Selecionar turma', swimlane: 'Usuário' },
        { id: createId('act'), kind: 'action', label: 'Informar frequência', swimlane: 'Usuário' },
        {
          id: createId('dec'),
          kind: 'decision',
          label: 'Dados válidos?',
          swimlane: 'Sistema',
          trueBranchLabel: 'Sim',
          trueAction: 'Salvar frequência',
          falseBranchLabel: 'Não',
          falseAction: 'Informar erro',
          falseOutcomeMode: 'return_previous',
        },
      ],
      endOutcome: 'Confirmação exibida',
    });
    setFeedback('Exemplo carregado! Veja o fluxo com decisão e retorno automático para correção.');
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
        {
          id: createId('actstep'),
          kind: 'action',
          label: actionText.trim(),
          swimlane: data.useSwimlanes ? swimlane : undefined,
        },
      ],
    });
    setActionText('');
    setFeedback('Ação adicionada: representa um passo concreto conectado ao fluxo.');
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
    setFeedback(
      decFalseMode === 'continue'
        ? 'Decisão + mesclagem: os caminhos alternativos voltam a se unir no losango de mesclagem.'
        : 'Decisão adicionada: divide o fluxo em caminhos alternativos com condições de guarda.',
    );
  };

  const addFork = () => {
    if (!parallelA.trim() || !parallelB.trim()) return;
    onChange({
      ...data,
      steps: [
        ...data.steps,
        {
          id: createId('fork'),
          kind: 'fork',
          label: 'Atividades paralelas',
          parallelActions: [parallelA.trim(), parallelB.trim()],
        },
      ],
    });
    setParallelA('');
    setParallelB('');
    setFeedback(
      'Paralelismo (Fork/Join): diferente da decisão (que escolhe UM caminho), aqui as duas ações ocorrem simultaneamente.',
    );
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
      {/* LADO ESQUERDO */}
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
            title="Como essa funcionalidade acontece? (Conceitos UML)"
            explanation="Descreve o fluxo do início ao fim, com ações, decisões, caminhos alternativos, raias de responsabilidade e paralelismo opcional."
            concepts={ACTIVITY_CONCEPTS}
          />

          <FeedbackBanner message={feedback} />

          {/* Funcionalidade e Início */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-[#0F172A]">
              Funcionalidade e o que inicia o fluxo
            </label>
            {useCases.length > 0 && (
              <select
                value={data.selectedUseCaseId}
                onChange={(e) => handleSelectUseCase(e.target.value)}
                className="w-full rounded border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs font-semibold"
              >
                <option value="">Selecionar caso de uso do LAB 01...</option>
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
              placeholder="Nome da funcionalidade"
              className="w-full rounded border border-[#CBD5E1] px-2.5 py-1.5 text-xs focus:border-[#9E1B22] focus:outline-none"
            />
            <input
              type="text"
              value={data.startTrigger}
              onChange={(e) => onChange({ ...data, startTrigger: e.target.value })}
              placeholder="O que inicia essa funcionalidade?"
              className="w-full rounded border border-[#CBD5E1] px-2.5 py-1.5 text-xs focus:border-[#9E1B22] focus:outline-none"
            />

            <label className="inline-flex items-center gap-2 text-xs text-[#334155] cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={Boolean(data.useSwimlanes)}
                onChange={(e) => onChange({ ...data, useSwimlanes: e.target.checked })}
                className="rounded border-[#CBD5E1] text-[#9E1B22]"
              />
              <span>Exibir raias de responsabilidade (quem executa cada ação)</span>
            </label>
          </div>

          {/* Adicionar Etapa */}
          <div className="border-t border-[#E2E8F0] pt-3.5 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#0F172A]">Adicionar etapa:</span>
              <div className="inline-flex rounded border border-[#CBD5E1] bg-[#F8FAFC] p-0.5 text-[11px] font-semibold">
                <button
                  type="button"
                  onClick={() => setStepMode('action')}
                  className={`rounded px-2 py-1 ${
                    stepMode === 'action' ? 'bg-white text-[#9E1B22] shadow-sm' : 'text-[#64748B]'
                  }`}
                >
                  Ação
                </button>
                <button
                  type="button"
                  onClick={() => setStepMode('decision')}
                  className={`rounded px-2 py-1 ${
                    stepMode === 'decision' ? 'bg-white text-[#9E1B22] shadow-sm' : 'text-[#64748B]'
                  }`}
                >
                  Decisão (Se/Senão)
                </button>
                <button
                  type="button"
                  onClick={() => setStepMode('fork')}
                  className={`rounded px-2 py-1 ${
                    stepMode === 'fork' ? 'bg-white text-[#9E1B22] shadow-sm' : 'text-[#64748B]'
                  }`}
                >
                  Paralelo (opcional)
                </button>
              </div>
            </div>

            {stepMode === 'action' && (
              <div className="space-y-2">
                {data.useSwimlanes && (
                  <select
                    value={swimlane}
                    onChange={(e) => setSwimlane(e.target.value)}
                    className="w-full rounded border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs"
                  >
                    {SWIMLANE_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        Quem realiza: {opt}
                      </option>
                    ))}
                  </select>
                )}
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={actionText}
                    onChange={(e) => setActionText(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addAction())}
                    placeholder="Ex.: Selecionar turma"
                    className="flex-1 rounded border border-[#CBD5E1] px-2.5 py-1.5 text-xs focus:border-[#9E1B22] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={addAction}
                    className="inline-flex items-center gap-1 rounded bg-[#9E1B22] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#7E1218]"
                  >
                    <Plus className="h-3.5 w-3.5" /> Ação
                  </button>
                </div>
              </div>
            )}

            {stepMode === 'decision' && (
              <div className="space-y-2 rounded border border-[#E2E8F0] bg-[#F8FAFC] p-3">
                <input
                  type="text"
                  value={decCondition}
                  onChange={(e) => setDecCondition(e.target.value)}
                  placeholder="Condição verificada (Ex.: Dados válidos?)"
                  className="w-full rounded border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs"
                />
                <input
                  type="text"
                  value={decTrueAction}
                  onChange={(e) => setDecTrueAction(e.target.value)}
                  placeholder="Se [Sim] → (Ex.: Salvar informações)"
                  className="w-full rounded border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs"
                />
                <input
                  type="text"
                  value={decFalseAction}
                  onChange={(e) => setDecFalseAction(e.target.value)}
                  placeholder="Se [Não] → (Ex.: Informar erro)"
                  className="w-full rounded border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs"
                />
                <select
                  value={decFalseMode}
                  onChange={(e) => setDecFalseMode(e.target.value as DecisionFalseOutcomeMode)}
                  className="w-full rounded border border-[#CBD5E1] bg-white px-2 py-1.5 text-xs"
                >
                  <option value="return_previous">Caminho [Não]: retorna para ação anterior (correção)</option>
                  <option value="continue">Caminho [Não]: mescla de volta ao fluxo principal</option>
                  <option value="end_activity">Caminho [Não]: encerra a atividade (cancelamento)</option>
                </select>
                <button
                  type="button"
                  onClick={addDecision}
                  disabled={!decCondition.trim() || !decTrueAction.trim() || !decFalseAction.trim()}
                  className="w-full rounded bg-[#9E1B22] py-1.5 text-xs font-semibold text-white hover:bg-[#7E1218] disabled:opacity-50"
                >
                  + Inserir Decisão
                </button>
              </div>
            )}

            {stepMode === 'fork' && (
              <div className="space-y-2 rounded border border-[#E2E8F0] bg-[#F8FAFC] p-3">
                <p className="text-[11px] text-[#64748B]">
                  Use apenas para ações que acontecem ao mesmo tempo (Fork / Join).
                </p>
                <input
                  type="text"
                  value={parallelA}
                  onChange={(e) => setParallelA(e.target.value)}
                  placeholder="Ação simultânea 1 (Ex.: Gerar comprovante)"
                  className="w-full rounded border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs"
                />
                <input
                  type="text"
                  value={parallelB}
                  onChange={(e) => setParallelB(e.target.value)}
                  placeholder="Ação simultânea 2 (Ex.: Enviar notificação)"
                  className="w-full rounded border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs"
                />
                <button
                  type="button"
                  onClick={addFork}
                  disabled={!parallelA.trim() || !parallelB.trim()}
                  className="w-full rounded bg-[#0F172A] py-1.5 text-xs font-semibold text-white disabled:opacity-50"
                >
                  + Inserir Bloco Paralelo
                </button>
              </div>
            )}

            {data.steps.length > 0 && (
              <ul className="space-y-1 max-h-44 overflow-y-auto pt-1">
                {data.steps.map((step, idx) => (
                  <li
                    key={step.id}
                    className="flex items-center justify-between gap-2 rounded border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1.5 text-xs"
                  >
                    <div className="min-w-0 truncate">
                      <span className="font-mono font-bold text-[#9E1B22] mr-1.5">{idx + 1}.</span>
                      <span className="font-semibold text-[#0F172A]">
                        {step.kind === 'decision'
                          ? `Decisão: ${step.label}`
                          : step.kind === 'fork'
                          ? `Paralelo: ${(step.parallelActions ?? []).join(' + ')}`
                          : step.label}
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

          <div className="border-t border-[#E2E8F0] pt-3 space-y-1">
            <label className="block text-xs font-bold text-[#0F172A]">
              Em qual momento essa funcionalidade termina?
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
