import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, ChevronDown, ChevronRight, Plus, Trash2 } from 'lucide-react';
import { DiagramViewport } from '../components/DiagramViewport';
import { FeedbackBanner, PedagogicalBox } from '../components/PedagogicalBox';
import { UseCaseSvg } from '../diagrams/UseCaseSvg';
import { createId } from '../storage/labStorage';
import type {
  ProjectRequirement,
  UseCaseLabData,
  UseCaseRelationType,
  ValidationIssue,
} from '../types/uml';

interface Lab01UseCasePageProps {
  projectName: string;
  data: UseCaseLabData;
  requirements: ProjectRequirement[];
  issues: ValidationIssue[];
  onChange: (next: UseCaseLabData) => void;
  onPrev: () => void;
  onNext: () => void;
}

const ACTOR_SUGGESTIONS = ['Usuário', 'Cliente', 'Professor', 'Aluno', 'Administrador'];

export const Lab01UseCasePage: React.FC<Lab01UseCasePageProps> = ({
  projectName,
  data,
  requirements,
  issues,
  onChange,
  onPrev,
  onNext,
}) => {
  const [actorName, setActorName] = useState('');
  const [ucName, setUcName] = useState('');
  const [selectedActors, setSelectedActors] = useState<string[]>([]);
  const [selectedReqId, setSelectedReqId] = useState('');

  const [showRelations, setShowRelations] = useState(data.relationships.length > 0);
  const [relType, setRelType] = useState<UseCaseRelationType>('include');
  const [relSourceId, setRelSourceId] = useState('');
  const [relTargetId, setRelTargetId] = useState('');

  const [feedback, setFeedback] = useState<string | null>(null);

  const loadExample = () => {
    const a1 = createId('act');
    const a2 = createId('act');
    const u1 = createId('uc');
    const u2 = createId('uc');
    const u3 = createId('uc');
    onChange({
      actors: [
        { id: a1, name: 'Professor' },
        { id: a2, name: 'Administrador' },
      ],
      useCases: [
        { id: u1, name: 'Registrar frequência', actorIds: [a1] },
        { id: u2, name: 'Lançar notas', actorIds: [a1] },
        { id: u3, name: 'Gerenciar usuários', actorIds: [a2] },
      ],
      relationships: [],
    });
    setFeedback('Exemplo carregado! Você pode editar ou remover os itens para adaptar ao seu projeto.');
  };

  const addActor = (nameToUse?: string) => {
    const clean = (nameToUse ?? actorName).trim();
    if (!clean) return;
    if (data.actors.some((a) => a.name.toLowerCase() === clean.toLowerCase())) return;
    const newActor = { id: createId('act'), name: clean };
    onChange({ ...data, actors: [...data.actors, newActor] });
    if (!nameToUse) setActorName('');
    setSelectedActors((prev) => [...prev, newActor.id]);
    setFeedback(`Ator "${clean}": pessoa ou sistema externo que interage com o seu software.`);
  };

  const removeActor = (id: string) => {
    onChange({
      actors: data.actors.filter((a) => a.id !== id),
      useCases: data.useCases.map((uc) => ({
        ...uc,
        actorIds: uc.actorIds.filter((aid) => aid !== id),
      })),
      relationships: data.relationships.filter((r) => r.sourceId !== id && r.targetId !== id),
    });
  };

  const toggleActorSelection = (id: string) => {
    setSelectedActors((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const addUseCase = () => {
    const clean = ucName.trim();
    if (!clean) return;
    const actorsToLink =
      selectedActors.length > 0 ? selectedActors : data.actors.slice(0, 1).map((a) => a.id);
    onChange({
      ...data,
      useCases: [
        ...data.useCases,
        {
          id: createId('uc'),
          name: clean,
          actorIds: actorsToLink,
          requirementId: selectedReqId || undefined,
        },
      ],
    });
    setUcName('');
    setSelectedReqId('');
    setFeedback(`Caso de uso "${clean}": funcionalidade do sistema ligada aos atores selecionados.`);
  };

  const addRelationship = () => {
    if (!relSourceId || !relTargetId || relSourceId === relTargetId) return;
    onChange({
      ...data,
      relationships: [
        ...data.relationships,
        { id: createId('ucrel'), type: relType, sourceId: relSourceId, targetId: relTargetId },
      ],
    });
    setRelSourceId('');
    setRelTargetId('');
    setFeedback(
      relType === 'include'
        ? '«include»: a funcionalidade de origem sempre executa a de destino obrigatoriamente.'
        : relType === 'extend'
        ? '«extend»: a funcionalidade de origem é um complemento opcional da de destino.'
        : 'Generalização: o ator de origem herda as ações do ator de destino.',
    );
  };

  return (
    <div className="grid gap-5 lg:grid-cols-12 items-start">
      {/* LADO ESQUERDO — PERGUNTAS SIMPLES */}
      <div className="lg:col-span-5 space-y-3.5">
        <div className="rounded border border-[#E2E8F0] bg-white p-4 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-[#0F172A]">
              1. Diagrama de Casos de Uso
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
            explanation="Mostra quem usa o sistema (atores) e o que cada pessoa pode fazer nele (funcionalidades dentro da caixa do sistema)."
            example="Professor → Registrar frequência e Lançar notas; Administrador → Gerenciar usuários."
          />

          <FeedbackBanner message={feedback} />

          {/* PASSO 1: ATORES */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-[#0F172A]">
              Quem vai usar o sistema?
            </label>
            <div className="flex flex-wrap gap-1">
              {ACTOR_SUGGESTIONS.map((sug) => (
                <button
                  key={sug}
                  type="button"
                  onClick={() => addActor(sug)}
                  className="rounded border border-[#CBD5E1] bg-[#F8FAFC] px-2 py-0.5 text-[11px] font-medium text-[#334155] hover:border-[#9E1B22] hover:text-[#9E1B22]"
                >
                  + {sug}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={actorName}
                onChange={(e) => setActorName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addActor())}
                placeholder="Digite outro usuário (ex.: Empresa)"
                className="flex-1 rounded border border-[#CBD5E1] px-2.5 py-1.5 text-xs focus:border-[#9E1B22] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => addActor()}
                className="inline-flex items-center gap-1 rounded bg-[#0F172A] px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
              >
                <Plus className="h-3.5 w-3.5" /> Adicionar
              </button>
            </div>

            {data.actors.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {data.actors.map((actor) => (
                  <span
                    key={actor.id}
                    className="inline-flex items-center gap-1.5 rounded border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-1 text-xs font-semibold text-[#0F172A]"
                  >
                    {actor.name}
                    <button
                      type="button"
                      onClick={() => removeActor(actor.id)}
                      className="text-slate-400 hover:text-red-600"
                      aria-label={`Remover ${actor.name}`}
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* PASSO 2: FUNCIONALIDADES */}
          <div className="border-t border-[#E2E8F0] pt-3.5 space-y-2">
            <label className="block text-xs font-bold text-[#0F172A]">
              O que cada usuário poderá fazer?
            </label>

            {data.actors.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {data.actors.map((actor) => {
                  const active = selectedActors.includes(actor.id);
                  return (
                    <button
                      key={actor.id}
                      type="button"
                      onClick={() => toggleActorSelection(actor.id)}
                      className={`rounded border px-2.5 py-1 text-[11px] font-semibold transition ${
                        active
                          ? 'border-[#9E1B22] bg-[#FEF2F2] text-[#9E1B22]'
                          : 'border-[#CBD5E1] bg-white text-[#475569]'
                      }`}
                    >
                      {active ? '✓ ' : ''}
                      {actor.name}
                    </button>
                  );
                })}
              </div>
            )}

            <div className="flex gap-2">
              <input
                type="text"
                value={ucName}
                onChange={(e) => setUcName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addUseCase())}
                placeholder="Ex.: Cadastrar vaga, Consultar alunos..."
                className="flex-1 rounded border border-[#CBD5E1] px-2.5 py-1.5 text-xs focus:border-[#9E1B22] focus:outline-none"
              />
              <button
                type="button"
                onClick={addUseCase}
                className="inline-flex items-center gap-1 rounded bg-[#9E1B22] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#7E1218]"
              >
                <Plus className="h-3.5 w-3.5" /> Incluir
              </button>
            </div>

            {requirements.length > 0 && (
              <select
                value={selectedReqId}
                onChange={(e) => setSelectedReqId(e.target.value)}
                className="w-full rounded border border-[#CBD5E1] bg-white px-2.5 py-1 text-[11px]"
              >
                <option value="">Vincular a requisito (opcional)</option>
                {requirements.map((r) => (
                  <option key={r.id} value={r.id}>
                    [{r.code}] {r.title}
                  </option>
                ))}
              </select>
            )}

            {data.useCases.length > 0 && (
              <ul className="space-y-1 max-h-44 overflow-y-auto pt-1">
                {data.useCases.map((uc) => (
                  <li
                    key={uc.id}
                    className="flex items-center justify-between rounded border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1.5 text-xs"
                  >
                    <div className="min-w-0">
                      <span className="font-semibold text-[#0F172A]">{uc.name}</span>
                      <span className="ml-2 text-[11px] text-[#64748B]">
                        (
                        {uc.actorIds
                          .map((aid) => data.actors.find((a) => a.id === aid)?.name)
                          .filter(Boolean)
                          .join(', ') || 'sem ator'}
                        )
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onChange({
                          ...data,
                          useCases: data.useCases.filter((u) => u.id !== uc.id),
                          relationships: data.relationships.filter(
                            (r) => r.sourceId !== uc.id && r.targetId !== uc.id,
                          ),
                        })
                      }
                      className="text-slate-400 hover:text-red-600 p-0.5 shrink-0"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* RELACIONAMENTOS OPCIONAIS (RECOLHÍVEL) */}
          <div className="border-t border-[#E2E8F0] pt-3">
            <button
              type="button"
              onClick={() => setShowRelations((v) => !v)}
              className="flex w-full items-center justify-between text-xs font-semibold text-[#334155] hover:text-[#0F172A]"
            >
              <span>Relacionamentos entre casos de uso (opcional)</span>
              {showRelations ? (
                <ChevronDown className="h-4 w-4" />
              ) : (
                <ChevronRight className="h-4 w-4" />
              )}
            </button>

            {showRelations && (
              <div className="mt-2.5 space-y-2">
                <select
                  value={relType}
                  onChange={(e) => {
                    const nextType = e.target.value as UseCaseRelationType;
                    const wasGen = relType === 'generalization';
                    const isGen = nextType === 'generalization';
                    setRelType(nextType);
                    if (wasGen !== isGen) {
                      setRelSourceId('');
                      setRelTargetId('');
                    }
                  }}
                  className="w-full rounded border border-[#CBD5E1] bg-white px-2 py-1.5 text-xs"
                >
                  <option value="include">Include — sempre executa outra funcionalidade</option>
                  <option value="extend">Extend — comportamento extra opcional sob condição</option>
                  <option value="generalization">Generalização — ator herda ações de outro</option>
                </select>

                {(relType === 'generalization' ? data.actors.length < 2 : data.useCases.length < 2) ? (
                  <p className="text-[11px] text-[#64748B]">
                    {relType === 'generalization'
                      ? 'Cadastre pelo menos 2 atores acima para criar uma generalização.'
                      : 'Cadastre pelo menos 2 funcionalidades acima para conectar com Include ou Extend.'}
                  </p>
                ) : (
                  <>
                    <div className="grid grid-cols-2 gap-2">
                      <select
                        value={relSourceId}
                        onChange={(e) => setRelSourceId(e.target.value)}
                        className="rounded border border-[#CBD5E1] bg-white px-2 py-1.5 text-xs"
                      >
                        <option value="">Origem...</option>
                        {(relType === 'generalization' ? data.actors : data.useCases).map((item) => (
                          <option key={item.id} value={item.id}>
                            {item.name}
                          </option>
                        ))}
                      </select>
                      <select
                        value={relTargetId}
                        onChange={(e) => setRelTargetId(e.target.value)}
                        className="rounded border border-[#CBD5E1] bg-white px-2 py-1.5 text-xs"
                      >
                        <option value="">Destino...</option>
                        {(relType === 'generalization' ? data.actors : data.useCases)
                          .filter((item) => item.id !== relSourceId)
                          .map((item) => (
                            <option key={item.id} value={item.id}>
                              {item.name}
                            </option>
                          ))}
                      </select>
                    </div>

                    <button
                      type="button"
                      onClick={addRelationship}
                      disabled={!relSourceId || !relTargetId || relSourceId === relTargetId}
                      className="w-full rounded bg-[#0F172A] py-1.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-40"
                    >
                      + Conectar
                    </button>
                  </>
                )}

                {data.relationships.length > 0 && (
                  <ul className="space-y-1 pt-1">
                    {data.relationships.map((rel) => {
                      const list = rel.type === 'generalization' ? data.actors : data.useCases;
                      const src = list.find((i) => i.id === rel.sourceId)?.name ?? '?';
                      const tgt = list.find((i) => i.id === rel.targetId)?.name ?? '?';
                      return (
                        <li
                          key={rel.id}
                          className="flex items-center justify-between rounded border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-[11px]"
                        >
                          <span className="truncate">
                            <strong>{src}</strong> →{' '}
                            <span className="font-mono text-[#9E1B22]">«{rel.type}»</span> →{' '}
                            <strong>{tgt}</strong>
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              onChange({
                                ...data,
                                relationships: data.relationships.filter((r) => r.id !== rel.id),
                              })
                            }
                            className="text-slate-400 hover:text-red-600 p-0.5 shrink-0"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="flex justify-between gap-2">
          <button
            type="button"
            onClick={onPrev}
            className="inline-flex items-center gap-1.5 rounded border border-[#CBD5E1] bg-white px-4 py-2 text-xs font-semibold text-[#334155] hover:bg-slate-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Identificação
          </button>
          <button
            type="button"
            onClick={onNext}
            className="inline-flex items-center gap-1.5 rounded bg-[#9E1B22] px-4 py-2 text-xs font-bold text-white hover:bg-[#7E1218]"
          >
            Próximo: Atividades <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* LADO DIREITO — DIAGRAMA EM DESTAQUE */}
      <div className="lg:col-span-7">
        <DiagramViewport
          title="Diagrama de Casos de Uso"
          subtitle={projectName || 'Sistema do Projeto'}
          issues={issues}
        >
          <UseCaseSvg projectName={projectName} data={data} />
        </DiagramViewport>
      </div>
    </div>
  );
};
