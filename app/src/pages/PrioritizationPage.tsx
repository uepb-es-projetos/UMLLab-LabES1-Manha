import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, ChevronDown, ChevronUp, Plus, Trash2 } from 'lucide-react';
import { createId } from '../storage/labStorage';
import type {
  FeaturePriority,
  ImplementationDepth,
  ImplementationSkillItem,
  MvpScopeData,
  ProjectRequirement,
  SkillMastery,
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

const VAGACERTA_SKILLS_TEMPLATE: Array<Omit<ImplementationSkillItem, 'id' | 'mastery'>> = [
  { requirementCode: 'RF01', featureName: 'Cadastro de vaga', area: 'interface', topic: 'HTML, formulários e captura de dados' },
  { requirementCode: 'RF02', featureName: 'Avaliação simplificada', area: 'logic', topic: 'JavaScript, funções, condições e cálculos' },
  { requirementCode: 'RF06', featureName: 'Informações ausentes', area: 'logic', topic: 'Validação de campos e estruturas condicionais' },
  { requirementCode: 'RF07', featureName: 'Sugestões básicas', area: 'logic', topic: 'Condições, listas e mensagens' },
  { requirementCode: 'RF08', featureName: 'Resultado da avaliação', area: 'interface', topic: 'Manipulação de dados e atualização da interface' },
  { requirementCode: 'RF10', featureName: 'Histórico (futuro)', area: 'data', topic: 'Persistência de dados e autenticação' },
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
  const [showQuestions, setShowQuestions] = useState(false);
  const [skillArea, setSkillArea] = useState<ImplementationSkillItem['area']>('interface');
  const [skillFeature, setSkillFeature] = useState('');
  const [skillTopic, setSkillTopic] = useState('');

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

  const addSkill = () => {
    const topic = skillTopic.trim();
    if (!topic) return;
    const item: ImplementationSkillItem = {
      id: createId('sk'),
      featureName: skillFeature.trim() || 'Geral',
      area: skillArea,
      topic,
      mastery: 'practice',
    };
    onUpdateMvpScope({ ...mvpScope, skills: [...mvpScope.skills, item] });
    setSkillFeature('');
    setSkillTopic('');
  };

  const loadVagaCertaSkills = () => {
    const existingTopics = new Set(mvpScope.skills.map((s) => s.topic.toLowerCase()));
    const toAdd: ImplementationSkillItem[] = VAGACERTA_SKILLS_TEMPLATE.filter(
      (t) => !existingTopics.has(t.topic.toLowerCase()),
    ).map((t) => ({
      ...t,
      id: createId('sk'),
      mastery: 'practice',
    }));
    onUpdateMvpScope({ ...mvpScope, skills: [...mvpScope.skills, ...toAdd] });
  };

  const updateSkillMastery = (id: string, mastery: SkillMastery) => {
    onUpdateMvpScope({
      ...mvpScope,
      skills: mvpScope.skills.map((s) => (s.id === id ? { ...s, mastery } : s)),
    });
  };

  const removeSkill = (id: string) => {
    onUpdateMvpScope({
      ...mvpScope,
      skills: mvpScope.skills.filter((s) => s.id !== id),
    });
  };

  const practiceSkills = mvpScope.skills.filter((s) => s.mastery === 'practice');
  const learnSkills = mvpScope.skills.filter((s) => s.mastery === 'learn');

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      {/* BLOCO 1: DEFINIÇÃO DO ESCOPO DO MVP */}
      <div className="rounded border border-[#E2E8F0] bg-white p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#E2E8F0] pb-3.5">
          <div>
            <h2 className="text-[15px] font-bold text-[#0F172A]">
              Escopo de implementação do MVP (Fevereiro)
            </h2>
            <p className="mt-0.5 text-xs text-[#64748B]">
              <strong>Prioridade de requisito</strong> é a importância para o projeto;{' '}
              <strong>escopo de implementação</strong> é o que a equipe consegue entregar funcionando no prazo.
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
              Sem ela o sistema não cumpre o objetivo principal? Resolve a dor central do usuário e cabe no prazo?
            </p>
          </div>
          <div className="rounded border border-amber-200 bg-amber-50/60 p-3 text-[11.5px]">
            <p className="font-bold text-amber-900">Complementar</p>
            <p className="mt-1 text-amber-900/90 leading-relaxed">
              Melhora o uso (editar, filtrar, exportar), mas o sistema já funciona sem ela na primeira entrega?
            </p>
          </div>
          <div className="rounded border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-[11.5px]">
            <p className="font-bold text-[#0F172A]">Futura</p>
            <p className="mt-1 text-[#475569] leading-relaxed">
              Recurso avançado (relatórios, notificações, histórico) que permanece documentado para outra etapa?
            </p>
          </div>
        </div>

        {/* Perguntas orientadoras expansíveis */}
        <div className="rounded border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2">
          <button
            type="button"
            onClick={() => setShowQuestions((v) => !v)}
            className="flex w-full items-center justify-between text-left text-[11.5px] font-bold text-[#0F172A]"
          >
            <span>Perguntas orientadoras para definir o MVP (pelo menos 1 fluxo completo)</span>
            {showQuestions ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          </button>
          {showQuestions && (
            <ol className="mt-2 list-decimal pl-4 space-y-1 text-[11.5px] text-[#334155] border-t border-[#E2E8F0] pt-2">
              <li>Qual tarefa principal o usuário precisa realizar?</li>
              <li>Quais funcionalidades já planejadas são necessárias para concluir essa tarefa?</li>
              <li>Existe uma maneira mais simples de implementá-las?</li>
              <li>Quais funcionalidades dependem de outras?</li>
              <li>O que a equipe consegue implementar considerando seu conhecimento e o tempo disponível?</li>
            </ol>
          )}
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
                        title="Nível de implementação no MVP"
                      >
                        <option value="complete">Implementação completa</option>
                        <option value="simplified">Implementação simplificada</option>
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

        {/* Observação de critérios simplificados / resultado esperado */}
        <div className="grid gap-3 sm:grid-cols-2 pt-2 border-t border-[#E2E8F0]">
          <div>
            <label className="block text-[11px] font-bold text-[#334155] mb-1">
              Resultado esperado na entrega de fevereiro
            </label>
            <textarea
              rows={2}
              value={mvpScope.expectedOutcome}
              onChange={(e) =>
                onUpdateMvpScope({ ...mvpScope, expectedOutcome: e.target.value })
              }
              placeholder="Ex.: Usuário cadastra uma vaga, o sistema identifica informações ausentes e exibe pontuação e sugestões."
              className="w-full rounded border border-[#CBD5E1] px-2.5 py-1.5 text-xs focus:border-[#9E1B22] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-[#334155] mb-1">
              Critérios simplificados / limitações do MVP (se houver)
            </label>
            <textarea
              rows={2}
              value={mvpScope.simplifiedCriteriaNote}
              onChange={(e) =>
                onUpdateMvpScope({ ...mvpScope, simplifiedCriteriaNote: e.target.value })
              }
              placeholder="Ex.: Demonstração sem autenticação utilizando dados fictícios; critérios avaliados serão..."
              className="w-full rounded border border-[#CBD5E1] px-2.5 py-1.5 text-xs focus:border-[#9E1B22] focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* BLOCO 2: O QUE PRECISAMOS SABER PARA IMPLEMENTAR? */}
      <div className="rounded border border-[#E2E8F0] bg-white p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#E2E8F0] pb-3">
          <div>
            <h3 className="text-[14px] font-bold text-[#0F172A]">
              O que precisamos saber para implementar?
            </h3>
            <p className="mt-0.5 text-xs text-[#64748B]">
              Mapeie os conhecimentos necessários para construir o MVP e monte a trilha de aprendizagem da equipe.
            </p>
          </div>
          {isVagaCerta && (
            <button
              type="button"
              onClick={loadVagaCertaSkills}
              className="rounded border border-[#CBD5E1] bg-[#F8FAFC] px-3 py-1.5 text-[11px] font-semibold text-[#334155] hover:border-[#9E1B22] hover:text-[#9E1B22]"
            >
              Sugerir conhecimentos (VagaCerta)
            </button>
          )}
        </div>

        {/* 4 áreas de orientação */}
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4 text-[11px]">
          <div className="rounded border border-[#E2E8F0] bg-[#F8FAFC] p-2.5 space-y-1">
            <p className="font-bold text-[#0F172A]">A. Interface</p>
            <p className="text-[#475569]">Qual tela será necessária? Quais campos e botões? O que o usuário visualiza?</p>
          </div>
          <div className="rounded border border-[#E2E8F0] bg-[#F8FAFC] p-2.5 space-y-1">
            <p className="font-bold text-[#0F172A]">B. Lógica</p>
            <p className="text-[#475569]">O que acontece após uma ação? Quais regras e validações serão aplicadas?</p>
          </div>
          <div className="rounded border border-[#E2E8F0] bg-[#F8FAFC] p-2.5 space-y-1">
            <p className="font-bold text-[#0F172A]">C. Dados</p>
            <p className="text-[#475569]">Quais informações são usadas? Precisam ser salvas e recuperadas depois?</p>
          </div>
          <div className="rounded border border-[#E2E8F0] bg-[#F8FAFC] p-2.5 space-y-1">
            <p className="font-bold text-[#0F172A]">D. Testes</p>
            <p className="text-[#475569]">Como verificar se funciona? Qual resultado esperado e em caso de erro?</p>
          </div>
        </div>

        {/* Adicionar conhecimento */}
        <div className="flex flex-wrap gap-2">
          <select
            value={skillArea}
            onChange={(e) => setSkillArea(e.target.value as ImplementationSkillItem['area'])}
            className="rounded border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs"
          >
            <option value="interface">Interface</option>
            <option value="logic">Lógica</option>
            <option value="data">Dados</option>
            <option value="tests">Testes</option>
          </select>
          <input
            type="text"
            value={skillFeature}
            onChange={(e) => setSkillFeature(e.target.value)}
            placeholder="Funcionalidade (ex.: RF01)"
            className="w-40 rounded border border-[#CBD5E1] px-2.5 py-1.5 text-xs"
          />
          <input
            type="text"
            value={skillTopic}
            onChange={(e) => setSkillTopic(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
            placeholder="Conhecimento técnico (ex.: HTML, formulários e validação)"
            className="flex-1 min-w-[200px] rounded border border-[#CBD5E1] px-2.5 py-1.5 text-xs"
          />
          <button
            type="button"
            onClick={addSkill}
            className="inline-flex items-center gap-1 rounded bg-[#0F172A] px-3 py-1.5 text-xs font-semibold text-white"
          >
            <Plus className="h-3.5 w-3.5" /> Incluir
          </button>
        </div>

        {mvpScope.skills.length > 0 && (
          <div className="divide-y divide-[#E2E8F0] border-t border-b border-[#E2E8F0]">
            {mvpScope.skills.map((sk) => (
              <div
                key={sk.id}
                className="flex flex-wrap items-center justify-between gap-2 py-2 text-xs"
              >
                <div className="min-w-0 flex-1">
                  <span className="font-mono text-[10.5px] font-bold uppercase text-[#9E1B22] mr-2">
                    {sk.area === 'interface'
                      ? 'Interface'
                      : sk.area === 'logic'
                      ? 'Lógica'
                      : sk.area === 'data'
                      ? 'Dados'
                      : 'Testes'}
                  </span>
                  <span className="font-semibold text-[#0F172A]">
                    {sk.requirementCode ? `${sk.requirementCode} — ` : ''}
                    {sk.featureName}:
                  </span>{' '}
                  <span className="text-[#475569]">{sk.topic}</span>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={sk.mastery}
                    onChange={(e) => updateSkillMastery(sk.id, e.target.value as SkillMastery)}
                    className={`rounded border px-2.5 py-1 text-[11px] font-semibold ${
                      sk.mastery === 'known'
                        ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                        : sk.mastery === 'practice'
                        ? 'border-amber-300 bg-amber-50 text-amber-900'
                        : 'border-red-200 bg-red-50 text-red-800'
                    }`}
                  >
                    <option value="known">Já sabemos</option>
                    <option value="practice">Precisamos praticar</option>
                    <option value="learn">Precisamos aprender</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => removeSkill(sk.id)}
                    className="text-slate-400 hover:text-red-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {(practiceSkills.length > 0 || learnSkills.length > 0) && (
          <div className="rounded border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-[11.5px] space-y-1">
            <p className="font-bold text-[#0F172A]">Trilha de aprendizagem da equipe:</p>
            {learnSkills.length > 0 && (
              <p className="text-red-800">
                <strong>Aprender:</strong> {learnSkills.map((s) => s.topic).join(' · ')}
              </p>
            )}
            {practiceSkills.length > 0 && (
              <p className="text-amber-900">
                <strong>Praticar:</strong> {practiceSkills.map((s) => s.topic).join(' · ')}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Validação pedagógica */}
      <div className="rounded border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2.5 text-[11px] text-[#475569]">
        <strong className="text-[#0F172A]">Verificação:</strong> Existe pelo menos um fluxo completo no MVP? O escopo é viável até fevereiro? As dependências entre funcionalidades foram consideradas?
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
