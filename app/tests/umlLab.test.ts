import { describe, expect, it } from 'vitest';
import {
  createEmptyWorkspace,
  exportWorkspaceBackup,
  importWorkspaceBackup,
} from '../src/storage/labStorage';
import { buildUmlPdfFileName } from '../src/reports/umlPdfGenerator';
import { validateWorkspace } from '../src/validation/structuralValidator';

describe('UML Lab — Validações, Storage e PDF por Equipe', () => {
  it('detecta campos obrigatórios e diagramas vazios no workspace inicial', () => {
    const ws = createEmptyWorkspace();
    const issues = validateWorkspace(ws);
    expect(issues.some((i) => i.id === 'id-required-fields')).toBe(true);
    expect(issues.some((i) => i.id === 'uc-no-actors')).toBe(true);
    expect(issues.some((i) => i.id === 'act-no-steps')).toBe(true);
    expect(issues.some((i) => i.id === 'cls-empty')).toBe(true);
    expect(issues.some((i) => i.id === 'seq-few-participants')).toBe(true);
  });

  it('detecta ator sem funcionalidade, classe duplicada e herança circular', () => {
    const ws = createEmptyWorkspace();
    ws.identification = {
      fullName: 'Equipe E1',
      registration: 'E1',
      classShift: 'NOITE',
      teamName: 'E1 · Sertão Ágil',
      projectName: 'Sertão Ágil',
      systemDescription: 'Sistema de gestão acadêmica.',
      problemStatement: 'Organizar entregas e frequência.',
    };
    ws.useCaseLab.actors = [{ id: 'a1', name: 'Professor' }];
    ws.classLab.classes = [
      { id: 'c1', name: 'Aluno', attributes: [], methods: [] },
      { id: 'c2', name: 'aluno', attributes: [], methods: [] },
    ];
    ws.classLab.relationships = [
      {
        id: 'r1',
        kind: 'generalization',
        sourceClassId: 'c1',
        targetClassId: 'c2',
        sourceMultiplicity: '',
        targetMultiplicity: '',
      },
      {
        id: 'r2',
        kind: 'generalization',
        sourceClassId: 'c2',
        targetClassId: 'c1',
        sourceMultiplicity: '',
        targetMultiplicity: '',
      },
    ];
    const issues = validateWorkspace(ws);
    expect(issues.some((i) => i.id === 'uc-actor-orphan-a1')).toBe(true);
    expect(issues.some((i) => i.id === 'cls-dup-aluno')).toBe(true);
    expect(issues.some((i) => i.id === 'cls-circular-gen')).toBe(true);
  });

  it('detecta referência inconsistente entre LAB 02 e LAB 01', () => {
    const ws = createEmptyWorkspace();
    ws.activityLab.selectedUseCaseId = 'uc-inexistente';
    const issues = validateWorkspace(ws);
    expect(issues.some((i) => i.id === 'act-stale-usecase-ref')).toBe(true);
  });

  it('exporta e restaura backup JSON preservando dados da equipe', () => {
    const ws = createEmptyWorkspace();
    ws.identification.teamName = 'E1 · Sertão Ágil';
    ws.identification.projectName = 'Sertão Ágil';
    const json = exportWorkspaceBackup(ws);
    const restored = importWorkspaceBackup(json);
    expect(restored.identification.teamName).toBe('E1 · Sertão Ágil');
    expect(restored.identification.projectName).toBe('Sertão Ágil');
  });

  it('gera o nome do arquivo PDF no padrão por equipe', () => {
    const ws = createEmptyWorkspace();
    ws.identification.teamName = 'E1 · Sertão Ágil';
    expect(buildUmlPdfFileName(ws)).toBe('UML_LAB_E1_SERTAO_AGIL.pdf');
  });
});
