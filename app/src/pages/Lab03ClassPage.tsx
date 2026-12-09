import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Plus, Trash2 } from 'lucide-react';
import { DiagramViewport } from '../components/DiagramViewport';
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
  projectName?: string;
  data: ClassLabData;
  issues: ValidationIssue[];
  onChange: (next: ClassLabData) => void;
  onPrev: () => void;
  onNext: () => void;
}

const CLASS_SUGGESTIONS = ['Aluno', 'Professor', 'Turma', 'Cliente', 'Produto', 'Pedido'];

const ATTRIBUTE_TYPES: Array<{ value: string; label: string }> = [
  { value: 'String', label: 'Texto (String)' },
  { value: 'int', label: 'Inteiro (int)' },
  { value: 'double', label: 'Decimal (double)' },
  { value: 'Date', label: 'Data (Date)' },
  { value: 'boolean', label: 'Sim/Não (boolean)' },
  { value: 'List', label: 'Lista (List)' },
];

const MULTIPLICITIES: Array<{ value: Multiplicity; label: string }> = [
  { value: '1', label: '1' },
  { value: '0..1', label: '0..1' },
  { value: '0..*', label: '0..*' },
  { value: '1..*', label: '1..*' },
];

export const Lab03ClassPage: React.FC<Lab03ClassPageProps> = ({
  projectName = '',
  data,
  issues,
  onChange,
  onPrev,
  onNext,
}) => {
  const isVagaCerta = projectName.toLowerCase().includes('vagacerta');
  const classSuggestions = isVagaCerta
    ? ['Vaga', 'Avaliacao', 'CriterioAvaliacao', 'Alerta', 'Sugestao', 'Empresa']
    : CLASS_SUGGESTIONS;
  const [activePart, setActivePart] = useState<1 | 2 | 3>(1);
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

  const activeClassId =
    data.classes.find((c) => c.id === selectedClassId)?.id ?? data.classes[0]?.id ?? '';
  const activeClass = data.classes.find((c) => c.id === activeClassId);

  const loadExample = () => {
    const c1 = createId('cls');
    const c2 = createId('cls');
    const c3 = createId('cls');
    onChange({
      classes: [
        {
          id: c1,
          name: 'Aluno',
          attributes: [
            { id: createId('a'), name: 'id', type: 'int', visibility: '-' },
            { id: createId('a'), name: 'nome', type: 'String', visibility: '-' },
          ],
          methods: [],
        },
        {
          id: c2,
          name: 'Frequencia',
          attributes: [
            { id: createId('a'), name: 'data', type: 'Date', visibility: '-' },
            { id: createId('a'), name: 'presente', type: 'boolean', visibility: '-' },
          ],
          methods: [],
        },
        {
          id: c3,
          name: 'Turma',
          attributes: [
            { id: createId('a'), name: 'id', type: 'int', visibility: '-' },
            { id: createId('a'), name: 'nome', type: 'String', visibility: '-' },
          ],
          methods: [],
        },
      ],
      relationships: [
        {
          id: createId('r'),
          kind: 'association',
          sourceClassId: c1,
          targetClassId: c2,
          sourceMultiplicity: '1',
          targetMultiplicity: '0..*',
        },
        {
          id: createId('r'),
          kind: 'association',
          sourceClassId: c3,
          targetClassId: c2,
          sourceMultiplicity: '1',
          targetMultiplicity: '0..*',
        },
      ],
    });
    setSelectedClassId(c1);
  };

  const addClass = (nameOverride?: string) => {
    const clean = (nameOverride ?? className).trim();
    if (!clean) return;
    const newClass = { id: createId('cls'), name: clean, attributes: [], methods: [] };
    onChange({ ...data, classes: [...data.classes, newClass] });
    setSelectedClassId(newClass.id);
    if (!nameOverride) setClassName('');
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
  };

  return (
    <div className="grid gap-5 lg:grid-cols-12 items-start">
      {/* LADO ESQUERDO — 3 ABAS SIMPLES */}
      <div className="lg:col-span-5 space-y-3">
        <div className="rounded border border-[#E2E8F0] bg-white p-4 space-y-3">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-2.5">
            <h2 className="text-sm font-bold text-[#0F172A]">2. Classes</h2>
            <button
              type="button"
              onClick={loadExample}
              className="text-xs font-semibold text-[#9E1B22] hover:underline"
            >
              Ver exemplo pronto
            </button>
          </div>

          <div className="grid grid-cols-3 gap-1 rounded bg-[#F8FAFC] p-1 border border-[#E2E8F0] text-[11px] font-semibold">
            <button
              type="button"
              onClick={() => setActivePart(1)}
              className={`rounded py-1.5 ${
                activePart === 1 ? 'bg-white text-[#9E1B22] shadow-sm' : 'text-[#64748B]'
              }`}
            >
              1. Classes ({data.classes.length})
            </button>
            <button
              type="button"
              onClick={() => setActivePart(2)}
              className={`rounded py-1.5 ${
                activePart === 2 ? 'bg-white text-[#9E1B22] shadow-sm' : 'text-[#64748B]'
              }`}
            >
              2. Dados e Ações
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

          {/* 1. CLASSES */}
          {activePart === 1 && (
            <div className="space-y-3 pt-1">
              <p className="text-xs text-[#475569]">
                Quais elementos principais existem no sistema? Priorize as classes do MVP.
              </p>
              <p className="text-[11px] text-[#64748B]">
                <strong>Classe vs Banco de Dados:</strong> uma classe reúne dados e comportamentos no código; tabela é apenas armazenamento.
              </p>

              <div className="flex flex-wrap gap-1.5">
                {classSuggestions.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => addClass(s)}
                    className="rounded border border-[#CBD5E1] bg-[#F8FAFC] px-2.5 py-1 text-xs font-medium hover:border-[#9E1B22]"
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
                  placeholder="Nome da classe (ex.: Vaga)"
                  className="flex-1 rounded border border-[#CBD5E1] px-3 py-2 text-xs"
                />
                <button
                  type="button"
                  onClick={() => addClass()}
                  className="inline-flex items-center gap-1 rounded bg-[#0F172A] px-3.5 py-2 text-xs font-semibold text-white"
                >
                  <Plus className="h-3.5 w-3.5" /> Criar
                </button>
              </div>

              {data.classes.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {data.classes.map((c) => (
                    <span
                      key={c.id}
                      className="inline-flex items-center gap-1.5 rounded border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-xs font-semibold"
                    >
                      {c.name}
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
                    </span>
                  ))}
                </div>
              )}

              <button
                type="button"
                onClick={() => setActivePart(2)}
                className="w-full rounded bg-[#9E1B22] py-2 text-xs font-bold text-white hover:bg-[#7E1218]"
              >
                Avançar para &ldquo;Dados e Ações&rdquo; →
              </button>
            </div>
          )}

          {/* 2. DADOS E AÇÕES */}
          {activePart === 2 && (
            <div className="space-y-3 pt-1">
              {!activeClass ? (
                <p className="text-xs text-[#9E1B22]">Crie pelo menos 1 classe na aba 1.</p>
              ) : (
                <>
                  <div className="flex flex-wrap gap-1.5">
                    {data.classes.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setSelectedClassId(c.id)}
                        className={`rounded border px-2.5 py-1 text-xs font-semibold ${
                          c.id === activeClassId
                            ? 'border-[#9E1B22] bg-[#FEF2F2] text-[#9E1B22]'
                            : 'border-[#CBD5E1] bg-white text-[#475569]'
                        }`}
                      >
                        {c.name}
                      </button>
                    ))}
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-[#0F172A]">
                      Informações de {activeClass.name} (Atributos):
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={attrName}
                        onChange={(e) => setAttrName(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addAttribute())}
                        placeholder="Ex.: nome, matricula"
                        className="flex-1 rounded border border-[#CBD5E1] px-2.5 py-1.5 text-xs"
                      />
                      <select
                        value={attrType}
                        onChange={(e) => setAttrType(e.target.value)}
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
                        className="rounded bg-[#0F172A] px-3 py-1.5 text-xs font-semibold text-white"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-[#0F172A]">
                      Ações de {activeClass.name} (Métodos — opcional):
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={methodName}
                        onChange={(e) => setMethodName(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addMethod())}
                        placeholder="Ex.: calcularMedia"
                        className="flex-1 rounded border border-[#CBD5E1] px-2.5 py-1.5 text-xs"
                      />
                      <button
                        type="button"
                        onClick={addMethod}
                        className="rounded border border-[#CBD5E1] bg-[#F8FAFC] px-3 py-1.5 text-xs font-semibold"
                      >
                        + Ação
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* 3. LIGAÇÕES */}
          {activePart === 3 && (
            <div className="space-y-2.5 pt-1">
              {data.classes.length < 2 ? (
                <p className="text-xs text-[#64748B]">Crie pelo menos 2 classes para conectar.</p>
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={relSourceId}
                      onChange={(e) => setRelSourceId(e.target.value)}
                      className="rounded border border-[#CBD5E1] bg-white px-2 py-2 text-xs"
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
                      className="rounded border border-[#CBD5E1] bg-white px-2 py-2 text-xs"
                    >
                      <option value="">Classe B...</option>
                      {data.classes
                        .filter((c) => c.id !== relSourceId)
                        .map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                    </select>
                  </div>

                  <select
                    value={relKind}
                    onChange={(e) => setRelKind(e.target.value as ClassRelationKind)}
                    className="w-full rounded border border-[#CBD5E1] bg-white px-2 py-2 text-xs"
                  >
                    <option value="association">Associação (linha contínua)</option>
                    <option value="aggregation">Agregação (losango vazio)</option>
                    <option value="composition">Composição (losango preenchido)</option>
                    <option value="generalization">Herança (triângulo vazio)</option>
                    <option value="dependency">Dependência (seta tracejada)</option>
                  </select>

                  {relKind !== 'generalization' && relKind !== 'dependency' && (
                    <div className="grid grid-cols-2 gap-2">
                      <select
                        value={srcMult}
                        onChange={(e) => setSrcMult(e.target.value as Multiplicity)}
                        className="rounded border border-[#CBD5E1] bg-white px-2 py-1.5 text-xs"
                      >
                        {MULTIPLICITIES.map((m) => (
                          <option key={m.value} value={m.value}>
                            Quantos de A: {m.label}
                          </option>
                        ))}
                      </select>
                      <select
                        value={tgtMult}
                        onChange={(e) => setTgtMult(e.target.value as Multiplicity)}
                        className="rounded border border-[#CBD5E1] bg-white px-2 py-1.5 text-xs"
                      >
                        {MULTIPLICITIES.map((m) => (
                          <option key={m.value} value={m.value}>
                            Quantos de B: {m.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={addRelationship}
                    disabled={!relSourceId || !relTargetId}
                    className="w-full rounded bg-[#9E1B22] py-2 text-xs font-semibold text-white disabled:opacity-40"
                  >
                    + Conectar Classes
                  </button>

                  {/* Guia rápido de Ligações e Multiplicidades */}
                  <div className="rounded border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-[11.5px] text-[#334155] space-y-2.5">
                    <div>
                      <p className="font-bold text-[#0F172A] mb-1">Tipos de ligação</p>
                      <ul className="space-y-1">
                        <li className={relKind === 'association' ? 'font-semibold text-[#9E1B22]' : ''}>
                          <strong>Associação:</strong> ligação comum entre duas classes (ex.: Professor ↔ Turma).
                        </li>
                        <li className={relKind === 'aggregation' ? 'font-semibold text-[#9E1B22]' : ''}>
                          <strong>Agregação (losango vazio):</strong> relação todo–parte onde a parte existe sem o todo (ex.: Equipe e Jogador).
                        </li>
                        <li className={relKind === 'composition' ? 'font-semibold text-[#9E1B22]' : ''}>
                          <strong>Composição (losango preenchido):</strong> a parte depende do todo para existir (ex.: Pedido e ItemPedido).
                        </li>
                        <li className={relKind === 'generalization' ? 'font-semibold text-[#9E1B22]' : ''}>
                          <strong>Herança (triângulo vazio):</strong> classe B é um tipo mais específico de A, ou vice-versa (ex.: Professor herda de Usuário).
                        </li>
                        <li className={relKind === 'dependency' ? 'font-semibold text-[#9E1B22]' : ''}>
                          <strong>Dependência (seta tracejada):</strong> uma classe apenas utiliza a outra em alguma operação.
                        </li>
                      </ul>
                    </div>

                    {relKind !== 'generalization' && relKind !== 'dependency' && (
                      <div className="border-t border-[#E2E8F0] pt-2">
                        <p className="font-bold text-[#0F172A] mb-1">
                          Quantidade (Multiplicidade)
                        </p>
                        <div className="grid grid-cols-2 gap-x-3 gap-y-0.5 text-[11px]">
                          <span><strong>1</strong> — exatamente um</span>
                          <span><strong>0..1</strong> — nenhum ou um</span>
                          <span><strong>0..*</strong> — nenhum ou vários</span>
                          <span><strong>1..*</strong> — um ou vários</span>
                        </div>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        <div className="rounded border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-[11px] text-[#475569]">
          <strong className="text-[#0F172A]">Verificação:</strong> Os atributos possuem tipos? Os métodos representam comportamentos? As ligações possuem multiplicidades quando aplicáveis?
        </div>

        <div className="flex justify-between gap-2">
          <button
            type="button"
            onClick={onPrev}
            className="inline-flex items-center gap-1.5 rounded border border-[#CBD5E1] bg-white px-4 py-2 text-xs font-semibold text-[#334155] hover:bg-slate-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Priorização MVP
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
        <DiagramViewport title="Diagrama de Classes" subtitle="Estrutura do sistema" issues={issues}>
          <ClassSvg data={data} />
        </DiagramViewport>
      </div>
    </div>
  );
};
