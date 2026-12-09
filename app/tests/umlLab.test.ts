import { describe, expect, it } from 'vitest';
import {
  createEmptyWorkspace,
  exportWorkspaceBackup,
  importWorkspaceBackup,
} from '../src/storage/labStorage';
import { buildUmlPdfFileName } from '../src/reports/umlPdfGenerator';
import { validateWorkspace } from '../src/validation/structuralValidator';

describe('UML Lab — Validações, Storage e PDF', () => {
  it('detecta campos obrigatórios e diagramas vazios no workspace inicial', () => {
    const ws = createEmptyWorkspace();
    const issues = validateWorkspace(ws);
    expect(issues.some((i) => i.id === 'id-required-fields')).toBe(true);
    expect(issues.some((i) => i.id === 'uc-no-actors')).toBe(true);
    expect(issues.some((i) => i.id === 'act-no-steps')).toBe(true);
    expect(issues.some((i) => i.id === 'cls-empty')).toBe(true);
    expect(issues.some((i) => i.id === 'seq-few-participants')).toBe(true);
  });

  it('detecta ator sem funcionalidade e classe duplicada', () => {
    const ws = createEmptyWorkspace();
    ws.identification = {
      fullName: 'Maria Silva',
      registration: '202600123',
      classShift: 'NOITE',
      teamName: 'Equipe E1',
      projectName: 'Sertão Ágil',
      systemDescription: 'Sistema de gestão acadêmica.',
      problemStatement: 'Organizar entregas e frequência.',
    };
    ws.useCaseLab.actors = [{ id: 'a1', name: 'Professor' }];
    ws.classLab.classes = [
      { id: 'c1', name: 'Aluno', attributes: [], methods: [] },
      { id: 'c2', name: 'aluno', attributes: [], methods: [] },
    ];
    const issues = validateWorkspace(ws);
    expect(issues.some((i) => i.id === 'uc-actor-orphan-a1')).toBe(true);
    expect(issues.some((i) => i.id === 'cls-dup-aluno')).toBe(true);
  });

  it('exporta e restaura backup JSON preservando dados', () => {
    const ws = createEmptyWorkspace();
    ws.identification.fullName = 'João Pedro';
    ws.identification.registration = '2026999';
    const json = exportWorkspaceBackup(ws);
    const restored = importWorkspaceBackup(json);
    expect(restored.identification.fullName).toBe('João Pedro');
    expect(restored.identification.registration).toBe('2026999');
  });

  it('gera o nome do arquivo PDF no padrão UML_LAB_NOME_DO_ALUNO_MATRICULA.pdf', () => {
    const ws = createEmptyWorkspace();
    ws.identification.fullName = 'Ana Clara Souza';
    ws.identification.registration = '202612345';
    expect(buildUmlPdfFileName(ws)).toBe('UML_LAB_ANA_CLARA_SOUZA_202612345.pdf');
  });
});
