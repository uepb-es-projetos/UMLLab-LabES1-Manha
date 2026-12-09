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

const C4_SUGGESTIONS: Array<{ name: string; kind: SequenceParticipantKind }> = [
  { name: 'Interface Web', kind: 'boundary' },
  { name: 'API / Controlador', kind: 'control' },
  { name: 'Banco de Dados', kind: 'database' },
];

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
  const [msgCondition, setMsgCondition] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  const featureName = data.featureName || defaultFeatureName;

  const addParticipant = (nameOverride?: string, kindOverride?: SequenceParticipantKind) => {
    const clean = (nameOverride ?? pName).trim();
    const kind = kindOverride ?? pKind;
    if (!clean) return;
    if (data.participants.some((p) => p.name.toLowerCase() === clean.toLowerCase())) {
      setFeedback(`Participante "${clean}" já está na linha do tempo.`);
      return;
    }
    const next = { id: createId('seqp'), name: clean, kind };
    onChange({
      ...data,
      featureName: featureName,
      participants: [...data.participants, next],
    });
    if (!nameOverride) setPName('');
    setFeedback(
      `Participante "${clean}" adicionado: sua linha de vida tracejada mostra o tempo em que ele participa da execução.`,
    );
  };

  const removeParticipant = (id: string) => {
    onChange({
      ...data,
      participants: data.participants.filter((p) => p.id !== id),
      messages: data.messages.filter((m) => m.fromId !== id && m.toId !== id),
    });
  };

  const addMessage = () => {
    if (!fromId || !toId || !msgLabel.trim()) return;
    onChange({
      ...data,
      featureName: featureName,
      messages: [
        ...data.messages,
        {
          id: createId('seqm'),
          fromId,
          toId,
          label: msgLabel.trim(),
          type: msgType,
          condition: msgCondition.trim() || undefined,
        },
      ],
    });
    setMsgLabel('');
    setMsgCondition('');
    setFeedback(
      msgType === 'return'
        ? 'Mensagem de retorno (seta tracejada): representa a resposta enviada de volta após o processamento.'
        : 'Mensagem de chamada (seta contínua): representa uma solicitação ou operação disparada entre participantes.',
    );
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
      <div className="lg:col-span-5 space-y-4">
        <div className="rounded-lg border border-slate-200 bg-white p-4 space-y-4">
          <div>
            <h2 className="text-sm font-bold text-[#0F172A]">
              LAB 04 — Comunicação entre componentes
            </h2>
          </div>

          <PedagogicalBox
            title="Consulte o C4 Model da sua equipe"
            explanation="O Diagrama de Sequência mostra como o usuário, a interface, a API/controlador e o banco de dados trocam mensagens na ordem exata da execução. Respeite os contêineres definidos no C4 Model."
            example="Professor → Interface: registrar frequência → API: enviar dados → Banco: salvar → API → Interface → Professor."
          />

          <FeedbackBanner message={feedback} />

          {/* Funcionalidade */}
          <div className="border-t border-slate-200 pt-3.5 space-y-2">
            <label className="block text-xs font-bold text-slate-900">
              Funcionalidade detalhada (reaproveitada do LAB 02)
            </label>
            <input
              type="text"
              value={featureName}
              onChange={(e) => onChange({ ...data, featureName: e.target.value })}
              placeholder="Ex.: Registrar frequência"
              className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-xs"
            />
            <input
              type="text"
              value={data.c4ReferenceNote}
              onChange={(e) => onChange({ ...data, c4ReferenceNote: e.target.value })}
              placeholder="Observação do C4 Model (ex.: Frontend React + API Node + PostgreSQL)"
              className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-xs"
            />
          </div>

          {/* Participantes */}
          <div className="border-t border-slate-200 pt-3.5 space-y-2">
            <h3 className="text-xs font-bold text-slate-900">
              1. Quem inicia, recebe, processa e armazena os dados? (Participantes)
            </h3>

            {/* Sugestões integradas: Atores do Lab 01 + C4 + Classes */}
            <div className="flex flex-wrap gap-1.5">
              {actors.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => addParticipant(a.name, 'actor')}
                  className="rounded border border-slate-300 bg-slate-50 px-2 py-1 text-[11px] font-medium text-slate-700 hover:border-[#9E1B22] hover:text-[#9E1B22]"
                >
                  + Ator: {a.name}
                </button>
              ))}
              {C4_SUGGESTIONS.map((c4) => (
                <button
                  key={c4.name}
                  type="button"
                  onClick={() => addParticipant(c4.name, c4.kind)}
                  className="rounded border border-slate-300 bg-slate-50 px-2 py-1 text-[11px] font-medium text-slate-700 hover:border-[#9E1B22] hover:text-[#9E1B22]"
                >
                  + {c4.name}
                </button>
              ))}
              {classes.slice(0, 4).map((cl) => (
                <button
                  key={cl.id}
                  type="button"
                  onClick={() => addParticipant(cl.name, 'entity')}
                  className="rounded border border-slate-300 bg-slate-50 px-2 py-1 text-[11px] font-medium text-slate-700 hover:border-[#9E1B22] hover:text-[#9E1B22]"
                >
                  + Classe: {cl.name}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-3 gap-2">
              <input
                type="text"
                value={pName}
                onChange={(e) => setPName(e.target.value)}
                placeholder="Nome do participante"
                className="col-span-2 rounded border border-slate-300 px-2.5 py-1.5 text-xs"
              />
              <select
                value={pKind}
                onChange={(e) => setPKind(e.target.value as SequenceParticipantKind)}
                className="rounded border border-slate-300 bg-white px-2 py-1.5 text-xs"
              >
                <option value="actor">Ator</option>
                <option value="boundary">Interface</option>
                <option value="control">API / Controlador</option>
                <option value="entity">Classe / Entidade</option>
                <option value="database">Banco de Dados</option>
              </select>
            </div>
            <button
              type="button"
              onClick={() => addParticipant()}
              className="w-full inline-flex items-center justify-center gap-1 rounded bg-[#0F172A] px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
            >
              <Plus className="h-3.5 w-3.5" /> Adicionar Participante
            </button>

            {data.participants.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {data.participants.map((p) => (
                  <span
                    key={p.id}
                    className="inline-flex items-center gap-1 rounded border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-semibold"
                  >
                    {p.name}
                    <button
                      type="button"
                      onClick={() => removeParticipant(p.id)}
                      className="text-slate-400 hover:text-red-600"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Mensagens */}
          {data.participants.length >= 2 && (
            <div className="border-t border-slate-200 pt-3.5 space-y-2">
              <h3 className="text-xs font-bold text-slate-900">
                2. Quais mensagens são trocadas em sequência?
              </h3>
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={fromId}
                  onChange={(e) => setFromId(e.target.value)}
                  className="rounded border border-slate-300 bg-white px-2 py-1.5 text-xs"
                >
                  <option value="">Remetente</option>
                  {data.participants.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
                <select
                  value={toId}
                  onChange={(e) => setToId(e.target.value)}
                  className="rounded border border-slate-300 bg-white px-2 py-1.5 text-xs"
                >
                  <option value="">Destinatário</option>
                  {data.participants.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <input
                  type="text"
                  value={msgLabel}
                  onChange={(e) => setMsgLabel(e.target.value)}
                  placeholder="Operação ou mensagem"
                  className="col-span-2 rounded border border-slate-300 px-2.5 py-1.5 text-xs"
                />
                <select
                  value={msgType}
                  onChange={(e) => setMsgType(e.target.value as SequenceMessageType)}
                  className="rounded border border-slate-300 bg-white px-2 py-1.5 text-xs"
                >
                  <option value="sync">Síncrona (→)</option>
                  <option value="return">Retorno (--&gt;)</option>
                  <option value="async">Assíncrona</option>
                </select>
              </div>

              <input
                type="text"
                value={msgCondition}
                onChange={(e) => setMsgCondition(e.target.value)}
                placeholder="Condição opcional (ex.: dados válidos)"
                className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-xs"
              />

              <button
                type="button"
                onClick={addMessage}
                disabled={!fromId || !toId || !msgLabel.trim()}
                className="w-full inline-flex items-center justify-center gap-1 rounded bg-[#9E1B22] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#7E1218] disabled:opacity-50"
              >
                <Plus className="h-3.5 w-3.5" /> Adicionar Mensagem
              </button>

              {data.messages.length > 0 && (
                <ul className="space-y-1 max-h-48 overflow-y-auto pr-1">
                  {data.messages.map((m, idx) => {
                    const fromName = data.participants.find((p) => p.id === m.fromId)?.name ?? '?';
                    const toName = data.participants.find((p) => p.id === m.toId)?.name ?? '?';
                    return (
                      <li
                        key={m.id}
                        className="flex items-center justify-between gap-2 rounded border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[11px]"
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
            className="inline-flex items-center gap-1.5 rounded border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> LAB 03
          </button>
          <button
            type="button"
            onClick={onNext}
            className="inline-flex items-center gap-1.5 rounded bg-[#9E1B22] px-4 py-2 text-xs font-bold text-white hover:bg-[#7E1218]"
          >
            Ir para Relatório PDF e Entrega <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* LADO DIREITO */}
      <div className="lg:col-span-7">
        <DiagramViewport
          title="Diagrama de Sequência"
          subtitle={`Funcionalidade: ${featureName || 'Não definida'}`}
          issues={issues}
        >
          <SequenceSvg data={{ ...data, featureName }} />
        </DiagramViewport>
      </div>
    </div>
  );
};
