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
  { value: 'String', label: 'Texto' },
  { value: 'int', label: 'Número inteiro' },
  { value: 'double', label: 'Decimal' },
  { value: 'Date', label: 'Data' },
  { value: 'boolean', label: 'Sim / Não' },
  { value: 'List', label: 'Lista' },
];

const MULTIPLICITIES: Array<{ value: Multiplicity; label: string }> = [
  { value: '1', label: '1 (um)' },
  { value: '0..1', label: '0..1 (zero ou um)' },
  { value: '0..*', label: '0..* (vários)' },
  { value: '1..*', label: '1..* (um ou vários)' },
];

const RELATION_OPTIONS: Array<{ value: ClassRelationKind; label: string }> = [
  { value: 'association', label: 'Associação (se relaciona com)' },
  { value: 'aggregation', label: 'Agregação (tem / agrupa)' },
  { value: 'composition', label: 'Composição (é dono exclusivo de)' },
  { value: 'generalization', label: 'Herança (é um tipo de)' },
  { value: 'dependency', label: 'Dependência (usa temporariamente)' },
];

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

  const [relKind, setRelKind] = useState<ClassRelationKind>('association');
  const [relSourceId, setRelSourceId] = useState('');
  const [relTargetId, setRelTargetId] = useState('');
  const [srcMult, setSrcMult] = useState<Multiplicity>('1');
  const [tgtMult, setTgtMult] = useState<Multiplicity>('0..*');

  const [feedback, setFeedback] = useState<string | null>(null);

  const activeClassId =
    data.classes.find((c) => c.id === selectedClassId)?.id ?? data.classes[0]?.id ?? '';
  const activeClass = data.classes.find((c) => c.id === activeClassId);

  const loadExample = () => {
    const cProf = createId('cls');
    const cTurma = createId('cls');
    const cAluno = createId('cls');
    onChange({
      classes: [
        {
          id: cProf,
          name: 'Professor',
          attributes: [{ id: createId('a'), name: 'nome', type: 'String', visibility: '-' }],
          methods: [{ id: createId('m'), name: 'registrarFrequencia', returnType: 'void', visibility: '+' }],
        },
        {
          id: cTurma,
          name: 'Turma',
          attributes: [{ id: createId('a'), name: 'codigo', type: 'String', visibility: '-' }],
          methods: [{ id: createId('m'), name: 'listarAlunos', returnType: 'List', visibility: '+' }],
        },
        {
          id: cAluno,
          name: 'Aluno',
          attributes: [
            { id: createId('a'), name: 'nome', type: 'String', visibility: '-' },
            { id: createId('a'), name: 'matricula', type: 'String', visibility: '-' },
          ],
          methods: [{ id: createId('m'), name: 'consultarNotas', returnType: 'void', visibility: '+' }],
        },
      ],
      relationships: [
        {
          id: createId('r'),
          kind: 'association',
          sourceClassId: cProf,
          targetClassId: cTurma,
          label: 'ministra',
          sourceMultiplicity: '1',
          targetMultiplicity: '1..*',
        },
        {
          id: createId('r'),
          kind: 'aggregation',
          sourceClassId: cTurma,
          targetClassId: cAluno,
          label: 'possui',
          sourceMultiplicity: '1',
          targetMultiplicity: '0..*',
        },
      ],
    });
    setSelectedClassId(cAluno);
    setFeedback('Exemplo carregado! Clique nas classes para editar atributos, operações ou conexões.');
  };

  const addClass = (nameOverride?: string) => {
    const clean = (nameOverride ?? className).trim();
    if (!clean) return;
    const newClass = { id: createId('cls'), name: clean, attributes: [], methods: [] };
    onChange({ ...data, classes: [...data.classes, newClass] });
    setSelectedClassId(newClass.id);
    if (!nameOverride) setClassName('');
    setFeedback(`Classe "${clean}": agrupa os dados (atributos) e ações (métodos) desse elemento.`);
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
                { id: createId('attr'), name: attrName.trim(), type: attrType, visibility: '-' },
              ],
            }
          : c,
      ),
    });
    setAttrName('');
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
                  returnType: 'void',
                  visibility: '+',
                },
              ],
            }
          : c,
      ),
    });
    setMethodName('');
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
          sourceMultiplicity:
            relKind === 'generalization' || relKind === 'dependency' ? '' : srcMult,
          targetMultiplicity:
            relKind === 'generalization' || relKind === 'dependency' ? '' : tgtMult,
        },
      ],
    });
    setFeedback('Multiplicidade define quantos itens de uma classe se ligam aos da outra.');
  };

  return (
    <div className="grid gap-5 lg:grid-cols-12 items-start">
      {/* LADO ESQUERDO */}
      <div className="lg:col-span-5 space-y-3.5">
        <div className="rounded border border-[#E2E8F0] bg-white p-4 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-[#0F172A]">
              3. Diagrama de Classes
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
            explanation="Mostra os principais elementos do sistema (classes), suas informações (atributos), o que eles fazem (métodos) e como se ligam. Não é um diagrama de tabelas de banco de dados."
            example="Aluno tem nome e matrícula (atributos) e pode consultarNotas() (operação)."
          />

          <FeedbackBanner message={feedback} />

          {/* 1. Classes */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-[#0F172A]">
              1. Quais são os principais elementos do sistema?
            </label>
            <div className="flex flex-wrap gap-1">
              {CLASS_SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => addClass(s)}
                  className="rounded border border-[#CBD5E1] bg-[#F8FAFC] px-2 py-0.5 text-[11px] font-medium text-[#334155] hover:border-[#9E1B22] hover:text-[#9E1B22]"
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
                placeholder="Nome da classe (ex.: Vaga, Candidato)"
                className="flex-1 rounded border border-[#CBD5E1] px-2.5 py-1.5 text-xs"
              />
              <button
                type="button"
                onClick={() => addClass()}
                className="inline-flex items-center gap-1 rounded bg-[#0F172A] px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
              >
                <Plus className="h-3.5 w-3.5" /> Criar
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
                        : 'border-[#CBD5E1] bg-white text-[#334155]'
                    }`}
                  >
                    <button type="button" onClick={() => setSelectedClassId(c.id)}>
                      {c.name}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onChange({
                          classes: data.classes.filter((item) => item.id !== c.id),
                          relationships: data.relationships.filter(
                            (r) => r.sourceClassId !== c.id && r.targetClassId !== c.id,
                          ),
                        })
                      }
                      className="text-slate-400 hover:text-red-600"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 2. Atributos e Operações da classe selecionada */}
          {activeClass && (
            <div className="border-t border-[#E2E8F0] pt-3.5 space-y-2.5">
              <div className="text-xs font-bold text-[#9E1B22]">
                Editando: {activeClass.name}
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={attrName}
                  onChange={(e) => setAttrName(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addAttribute())}
                  placeholder="Informação (ex.: nome, cpf)"
                  className="flex-1 rounded border border-[#CBD5E1] px-2.5 py-1.5 text-xs"
                />
                <select
                  value={attrType}
                  onChange={(e) => setAttrType(e.target.value as SimpleAttributeType)}
                  className="rounded border border-[#CBD5E1] bg-white px-2 py-1.5 text-xs"
                >
                  {ATTRIBUTE_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={addAttribute}
                  className="rounded border border-[#CBD5E1] bg-[#F8FAFC] px-2.5 py-1.5 text-xs font-semibold hover:bg-slate-100"
                >
                  + Dado
                </button>
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={methodName}
                  onChange={(e) => setMethodName(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addMethod())}
                  placeholder="O que ela faz? (ex.: cadastrar, calcular)"
                  className="flex-1 rounded border border-[#CBD5E1] px-2.5 py-1.5 text-xs"
                />
                <button
                  type="button"
                  onClick={addMethod}
                  className="rounded border border-[#CBD5E1] bg-[#F8FAFC] px-2.5 py-1.5 text-xs font-semibold hover:bg-slate-100"
                >
                  + Ação
                </button>
              </div>
            </div>
          )}

          {/* 3. Relacionamentos */}
          {data.classes.length >= 2 && (
            <div className="border-t border-[#E2E8F0] pt-3.5 space-y-2">
              <label className="block text-xs font-bold text-[#0F172A]">
                2. Como as classes se conectam?
              </label>

              <div className="grid grid-cols-2 gap-2">
                <select
                  value={relSourceId}
                  onChange={(e) => setRelSourceId(e.target.value)}
                  className="rounded border border-[#CBD5E1] bg-white px-2 py-1.5 text-xs"
                >
                  <option value="">Classe A...</option>
                  {data.classes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <select
                  value={relTargetId}
                  onChange={(e) => setRelTargetId(e.target.value)}
                  className="rounded border border-[#CBD5E1] bg-white px-2 py-1.5 text-xs"
                >
                  <option value="">Classe B...</option>
                  {data.classes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <select
                value={relKind}
                onChange={(e) => setRelKind(e.target.value as ClassRelationKind)}
                className="w-full rounded border border-[#CBD5E1] bg-white px-2 py-1.5 text-xs"
              >
                {RELATION_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>

              {relKind !== 'generalization' && relKind !== 'dependency' && (
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={srcMult}
                    onChange={(e) => setSrcMult(e.target.value as Multiplicity)}
                    className="rounded border border-[#CBD5E1] bg-white px-2 py-1 text-xs"
                  >
                    {MULTIPLICITIES.map((m) => (
                      <option key={m.value} value={m.value}>
                        Lado A: {m.label}
                      </option>
                    ))}
                  </select>
                  <select
                    value={tgtMult}
                    onChange={(e) => setTgtMult(e.target.value as Multiplicity)}
                    className="rounded border border-[#CBD5E1] bg-white px-2 py-1 text-xs"
                  >
                    {MULTIPLICITIES.map((m) => (
                      <option key={m.value} value={m.value}>
                        Lado B: {m.label}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <button
                type="button"
                onClick={addRelationship}
                disabled={!relSourceId || !relTargetId || relSourceId === relTargetId}
                className="w-full rounded bg-[#9E1B22] py-1.5 text-xs font-semibold text-white hover:bg-[#7E1218] disabled:opacity-50"
              >
                + Conectar Classes
              </button>
            </div>
          )}
        </div>

        <div className="flex justify-between gap-2">
          <button
            type="button"
            onClick={onPrev}
            className="inline-flex items-center gap-1.5 rounded border border-[#CBD5E1] bg-white px-4 py-2 text-xs font-semibold text-[#334155] hover:bg-slate-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Atividades
          </button>
          <button
            type="button"
            onClick={onNext}
            className="inline-flex items-center gap-1.5 rounded bg-[#9E1B22] px-4 py-2 text-xs font-bold text-white hover:bg-[#7E1218]"
          >
            Próximo: Sequência <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* LADO DIREITO */}
      <div className="lg:col-span-7">
        <DiagramViewport
          title="Diagrama de Classes"
          subtitle="Estrutura do domínio do sistema"
          issues={issues}
        >
          <ClassSvg data={data} />
        </DiagramViewport>
      </div>
    </div>
  );
};
