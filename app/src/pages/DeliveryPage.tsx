import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  ExternalLink,
  FileText,
  RefreshCw,
} from 'lucide-react';
import { UseCaseSvg } from '../diagrams/UseCaseSvg';
import { ActivitySvg } from '../diagrams/ActivitySvg';
import { ClassSvg } from '../diagrams/ClassSvg';
import { SequenceSvg } from '../diagrams/SequenceSvg';
import {
  buildUmlPdfFileName,
  generateUmlPdfReport,
  type GeneratedUmlPdf,
} from '../reports/umlPdfGenerator';
import type { FinalReflection, UmlLabWorkspace, ValidationIssue } from '../types/uml';

interface DeliveryPageProps {
  workspace: UmlLabWorkspace;
  issues: ValidationIssue[];
  onUpdateReflection: (patch: Partial<FinalReflection>) => void;
  onUpdateClassroomUrl: (url: string) => void;
  onReviewActivity: () => void;
}

export const DeliveryPage: React.FC<DeliveryPageProps> = ({
  workspace,
  issues,
  onUpdateReflection,
  onUpdateClassroomUrl,
  onReviewActivity,
}) => {
  const ucSvgRef = useRef<SVGSVGElement>(null);
  const actSvgRef = useRef<SVGSVGElement>(null);
  const clsSvgRef = useRef<SVGSVGElement>(null);
  const seqSvgRef = useRef<SVGSVGElement>(null);

  const [pdfResult, setPdfResult] = useState<GeneratedUmlPdf | null>(null);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');

  const handleGeneratePdf = async () => {
    setGenerating(true);
    setError('');
    try {
      const result = await generateUmlPdfReport(workspace, issues, [
        {
          title: 'LAB 01 — Diagrama de Casos de Uso',
          subtitle: 'Atores, funcionalidades e relacionamentos',
          svgElement: ucSvgRef.current,
        },
        {
          title: 'LAB 02 — Diagrama de Atividades',
          subtitle: `Funcionalidade: ${workspace.activityLab.featureName || 'Não informada'}`,
          svgElement: actSvgRef.current,
        },
        {
          title: 'LAB 03 — Diagrama de Classes',
          subtitle: 'Classes de domínio, atributos, operações e multiplicidades',
          svgElement: clsSvgRef.current,
        },
        {
          title: 'LAB 04 — Diagrama de Sequência',
          subtitle: `Funcionalidade: ${workspace.sequenceLab.featureName || workspace.activityLab.featureName || 'Não informada'}`,
          svgElement: seqSvgRef.current,
        },
      ]);
      setPdfResult((prev) => {
        if (prev?.blobUrl) URL.revokeObjectURL(prev.blobUrl);
        return result;
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao gerar relatório PDF.');
    } finally {
      setGenerating(false);
    }
  };

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void handleGeneratePdf();
    }, 150);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fileName = buildUmlPdfFileName(workspace);

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      {/* SVGs ocultos para rasterização fiel no PDF */}
      <div className="fixed -left-[9999px] -top-[9999px] pointer-events-none opacity-0" aria-hidden="true">
        <UseCaseSvg
          svgRef={ucSvgRef}
          projectName={workspace.identification.projectName}
          data={workspace.useCaseLab}
        />
        <ActivitySvg svgRef={actSvgRef} data={workspace.activityLab} />
        <ClassSvg svgRef={clsSvgRef} data={workspace.classLab} />
        <SequenceSvg
          svgRef={seqSvgRef}
          data={{
            ...workspace.sequenceLab,
            featureName:
              workspace.sequenceLab.featureName || workspace.activityLab.featureName,
          }}
        />
      </div>

      {/* Questões Finais da Atividade Individual */}
      <div className="rounded-lg border border-slate-200 bg-white p-5 space-y-4">
        <div className="border-b border-slate-200 pb-3">
          <h2 className="text-sm font-bold text-[#0F172A]">
            Questões Finais da Atividade Individual
          </h2>
          <p className="text-xs text-slate-600">
            Responda às três perguntas objetivas abaixo e clique em &ldquo;Atualizar Pré-visualização do PDF&rdquo;.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <label className="block text-xs font-semibold text-slate-800 mb-1">
              1. Qual funcionalidade do projeto você detalhou?
            </label>
            <textarea
              rows={3}
              value={workspace.reflection.detailedFeature}
              onChange={(e) => onUpdateReflection({ detailedFeature: e.target.value })}
              placeholder="Ex.: Registro de frequência e validação dos dados."
              className="w-full rounded border border-slate-300 px-3 py-2 text-xs focus:border-[#9E1B22] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-800 mb-1">
              2. Como os diagramas ajudarão na implementação do sistema?
            </label>
            <textarea
              rows={3}
              value={workspace.reflection.implementationHelp}
              onChange={(e) => onUpdateReflection({ implementationHelp: e.target.value })}
              placeholder="Ex.: Deixam claras as classes, validações e chamadas entre tela, API e banco."
              className="w-full rounded border border-slate-300 px-3 py-2 text-xs focus:border-[#9E1B22] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-800 mb-1">
              3. Qual informação ou regra do projeto precisou ser esclarecida durante a modelagem?
            </label>
            <textarea
              rows={3}
              value={workspace.reflection.clarifiedRule}
              onChange={(e) => onUpdateReflection({ clarifiedRule: e.target.value })}
              placeholder="Ex.: Definir se um aluno pode estar em mais de uma turma simultaneamente."
              className="w-full rounded border border-slate-300 px-3 py-2 text-xs focus:border-[#9E1B22] focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="text-xs text-slate-600">
            Arquivo gerado: <span className="font-mono font-semibold text-slate-900">{fileName}</span>
          </div>
          <button
            type="button"
            onClick={() => void handleGeneratePdf()}
            disabled={generating}
            className="inline-flex items-center gap-1.5 rounded border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${generating ? 'animate-spin' : ''}`} />
            {generating ? 'Gerando PDF...' : 'Atualizar Pré-visualização do PDF'}
          </button>
        </div>
      </div>

      {/* Tela Final de Entrega */}
      <div className="rounded-lg border border-slate-200 bg-white p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4">
          <div className="flex items-start gap-3">
            <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-2 text-emerald-700">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#0F172A]">Atividade concluída</h2>
              <p className="mt-1 text-xs text-slate-700 max-w-2xl">
                Seu relatório de modelagem UML está pronto. Revise o documento, faça o download e envie o arquivo na atividade correspondente do Google Classroom antes do encerramento da aula.
              </p>
            </div>
          </div>
        </div>

        {error && (
          <div className="rounded border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
            {error}
          </div>
        )}

        {/* Ações Principais */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => pdfResult?.doc.save(pdfResult.fileName)}
            disabled={!pdfResult}
            className="inline-flex items-center gap-1.5 rounded bg-[#9E1B22] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#7E1218] disabled:opacity-50"
          >
            <Download className="h-4 w-4" />
            Baixar relatório PDF
          </button>

          <button
            type="button"
            onClick={onReviewActivity}
            className="inline-flex items-center gap-1.5 rounded border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-800 hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" />
            Revisar atividade
          </button>

          <a
            href={workspace.classroomUrl || 'https://classroom.google.com/'}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded bg-[#0F172A] px-4 py-2.5 text-xs font-bold text-white hover:bg-slate-800"
          >
            <ExternalLink className="h-4 w-4" />
            Acessar Google Classroom
          </a>
        </div>

        {/* Configuração do link do Google Classroom */}
        <div className="rounded border border-slate-200 bg-slate-50 p-3 flex flex-wrap items-center gap-2 text-xs">
          <label className="font-semibold text-slate-700" htmlFor="classroom-url-input">
            Endereço do Google Classroom:
          </label>
          <input
            id="classroom-url-input"
            type="url"
            value={workspace.classroomUrl}
            onChange={(e) => onUpdateClassroomUrl(e.target.value)}
            placeholder="https://classroom.google.com/..."
            className="flex-1 min-w-[240px] rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-mono"
          />
        </div>

        {/* Pré-visualização do PDF */}
        <div className="rounded border border-slate-200 bg-slate-50 overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700">
            <span className="inline-flex items-center gap-1.5">
              <FileText className="h-4 w-4 text-[#9E1B22]" />
              Pré-visualização do Relatório PDF ({fileName})
            </span>
            <span className="text-[11px] text-slate-500">
              {issues.length} verificação(ões) estrutural(is) registrada(s)
            </span>
          </div>

          {pdfResult ? (
            <iframe
              src={pdfResult.blobUrl}
              title="Pré-visualização do Relatório PDF"
              className="w-full h-[560px] bg-white"
            />
          ) : (
            <div className="p-10 text-center text-xs text-slate-500">
              Gerando pré-visualização do documento PDF...
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
