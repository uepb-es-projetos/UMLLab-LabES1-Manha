import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, ChevronDown, ChevronRight, Plus, Trash2 } from 'lucide-react';
import { DiagramViewport } from '../components/DiagramViewport';
import { FeedbackBanner, PedagogicalBox } from '../components/PedagogicalBox';
import { USE_CASE_CONCEPTS } from '../config/umlConcepts';
import { UseCaseSvg } from '../diagrams/UseCaseSvg';
import { createId } from '../storage/labStorage';
import type {
  ActorKind,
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

const ACTOR_SUGGESTIONS: Array<{ name: string; kind: ActorKind; role: string }> = [
  { name: 'Professor', kind: 'person', role: 'Registra frequência e lança notas' },
  { name: 'Aluno', kind: 'person', role: 'Consulta notas e atividades' },
  { name: 'Cliente', kind: 'person', role: 'Solicita serviços ou realiza pedidos' },
  { name: 'Administrador', kind: 'person', role: 'Gerencia usuários e configurações' },
  { name: 'Serviço de Pagamento', kind: 'external_system', role: 'Processa pagamentos externos' },
];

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
  const [actorKind, setActorKind] = useState<ActorKind>('person');
  const [actorRole, setActorRole] = useState('');

  const [ucName, setUcName] = useState('');
  const [selectedActors, setSelectedActors] = useState<string[]>([]);
  const [selectedReqId, setSelectedReqId] = useState('');

  const [showRelations, setShowRelations] = useState(data.relationships.length > 0);
  const [relType, setRelType] = useState<UseCaseRelationType>('include');
  const [relSourceId, setRelSourceId] = useState('');
  const [relTargetId, setRelTargetId] = useState('');
  const [relCondition, setRelCondition] = useState('');

  const [feedback, setFeedback] = useState<string | null>(null);

  const loadExample = () => {
    const a1 = createId('act');
    const a2 = createId('act');
    const a3 = createId('act');
    const u1 = createId('uc');
    const u2 = createId('uc');
    const u3 = createId('uc');
    onChange({
      actors: [
        { id: a1, name: 'Usuário', actorKind: 'person', roleDescription: 'Perfil base autenticado' },
        { id: a2, name: 'Professor', actorKind: 'person', roleDescription: 'Gerencia turma e notas' },
        { id: a3, name: 'Administrador', actorKind: 'person', roleDescription: 'Gerencia cadastros' },
      ],
      useCases: [
        { id: u1, name: 'Registrar frequência', actorIds: [a2] },
        { id: u2, name: 'Validar matrícula', actorIds: [a2] },
        { id: u3, name: 'Gerenciar usuários', actorIds: [a3] },
      ],
      relationships: [
        { id: createId('r'), type: 'include', sourceId: u1, targetId: u2 },
        { id: createId('r'), type: 'generalization', sourceId: a2, targetId: a1 },
      ],
    });
    setShowRelations(true);
    setFeedback('Exemplo carregado! Veja a fronteira do sistema, os atores, a generalização e o «include».');
  };

  const addActor = (nameToUse?: string, kindToUse?: ActorKind, roleToUse?: string) => {
    const clean = (nameToUse ?? actorName).trim();
    if (!clean) return;
    if (data.actors.some((a) => a.name.toLowerCase() === clean.toLowerCase())) {
      setFeedback(`O ator "${clean}" já está cadastrado.`);
      return;
    }
    const newActor = {
      id: createId('act'),
      name: clean,
      actorKind: kindToUse ?? actorKind,
      roleDescription: (roleToUse ?? actorRole).trim() || undefined,
    };
    onChange({ ...data, actors: [...data.actors, newActor] });
    if (!nameToUse) {
      setActorName('');
      setActorRole('');
    }
    setSelectedActors((prev) => [...prev, newActor.id]);
    setFeedback(
      `Ator "${clean}": fica fora da fronteira do sistema e representa quem interage com o software.`,
    );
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
    if (data.useCases.some((u) => u.name.toLowerCase() === clean.toLowerCase())) {
      setFeedback(
        `A funcionalidade "${clean}" já existe. Não duplique casos de uso — associe diferentes atores ao mesmo caso.`,
      );
      return;
    }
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
    setFeedback(
      `Caso de uso "${clean}": conectado por linha contínua (associação) aos atores escolhidos.`,
    );
  };

  const addRelationship = () => {
    if (!relSourceId || !relTargetId || relSourceId === relTargetId) return;
    onChange({
      ...data,
      relationships: [
        ...data.relationships,
        {
          id: createId('ucrel'),
          type: relType,
          sourceId: relSourceId,
          targetId: relTargetId,
          condition: relType === 'extend' ? relCondition.trim() || undefined : undefined,
        },
      ],
    });
    setRelSourceId('');
    setRelTargetId('');
    setRelCondition('');
    setFeedback(
      relType === 'include'
        ? '«include»: o caso principal sempre executa o caso incluído (seta aponta para o caso incluído).'
        : relType === 'extend'
        ? '«extend»: comportamento opcional sob condição (seta aponta do caso de extensão para o caso base).'
        : 'Generalização: o ator especializado herda as interações do ator genérico (triângulo vazio).',
    );
  };

  return (
    <div className="grid gap-5 lg:grid-cols-12 items-start">
      {/* LADO ESQUERDO */}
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
            title="Quem pode fazer o quê? (Conceitos UML)"
            explanation="Atores ficam fora da caixa do sistema; funcionalidades (casos de uso com verbos no infinitivo) ficam dentro."
            concepts={USE_CASE_CONCEPTS}
          />

          <FeedbackBanner message={feedback} />

          {/* PASSO 1: ATORES */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-[#0F172A]">
              1. Quem irá interagir com seu sistema?
            </label>
            <div className="flex flex-wrap gap-1">
              {ACTOR_SUGGESTIONS.map((sug) => (
                <button
                  key={sug.name}
                  type="button"
                  onClick={() => addActor(sug.name, sug.kind, sug.role)}
                  className="rounded border border-[#CBD5E1] bg-[#F8FAFC] px-2 py-0.5 text-[11px] font-medium text-[#334155] hover:border-[#9E1B22] hover:text-[#9E1B22]"
                >
                  + {sug.name}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-3 gap-2">
              <input
                type="text"
                value={actorName}
                onChange={(e) => setActorName(e.target.value)}
                placeholder="Nome do ator"
                className="col-span-2 rounded border border-[#CBD5E1] px-2.5 py-1.5 text-xs focus:border-[#9E1B22] focus:outline-none"
              />
              <select
                value={actorKind}
                onChange={(e) => setActorKind(e.target.value as ActorKind)}
                className="rounded border border-[#CBD5E1] bg-white px-2 py-1.5 text-xs"
              >
                <option value="person">Pessoa</option>
                <option value="organization">Organização</option>
                <option value="external_system">Sistema externo</option>
              </select>
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={actorRole}
                onChange={(e) => setActorRole(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addActor())}
                placeholder="Responsabilidade desse ator (ex.: Cadastra vagas)"
                className="flex-1 rounded border border-[#CBD5E1] px-2.5 py-1.5 text-xs focus:border-[#9E1B22] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => addActor()}
                className="inline-flex items-center gap-1 rounded bg-[#0F172A] px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
              >
                <Plus className="h-3.5 w-3.5" /> Ator
              </button>
            </div>

            {data.actors.length > 0 && (
              <ul className="space-y-1 pt-1">
                {data.actors.map((actor) => (
                  <li
                    key={actor.id}
                    className="flex items-center justify-between rounded border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-xs"
                  >
                    <div className="min-w-0 truncate">
                      <span className="font-semibold text-[#0F172A]">{actor.name}</span>
                      {actor.roleDescription && (
                        <span className="ml-1.5 text-[11px] text-[#64748B]">
                          — {actor.roleDescription}
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => removeActor(actor.id)}
                      className="text-slate-400 hover:text-red-600 p-0.5 shrink-0"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* PASSO 2: CASOS DE USO */}
          <div className="border-t border-[#E2E8F0] pt-3.5 space-y-2">
            <label className="block text-xs font-bold text-[#0F172A]">
              2. O que esse ator poderá fazer? (Use verbos: Cadastrar, Consultar...)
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
                placeholder="Ex.: Cadastrar aluno, Consultar frequência"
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
                <option value="">Vincular a requisito funcional (opcional)</option>
                {requirements.map((r) => (
                  <option key={r.id} value={r.id}>
                    [{r.code}] {r.title}
                  </option>
                ))}
              </select>
            )}

            {data.useCases.length > 0 && (
              <ul className="space-y-1 max-h-40 overflow-y-auto pt-1">
                {data.useCases.map((uc) => (
                  <li
                    key={uc.id}
                    className="flex items-center justify-between rounded border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1.5 text-xs"
                  >
                    <div className="min-w-0 truncate">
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

          {/* PASSO 3: INCLUDE / EXTEND / GENERALIZAÇÃO (OPCIONAL) */}
          <div className="border-t border-[#E2E8F0] pt-3">
            <button
              type="button"
              onClick={() => setShowRelations((v) => !v)}
              className="flex w-full items-center justify-between text-xs font-semibold text-[#334155] hover:text-[#0F172A]"
            >
              <span>3. Include, Extend e Generalização (opcional)</span>
              {showRelations ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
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
                  className="w-full rounded border border-[#CBD5E1] bg-white px-2 py-1.5 text-xs font-semibold"
                >
                  <option value="include">
                    Include — sempre executa outra funcionalidade (ex.: Realizar pedido → Calcular total)
                  </option>
                  <option value="extend">
                    Extend — opcional sob condição (ex.: Aplicar cupom → Finalizar compra)
                  </option>
                  <option value="generalization">
                    Generalização — ator especializado herda ações de ator genérico
                  </option>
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
                        <option value="">
                          {relType === 'include'
                            ? 'Caso principal...'
                            : relType === 'extend'
                            ? 'Caso de extensão...'
                            : 'Ator especializado...'}
                        </option>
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
                        <option value="">
                          {relType === 'include'
                            ? 'Caso incluído...'
                            : relType === 'extend'
                            ? 'Caso base...'
                            : 'Ator genérico...'}
                        </option>
                        {(relType === 'generalization' ? data.actors : data.useCases)
                          .filter((item) => item.id !== relSourceId)
                          .map((item) => (
                            <option key={item.id} value={item.id}>
                              {item.name}
                            </option>
                          ))}
                      </select>
                    </div>

                    {relType === 'extend' && (
                      <input
                        type="text"
                        value={relCondition}
                        onChange={(e) => setRelCondition(e.target.value)}
                        placeholder="Condição para ocorrer (ex.: se informar cupom)"
                        className="w-full rounded border border-[#CBD5E1] px-2.5 py-1.5 text-xs"
                      />
                    )}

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
                            <span className="font-mono text-[#9E1B22]">
                              «{rel.type}»{rel.condition ? ` [${rel.condition}]` : ''}
                            </span>{' '}
                            → <strong>{tgt}</strong>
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
            <ArrowLeft className="h-3.5 w-3.5" /> Contexto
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

      {/* LADO DIREITO */}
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
