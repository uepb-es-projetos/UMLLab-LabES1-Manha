import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { ACADEMIC_CONFIG, getShiftLabel } from '../config/academic';
import type { UmlLabWorkspace, ValidationIssue } from '../types/uml';
import { formatDateBr, sanitizeFileNamePart } from '../utils/formatters';

export interface DiagramSvgCapture {
  title: string;
  subtitle: string;
  svgElement: SVGSVGElement | null;
}

export interface GeneratedUmlPdf {
  doc: jsPDF;
  fileName: string;
  blobUrl: string;
  generatedAt: string;
}

export function buildUmlPdfFileName(workspace: UmlLabWorkspace): string {
  const team = sanitizeFileNamePart(workspace.identification.teamName || workspace.identification.projectName);
  return `UML_${team}.pdf`;
}

async function svgElementToPngDataUrl(
  svg: SVGSVGElement,
): Promise<{ dataUrl: string; width: number; height: number }> {
  const serializer = new XMLSerializer();
  let source = serializer.serializeToString(svg);
  if (!source.includes('xmlns="http://www.w3.org/2000/svg"')) {
    source = source.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
  }

  const vb = svg.viewBox.baseVal;
  const w = vb && vb.width > 0 ? vb.width : Number(svg.getAttribute('width')) || 800;
  const h = vb && vb.height > 0 ? vb.height : Number(svg.getAttribute('height')) || 500;

  const svgBlob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(svgBlob);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('Falha ao rasterizar diagrama SVG para o PDF.'));
      image.src = url;
    });

    const scale = 2;
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(h * scale);
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Contexto 2D indisponível para geração do PDF.');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.scale(scale, scale);
    ctx.drawImage(img, 0, 0, w, h);

    return {
      dataUrl: canvas.toDataURL('image/png'),
      width: w,
      height: h,
    };
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function generateUmlPdfReport(
  workspace: UmlLabWorkspace,
  issues: ValidationIssue[],
  diagrams: DiagramSvgCapture[],
): Promise<GeneratedUmlPdf> {
  const generatedAt = new Date().toISOString();
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 16;
  const contentWidth = pageWidth - marginX * 2;
  let y = 16;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - 18) {
      doc.addPage('a4', 'portrait');
      y = 18;
    }
  };

  const addSectionTitle = (title: string) => {
    ensureSpace(12);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11.5);
    doc.setTextColor(158, 27, 34); // #9E1B22
    doc.text(title, marginX, y);
    y += 2;
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.4);
    doc.line(marginX, y, pageWidth - marginX, y);
    y += 5.5;
    doc.setTextColor(15, 23, 42);
  };

  const addParagraph = (text: string) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(30, 41, 59);
    const lines = doc.splitTextToSize(text.trim() || 'Não informado.', contentWidth) as string[];
    for (const line of lines) {
      ensureSpace(5.5);
      doc.text(line, marginX, y);
      y += 4.6;
    }
    y += 2;
  };

  // Cabeçalho Institucional UEPB
  doc.setFillColor(15, 23, 42); // #0F172A
  doc.rect(marginX, y, contentWidth, 24, 'F');
  doc.setFillColor(158, 27, 34); // Faixa vermelha UEPB
  doc.rect(marginX, y + 24, contentWidth, 1.5, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(255, 255, 255);
  doc.text(`${ACADEMIC_CONFIG.institutionUpper} — CAMPUS VII`, marginX + 4, y + 7);
  doc.setFontSize(9.5);
  doc.text(`${ACADEMIC_CONFIG.discipline} · Profª. ${ACADEMIC_CONFIG.professor}`, marginX + 4, y + 12.5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.8);
  doc.text(ACADEMIC_CONFIG.activityTitle, marginX + 4, y + 18.5);
  y += 31;

  // Tabela de Identificação da Equipe
  const id = workspace.identification;
  autoTable(doc, {
    startY: y,
    margin: { left: marginX, right: marginX },
    theme: 'grid',
    styles: { fontSize: 8.5, cellPadding: 2.2, textColor: [15, 23, 42] },
    headStyles: { fillColor: [248, 250, 252], textColor: [15, 23, 42], fontStyle: 'bold' },
    body: [
      ['Equipe', id.teamName || 'Não informada', 'Projeto', id.projectName || 'Não informado'],
      ['Turma', getShiftLabel(id.classShift), 'Data', formatDateBr(generatedAt)],
      ['Integrantes', { content: id.fullName || 'Não informados', colSpan: 3 }],
    ],
  });
  y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 7;

  // Descrição do Sistema e Problema
  addSectionTitle('1. Descrição do Sistema e Problema Resolvido');
  addParagraph(`Descrição do sistema: ${id.systemDescription || 'Não informada.'}`);
  addParagraph(`Problema que o sistema pretende resolver: ${id.problemStatement || 'Não informado.'}`);

  // Plano de Implementação do MVP (Fevereiro)
  addSectionTitle('2. Escopo de Implementação de Fevereiro (MVP)');
  if (workspace.useCaseLab.useCases.length === 0) {
    addParagraph('Nenhuma funcionalidade cadastrada para priorização.');
  } else {
    const priorityLabel = (p?: string, depth?: string) => {
      if (p === 'complementary') return 'Complementar (se houver tempo)';
      if (p === 'future') return 'Futura (próxima etapa)';
      return depth === 'simplified'
        ? 'Essencial — Simplificada (fevereiro)'
        : 'Essencial — Completa (fevereiro)';
    };
    autoTable(doc, {
      startY: y,
      margin: { left: marginX, right: marginX },
      theme: 'striped',
      styles: { fontSize: 8.3, cellPadding: 2 },
      headStyles: { fillColor: [15, 23, 42], textColor: 255 },
      head: [['Funcionalidade', 'Classificação / Escopo', 'Atores Associados']],
      body: workspace.useCaseLab.useCases.map((uc) => [
        uc.name,
        priorityLabel(uc.priority, uc.implementationDepth),
        uc.actorIds
          .map((aid) => workspace.useCaseLab.actors.find((a) => a.id === aid)?.name)
          .filter(Boolean)
          .join(', ') || '—',
      ]),
    });
    y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 7;
  }

  // Pré-requisitos de implementação e Conhecimentos
  addSectionTitle('3. Pré-requisitos de Implementação e Aprendizagem');
  const skills = workspace.mvpScope?.skills ?? [];
  if (skills.length === 0) {
    addParagraph('Nenhum pré-requisito técnico mapeado nesta etapa.');
  } else {
    const areaLabel = (a: string) =>
      a === 'interface' ? 'Interface' : a === 'logic' ? 'Lógica' : a === 'data' ? 'Dados' : 'Testes';
    const masteryLabel = (m: string) =>
      m === 'known' ? 'Já sabemos' : m === 'practice' ? 'Precisamos praticar' : 'Precisamos aprender';
    autoTable(doc, {
      startY: y,
      margin: { left: marginX, right: marginX },
      theme: 'grid',
      styles: { fontSize: 8, cellPadding: 2 },
      headStyles: { fillColor: [15, 23, 42], textColor: 255 },
      head: [['Área', 'Funcionalidade', 'Conhecimento Técnico', 'Situação']],
      body: skills.map((sk) => [
        areaLabel(sk.area),
        sk.requirementCode ? `${sk.requirementCode} — ${sk.featureName}` : sk.featureName,
        sk.topic,
        masteryLabel(sk.mastery),
      ]),
    });
    y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 7;
  }

  // Resultado Esperado na Entrega de Fevereiro
  addSectionTitle('4. Resultado Esperado na Entrega de Fevereiro');
  addParagraph(
    `Resultado esperado: ${workspace.mvpScope?.expectedOutcome || 'Não informado.'}`,
  );
  if (workspace.mvpScope?.simplifiedCriteriaNote) {
    addParagraph(
      `Critérios simplificados / limitações do MVP: ${workspace.mvpScope.simplifiedCriteriaNote}`,
    );
  }

  // Resultado das Verificações Estruturais
  addSectionTitle('5. Resultado das Verificações Estruturais');
  if (issues.length === 0) {
    addParagraph(
      'Nenhuma inconsistência estrutural detectada automaticamente. Observação: a avaliação conceitual dos diagramas será realizada pela professora.',
    );
  } else {
    autoTable(doc, {
      startY: y,
      margin: { left: marginX, right: marginX },
      theme: 'grid',
      styles: { fontSize: 8, cellPadding: 2 },
      headStyles: { fillColor: [158, 27, 34], textColor: 255 },
      head: [['Etapa', 'Severidade', 'Inconsistência', 'Orientação']],
      body: issues.map((iss) => [
        iss.lab.toUpperCase(),
        iss.severity === 'error' ? 'Obrigatório' : 'Aviso',
        iss.title,
        iss.howToFix,
      ]),
    });
  }

  // Páginas individuais para cada um dos 4 diagramas
  for (const diag of diagrams) {
    if (!diag.svgElement) continue;
    const { dataUrl, width, height } = await svgElementToPngDataUrl(diag.svgElement);
    const isLandscape = width > height * 1.1;
    doc.addPage('a4', isLandscape ? 'landscape' : 'portrait');

    const pw = doc.internal.pageSize.getWidth();
    const ph = doc.internal.pageSize.getHeight();
    const padX = 14;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(15, 23, 42);
    doc.text(diag.title, padX, 15);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.text(
      `${diag.subtitle} • Projeto: ${id.projectName || 'Projeto'} • Equipe: ${id.teamName || 'Equipe'}`,
      padX,
      20.5,
    );
    doc.setDrawColor(226, 232, 240);
    doc.line(padX, 23, pw - padX, 23);

    const maxW = pw - padX * 2;
    const maxH = ph - 36;
    const ratio = Math.min(maxW / width, maxH / height);
    const renderW = width * ratio;
    const renderH = height * ratio;
    const offsetX = padX + (maxW - renderW) / 2;
    const offsetY = 27;

    doc.addImage(dataUrl, 'PNG', offsetX, offsetY, renderW, renderH);
  }

  // Rodapé com numeração de páginas
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    const pw = doc.internal.pageSize.getWidth();
    const ph = doc.internal.pageSize.getHeight();
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text(
      `UEPB · ${ACADEMIC_CONFIG.discipline} · ${id.teamName || 'Equipe'}`,
      14,
      ph - 7,
    );
    doc.text(`Página ${i} de ${totalPages}`, pw - 14, ph - 7, { align: 'right' });
  }

  const fileName = buildUmlPdfFileName(workspace);
  const blob = doc.output('blob');
  const blobUrl = URL.createObjectURL(blob);

  return { doc, fileName, blobUrl, generatedAt };
}
