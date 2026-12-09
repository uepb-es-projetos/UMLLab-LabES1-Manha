import React, { useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Plus, Trash2 } from 'lucide-react';
import { DiagramViewport } from '../components/DiagramViewport';
import { FeedbackBanner, PedagogicalBox } from '../components/PedagogicalBox';
import { SequenceSvg } from '../diagrams/SequenceSvg';
import { createId } from '../storage/labStorage';
import type {
  SequenceLabData,
  SequenceMessageType,
  SequenceParticipantKind,
  UmlClassItem,
  UseCaseActor,
  ValidationIssue,
} from '../types/uml';

interface Lab04SequencePageProps {
  data: SequenceLabData;
  defaultFeatureName: string;
  actors: UseCaseActor[];
  classes: UmlClassItem[];
  issues: ValidationIssue[];
  onChange: (next: SequenceLabData) => void;
  onPrev: () => void;
  onNext: () => void;
}

export const Lab04SequencePage: React.FC<Lab04SequencePageProps> = ({
  data,
  defaultFeatureName,
  actors,
  classes,
  issues,
  onChange,
  onPrev,
  onNext,
}) => {
  const [pName, setPName] = useState('');
  const [pKind, setPKind] = useState<SequenceParticipantKind>('control');

  const [fromId, setFromId] = useState('');
  const [toId, setToId] = useState('');
  const [msgLabel, setMsgLabel] = useState('');
  const [msgType, setMsgType] = useState<SequenceMessageType>('sync');
  const [feedback, setFeedback] = useState<string | null>(null);

  const featureName = data.featureName || defaultFeatureName;

  const generateStarterFlow = () => {
    const actorName = actors[0]?.name || 'Usuário';
    const actionLabel = featureName || 'executar funcionalidade';
    const p1 = createId('seqp');
    const p2 = createId('seqp');
    const p3 = createId('seqp');
    const p4 = createId('seqp');

    onChange({
      ...data,
      featureName: actionLabel,
      participants: [
        { id: p1, name: actorName, kind: 'actor' },
        { id: p2, name: 'Interface Web', kind: 'boundary' },
        { id: p3, name: 'API / Controlador', kind: 'control' },
        { id: p4, name: 'Banco de Dados', kind: 'database' },
      ],
      messages: [
        { id: createId('m'), fromId: p1, toId: p2, label: actionLabel, type: 'sync' },
        { id: createId('m'), fromId: p2, toId: p3, label: 'enviarDados()', type: 'sync' },
        { id: createId('m'), fromId: p3, toId: p4, label: 'salvarRegistro()', type: 'sync' },
        { id: createId('m'), fromId: p4, toId: p3, label: 'confirmarSalvamento', type: 'return' },
        { id: createId('m'), fromId: p3, toId: p2, label: 'retornarResultado()', type: 'return' },
        { id: createId('m'), fromId: p2, toId: p1, label: 'exibirConfirmacao', type: 'return' },
      ],
    });
    setFeedback('Fluxo base gerado! Adapte os participantes e mensagens conforme o C4 Model da sua equipe.');
  };

  const addParticipant = (nameOverride?: string, kindOverride?: SequenceParticipantKind) => {
    const clean = (nameOverride ?? pName).trim();
    if (!clean) return;
    if (data.participants.some((p) => p.name.toLowerCase() === clean.toLowerCase())) return;
    onChange({
      ...data,
      featureName,
      participants: [...data.participants, { id: createId('seqp'), name: clean, kind: kindOverride ?? pKind }],
    });
    if (!nameOverride) setPName('');
  };

  const addMessage = () => {
    if (!fromId || !toId || !msgLabel.trim()) return;
    onChange({
      ...data,
      featureName,
      messages: [
        ...data.messages,
        { id: createId('seqm'), fromId, toId, label: msgLabel.trim(), type: msgType },
      ],
    });
    setMsgLabel('');
  };

  const moveMessage = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= data.messages.length) return;
    const copy = [...data.messages];
    const [item] = copy.splice(index, 1);
    copy.splice(target, 0, item);
    onChange({ ...data, messages: copy });
  };

  return (
    <div className="grid gap-5 lg:grid-cols-12 items-start">
      {/* LADO ESQUERDO */}
      <div className="lg:col-span-5 space-y-3.5">
        <div className="rounded border border-[#E2E8F0] bg-white p-4 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-[#0F172A]">
              4. Diagrama de Sequência
            </h2>
            <button
              type="button"
              onClick={generateStarterFlow}
              className="text-[11px] font-semibold text-[#9E1B22] hover:underline"
            >
              Gerar fluxo base
            </button>
          </div>

          <PedagogicalBox
            title="O que é este diagrama?"
            explanation="Mostra em ordem de cima para baixo quem envia mensagens para quem durante uma funcionalidade (ex.: Usuário → Tela → API → Banco de Dados), respeitando o C4 Model da equipe."
            example="Professor → Interface: registrar frequência → API → Banco → retorno até o Professor."
          />

          <FeedbackBanner message={feedback} />

          {/* Funcionalidade */}
          <input
            type="text"
            value={featureName}
            onChange={(e) => onChange({ ...data, featureName: e.target.value })}
            placeholder="Funcionalidade (reaproveitada do LAB 02)"
            className="w-full rounded border border-[#CBD5E1] px-2.5 py-1.5 text-xs font-semibold"
          />

          {/* 1. Participantes */}
          <div className="border-t border-[#E2E8F0] pt-3 space-y-2">
            <label className="block text-xs font-bold text-[#0F172A]">
              1. Quem participa da comunicação?
            </label>
            <div className="flex flex-wrap gap-1">
              {actors.slice(0, 2).map((a) => (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => addParticipant(a.name, 'actor')}
                  className="rounded border border-[#CBD5E1] bg-[#F8FAFC] px-2 py-0.5 text-[11px] font-medium hover:border-[#9E1B22]"
                >
                  + {a.name}
                </button>
              ))}
              {['Interface Web', 'API / Controlador', 'Banco de Dados'].map((name) => (
                <button
                  key={name}
                  type="button"
                  onClick={() =>
                    addParticipant(
                      name,
                      name.includes('Interface')
                        ? 'boundary'
                        : name.includes('Banco')
                        ? 'database'
                        : 'control',
                    )
                  }
                  className="rounded border border-[#CBD5E1] bg-[#F8FAFC] px-2 py-0.5 text-[11px] font-medium hover:border-[#9E1B22]"
                >
                  + {name}
                </button>
              ))}
              {classes.slice(0, 2).map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => addParticipant(c.name, 'entity')}
                  className="rounded border border-[#CBD5E1] bg-[#F8FAFC] px-2 py-0.5 text-[11px] font-medium hover:border-[#9E1B22]"
                >
                  + {c.name}
                </button>
              ))}
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={pName}
                onChange={(e) => setPName(e.target.value)}
                placeholder="Outro participante..."
                className="flex-1 rounded border border-[#CBD5E1] px-2.5 py-1.5 text-xs"
              />
              <select
                value={pKind}
                onChange={(e) => setPKind(e.target.value as SequenceParticipantKind)}
                className="rounded border border-[#CBD5E1] bg-white px-2 py-1.5 text-xs"
              >
                <option value="actor">Ator</option>
                <option value="boundary">Interface</option>
                <option value="control">API</option>
                <option value="entity">Classe</option>
                <option value="database">Banco</option>
              </select>
              <button
                type="button"
                onClick={() => addParticipant()}
                className="rounded bg-[#0F172A] px-3 py-1.5 text-xs font-semibold text-white"
              >
                +
              </button>
            </div>

            {data.participants.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {data.participants.map((p) => (
                  <span
                    key={p.id}
                    className="inline-flex items-center gap-1 rounded border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-0.5 text-[11px] font-semibold"
                  >
                    {p.name}
                    <button
                      type="button"
                      onClick={() =>
                        onChange({
                          ...data,
                          participants: data.participants.filter((item) => item.id !== p.id),
                          messages: data.messages.filter(
                            (m) => m.fromId !== p.id && m.toId !== p.id,
                          ),
                        })
                      }
                      className="text-slate-400 hover:text-red-600"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* 2. Mensagens */}
          {data.participants.length >= 2 && (
            <div className="border-t border-[#E2E8F0] pt-3 space-y-2">
              <label className="block text-xs font-bold text-[#0F172A]">
                2. Mensagens na ordem em que acontecem:
              </label>

              <div className="grid grid-cols-2 gap-2">
                <select
                  value={fromId}
                  onChange={(e) => setFromId(e.target.value)}
                  className="rounded border border-[#CBD5E1] bg-white px-2 py-1.5 text-xs"
                >
                  <option value="">Quem envia?</option>
                  {data.participants.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
                <select
                  value={toId}
                  onChange={(e) => setToId(e.target.value)}
                  className="rounded border border-[#CBD5E1] bg-white px-2 py-1.5 text-xs"
                >
                  <option value="">Quem recebe?</option>
                  {data.participants.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={msgLabel}
                  onChange={(e) => setMsgLabel(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addMessage())}
                  placeholder="O que é enviado? (Ex.: enviarDados)"
                  className="flex-1 rounded border border-[#CBD5E1] px-2.5 py-1.5 text-xs"
                />
                <select
                  value={msgType}
                  onChange={(e) => setMsgType(e.target.value as SequenceMessageType)}
                  className="rounded border border-[#CBD5E1] bg-white px-2 py-1.5 text-xs"
                >
                  <option value="sync">Chamada</option>
                  <option value="return">Retorno</option>
                </select>
                <button
                  type="button"
                  onClick={addMessage}
                  disabled={!fromId || !toId || !msgLabel.trim()}
                  className="rounded bg-[#9E1B22] px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-50"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              {data.messages.length > 0 && (
                <ul className="space-y-1 max-h-44 overflow-y-auto">
                  {data.messages.map((m, idx) => {
                    const fromName = data.participants.find((p) => p.id === m.fromId)?.name ?? '?';
                    const toName = data.participants.find((p) => p.id === m.toId)?.name ?? '?';
                    return (
                      <li
                        key={m.id}
                        className="flex items-center justify-between gap-2 rounded border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-[11px]"
                      >
                        <span className="truncate">
                          <strong className="font-mono text-[#9E1B22]">{idx + 1}.</strong>{' '}
                          {fromName} → {toName}: <strong>{m.label}</strong>
                        </span>
                        <div className="flex items-center gap-0.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => moveMessage(idx, -1)}
                            disabled={idx === 0}
                            className="p-0.5 text-slate-400 hover:text-slate-700 disabled:opacity-30"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveMessage(idx, 1)}
                            disabled={idx === data.messages.length - 1}
                            className="p-0.5 text-slate-400 hover:text-slate-700 disabled:opacity-30"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onChange({
                                ...data,
                                messages: data.messages.filter((item) => item.id !== m.id),
                              })
                            }
                            className="p-0.5 text-slate-400 hover:text-red-600"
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

        <div className="flex justify-between gap-2">
          <button
            type="button"
            onClick={onPrev}
            className="inline-flex items-center gap-1.5 rounded border border-[#CBD5E1] bg-white px-4 py-2 text-xs font-semibold text-[#334155] hover:bg-slate-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Classes
          </button>
          <button
            type="button"
            onClick={onNext}
            className="inline-flex items-center gap-1.5 rounded bg-[#9E1B22] px-4 py-2 text-xs font-bold text-white hover:bg-[#7E1218]"
          >
            Gerar Relatório PDF <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* LADO DIREITO */}
      <div className="lg:col-span-7">
        <DiagramViewport
          title="Diagrama de Sequência"
          subtitle={featureName || 'Comunicação entre componentes'}
          issues={issues}
        >
          <SequenceSvg data={{ ...data, featureName }} />
        </DiagramViewport>
      </div>
    </div>
  );
};
