import React, { useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Pencil, Plus, Trash2 } from 'lucide-react';
import { DiagramViewport } from '../components/DiagramViewport';
import { SequenceSvg } from '../diagrams/SequenceSvg';
import { createId } from '../storage/labStorage';
import type {
  SequenceLabData,
  SequenceMessageType,
  SequenceParticipantKind,
  UmlClassItem,
  UseCaseActor,
  UseCaseItem,
  ValidationIssue,
} from '../types/uml';

interface Lab04SequencePageProps {
  projectName?: string;
  data: SequenceLabData;
  defaultFeatureName: string;
  useCases?: UseCaseItem[];
  actors: UseCaseActor[];
  classes: UmlClassItem[];
  issues: ValidationIssue[];
  onChange: (next: SequenceLabData) => void;
  onPrev: () => void;
  onNext: () => void;
}

export const Lab04SequencePage: React.FC<Lab04SequencePageProps> = ({
  projectName = '',
  data,
  defaultFeatureName,
  useCases = [],
  actors,
  classes,
  issues,
  onChange,
  onPrev,
  onNext,
}) => {
  const isVagaCerta = projectName.toLowerCase().includes('vagacerta');
  const [activePart, setActivePart] = useState<1 | 2>(1);
  const [pName, setPName] = useState('');
  const [pKind, setPKind] = useState<SequenceParticipantKind>('control');
  const [fromId, setFromId] = useState('');
  const [toId, setToId] = useState('');
  const [msgLabel, setMsgLabel] = useState('');
  const [msgType, setMsgType] = useState<SequenceMessageType>('sync');
  const [editingMsgId, setEditingMsgId] = useState<string | null>(null);

  const featureName = data.featureName || defaultFeatureName;

  const generateStarterFlow = () => {
    const actorName = actors[0]?.name || 'Usuário';
    const actionLabel = featureName || 'Solicitar ação';
    const p1 = createId('seqp');
    const p2 = createId('seqp');
    const p3 = createId('seqp');
    const p4 = createId('seqp');

    onChange({
      ...data,
      featureName: actionLabel,
      participants: [
        { id: p1, name: actorName, kind: 'actor' },
        { id: p2, name: 'Interface', kind: 'boundary' },
        { id: p3, name: 'API', kind: 'control' },
        { id: p4, name: 'Banco', kind: 'database' },
      ],
      messages: [
        { id: createId('m'), fromId: p1, toId: p2, label: actionLabel, type: 'sync' },
        { id: createId('m'), fromId: p2, toId: p3, label: 'Enviar dados', type: 'sync' },
        { id: createId('m'), fromId: p3, toId: p4, label: 'Salvar', type: 'sync' },
        { id: createId('m'), fromId: p4, toId: p3, label: 'Confirmação', type: 'return' },
        { id: createId('m'), fromId: p3, toId: p2, label: 'Resultado', type: 'return' },
        { id: createId('m'), fromId: p2, toId: p1, label: 'Exibir sucesso', type: 'return' },
      ],
    });
  };

  const addParticipant = (nameOverride?: string, kindOverride?: SequenceParticipantKind) => {
    const clean = (nameOverride ?? pName).trim();
    if (!clean) return;
    if (data.participants.some((p) => p.name.toLowerCase() === clean.toLowerCase())) return;
    onChange({
      ...data,
      featureName,
      participants: [
        ...data.participants,
        { id: createId('seqp'), name: clean, kind: kindOverride ?? pKind },
      ],
    });
    if (!nameOverride) setPName('');
  };

  const addMessage = () => {
    if (!fromId || !toId || !msgLabel.trim()) return;
    const payload = {
      fromId,
      toId,
      label: msgLabel.trim(),
      type: msgType,
    };
    if (editingMsgId) {
      onChange({
        ...data,
        featureName,
        messages: data.messages.map((m) =>
          m.id === editingMsgId ? { ...m, ...payload } : m,
        ),
      });
      setEditingMsgId(null);
    } else {
      onChange({
        ...data,
        featureName,
        messages: [...data.messages, { id: createId('seqm'), ...payload }],
      });
    }
    setMsgLabel('');
  };

  const startEditMessage = (msgId: string) => {
    const found = data.messages.find((m) => m.id === msgId);
    if (!found) return;
    setEditingMsgId(found.id);
    setFromId(found.fromId);
    setToId(found.toId);
    setMsgLabel(found.label);
    setMsgType(found.type);
  };

  const cancelEditMessage = () => {
    setEditingMsgId(null);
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
      {/* LADO ESQUERDO — 2 PASSOS LIMPOS */}
      <div className="lg:col-span-5 space-y-3">
        <div className="rounded border border-[#E2E8F0] bg-white p-4 space-y-3">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-2.5">
            <h2 className="text-sm font-bold text-[#0F172A]">3. Sequência</h2>
            <button
              type="button"
              onClick={generateStarterFlow}
              className="text-xs font-semibold text-[#9E1B22] hover:underline"
            >
              Ver exemplo pronto
            </button>
          </div>

          {/* Abas 1 e 2 */}
          <div className="grid grid-cols-2 gap-1 rounded bg-[#F8FAFC] p-1 border border-[#E2E8F0] text-[11px] font-semibold">
            <button
              type="button"
              onClick={() => setActivePart(1)}
              className={`rounded py-1.5 ${
                activePart === 1 ? 'bg-white text-[#9E1B22] shadow-sm' : 'text-[#64748B]'
              }`}
            >
              1. Quem participa ({data.participants.length})
            </button>
            <button
              type="button"
              onClick={() => setActivePart(2)}
              className={`rounded py-1.5 ${
                activePart === 2 ? 'bg-white text-[#9E1B22] shadow-sm' : 'text-[#64748B]'
              }`}
            >
              2. Troca de mensagens ({data.messages.length})
            </button>
          </div>

          {/* PASSO 1: FUNCIONALIDADE + PARTICIPANTES */}
          {activePart === 1 && (
            <div className="space-y-3 pt-1">
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-[#0F172A]">
                  Qual funcionalidade essencial do MVP está acontecendo?
                </label>
                <p className="text-[11px] text-[#64748B]">
                  Use como referência o <strong>C4 Model</strong> da equipe (adicione apenas os participantes necessários à sua arquitetura).
                </p>
                {isVagaCerta && (
                  <div className="rounded border border-[#E2E8F0] bg-[#F8FAFC] p-2.5 text-[11px] text-[#334155] space-y-1">
                    <p className="font-bold text-[#0F172A]">
                      Roteiro sugerido (VagaCerta — Avaliar vaga antes da publicação):
                    </p>
                    <p>
                      1. Empresa informa dados da vaga → 2. Interface envia para a aplicação → 3. Aplicação verifica informações → 4. Executa critérios → 5. Calcula pontuação → 6. Gera alertas e sugestões → 7. Interface apresenta o resultado.
                    </p>
                  </div>
                )}
                {useCases.length > 0 && (
                  <select
                    value=""
                    onChange={(e) => {
                      if (e.target.value) {
                        onChange({ ...data, featureName: e.target.value });
                      }
                    }}
                    className="w-full rounded border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs font-semibold"
                  >
                    <option value="">Escolher de Casos de Uso...</option>
                    {useCases.map((uc) => (
                      <option key={uc.id} value={uc.name}>
                        {uc.name}{' '}
                        {(uc.priority ?? 'essential') === 'essential'
                          ? '(Essencial)'
                          : uc.priority === 'complementary'
                          ? '(Complementar)'
                          : '(Futura)'}
                      </option>
                    ))}
                  </select>
                )}
                <input
                  type="text"
                  value={featureName}
                  onChange={(e) => onChange({ ...data, featureName: e.target.value })}
                  placeholder="Ex.: Realizar pedido, Cadastrar aluno"
                  className="w-full rounded border border-[#CBD5E1] px-3 py-1.5 text-xs"
                />
              </div>

              <div className="border-t border-[#E2E8F0] pt-3 space-y-2">
                <label className="block text-xs font-bold text-[#0F172A]">
                  Quem participa dessa operação?
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {actors.slice(0, 2).map((a) => (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => addParticipant(a.name, 'actor')}
                      className="rounded border border-[#CBD5E1] bg-[#F8FAFC] px-2.5 py-1 text-xs font-medium hover:border-[#9E1B22]"
                    >
                      + {a.name}
                    </button>
                  ))}
                  {[
                    { name: 'Interface', kind: 'boundary' as const },
                    { name: 'API', kind: 'control' as const },
                    { name: 'Banco', kind: 'database' as const },
                  ].map((item) => (
                    <button
                      key={item.name}
                      type="button"
                      onClick={() => addParticipant(item.name, item.kind)}
                      className="rounded border border-[#CBD5E1] bg-[#F8FAFC] px-2.5 py-1 text-xs font-medium hover:border-[#9E1B22]"
                    >
                      + {item.name}
                    </button>
                  ))}
                  {classes.slice(0, 2).map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => addParticipant(c.name, 'entity')}
                      className="rounded border border-[#CBD5E1] bg-[#F8FAFC] px-2.5 py-1 text-xs font-medium hover:border-[#9E1B22]"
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
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addParticipant())}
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
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {data.participants.map((p) => (
                      <span
                        key={p.id}
                        className="inline-flex items-center gap-1.5 rounded border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-xs font-semibold"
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

              <button
                type="button"
                onClick={() => setActivePart(2)}
                className="w-full rounded bg-[#9E1B22] py-2 text-xs font-bold text-white hover:bg-[#7E1218]"
              >
                Avançar para &ldquo;Troca de mensagens&rdquo; →
              </button>
            </div>
          )}

          {/* PASSO 2: MENSAGENS EM ORDEM */}
          {activePart === 2 && (
            <div className="space-y-3 pt-1">
              {data.participants.length < 2 ? (
                <p className="text-xs text-[#9E1B22]">
                  Adicione pelo menos 2 participantes na aba &ldquo;1. Quem participa&rdquo; primeiro.
                </p>
              ) : (
                <>
                  <p className="text-xs text-[#475569]">
                    Informe quem envia, quem recebe e o que é enviado (na ordem de cima para baixo).
                  </p>

                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={fromId}
                      onChange={(e) => setFromId(e.target.value)}
                      className="rounded border border-[#CBD5E1] bg-white px-2 py-2 text-xs"
                    >
                      <option value="">Quem envia...</option>
                      {data.participants.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                    <select
                      value={toId}
                      onChange={(e) => setToId(e.target.value)}
                      className="rounded border border-[#CBD5E1] bg-white px-2 py-2 text-xs"
                    >
                      <option value="">Quem recebe...</option>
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
                      placeholder="Ex.: Enviar dados, Salvar, Confirmação"
                      className="flex-1 rounded border border-[#CBD5E1] px-2.5 py-2 text-xs"
                    />
                    <select
                      value={msgType}
                      onChange={(e) => setMsgType(e.target.value as SequenceMessageType)}
                      className="rounded border border-[#CBD5E1] bg-white px-2 py-2 text-xs"
                    >
                      <option value="sync">Ida (envio)</option>
                      <option value="return">Volta (resposta)</option>
                    </select>
                    <button
                      type="button"
                      onClick={addMessage}
                      disabled={!fromId || !toId || !msgLabel.trim()}
                      className="rounded bg-[#9E1B22] px-3 py-2 text-xs font-semibold text-white disabled:opacity-40"
                    >
                      {editingMsgId ? 'Salvar' : <Plus className="h-3.5 w-3.5" />}
                    </button>
                    {editingMsgId && (
                      <button
                        type="button"
                        onClick={cancelEditMessage}
                        className="rounded border border-[#CBD5E1] bg-white px-2.5 py-2 text-xs font-semibold text-[#475569]"
                      >
                        Cancelar
                      </button>
                    )}
                  </div>

                  {data.messages.length > 0 && (
                    <ul className="space-y-1 max-h-48 overflow-y-auto pt-1">
                      {data.messages.map((m, idx) => {
                        const fromName =
                          data.participants.find((p) => p.id === m.fromId)?.name ?? '?';
                        const toName =
                          data.participants.find((p) => p.id === m.toId)?.name ?? '?';
                        return (
                          <li
                            key={m.id}
                            className={`flex items-center justify-between gap-2 rounded border px-2.5 py-1.5 text-xs ${
                              editingMsgId === m.id
                                ? 'border-[#9E1B22] bg-[#FEF2F2]'
                                : 'border-[#E2E8F0] bg-[#F8FAFC]'
                            }`}
                          >
                            <span className="truncate">
                              <strong className="font-mono text-[#9E1B22] mr-1">{idx + 1}.</strong>
                              {fromName} → {toName}: <strong>{m.label}</strong>
                            </span>
                            <div className="flex items-center gap-0.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => startEditMessage(m.id)}
                                className="p-0.5 text-slate-400 hover:text-[#0F172A]"
                                title="Editar mensagem"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </button>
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
                                onClick={() => {
                                  if (editingMsgId === m.id) cancelEditMessage();
                                  onChange({
                                    ...data,
                                    messages: data.messages.filter((item) => item.id !== m.id),
                                  });
                                }}
                                className="p-0.5 text-slate-400 hover:text-red-600"
                                title="Excluir mensagem"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </>
              )}
            </div>
          )}
        </div>

        <div className="rounded border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-[11px] text-[#475569]">
          <strong className="text-[#0F172A]">Verificação:</strong> Os participantes correspondem à arquitetura? As mensagens estão na ordem correta? O fluxo possui um resultado final?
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
