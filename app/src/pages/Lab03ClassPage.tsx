import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Plus, Trash2 } from 'lucide-react';
import { DiagramViewport } from '../components/DiagramViewport';
import { FeedbackBanner, PedagogicalBox } from '../components/PedagogicalBox';
import { CLASS_CONCEPTS } from '../config/umlConcepts';
import { ClassSvg } from '../diagrams/ClassSvg';
import { createId } from '../storage/labStorage';
import type {
  ClassLabData,
  ClassRelationKind,
  Multiplicity,
  SimpleAttributeType,
  ValidationIssue,
  Visibility,
} from '../types/uml';

interface Lab03ClassPageProps {
  data: ClassLabData;
  issues: ValidationIssue[];
  onChange: (next: ClassLabData) => void;
  onPrev: () => void;
  onNext: () => void;
}

const CLASS_SUGGESTIONS = ['Aluno', 'Professor', 'Turma', 'Frequencia', 'Produto', 'Pedido'];

const ATTRIBUTE_TYPES: Array<{ value: string; label: string }> = [
  { value: 'String', label: 'String — texto' },
  { value: 'int', label: 'int — número inteiro' },
  { value: 'double', label: 'double — decimal' },
  { value: 'float', label: 'float — decimal simples' },
  { value: 'boolean', label: 'boolean — verdadeiro/falso' },
  { value: 'Date', label: 'Date — data' },
  { value: 'List', label: 'List — lista' },
  { value: '__custom__', label: 'Personalizado / outra classe...' },
];

const VISIBILITIES: Array<{ value: Visibility; label: string; hint: string }> = [
  { value: '-', label: '- Privado', hint: 'Apenas a própria classe acessa' },
  { value: '+', label: '+ Público', hint: 'Qualquer classe pode acessar' },
  { value: '#', label: '# Protegido', hint: 'A classe e suas subclasses acessam' },
  { value: '~', label: '~ Pacote', hint: 'Classes do mesmo pacote acessam' },
];

const MULTIPLICITIES: Array<{ value: Multiplicity; label: string }> = [
  { value: '1', label: '1 (exatamente um)' },
  { value: '0..1', label: '0..1 (nenhum ou um)' },
  { value: '0..*', label: '0..* (nenhum ou vários)' },
  { value: '1..*', label: '1..* (um ou vários)' },
];

const RELATION_OPTIONS: Array<{ value: ClassRelationKind; label: string }> = [
  { value: 'association', label: 'Associação (linha contínua — relacionamento comum)' },
  { value: 'aggregation', label: 'Agregação (losango vazio — todo e parte independente)' },
  { value: 'composition', label: 'Composição (losango preenchido — ciclo de vida exclusivo)' },
  { value: 'generalization', label: 'Generalização / Herança (triângulo vazio — é um tipo de)' },
  { value: 'dependency', label: 'Dependência (seta tracejada — uso temporário)' },
];

export const Lab03ClassPage: React.FC<Lab03ClassPageProps> = ({
  data,
  issues,
  onChange,
  onPrev,
  onNext,
}) => {
  const [className, setClassName] = useState('');
  const [classResp, setClassResp] = useState('');
  const [selectedClassId, setSelectedClassId] = useState('');

  const [attrName, setAttrName] = useState('');
  const [attrType, setAttrType] = useState<SimpleAttributeType>('String');
  const [customAttrType, setCustomAttrType] = useState('');
  const [attrVis, setAttrVis] = useState<Visibility>('-');
  const [attrDefault, setAttrDefault] = useState('');

  const [methodName, setMethodName] = useState('');
  const [methodParams, setMethodParams] = useState('');
  const [methodReturn, setMethodReturn] = useState('void');
  const [methodVis, setMethodVis] = useState<Visibility>('+');

  const [relKind, setRelKind] = useState<ClassRelationKind>('association');
  const [relSourceId, setRelSourceId] = useState('');
  const [relTargetId, setRelTargetId] = useState('');
  const [relLabel, setRelLabel] = useState('');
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
          responsibility: 'Ministra turmas e registra frequência',
          attributes: [{ id: createId('a'), name: 'nome', type: 'String', visibility: '-' }],
          methods: [
            { id: createId('m'), name: 'registrarFrequencia', parameters: 'turma: Turma', returnType: 'void', visibility: '+' },
          ],
        },
        {
          id: cTurma,
          name: 'Turma',
          responsibility: 'Agrupa alunos matriculados',
          attributes: [{ id: createId('a'), name: 'codigo', type: 'String', visibility: '-' }],
          methods: [{ id: createId('m'), name: 'listarAlunos', returnType: 'List', visibility: '+' }],
        },
        {
          id: cAluno,
          name: 'Aluno',
          responsibility: 'Participa das turmas e avaliações',
          attributes: [
            { id: createId('a'), name: 'nome', type: 'String', visibility: '-' },
            { id: createId('a'), name: 'ativo', type: 'boolean', visibility: '-', defaultValue: 'true' },
          ],
          methods: [],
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
    setSelectedClassId(cProf);
    setFeedback('Exemplo carregado! Note que nem toda classe precisa ter métodos artificiais.');
  };

  const addClass = (nameOverride?: string) => {
    const clean = (nameOverride ?? className).trim();
    if (!clean) return;
    const newClass = {
      id: createId('cls'),
      name: clean,
      responsibility: nameOverride ? undefined : classResp.trim() || undefined,
      attributes: [],
      methods: [],
    };
    onChange({ ...data, classes: [...data.classes, newClass] });
    setSelectedClassId(newClass.id);
    if (!nameOverride) {
      setClassName('');
      setClassResp('');
    }
    setFeedback(`Classe "${clean}": agrupa informações (atributos) e comportamentos (métodos) do domínio.`);
  };

  const addAttribute = () => {
    if (!activeClassId || !attrName.trim()) return;
    const finalType =
      attrType === '__custom__' ? customAttrType.trim() || 'Object' : attrType;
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
                  type: finalType,
                  visibility: attrVis,
                  defaultValue: attrDefault.trim() || undefined,
                },
              ],
            }
          : c,
      ),
    });
    setAttrName('');
    setAttrDefault('');
    setFeedback(`Atributo adicionado com visibilidade "${attrVis}" (${VISIBILITIES.find((v) => v.value === attrVis)?.hint}).`);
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
                  parameters: methodParams.trim() || undefined,
                  returnType: methodReturn.trim() || 'void',
                  visibility: methodVis,
                },
              ],
            }
          : c,
      ),
    });
    setMethodName('');
    setMethodParams('');
    setFeedback('Método adicionado: representa uma operação/comportamento da classe (diferente de atributo, que guarda dados).');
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
      relKind === 'composition'
        ? 'Composição (◆): a parte pertence exclusivamente ao todo; se o todo for excluído, as partes também são.'
        : relKind === 'aggregation'
        ? 'Agregação (◇): o todo agrupa partes, mas as partes podem existir independentemente.'
        : 'Relacionamento conectado com multiplicidades nas extremidades.',
    );
  };

  const srcClassName = data.classes.find((c) => c.id === relSourceId)?.name;
  const tgtClassName = data.classes.find((c) => c.id === relTargetId)?.name;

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
            title="Estrutura do código (Conceitos UML)"
            explanation="Planeja as classes do domínio, seus dados, métodos e relacionamentos antes da implementação. Não confunda com diagrama de banco de dados (DER)."
            concepts={CLASS_CONCEPTS}
          />

          <FeedbackBanner message={feedback} />

          {/* 1. Classes */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-[#0F172A]">
              1. Quais elementos precisam existir no sistema?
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
            <input
              type="text"
              value={className}
              onChange={(e) => setClassName(e.target.value)}
              placeholder="Nome da classe (ex.: Avaliacao)"
              className="w-full rounded border border-[#CBD5E1] px-2.5 py-1.5 text-xs"
            />
            <div className="flex gap-2">
              <input
                type="text"
                value={classResp}
                onChange={(e) => setClassResp(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addClass())}
                placeholder="Responsabilidade da classe (ex.: Calcula média das notas)"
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

          {/* 2. Atributos e Métodos */}
          {activeClass && (
            <div className="border-t border-[#E2E8F0] pt-3.5 space-y-3">
              <div className="text-xs font-bold text-[#9E1B22]">
                Editando classe: {activeClass.name}
                {activeClass.responsibility && (
                  <span className="ml-1.5 font-normal text-[#64748B]">
                    ({activeClass.responsibility})
                  </span>
                )}
              </div>

              {/* Atributos */}
              <div className="space-y-1.5">
                <label className="block text-[11px] font-bold text-[#0F172A]">
                  Atributos (informações que a classe armazena):
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  <select
                    value={attrVis}
                    onChange={(e) => setAttrVis(e.target.value as Visibility)}
                    className="rounded border border-[#CBD5E1] bg-white px-2 py-1.5 text-xs font-mono"
                    title="Visibilidade UML"
                  >
                    {VISIBILITIES.map((v) => (
                      <option key={v.value} value={v.value}>
                        {v.label}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={attrName}
                    onChange={(e) => setAttrName(e.target.value)}
                    placeholder="Nome (ex.: nota)"
                    className="col-span-2 rounded border border-[#CBD5E1] px-2.5 py-1.5 text-xs"
                  />
                </div>
                <div className="grid grid-cols-2 gap-1.5">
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
                  <input
                    type="text"
                    value={attrDefault}
                    onChange={(e) => setAttrDefault(e.target.value)}
                    placeholder="Valor padrão (opcional)"
                    className="rounded border border-[#CBD5E1] px-2.5 py-1.5 text-xs"
                  />
                </div>
                {attrType === '__custom__' && (
                  <input
                    type="text"
                    value={customAttrType}
                    onChange={(e) => setCustomAttrType(e.target.value)}
                    placeholder="Nome do tipo ou outra classe (ex.: Endereco)"
                    className="w-full rounded border border-[#CBD5E1] px-2.5 py-1.5 text-xs"
                  />
                )}
                <button
                  type="button"
                  onClick={addAttribute}
                  className="w-full rounded border border-[#CBD5E1] bg-[#F8FAFC] py-1.5 text-xs font-semibold hover:bg-slate-100"
                >
                  + Adicionar Atributo
                </button>
              </div>

              {/* Métodos */}
              <div className="space-y-1.5">
                <label className="block text-[11px] font-bold text-[#0F172A]">
                  Métodos / Operações (opcional):
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  <select
                    value={methodVis}
                    onChange={(e) => setMethodVis(e.target.value as Visibility)}
                    className="rounded border border-[#CBD5E1] bg-white px-2 py-1.5 text-xs font-mono"
                  >
                    {VISIBILITIES.map((v) => (
                      <option key={v.value} value={v.value}>
                        {v.label}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={methodName}
                    onChange={(e) => setMethodName(e.target.value)}
                    placeholder="Nome (ex.: calcularMedia)"
                    className="col-span-2 rounded border border-[#CBD5E1] px-2.5 py-1.5 text-xs"
                  />
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  <input
                    type="text"
                    value={methodParams}
                    onChange={(e) => setMethodParams(e.target.value)}
                    placeholder="Parâmetros (ex.: nota: double)"
                    className="rounded border border-[#CBD5E1] px-2.5 py-1.5 text-xs"
                  />
                  <input
                    type="text"
                    value={methodReturn}
                    onChange={(e) => setMethodReturn(e.target.value)}
                    placeholder="Retorno (ex.: double, void)"
                    className="rounded border border-[#CBD5E1] px-2.5 py-1.5 text-xs font-mono"
                  />
                </div>
                <button
                  type="button"
                  onClick={addMethod}
                  className="w-full rounded border border-[#CBD5E1] bg-[#F8FAFC] py-1.5 text-xs font-semibold hover:bg-slate-100"
                >
                  + Adicionar Método
                </button>
              </div>
            </div>
          )}

          {/* 3. Relacionamentos e Multiplicidade */}
          {data.classes.length >= 2 && (
            <div className="border-t border-[#E2E8F0] pt-3.5 space-y-2">
              <label className="block text-xs font-bold text-[#0F172A]">
                2. Relacionamentos entre classes (use apenas os necessários):
              </label>

              <div className="grid grid-cols-2 gap-2">
                <select
                  value={relSourceId}
                  onChange={(e) => setRelSourceId(e.target.value)}
                  className="rounded border border-[#CBD5E1] bg-white px-2 py-1.5 text-xs"
                >
                  <option value="">Classe A (ou Todo/Filha)...</option>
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
                  <option value="">Classe B (ou Parte/Pai)...</option>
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

              <input
                type="text"
                value={relLabel}
                onChange={(e) => setRelLabel(e.target.value)}
                placeholder="Verbo da relação (opcional, ex.: possui, ministra)"
                className="w-full rounded border border-[#CBD5E1] px-2.5 py-1.5 text-xs"
              />

              {srcClassName && tgtClassName && relKind !== 'generalization' && relKind !== 'dependency' && (
                <p className="rounded bg-[#F8FAFC] border border-[#E2E8F0] px-2.5 py-1 text-[11px] text-[#334155]">
                  Leitura natural: <strong>{srcClassName} ({srcMult})</strong>{' '}
                  {relLabel.trim() || 'relaciona-se com'}{' '}
                  <strong>{tgtClassName} ({tgtMult})</strong>.
                </p>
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
          subtitle="Estrutura interna do software (domínio)"
          issues={issues}
        >
          <ClassSvg data={data} />
        </DiagramViewport>
      </div>
    </div>
  );
};
