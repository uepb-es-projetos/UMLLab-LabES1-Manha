import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Pencil, Plus, Trash2, Check, X } from 'lucide-react';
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

const ACTOR_SUGGESTIONS = ['Professor', 'Aluno', 'Cliente', 'Funcionário', 'Administrador'];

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
  const [editingActorId, setEditingActorId] = useState<string | null>(null);
  const [editingActorName, setEditingActorName] = useState('');

  const [ucName, setUcName] = useState('');
  const [selectedActors, setSelectedActors] = useState<string[]>([]);
  const [selectedReqId, setSelectedReqId] = useState('');
  const [editingUcId, setEditingUcId] = useState<string | null>(null);
  const [editingUcName, setEditingUcName] = useState('');

  const [relType, setRelType] = useState<UseCaseRelationType>('include');
  const [relSourceId, setRelSourceId] = useState('');
  const [relTargetId, setRelTargetId] = useState('');

  const [feedback, setFeedback] = useState<string | null>(null);

  const addActor = (nameToUse?: string) => {
    const clean = (nameToUse ?? actorName).trim();
    if (!clean) return;
    if (data.actors.some((a) => a.name.toLowerCase() === clean.toLowerCase())) {
      setFeedback(`O ator "${clean}" já está cadastrado.`);
      return;
    }
    const newActor = { id: createId('act'), name: clean };
    onChange({ ...data, actors: [...data.actors, newActor] });
    if (!nameToUse) setActorName('');
    setFeedback(
      `Ator "${clean}": representa uma pessoa, organização ou sistema externo que interage com o seu software.`,
    );
  };

  const saveEditActor = (id: string) => {
    if (!editingActorName.trim()) return;
    onChange({
      ...data,
      actors: data.actors.map((a) => (a.id === id ? { ...a, name: editingActorName.trim() } : a)),
    });
    setEditingActorId(null);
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
    const newUc = {
      id: createId('uc'),
      name: clean,
      actorIds: selectedActors,
      requirementId: selectedReqId || undefined,
    };
    onChange({ ...data, useCases: [...data.useCases, newUc] });
    setUcName('');
    setSelectedReqId('');
    setFeedback(
      `Caso de uso "${clean}": representa uma funcionalidade ou objetivo que o sistema entrega para os atores associados.`,
    );
  };

  const saveEditUc = (id: string) => {
    if (!editingUcName.trim()) return;
    onChange({
      ...data,
      useCases: data.useCases.map((u) => (u.id === id ? { ...u, name: editingUcName.trim() } : u)),
    });
    setEditingUcId(null);
  };

  const removeUseCase = (id: string) => {
    onChange({
      ...data,
      useCases: data.useCases.filter((u) => u.id !== id),
      relationships: data.relationships.filter((r) => r.sourceId !== id && r.targetId !== id),
    });
  };

  const addRelationship = () => {
    if (!relSourceId || !relTargetId || relSourceId === relTargetId) return;
    const newRel = {
      id: createId('ucrel'),
      type: relType,
      sourceId: relSourceId,
      targetId: relTargetId,
    };
    onChange({ ...data, relationships: [...data.relationships, newRel] });
    setRelSourceId('');
    setRelTargetId('');

    if (relType === 'include') {
      setFeedback(
        'Relacionamento «include»: indica que o caso de uso de origem sempre executa o caso de uso incluído como parte obrigatória do seu comportamento.',
      );
    } else if (relType === 'extend') {
      setFeedback(
        'Relacionamento «extend»: indica um comportamento adicional opcional que ocorre apenas em determinadas condições.',
      );
    } else {
      setFeedback(
        'Generalização de ator: o ator especializado herda todas as interações e casos de uso do ator geral.',
      );
    }
  };

  return (
    <div className="grid gap-5 lg:grid-cols-12 items-start">
      {/* LADO ESQUERDO — CONSTRUTOR GUIADO */}
      <div className="lg:col-span-5 space-y-4">
        <div className="rounded-lg border border-slate-200 bg-white p-4 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#0F172A]">
              LAB 01 — Quem usa o sistema e o que ele faz?
            </h2>
          </div>

          <PedagogicalBox
            title="O que vamos modelar agora"
            explanation="O Diagrama de Casos de Uso mostra quem interage com o sistema (atores) e quais funcionalidades principais o sistema oferece (casos de uso), dentro da fronteira do software."
            example="Professor registra frequência e lança notas; Administrador cadastra professores e gerencia usuários."
          />

          <FeedbackBanner message={feedback} />

          {/* Pergunta 1: Atores */}
          <div className="border-t border-slate-200 pt-3.5 space-y-2.5">
            <h3 className="text-xs font-bold text-slate-900">
              1. Quem utilizará seu sistema? (Atores)
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {ACTOR_SUGGESTIONS.map((sug) => (
                <button
                  key={sug}
                  type="button"
                  onClick={() => addActor(sug)}
                  className="rounded border border-slate-300 bg-slate-50 px-2 py-1 text-[11px] font-medium text-slate-700 hover:border-[#9E1B22] hover:text-[#9E1B22]"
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
                placeholder="Nome do ator (ex.: Bibliotecário)"
                className="flex-1 rounded border border-slate-300 px-2.5 py-1.5 text-xs focus:border-[#9E1B22] focus:outline-none"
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
              <ul className="space-y-1">
                {data.actors.map((actor) => (
                  <li
                    key={actor.id}
                    className="flex items-center justify-between rounded border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs"
                  >
                    {editingActorId === actor.id ? (
                      <div className="flex flex-1 items-center gap-1.5 mr-2">
                        <input
                          type="text"
                          value={editingActorName}
                          onChange={(e) => setEditingActorName(e.target.value)}
                          className="flex-1 rounded border border-slate-300 bg-white px-2 py-0.5 text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => saveEditActor(actor.id)}
                          className="text-emerald-700 p-0.5"
                          aria-label="Salvar ator"
                        >
                          <Check className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingActorId(null)}
                          className="text-slate-500 p-0.5"
                          aria-label="Cancelar edição"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ) : (
                      <span className="font-semibold text-slate-800">{actor.name}</span>
                    )}
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingActorId(actor.id);
                          setEditingActorName(actor.name);
                        }}
                        className="text-slate-400 hover:text-slate-700 p-1"
                        aria-label={`Editar ${actor.name}`}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeActor(actor.id)}
                        className="text-slate-400 hover:text-red-600 p-1"
                        aria-label={`Remover ${actor.name}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Pergunta 2: Casos de Uso */}
          <div className="border-t border-slate-200 pt-3.5 space-y-2.5">
            <h3 className="text-xs font-bold text-slate-900">
              2. O que cada usuário poderá fazer? (Funcionalidades / Casos de Uso)
            </h3>
            <input
              type="text"
              value={ucName}
              onChange={(e) => setUcName(e.target.value)}
              placeholder="Ex.: Registrar frequência"
              className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-xs focus:border-[#9E1B22] focus:outline-none"
            />

            {data.actors.length > 0 && (
              <div>
                <span className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Quais atores executam esta funcionalidade?
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {data.actors.map((actor) => {
                    const checked = selectedActors.includes(actor.id);
                    return (
                      <button
                        key={actor.id}
                        type="button"
                        onClick={() => toggleActorSelection(actor.id)}
                        className={`rounded border px-2.5 py-1 text-[11px] font-semibold transition ${
                          checked
                            ? 'border-[#9E1B22] bg-[#FEF2F2] text-[#9E1B22]'
                            : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {actor.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {requirements.length > 0 && (
              <select
                value={selectedReqId}
                onChange={(e) => setSelectedReqId(e.target.value)}
                className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
              >
                <option value="">Vincular a Requisito / História de Usuário (opcional)</option>
                {requirements.map((r) => (
                  <option key={r.id} value={r.id}>
                    [{r.code}] {r.title}
                  </option>
                ))}
              </select>
            )}

            <button
              type="button"
              onClick={addUseCase}
              className="w-full inline-flex items-center justify-center gap-1.5 rounded bg-[#9E1B22] px-3 py-2 text-xs font-semibold text-white hover:bg-[#7E1218]"
            >
              <Plus className="h-3.5 w-3.5" /> Adicionar Caso de Uso
            </button>

            {data.useCases.length > 0 && (
              <ul className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                {data.useCases.map((uc) => (
                  <li
                    key={uc.id}
                    className="rounded border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      {editingUcId === uc.id ? (
                        <div className="flex flex-1 items-center gap-1">
                          <input
                            type="text"
                            value={editingUcName}
                            onChange={(e) => setEditingUcName(e.target.value)}
                            className="flex-1 rounded border border-slate-300 bg-white px-2 py-0.5 text-xs"
                          />
                          <button
                            type="button"
                            onClick={() => saveEditUc(uc.id)}
                            className="text-emerald-700 p-0.5"
                          >
                            <Check className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ) : (
                        <span className="font-semibold text-slate-900">{uc.name}</span>
                      )}
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingUcId(uc.id);
                            setEditingUcName(uc.name);
                          }}
                          className="text-slate-400 hover:text-slate-700 p-0.5"
                          aria-label={`Editar ${uc.name}`}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeUseCase(uc.id)}
                          className="text-slate-400 hover:text-red-600 p-0.5"
                          aria-label={`Remover ${uc.name}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                    <div className="mt-1 text-[11px] text-slate-600">
                      Atores:{' '}
                      {uc.actorIds.length > 0
                        ? uc.actorIds
                            .map((aid) => data.actors.find((a) => a.id === aid)?.name)
                            .filter(Boolean)
                            .join(', ')
                        : 'Nenhum associado'}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Pergunta 3: Relacionamentos (Opcional) */}
          <div className="border-t border-slate-200 pt-3.5 space-y-2.5">
            <h3 className="text-xs font-bold text-slate-900">
              3. Relacionamentos (Use apenas se fizer sentido no projeto)
            </h3>
            <select
              value={relType}
              onChange={(e) => {
                setRelType(e.target.value as UseCaseRelationType);
                setRelSourceId('');
                setRelTargetId('');
              }}
              className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold"
            >
              <option value="include">
                Include — Uma funcionalidade sempre executa outra obrigatoriamente?
              </option>
              <option value="extend">
                Extend — Existe um comportamento adicional apenas sob condição?
              </option>
              <option value="generalization">
                Generalização — Um ator especializado herda ações de outro ator?
              </option>
            </select>

            <div className="grid grid-cols-2 gap-2">
              <select
                value={relSourceId}
                onChange={(e) => setRelSourceId(e.target.value)}
                className="rounded border border-slate-300 bg-white px-2 py-1.5 text-xs"
              >
                <option value="">
                  {relType === 'generalization' ? 'Ator especializado' : 'Caso de uso origem'}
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
                className="rounded border border-slate-300 bg-white px-2 py-1.5 text-xs"
              >
                <option value="">
                  {relType === 'generalization' ? 'Ator geral' : 'Caso de uso destino'}
                </option>
                {(relType === 'generalization' ? data.actors : data.useCases).map((item) => (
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
              className="w-full inline-flex items-center justify-center gap-1 rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-50"
            >
              <Plus className="h-3.5 w-3.5" /> Adicionar Relacionamento
            </button>

            {data.relationships.length > 0 && (
              <ul className="space-y-1">
                {data.relationships.map((rel) => {
                  const list = rel.type === 'generalization' ? data.actors : data.useCases;
                  const src = list.find((i) => i.id === rel.sourceId)?.name ?? '?';
                  const tgt = list.find((i) => i.id === rel.targetId)?.name ?? '?';
                  return (
                    <li
                      key={rel.id}
                      className="flex items-center justify-between rounded border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px]"
                    >
                      <span>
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
                        className="text-slate-400 hover:text-red-600 p-0.5"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>

        <div className="flex justify-between gap-2">
          <button
            type="button"
            onClick={onPrev}
            className="inline-flex items-center gap-1.5 rounded border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Identificação
          </button>
          <button
            type="button"
            onClick={onNext}
            className="inline-flex items-center gap-1.5 rounded bg-[#9E1B22] px-4 py-2 text-xs font-bold text-white hover:bg-[#7E1218]"
          >
            Avançar para LAB 02 <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* LADO DIREITO — DIAGRAMA EM TEMPO REAL */}
      <div className="lg:col-span-7">
        <DiagramViewport
          title="Diagrama de Casos de Uso"
          subtitle={`Fronteira do sistema: ${projectName || 'Projeto'}`}
          issues={issues}
        >
          <UseCaseSvg projectName={projectName} data={data} />
        </DiagramViewport>
      </div>
    </div>
  );
};
