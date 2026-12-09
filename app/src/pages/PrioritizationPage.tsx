import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Plus, Trash2 } from 'lucide-react';
import { createId } from '../storage/labStorage';
import type {
  FeaturePriority,
  ImplementationDepth,
  ImplementationSkillItem,
  MvpScopeData,
  ProjectRequirement,
  UseCaseItem,
} from '../types/uml';

interface PrioritizationPageProps {
  projectName: string;
  useCases: UseCaseItem[];
  requirements: ProjectRequirement[];
  mvpScope: MvpScopeData;
  onAddUseCase: (name: string, priority?: FeaturePriority, requirementId?: string) => void;
  onUpdateUseCase: (useCaseId: string, patch: Partial<UseCaseItem>) => void;
  onRemoveUseCase: (useCaseId: string) => void;
  onLoadVagaCertaProposal: () => void;
  onUpdateMvpScope: (next: MvpScopeData) => void;
  onPrev: () => void;
  onNext: () => void;
}

const QUICK_TOPICS = [
  'Telas e formulários',
  'Regras e validações',
  'Banco de dados / persistência',
  'Testes básicos',
];

export const PrioritizationPage: React.FC<PrioritizationPageProps> = ({
  projectName,
  useCases,
  requirements,
  mvpScope,
  onAddUseCase,
  onUpdateUseCase,
  onRemoveUseCase,
  onLoadVagaCertaProposal,
  onUpdateMvpScope,
  onPrev,
  onNext,
}) => {
  const [newFeature, setNewFeature] = useState('');
  const [newTopic, setNewTopic] = useState('');

  const isVagaCerta = projectName.toLowerCase().includes('vagacerta');
  const functionalReqs = requirements.filter((r) => r.kind === 'RF');

  const essentialCount = useCases.filter((u) => (u.priority ?? 'essential') === 'essential').length;
  const complementaryCount = useCases.filter((u) => u.priority === 'complementary').length;
  const futureCount = useCases.filter((u) => u.priority === 'future').length;

  const handleAddFeature = () => {
    const clean = newFeature.trim();
    if (!clean) return;
    onAddUseCase(clean, 'essential');
    setNewFeature('');
  };

  const addTopic = (topicOverride?: string) => {
    const topic = (topicOverride ?? newTopic).trim();
    if (!topic) return;
    if (mvpScope.skills.some((s) => s.topic.toLowerCase() === topic.toLowerCase())) return;
    const item: ImplementationSkillItem = {
      id: createId('sk'),
      featureName: 'MVP',
      area: 'logic',
      topic,
      mastery: 'learn',
    };
    onUpdateMvpScope({ ...mvpScope, skills: [...mvpScope.skills, item] });
    if (!topicOverride) setNewTopic('');
  };

  const removeTopic = (id: string) => {
    onUpdateMvpScope({
      ...mvpScope,
      skills: mvpScope.skills.filter((s) => s.id !== id),
    });
  };

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="rounded border border-[#E2E8F0] bg-white p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#E2E8F0] pb-3.5">
          <div>
            <h2 className="text-[15px] font-bold text-[#0F172A]">
              Escopo de implementação do MVP (Fevereiro)
            </h2>
            <p className="mt-0.5 text-xs text-[#64748B]">
              Defina o que a equipe vai entregar funcionando em fevereiro (sem refazer a análise de requisitos ou riscos).
            </p>
          </div>
          {isVagaCerta && (
            <button
              type="button"
              onClick={onLoadVagaCertaProposal}
              className="rounded border border-[#9E1B22] bg-[#FEF2F2] px-3 py-1.5 text-[11px] font-bold text-[#9E1B22] hover:bg-[#9E1B22] hover:text-white transition"
            >
              Carregar proposta editável (VagaCerta)
            </button>
          )}
        </div>

        {/* Critérios para escolher o MVP */}
        <div className="grid gap-2.5 sm:grid-cols-3">
          <div className="rounded border border-emerald-200 bg-emerald-50/60 p-3 text-[11.5px]">
            <p className="font-bold text-emerald-900">Essencial (MVP · Fevereiro)</p>
            <p className="mt-1 text-emerald-900/90 leading-relaxed">
              Sem ela o sistema não cumpre o objetivo principal? Resolve a dor central do usuário?
            </p>
          </div>
          <div className="rounded border border-amber-200 bg-amber-50/60 p-3 text-[11.5px]">
            <p className="font-bold text-amber-900">Complementar</p>
            <p className="mt-1 text-amber-900/90 leading-relaxed">
              Melhora o uso (editar, filtrar, exportar), mas o sistema já funciona sem ela na 1ª entrega?
            </p>
          </div>
          <div className="rounded border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-[11.5px]">
            <p className="font-bold text-[#0F172A]">Futura</p>
            <p className="mt-1 text-[#475569] leading-relaxed">
              Recurso avançado (relatórios, notificações, histórico) para uma próxima etapa?
            </p>
          </div>
        </div>

        {/* Adicionar funcionalidade diretamente aqui */}
        <div className="space-y-2 pt-1">
          <div className="flex gap-2">
            <input
              type="text"
              value={newFeature}
              onChange={(e) => setNewFeature(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddFeature())}
              placeholder="Adicionar funcionalidade para o MVP (ex.: Cadastrar vaga)..."
              className="flex-1 rounded border border-[#CBD5E1] px-3 py-2 text-xs focus:border-[#9E1B22] focus:outline-none"
            />
            <button
              type="button"
              onClick={handleAddFeature}
              className="inline-flex items-center gap-1 rounded bg-[#0F172A] px-3.5 py-2 text-xs font-semibold text-white"
            >
              <Plus className="h-3.5 w-3.5" /> Adicionar
            </button>
          </div>

          {functionalReqs.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-semibold text-[#64748B]">Dos requisitos:</span>
              {functionalReqs.map((req) => {
                const alreadyAdded = useCases.some(
                  (u) => u.requirementId === req.id || u.name.toLowerCase() === req.title.toLowerCase(),
                );
                if (alreadyAdded) return null;
                return (
                  <button
                    key={req.id}
                    type="button"
                    onClick={() => onAddUseCase(req.title, 'essential', req.id)}
                    className="rounded border border-[#CBD5E1] bg-[#F8FAFC] px-2 py-0.5 text-[11px] text-[#334155] hover:border-[#9E1B22] hover:text-[#9E1B22]"
                  >
                    + {req.code}: {req.title}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Lista de funcionalidades */}
        {useCases.length === 0 ? (
          <div className="rounded border border-dashed border-[#CBD5E1] bg-[#F8FAFC] p-4 text-center text-xs text-[#64748B]">
            Adicione acima as funcionalidades do sistema (ou traga dos Casos de Uso) para classificar o escopo de fevereiro.
          </div>
        ) : (
          <div className="divide-y divide-[#E2E8F0] border-t border-b border-[#E2E8F0]">
            {useCases.map((uc) => {
              const priority: FeaturePriority = uc.priority ?? 'essential';
              const depth: ImplementationDepth = uc.implementationDepth ?? 'complete';
              return (
                <div
                  key={uc.id}
                  className="flex flex-wrap items-center justify-between gap-2.5 py-2.5"
                >
                  <span className="text-xs font-medium text-[#0F172A] flex-1 min-w-[180px]">
                    {uc.name}
                  </span>

                  <div className="flex flex-wrap items-center gap-2">
                    {priority === 'essential' && (
                      <select
                        value={depth}
                        onChange={(e) =>
                          onUpdateUseCase(uc.id, {
                            implementationDepth: e.target.value as ImplementationDepth,
                          })
                        }
                        className="rounded border border-[#CBD5E1] bg-white px-2.5 py-1 text-[11px] font-medium text-[#334155]"
                      >
                        <option value="complete">Completa</option>
                        <option value="simplified">Simplificada</option>
                      </select>
                    )}

                    <select
                      value={priority}
                      onChange={(e) =>
                        onUpdateUseCase(uc.id, { priority: e.target.value as FeaturePriority })
                      }
                      className={`rounded-full border px-3.5 py-1 text-xs font-semibold focus:outline-none ${
                        priority === 'essential'
                          ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                          : priority === 'complementary'
                          ? 'border-amber-300 bg-amber-50 text-amber-900'
                          : 'border-[#CBD5E1] bg-[#F8FAFC] text-[#475569]'
                      }`}
                    >
                      <option value="essential">Essencial</option>
                      <option value="complementary">Complementar</option>
                      <option value="future">Futura</option>
                    </select>

                    <button
                      type="button"
                      onClick={() => onRemoveUseCase(uc.id)}
                      className="text-slate-400 hover:text-red-600"
                      title="Remover funcionalidade"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Contadores */}
        <div className="grid grid-cols-3 gap-4 pt-1">
          <div>
            <div className="text-xs text-[#64748B]">Obrigatórias</div>
            <div className="mt-0.5 text-lg font-bold text-emerald-700">{essentialCount}</div>
          </div>
          <div>
            <div className="text-xs text-[#64748B]">Opcionais</div>
            <div className="mt-0.5 text-lg font-bold text-[#0F172A]">{complementaryCount}</div>
          </div>
          <div>
            <div className="text-xs text-[#64748B]">Futuras</div>
            <div className="mt-0.5 text-lg font-bold text-[#0F172A]">{futureCount}</div>
          </div>
        </div>

        {/* Resultado esperado + o que estudar (compacto) */}
        <div className="space-y-3 pt-3 border-t border-[#E2E8F0]">
          <div>
            <label className="block text-xs font-bold text-[#0F172A] mb-1">
              O que vai estar funcionando na entrega de fevereiro? (opcional)
            </label>
            <input
              type="text"
              value={mvpScope.expectedOutcome}
              onChange={(e) =>
                onUpdateMvpScope({ ...mvpScope, expectedOutcome: e.target.value })
              }
              placeholder="Ex.: Usuário cadastra uma vaga, o sistema verifica campos ausentes e mostra sugestões."
              className="w-full rounded border border-[#CBD5E1] px-3 py-2 text-xs focus:border-[#9E1B22] focus:outline-none"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-bold text-[#0F172A]">
              O que a equipe precisa aprender ou praticar para implementar? (opcional)
            </label>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_TOPICS.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => addTopic(t)}
                  className="rounded border border-[#CBD5E1] bg-[#F8FAFC] px-2.5 py-1 text-[11px] font-medium text-[#334155] hover:border-[#9E1B22] hover:text-[#9E1B22]"
                >
                  + {t}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={newTopic}
                onChange={(e) => setNewTopic(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addTopic())}
                placeholder="Outro assunto técnico (ex.: API REST, CSS responsivo)..."
                className="flex-1 rounded border border-[#CBD5E1] px-3 py-1.5 text-xs focus:border-[#9E1B22] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => addTopic()}
                className="rounded border border-[#CBD5E1] bg-[#F8FAFC] px-3 py-1.5 text-xs font-semibold text-[#334155] hover:border-[#9E1B22]"
              >
                + Incluir
              </button>
            </div>
            {mvpScope.skills.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {mvpScope.skills.map((sk) => (
                  <span
                    key={sk.id}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1 text-[11px] font-medium text-[#0F172A]"
                  >
                    {sk.topic}
                    <button
                      type="button"
                      onClick={() => removeTopic(sk.id)}
                      className="text-slate-400 hover:text-red-600"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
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
