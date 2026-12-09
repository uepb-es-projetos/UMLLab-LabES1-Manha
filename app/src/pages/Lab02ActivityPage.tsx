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
  const [actionText, setActionText] = useState('');
  const [decCondition, setDecCondition] = useState('');
  const [decTrueLabel, setDecTrueLabel] = useState('Sim / Válido');
  const [decTrueAction, setDecTrueAction] = useState('');
  const [decFalseLabel, setDecFalseLabel] = useState('Não / Inválido');
  const [decFalseAction, setDecFalseAction] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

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
    setFeedback(
      'Ação adicionada: representa um passo concreto executado pelo usuário ou pelo sistema durante a funcionalidade.',
    );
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
          trueBranchLabel: decTrueLabel.trim() || 'Sim',
          trueAction: decTrueAction.trim(),
          falseBranchLabel: decFalseLabel.trim() || 'Não',
          falseAction: decFalseAction.trim(),
        },
      ],
    });
    setDecCondition('');
    setDecTrueAction('');
    setDecFalseAction('');
    setFeedback(
      'Uma decisão representa um ponto em que o fluxo pode seguir caminhos diferentes, dependendo de uma condição.',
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

  const removeStep = (id: string) => {
    onChange({ ...data, steps: data.steps.filter((s) => s.id !== id) });
  };

  return (
    <div className="grid gap-5 lg:grid-cols-12 items-start">
      {/* LADO ESQUERDO */}
      <div className="lg:col-span-5 space-y-4">
        <div className="rounded-lg border border-slate-200 bg-white p-4 space-y-4">
          <div>
            <h2 className="text-sm font-bold text-[#0F172A]">
              LAB 02 — Passo a passo de uma funcionalidade
            </h2>
          </div>

          <PedagogicalBox
            title="Como funciona o Diagrama de Atividades"
            explanation="Ele descreve o fluxo de execução de uma funcionalidade do início ao fim, mostrando ações em sequência e desvios causados por decisões."
            example="Registrar frequência: 1. Selecionar turma → 2. Selecionar aluno → 3. Informar frequência → 4. Dados válidos? Se sim, salvar; senão, informar erro."
          />

          <FeedbackBanner message={feedback} />

          {/* Seleção da funcionalidade do LAB 01 */}
          <div className="border-t border-slate-200 pt-3.5 space-y-2">
            <label className="block text-xs font-bold text-slate-900">
              1. Qual funcionalidade do LAB 01 você vai detalhar?
            </label>
            {useCases.length > 0 && (
              <select
                value={data.selectedUseCaseId}
                onChange={(e) => handleSelectUseCase(e.target.value)}
                className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold"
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
              placeholder="Nome da funcionalidade (ex.: Registrar frequência)"
              className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-xs focus:border-[#9E1B22] focus:outline-none"
            />
          </div>

          {/* Adicionar Ação */}
          <div className="border-t border-slate-200 pt-3.5 space-y-2">
            <label className="block text-xs font-bold text-slate-900">
              2. Qual é a primeira ação? E o que acontece depois?
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={actionText}
                onChange={(e) => setActionText(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addAction())}
                placeholder="Ex.: Selecionar turma"
                className="flex-1 rounded border border-slate-300 px-2.5 py-1.5 text-xs focus:border-[#9E1B22] focus:outline-none"
              />
              <button
                type="button"
                onClick={addAction}
                className="inline-flex items-center gap-1 rounded bg-[#0F172A] px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
              >
                <Plus className="h-3.5 w-3.5" /> Ação
              </button>
            </div>
          </div>

          {/* Adicionar Decisão */}
          <div className="border-t border-slate-200 pt-3.5 space-y-2">
            <h3 className="text-xs font-bold text-slate-900">
              3. Existe alguma decisão / verificação no fluxo?
            </h3>
            <input
              type="text"
              value={decCondition}
              onChange={(e) => setDecCondition(e.target.value)}
              placeholder="Qual condição precisa ser verificada? (Ex.: Dados são válidos?)"
              className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-xs"
            />
            <div className="grid grid-cols-3 gap-2">
              <input
                type="text"
                value={decTrueLabel}
                onChange={(e) => setDecTrueLabel(e.target.value)}
                placeholder="Rótulo verdadeiro"
                className="rounded border border-slate-300 px-2 py-1.5 text-xs"
              />
              <input
                type="text"
                value={decTrueAction}
                onChange={(e) => setDecTrueAction(e.target.value)}
                placeholder="Se verdadeira: o que acontece?"
                className="col-span-2 rounded border border-slate-300 px-2 py-1.5 text-xs"
              />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <input
                type="text"
                value={decFalseLabel}
                onChange={(e) => setDecFalseLabel(e.target.value)}
                placeholder="Rótulo falso"
                className="rounded border border-slate-300 px-2 py-1.5 text-xs"
              />
              <input
                type="text"
                value={decFalseAction}
                onChange={(e) => setDecFalseAction(e.target.value)}
                placeholder="Se falsa: o que acontece?"
                className="col-span-2 rounded border border-slate-300 px-2 py-1.5 text-xs"
              />
            </div>
            <button
              type="button"
              onClick={addDecision}
              disabled={!decCondition.trim() || !decTrueAction.trim() || !decFalseAction.trim()}
              className="w-full inline-flex items-center justify-center gap-1 rounded border border-[#9E1B22] bg-[#FEF2F2] px-3 py-1.5 text-xs font-semibold text-[#9E1B22] hover:bg-red-100 disabled:opacity-50"
            >
              <Plus className="h-3.5 w-3.5" /> Adicionar Decisão
            </button>
          </div>

          {/* Lista de etapas criadas */}
          {data.steps.length > 0 && (
            <div className="border-t border-slate-200 pt-3.5 space-y-1.5">
              <span className="block text-[11px] font-bold uppercase text-slate-600">
                Fluxo Atual ({data.steps.length} etapas)
              </span>
              <ul className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                {data.steps.map((step, idx) => (
                  <li
                    key={step.id}
                    className="flex items-center justify-between gap-2 rounded border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs"
                  >
                    <div className="min-w-0">
                      <span className="font-mono font-bold text-[#9E1B22] mr-1.5">
                        {idx + 1}.
                      </span>
                      <span className="font-semibold text-slate-900">
                        {step.kind === 'decision' ? `Decisão: ${step.label}` : step.label}
                      </span>
                    </div>
                    <div className="flex items-center gap-0.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => moveStep(idx, -1)}
                        disabled={idx === 0}
                        className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30"
                        aria-label="Mover para cima"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveStep(idx, 1)}
                        disabled={idx === data.steps.length - 1}
                        className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30"
                        aria-label="Mover para baixo"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeStep(step.id)}
                        className="p-1 text-slate-400 hover:text-red-600"
                        aria-label="Remover etapa"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Encerramento */}
          <div className="border-t border-slate-200 pt-3.5 space-y-1.5">
            <label className="block text-xs font-bold text-slate-900">
              4. Como a funcionalidade termina? (Nó Final)
            </label>
            <input
              type="text"
              value={data.endOutcome}
              onChange={(e) => onChange({ ...data, endOutcome: e.target.value })}
              placeholder="Ex.: Registro salvo e confirmação exibida"
              className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-xs"
            />
          </div>
        </div>

        <div className="flex justify-between gap-2">
          <button
            type="button"
            onClick={onPrev}
            className="inline-flex items-center gap-1.5 rounded border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> LAB 01
          </button>
          <button
            type="button"
            onClick={onNext}
            className="inline-flex items-center gap-1.5 rounded bg-[#9E1B22] px-4 py-2 text-xs font-bold text-white hover:bg-[#7E1218]"
          >
            Avançar para LAB 03 <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* LADO DIREITO */}
      <div className="lg:col-span-7">
        <DiagramViewport
          title="Diagrama de Atividades"
          subtitle={`Fluxo da funcionalidade: ${data.featureName || 'Não selecionada'}`}
          issues={issues}
        >
          <ActivitySvg data={data} />
        </DiagramViewport>
      </div>
    </div>
  );
};
