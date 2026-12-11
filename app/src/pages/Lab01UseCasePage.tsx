import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Pencil, Plus, Trash2, X } from 'lucide-react';
import { DiagramViewport } from '../components/DiagramViewport';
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

const ACTOR_SUGGESTIONS = ['Professor', 'Aluno', 'Cliente', 'Administrador', 'Empresa'];

export const Lab01UseCasePage: React.FC<Lab01UseCasePageProps> = ({
  projectName,
  data,
  requirements,
  issues,
  onChange,
  onPrev,
  onNext,
}) => {
  const isVagaCerta = projectName.toLowerCase().includes('vagacerta');
  const actorSuggestions = isVagaCerta
    ? ['Representante da empresa', 'Administrador', ...ACTOR_SUGGESTIONS.filter((a) => a !== 'Empresa')]
    : ACTOR_SUGGESTIONS;
  const functionalReqs = requirements.filter((r) => r.kind === 'RF');
  const vagaCertaUseCaseSuggestions = [
    'Cadastrar vaga',
    'Avaliar vaga',
    'Consultar resultado da avaliação',
    'Consultar sugestões de melhoria',
    'Reavaliar vaga',
    'Consultar histórico',
  ];
  const [activePart, setActivePart] = useState<1 | 2 | 3>(1);
  const [actorName, setActorName] = useState('');
  const [ucName, setUcName] = useState('');
  const [selectedActors, setSelectedActors] = useState<string[]>([]);

  const [relType, setRelType] = useState<UseCaseRelationType>('include');
  const [relSourceId, setRelSourceId] = useState('');
  const [relTargetId, setRelTargetId] = useState('');
  const [relCondition, setRelCondition] = useState('');
  const [editingRelId, setEditingRelId] = useState<string | null>(null);
  const [editingActorId, setEditingActorId] = useState<string | null>(null);
  const [editingActorName, setEditingActorName] = useState('');
  const [editingUcId, setEditingUcId] = useState<string | null>(null);
  const [editingUcName, setEditingUcName] = useState('');

  const loadExample = () => {
    const a1 = createId('act');
    const a2 = createId('act');
    const u1 = createId('uc');
    const u2 = createId('uc');
    const u3 = createId('uc');
    onChange({
      actors: [
        { id: a1, name: 'Professor', actorKind: 'person' },
        { id: a2, name: 'Administrador', actorKind: 'person' },
      ],
      useCases: [
        { id: u1, name: 'Registrar frequência', actorIds: [a1] },
        { id: u2, name: 'Validar matrícula', actorIds: [a1] },
        { id: u3, name: 'Gerenciar usuários', actorIds: [a2] },
      ],
      relationships: [{ id: createId('r'), type: 'include', sourceId: u1, targetId: u2 }],
    });
  };

  const addActor = (nameToUse?: string) => {
    const clean = (nameToUse ?? actorName).trim();
    if (!clean) return;
    if (data.actors.some((a) => a.name.toLowerCase() === clean.toLowerCase())) return;
    const newActor = { id: createId('act'), name: clean, actorKind: 'person' as const };
    onChange({ ...data, actors: [...data.actors, newActor] });
    if (!nameToUse) setActorName('');
    setSelectedActors((prev) => [...prev, newActor.id]);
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

  const toggleActor = (id: string) => {
    setSelectedActors((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const addUseCase = (nameOverride?: string, requirementId?: string) => {
    const clean = (nameOverride ?? ucName).trim();
    if (!clean) return;
    if (data.useCases.some((u) => u.name.toLowerCase() === clean.toLowerCase())) return;
    const actorsToLink =
      selectedActors.length > 0 ? selectedActors : data.actors.slice(0, 1).map((a) => a.id);
    onChange({
      ...data,
      useCases: [
        ...data.useCases,
        { id: createId('uc'), name: clean, actorIds: actorsToLink, requirementId },
      ],
    });
    if (!nameOverride) setUcName('');
  };

  const addRelationship = () => {
    if (!relSourceId || !relTargetId || relSourceId === relTargetId) return;
    const payload = {
      type: relType,
      sourceId: relSourceId,
      targetId: relTargetId,
      condition: relType === 'extend' ? relCondition.trim() || undefined : undefined,
    };
    if (editingRelId) {
      onChange({
        ...data,
        relationships: data.relationships.map((r) =>
          r.id === editingRelId ? { ...r, ...payload } : r,
        ),
      });
      setEditingRelId(null);
    } else {
      onChange({
        ...data,
        relationships: [
          ...data.relationships,
          { id: createId('ucrel'), ...payload },
        ],
      });
    }
    setRelSourceId('');
    setRelTargetId('');
    setRelCondition('');
  };

  const startEditRelationship = (relId: string) => {
    const found = data.relationships.find((r) => r.id === relId);
    if (!found) return;
    setEditingRelId(found.id);
    setRelType(found.type);
    setRelSourceId(found.sourceId);
    setRelTargetId(found.targetId);
    setRelCondition(found.condition ?? '');
  };

  const cancelEditRelationship = () => {
    setEditingRelId(null);
    setRelSourceId('');
    setRelTargetId('');
    setRelCondition('');
  };

  return (
    <div className="grid gap-5 lg:grid-cols-12 items-start">
      {/* LADO ESQUERDO — PASSO A PASSO LIMPO */}
      <div className="lg:col-span-5 space-y-3">
        <div className="rounded border border-[#E2E8F0] bg-white p-4 space-y-3">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-2.5">
            <h2 className="text-sm font-bold text-[#0F172A]">1. Casos de Uso</h2>
            <button
              type="button"
              onClick={loadExample}
              className="text-xs font-semibold text-[#9E1B22] hover:underline"
            >
              Ver exemplo pronto
            </button>
          </div>

          {/* Seletor de 3 etapas limpas */}
          <div className="grid grid-cols-3 gap-1 rounded bg-[#F8FAFC] p-1 border border-[#E2E8F0] text-[11px] font-semibold">
            <button
              type="button"
              onClick={() => setActivePart(1)}
              className={`rounded py-1.5 ${
                activePart === 1 ? 'bg-white text-[#9E1B22] shadow-sm' : 'text-[#64748B]'
              }`}
            >
              1. Quem usa ({data.actors.length})
            </button>
            <button
              type="button"
              onClick={() => setActivePart(2)}
              className={`rounded py-1.5 ${
                activePart === 2 ? 'bg-white text-[#9E1B22] shadow-sm' : 'text-[#64748B]'
              }`}
            >
              2. O que faz ({data.useCases.length})
            </button>
            <button
              type="button"
              onClick={() => setActivePart(3)}
              className={`rounded py-1.5 ${
                activePart === 3 ? 'bg-white text-[#9E1B22] shadow-sm' : 'text-[#64748B]'
              }`}
            >
              3. Ligações ({data.relationships.length})
            </button>
          </div>

          {/* ETAPA 1: ATORES */}
          {activePart === 1 && (
            <div className="space-y-3 pt-1">
              <p className="text-xs text-[#475569]">
                Adicione as pessoas ou sistemas externos que usam o <strong>{projectName || 'sistema'}</strong>.
              </p>

              <div className="flex flex-wrap gap-1.5">
                {actorSuggestions.map((sug) => (
                  <button
                    key={sug}
                    type="button"
                    onClick={() => addActor(sug)}
                    className="rounded border border-[#CBD5E1] bg-[#F8FAFC] px-2.5 py-1 text-xs font-medium text-[#334155] hover:border-[#9E1B22] hover:text-[#9E1B22]"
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
                  placeholder="Digite outro ator..."
                  className="flex-1 rounded border border-[#CBD5E1] px-3 py-2 text-xs focus:border-[#9E1B22] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => addActor()}
                  className="inline-flex items-center gap-1 rounded bg-[#0F172A] px-3.5 py-2 text-xs font-semibold text-white"
                >
                  <Plus className="h-3.5 w-3.5" /> Adicionar
                </button>
              </div>

              {data.actors.length > 0 && (
                <ul className="space-y-1.5 pt-1">
                  {data.actors.map((a) => (
                    <li
                      key={a.id}
                      className="flex items-center justify-between gap-2 rounded border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-xs font-semibold"
                    >
                      {editingActorId === a.id ? (
                        <>
                          <input
                            type="text"
                            value={editingActorName}
                            onChange={(e) => setEditingActorName(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' && editingActorName.trim()) {
                                e.preventDefault();
                                onChange({
                                  ...data,
                                  actors: data.actors.map((item) =>
                                    item.id === a.id
                                      ? { ...item, name: editingActorName.trim() }
                                      : item,
                                  ),
                                });
                                setEditingActorId(null);
                              }
                            }}
                            className="flex-1 bg-white rounded border border-[#CBD5E1] px-2 py-0.5 text-xs font-medium"
                            autoFocus
                          />
                          <button
                            type="button"
                            onClick={() => {
                              if (editingActorName.trim()) {
                                onChange({
                                  ...data,
                                  actors: data.actors.map((item) =>
                                    item.id === a.id
                                      ? { ...item, name: editingActorName.trim() }
                                      : item,
                                  ),
                                });
                              }
                              setEditingActorId(null);
                            }}
                            className="text-emerald-700"
                            title="Salvar"
                          >
                            <Check className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingActorId(null)}
                            className="text-slate-400"
                            title="Cancelar"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </>
                      ) : (
                        <>
                          <span>{a.name}</span>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingActorId(a.id);
                                setEditingActorName(a.name);
                              }}
                              className="text-slate-400 hover:text-[#0F172A]"
                              title="Editar ator"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => removeActor(a.id)}
                              className="text-slate-400 hover:text-red-600"
                              title="Excluir ator"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </>
                      )}
                    </li>
                  ))}
                </ul>
              )}

              <button
                type="button"
                onClick={() => setActivePart(2)}
                className="w-full rounded bg-[#9E1B22] py-2 text-xs font-bold text-white hover:bg-[#7E1218]"
              >
                Avançar para &ldquo;O que faz&rdquo; →
              </button>
            </div>
          )}

          {/* ETAPA 2: FUNCIONALIDADES */}
          {activePart === 2 && (
            <div className="space-y-3 pt-1">
              <p className="text-xs text-[#475569]">
                <strong>Funcionalidades do sistema (Casos de Uso):</strong> marque quem usa e digite o que o sistema faz (ex.: Cadastrar usuário, Consultar dados, Solicitar serviço).
              </p>

              {data.actors.length === 0 ? (
                <p className="text-xs text-[#9E1B22]">
                  Adicione pelo menos 1 ator na aba &ldquo;1. Quem usa&rdquo; primeiro.
                </p>
              ) : (
                <>
                  <div className="flex flex-wrap gap-1.5">
                    {data.actors.map((a) => {
                      const active = selectedActors.includes(a.id);
                      return (
                        <button
                          key={a.id}
                          type="button"
                          onClick={() => toggleActor(a.id)}
                          className={`rounded border px-2.5 py-1 text-xs font-semibold ${
                            active
                              ? 'border-[#9E1B22] bg-[#FEF2F2] text-[#9E1B22]'
                              : 'border-[#CBD5E1] bg-white text-[#475569]'
                          }`}
                        >
                          {active ? '✓ ' : ''}
                          {a.name}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={ucName}
                      onChange={(e) => setUcName(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addUseCase())}
                      placeholder="Ex.: Cadastrar vaga, Consultar notas"
                      className="flex-1 rounded border border-[#CBD5E1] px-3 py-2 text-xs focus:border-[#9E1B22] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => addUseCase()}
                      className="inline-flex items-center gap-1 rounded bg-[#9E1B22] px-3.5 py-2 text-xs font-semibold text-white"
                    >
                      <Plus className="h-3.5 w-3.5" /> Adicionar
                    </button>
                  </div>

                  {isVagaCerta && (
                    <div className="rounded border border-[#E2E8F0] bg-[#F8FAFC] p-2.5 space-y-1.5">
                      <p className="text-[11px] font-bold text-[#0F172A]">
                        Sugestão inicial (VagaCerta) — clique para adicionar ao diagrama:
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {vagaCertaUseCaseSuggestions.map((sug) => (
                          <button
                            key={sug}
                            type="button"
                            onClick={() => addUseCase(sug)}
                            className="rounded border border-[#CBD5E1] bg-white px-2 py-1 text-[11px] font-medium text-[#334155] hover:border-[#9E1B22] hover:text-[#9E1B22]"
                          >
                            + {sug}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {functionalReqs.length > 0 && (
                    <div className="rounded border border-[#E2E8F0] bg-[#F8FAFC] p-2.5 space-y-1.5">
                      <p className="text-[11px] text-[#475569]">
                        <strong className="text-[#0F172A]">Candidatos dos requisitos:</strong> nem todo requisito precisa virar um caso de uso independente (alguns são regras internas).
                      </p>
                      <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto">
                        {functionalReqs.map((req) => (
                          <button
                            key={req.id}
                            type="button"
                            onClick={() => addUseCase(req.title, req.id)}
                            className="rounded border border-[#CBD5E1] bg-white px-2 py-0.5 text-[11px] text-[#334155] hover:border-[#9E1B22] hover:text-[#9E1B22]"
                          >
                            + {req.code}: {req.title}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}

              {data.useCases.length > 0 && (
                <ul className="space-y-1.5 max-h-48 overflow-y-auto pt-1">
                  {data.useCases.map((uc) => (
                    <li
                      key={uc.id}
                      className="flex items-center justify-between gap-2 rounded border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-xs"
                    >
                      {editingUcId === uc.id ? (
                        <>
                          <input
                            type="text"
                            value={editingUcName}
                            onChange={(e) => setEditingUcName(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' && editingUcName.trim()) {
                                e.preventDefault();
                                onChange({
                                  ...data,
                                  useCases: data.useCases.map((u) =>
                                    u.id === uc.id ? { ...u, name: editingUcName.trim() } : u,
                                  ),
                                });
                                setEditingUcId(null);
                              }
                            }}
                            className="flex-1 bg-white rounded border border-[#CBD5E1] px-2 py-0.5 text-xs font-medium"
                            autoFocus
                          />
                          <button
                            type="button"
                            onClick={() => {
                              if (editingUcName.trim()) {
                                onChange({
                                  ...data,
                                  useCases: data.useCases.map((u) =>
                                    u.id === uc.id ? { ...u, name: editingUcName.trim() } : u,
                                  ),
                                });
                              }
                              setEditingUcId(null);
                            }}
                            className="text-emerald-700"
                            title="Salvar"
                          >
                            <Check className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingUcId(null)}
                            className="text-slate-400"
                            title="Cancelar"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </>
                      ) : (
                        <>
                          <span className="truncate">
                            <strong>{uc.name}</strong>{' '}
                            <span className="text-[#64748B]">
                              (
                              {uc.actorIds
                                .map((aid) => data.actors.find((a) => a.id === aid)?.name)
                                .filter(Boolean)
                                .join(', ')}
                              )
                            </span>
                          </span>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingUcId(uc.id);
                                setEditingUcName(uc.name);
                              }}
                              className="text-slate-400 hover:text-[#0F172A]"
                              title="Editar caso de uso"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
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
                              className="text-slate-400 hover:text-red-600"
                              title="Excluir caso de uso"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {/* ETAPA 3: INCLUDE / EXTEND / GENERALIZAÇÃO */}
          {activePart === 3 && (
            <div className="space-y-3 pt-1">
              <p className="text-xs text-[#475569]">
                Opcional: conecte funcionalidades que dependem uma da outra.
              </p>
              <div className="rounded border border-[#E2E8F0] bg-[#F8FAFC] p-2.5 text-[11px] text-[#334155] space-y-1">
                <p><strong>Include:</strong> comportamento obrigatório reutilizado (seta aponta para o caso incluído).</p>
                <p><strong>Extend:</strong> comportamento adicional sob condição (seta aponta para o caso base).</p>
                <p><strong>Generalização:</strong> ator especializado herda interações (triângulo aponta para o ator genérico).</p>
              </div>

              <select
                value={relType}
                onChange={(e) => {
                  const next = e.target.value as UseCaseRelationType;
                  if ((next === 'generalization') !== (relType === 'generalization')) {
                    setRelSourceId('');
                    setRelTargetId('');
                  }
                  setRelType(next);
                }}
                className="w-full rounded border border-[#CBD5E1] bg-white px-2.5 py-2 text-xs font-semibold"
              >
                <option value="include">Include — A sempre executa B</option>
                <option value="extend">Extend — A é opcional em B</option>
                <option value="generalization">Generalização — Ator A herda de Ator B</option>
              </select>

              {(relType === 'generalization' ? data.actors.length < 2 : data.useCases.length < 2) ? (
                <p className="text-xs text-[#64748B]">
                  Cadastre pelo menos 2 itens antes de conectar.
                </p>
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={relSourceId}
                      onChange={(e) => setRelSourceId(e.target.value)}
                      className="rounded border border-[#CBD5E1] bg-white px-2 py-2 text-xs"
                    >
                      <option value="">Origem...</option>
                      {(relType === 'generalization' ? data.actors : data.useCases).map((i) => (
                        <option key={i.id} value={i.id}>
                          {i.name}
                        </option>
                      ))}
                    </select>
                    <select
                      value={relTargetId}
                      onChange={(e) => setRelTargetId(e.target.value)}
                      className="rounded border border-[#CBD5E1] bg-white px-2 py-2 text-xs"
                    >
                      <option value="">Destino...</option>
                      {(relType === 'generalization' ? data.actors : data.useCases)
                        .filter((i) => i.id !== relSourceId)
                        .map((i) => (
                          <option key={i.id} value={i.id}>
                            {i.name}
                          </option>
                        ))}
                    </select>
                  </div>

                  {relType === 'extend' && (
                    <input
                      type="text"
                      value={relCondition}
                      onChange={(e) => setRelCondition(e.target.value)}
                      placeholder="Condição (ex.: se tiver cupom)"
                      className="w-full rounded border border-[#CBD5E1] px-2.5 py-1.5 text-xs"
                    />
                  )}

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={addRelationship}
                      disabled={!relSourceId || !relTargetId}
                      className="flex-1 rounded bg-[#0F172A] py-2 text-xs font-semibold text-white disabled:opacity-40"
                    >
                      {editingRelId ? 'Salvar alteração' : '+ Conectar'}
                    </button>
                    {editingRelId && (
                      <button
                        type="button"
                        onClick={cancelEditRelationship}
                        className="rounded border border-[#CBD5E1] bg-white px-3 py-2 text-xs font-semibold text-[#475569]"
                      >
                        Cancelar
                      </button>
                    )}
                  </div>
                </>
              )}

              {data.relationships.length > 0 && (
                <ul className="space-y-1">
                  {data.relationships.map((rel) => {
                    const list = rel.type === 'generalization' ? data.actors : data.useCases;
                    const s = list.find((i) => i.id === rel.sourceId)?.name ?? '?';
                    const t = list.find((i) => i.id === rel.targetId)?.name ?? '?';
                    return (
                      <li
                        key={rel.id}
                        className={`flex items-center justify-between gap-2 rounded border px-2.5 py-1 text-xs ${
                          editingRelId === rel.id
                            ? 'border-[#9E1B22] bg-[#FEF2F2]'
                            : 'border-[#E2E8F0] bg-[#F8FAFC]'
                        }`}
                      >
                        <span className="truncate">
                          {s} → <strong className="text-[#9E1B22]">«{rel.type}»</strong> → {t}
                        </span>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => startEditRelationship(rel.id)}
                            className="text-slate-400 hover:text-[#0F172A]"
                            title="Editar ligação"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (editingRelId === rel.id) cancelEditRelationship();
                              onChange({
                                ...data,
                                relationships: data.relationships.filter((r) => r.id !== rel.id),
                              });
                            }}
                            className="text-slate-400 hover:text-red-600"
                            title="Excluir ligação"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          )}
        </div>

        <div className="rounded border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-[11px] text-[#475569]">
          <strong className="text-[#0F172A]">Verificação:</strong> Os atores estão fora da fronteira? As funcionalidades iniciam por verbos? Os relacionamentos estão corretos?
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
            Próximo: Priorização MVP <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* LADO DIREITO — DIAGRAMA */}
      <div className="lg:col-span-7">
        <DiagramViewport
          title="Diagrama de Casos de Uso"
          subtitle={projectName || 'Sistema'}
          issues={issues}
        >
          <UseCaseSvg projectName={projectName} data={data} />
        </DiagramViewport>
      </div>
    </div>
  );
};
