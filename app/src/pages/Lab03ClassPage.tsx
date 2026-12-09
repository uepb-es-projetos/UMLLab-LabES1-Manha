import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Plus, Trash2 } from 'lucide-react';
import { DiagramViewport } from '../components/DiagramViewport';
import { FeedbackBanner, PedagogicalBox } from '../components/PedagogicalBox';
import { ClassSvg } from '../diagrams/ClassSvg';
import { createId } from '../storage/labStorage';
import type {
  ClassLabData,
  ClassRelationKind,
  Multiplicity,
  SimpleAttributeType,
  ValidationIssue,
} from '../types/uml';

interface Lab03ClassPageProps {
  data: ClassLabData;
  issues: ValidationIssue[];
  onChange: (next: ClassLabData) => void;
  onPrev: () => void;
  onNext: () => void;
}

const CLASS_SUGGESTIONS = ['Aluno', 'Professor', 'Turma', 'Cliente', 'Produto', 'Pedido'];

const ATTRIBUTE_TYPES: Array<{ value: SimpleAttributeType; label: string }> = [
  { value: 'String', label: 'Texto (String) — nomes, descrições' },
  { value: 'int', label: 'Número inteiro (int) — quantidades, códigos' },
  { value: 'double', label: 'Número decimal (double) — preços, notas' },
  { value: 'Date', label: 'Data/Hora (Date) — datas, prazos' },
  { value: 'boolean', label: 'Lógico (boolean) — verdadeiro/falso' },
  { value: 'List', label: 'Lista (List) — coleção de itens' },
];

const MULTIPLICITIES: Array<{ value: Multiplicity; label: string }> = [
  { value: '1', label: '1 (exatamente um)' },
  { value: '0..1', label: '0..1 (zero ou um)' },
  { value: '0..*', label: '0..* (zero ou vários)' },
  { value: '1..*', label: '1..* (um ou vários)' },
];

const RELATION_GUIDE: Record<ClassRelationKind, { label: string; question: string }> = {
  association: {
    label: 'Associação — Um elemento se relaciona ou interage com outro',
    question: 'Ex.: Professor ministra Turma.',
  },
  aggregation: {
    label: 'Agregação — Um todo contém partes que existem de forma independente',
    question: 'Ex.: Turma possui Alunos (se a turma acabar, os alunos continuam existindo).',
  },
  composition: {
    label: 'Composição — Um todo é dono exclusivo das partes (ciclo de vida dependente)',
    question: 'Ex.: Pedido contém ItensPedido (se o pedido for excluído, os itens deixam de existir).',
  },
  generalization: {
    label: 'Generalização (Herança) — Um elemento é um tipo especializado de outro',
    question: 'Ex.: Aluno e Professor são tipos especializados de Pessoa.',
  },
  dependency: {
    label: 'Dependência — Um elemento utiliza outro temporariamente em uma operação',
    question: 'Ex.: RelatorioService depende de Pedido para gerar resumo.',
  },
};

export const Lab03ClassPage: React.FC<Lab03ClassPageProps> = ({
  data,
  issues,
  onChange,
  onPrev,
  onNext,
}) => {
  const [className, setClassName] = useState('');
  const [selectedClassId, setSelectedClassId] = useState('');
  const [attrName, setAttrName] = useState('');
  const [attrType, setAttrType] = useState<SimpleAttributeType>('String');
  const [methodName, setMethodName] = useState('');
  const [methodReturn, setMethodReturn] = useState('void');

  const [relKind, setRelKind] = useState<ClassRelationKind>('association');
  const [relSourceId, setRelSourceId] = useState('');
  const [relTargetId, setRelTargetId] = useState('');
  const [relLabel, setRelLabel] = useState('');
  const [srcMult, setSrcMult] = useState<Multiplicity>('1');
  const [tgtMult, setTgtMult] = useState<Multiplicity>('0..*');

  const [feedback, setFeedback] = useState<string | null>(null);

  const activeClassId =
    data.classes.find((c) => c.id === selectedClassId)?.id ?? data.classes[0]?.id ?? '';

  const addClass = (nameOverride?: string) => {
    const clean = (nameOverride ?? className).trim();
    if (!clean) return;
    const newClass = {
      id: createId('cls'),
      name: clean,
      attributes: [],
      methods: [],
    };
    onChange({ ...data, classes: [...data.classes, newClass] });
    setSelectedClassId(newClass.id);
    if (!nameOverride) setClassName('');
    setFeedback(
      `Classe "${clean}" criada: representa um conceito ou elemento do domínio do sistema, reunindo suas informações (atributos) e operações (métodos).`,
    );
  };

  const removeClass = (id: string) => {
    onChange({
      classes: data.classes.filter((c) => c.id !== id),
      relationships: data.relationships.filter(
        (r) => r.sourceClassId !== id && r.targetClassId !== id,
      ),
    });
  };

  const addAttribute = () => {
    if (!activeClassId || !attrName.trim()) return;
    onChange({
      ...data,
      classes: data.classes.map((c) =>
        c.id === activeClassId
          ? {
              ...c,
              attributes: [
                ...c.attributes,
                {
                  id: createId('attr'),
                  name: attrName.trim(),
                  type: attrType,
                  visibility: '-',
                },
              ],
            }
          : c,
      ),
    });
    setAttrName('');
    setFeedback(
      `Atributo "${attrName.trim()}" adicionado: representa um dado que cada objeto desta classe armazena em memória (diferente de uma coluna de banco de dados).`,
    );
  };

  const addMethod = () => {
    if (!activeClassId || !methodName.trim()) return;
    onChange({
      ...data,
      classes: data.classes.map((c) =>
        c.id === activeClassId
          ? {
              ...c,
              methods: [
                ...c.methods,
                {
                  id: createId('meth'),
                  name: methodName.trim().replace(/\(\)$/, ''),
                  returnType: methodReturn.trim() || 'void',
                  visibility: '+',
                },
              ],
            }
          : c,
      ),
    });
    setMethodName('');
    setFeedback(
      `Operação "${methodName.trim()}" adicionada: define um comportamento que a classe sabe executar (diferente de atributos, que guardam dados).`,
    );
  };

  const addRelationship = () => {
    if (!relSourceId || !relTargetId || relSourceId === relTargetId) return;
    onChange({
      ...data,
      relationships: [
        ...data.relationships,
        {
          id: createId('clsrel'),
          kind: relKind,
          sourceClassId: relSourceId,
          targetClassId: relTargetId,
          label: relLabel.trim() || undefined,
          sourceMultiplicity:
            relKind === 'generalization' || relKind === 'dependency' ? '' : srcMult,
          targetMultiplicity:
            relKind === 'generalization' || relKind === 'dependency' ? '' : tgtMult,
        },
      ],
    });
    setRelLabel('');
    setFeedback(
      'A multiplicidade indica quantos elementos de uma classe podem estar relacionados aos elementos de outra classe.',
    );
  };

  const activeClass = data.classes.find((c) => c.id === activeClassId);

  return (
    <div className="grid gap-5 lg:grid-cols-12 items-start">
      {/* LADO ESQUERDO */}
      <div className="lg:col-span-5 space-y-4">
        <div className="rounded-lg border border-slate-200 bg-white p-4 space-y-4">
          <div>
            <h2 className="text-sm font-bold text-[#0F172A]">
              LAB 03 — Estrutura, atributos, operações e relações
            </h2>
          </div>

          <PedagogicalBox
            title="Diagrama de Classes (Domínio do Sistema)"
            explanation="Representa os principais elementos do sistema, suas informações (atributos), comportamentos (métodos) e como se relacionam. Atenção: não confunda com modelagem de tabelas de banco de dados (DER)."
            example="Classe Aluno: atributos (- nome: String, - matricula: String) e método (+ calcularMedia(): double)."
          />

          <FeedbackBanner message={feedback} />

          {/* Pergunta 1: Classes */}
          <div className="border-t border-slate-200 pt-3.5 space-y-2">
            <h3 className="text-xs font-bold text-slate-900">
              1. Quais são os principais elementos do seu sistema? (Classes)
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {CLASS_SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => addClass(s)}
                  className="rounded border border-slate-300 bg-slate-50 px-2 py-1 text-[11px] font-medium text-slate-700 hover:border-[#9E1B22] hover:text-[#9E1B22]"
                >
                  + {s}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={className}
                onChange={(e) => setClassName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addClass())}
                placeholder="Nome da classe (ex.: Frequencia)"
                className="flex-1 rounded border border-slate-300 px-2.5 py-1.5 text-xs"
              />
              <button
                type="button"
                onClick={() => addClass()}
                className="inline-flex items-center gap-1 rounded bg-[#0F172A] px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
              >
                <Plus className="h-3.5 w-3.5" /> Classe
              </button>
            </div>

            {data.classes.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {data.classes.map((c) => (
                  <div
                    key={c.id}
                    className={`inline-flex items-center gap-1.5 rounded border px-2.5 py-1 text-xs font-semibold ${
                      c.id === activeClassId
                        ? 'border-[#9E1B22] bg-[#FEF2F2] text-[#9E1B22]'
                        : 'border-slate-300 bg-white text-slate-700'
                    }`}
                  >
                    <button type="button" onClick={() => setSelectedClassId(c.id)}>
                      {c.name}
                    </button>
                    <button
                      type="button"
                      onClick={() => removeClass(c.id)}
                      className="text-slate-400 hover:text-red-600"
                      aria-label={`Remover classe ${c.name}`}
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Perguntas 2 e 3: Atributos e Métodos da Classe Selecionada */}
          {activeClass && (
            <div className="border-t border-slate-200 pt-3.5 space-y-3">
              <div className="text-xs font-bold text-[#9E1B22]">
                Editando classe: {activeClass.name}
              </div>

              {/* Atributos */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-900">
                  2. Quais informações "{activeClass.name}" possui? (Atributos)
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={attrName}
                    onChange={(e) => setAttrName(e.target.value)}
                    placeholder="Ex.: nome, matricula"
                    className="rounded border border-slate-300 px-2.5 py-1.5 text-xs"
                  />
                  <select
                    value={attrType}
                    onChange={(e) => setAttrType(e.target.value as SimpleAttributeType)}
                    className="rounded border border-slate-300 bg-white px-2 py-1.5 text-xs"
                  >
                    {ATTRIBUTE_TYPES.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  type="button"
                  onClick={addAttribute}
                  className="w-full rounded border border-slate-300 bg-slate-50 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-100"
                >
                  + Adicionar Atributo em {activeClass.name}
                </button>
                {activeClass.attributes.length > 0 && (
                  <ul className="space-y-1">
                    {activeClass.attributes.map((a) => (
                      <li
                        key={a.id}
                        className="flex items-center justify-between rounded border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-mono"
                      >
                        <span>
                          {a.visibility} {a.name}: {a.type}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onChange({
                              ...data,
                              classes: data.classes.map((c) =>
                                c.id === activeClass.id
                                  ? {
                                      ...c,
                                      attributes: c.attributes.filter((item) => item.id !== a.id),
                                    }
                                  : c,
                              ),
                            })
                          }
                          className="text-slate-400 hover:text-red-600"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Métodos */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-900">
                  3. Quais operações "{activeClass.name}" pode realizar? (Métodos)
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="text"
                    value={methodName}
                    onChange={(e) => setMethodName(e.target.value)}
                    placeholder="Ex.: registrar"
                    className="col-span-2 rounded border border-slate-300 px-2.5 py-1.5 text-xs"
                  />
                  <input
                    type="text"
                    value={methodReturn}
                    onChange={(e) => setMethodReturn(e.target.value)}
                    placeholder="Retorno (void)"
                    className="rounded border border-slate-300 px-2 py-1.5 text-xs font-mono"
                  />
                </div>
                <button
                  type="button"
                  onClick={addMethod}
                  className="w-full rounded border border-slate-300 bg-slate-50 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-100"
                >
                  + Adicionar Operação em {activeClass.name}
                </button>
                {activeClass.methods.length > 0 && (
                  <ul className="space-y-1">
                    {activeClass.methods.map((m) => (
                      <li
                        key={m.id}
                        className="flex items-center justify-between rounded border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-mono"
                      >
                        <span>
                          {m.visibility} {m.name}(): {m.returnType}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onChange({
                              ...data,
                              classes: data.classes.map((c) =>
                                c.id === activeClass.id
                                  ? {
                                      ...c,
                                      methods: c.methods.filter((item) => item.id !== m.id),
                                    }
                                  : c,
                              ),
                            })
                          }
                          className="text-slate-400 hover:text-red-600"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}

          {/* Perguntas 4 e 5: Relacionamentos e Multiplicidades */}
          {data.classes.length >= 2 && (
            <div className="border-t border-slate-200 pt-3.5 space-y-2">
              <h3 className="text-xs font-bold text-slate-900">
                4 e 5. Como os elementos se relacionam e quantos participam?
              </h3>
              <select
                value={relKind}
                onChange={(e) => setRelKind(e.target.value as ClassRelationKind)}
                className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold"
              >
                {(Object.keys(RELATION_GUIDE) as ClassRelationKind[]).map((k) => (
                  <option key={k} value={k}>
                    {RELATION_GUIDE[k].label}
                  </option>
                ))}
              </select>
              <p className="text-[11px] text-slate-600">{RELATION_GUIDE[relKind].question}</p>

              <div className="grid grid-cols-2 gap-2">
                <select
                  value={relSourceId}
                  onChange={(e) => setRelSourceId(e.target.value)}
                  className="rounded border border-slate-300 bg-white px-2 py-1.5 text-xs"
                >
                  <option value="">Classe origem</option>
                  {data.classes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <select
                  value={relTargetId}
                  onChange={(e) => setRelTargetId(e.target.value)}
                  className="rounded border border-slate-300 bg-white px-2 py-1.5 text-xs"
                >
                  <option value="">Classe destino</option>
                  {data.classes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              {relKind !== 'generalization' && relKind !== 'dependency' && (
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <span className="block text-[10px] font-semibold text-slate-600 mb-0.5">
                      Multiplicidade (Origem)
                    </span>
                    <select
                      value={srcMult}
                      onChange={(e) => setSrcMult(e.target.value as Multiplicity)}
                      className="w-full rounded border border-slate-300 bg-white px-2 py-1 text-xs"
                    >
                      {MULTIPLICITIES.map((m) => (
                        <option key={m.value} value={m.value}>
                          {m.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <span className="block text-[10px] font-semibold text-slate-600 mb-0.5">
                      Multiplicidade (Destino)
                    </span>
                    <select
                      value={tgtMult}
                      onChange={(e) => setTgtMult(e.target.value as Multiplicity)}
                      className="w-full rounded border border-slate-300 bg-white px-2 py-1 text-xs"
                    >
                      {MULTIPLICITIES.map((m) => (
                        <option key={m.value} value={m.value}>
                          {m.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              <input
                type="text"
                value={relLabel}
                onChange={(e) => setRelLabel(e.target.value)}
                placeholder="Verbo do relacionamento (opcional, ex.: possui, matricula-se)"
                className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-xs"
              />

              <button
                type="button"
                onClick={addRelationship}
                disabled={!relSourceId || !relTargetId || relSourceId === relTargetId}
                className="w-full inline-flex items-center justify-center gap-1 rounded bg-[#9E1B22] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#7E1218] disabled:opacity-50"
              >
                <Plus className="h-3.5 w-3.5" /> Conectar Classes
              </button>

              {data.relationships.length > 0 && (
                <ul className="space-y-1">
                  {data.relationships.map((rel) => {
                    const s = data.classes.find((c) => c.id === rel.sourceClassId)?.name ?? '?';
                    const t = data.classes.find((c) => c.id === rel.targetClassId)?.name ?? '?';
                    return (
                      <li
                        key={rel.id}
                        className="flex items-center justify-between rounded border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px]"
                      >
                        <span>
                          <strong>{s}</strong> ({rel.sourceMultiplicity || '-'}) — {rel.kind} —{' '}
                          <strong>{t}</strong> ({rel.targetMultiplicity || '-'})
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onChange({
                              ...data,
                              relationships: data.relationships.filter((r) => r.id !== rel.id),
                            })
                          }
                          className="text-slate-400 hover:text-red-600"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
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
            <ArrowLeft className="h-3.5 w-3.5" /> LAB 02
          </button>
          <button
            type="button"
            onClick={onNext}
            className="inline-flex items-center gap-1.5 rounded bg-[#9E1B22] px-4 py-2 text-xs font-bold text-white hover:bg-[#7E1218]"
          >
            Avançar para LAB 04 <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* LADO DIREITO */}
      <div className="lg:col-span-7">
        <DiagramViewport
          title="Diagrama de Classes"
          subtitle="Modelo de domínio (classes, atributos, métodos e multiplicidades)"
          issues={issues}
        >
          <ClassSvg data={data} />
        </DiagramViewport>
      </div>
    </div>
  );
};
