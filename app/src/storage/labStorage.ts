import { ACADEMIC_CONFIG } from '../config/academic';
import type { UmlLabWorkspace } from '../types/uml';

const STORAGE_KEY = 'uepb_uml_lab_workspace_v1';

export function createId(prefix: string): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 8)}_${Date.now().toString(36)}`;
}

export function createEmptyWorkspace(): UmlLabWorkspace {
  return {
    version: 1,
    updatedAt: new Date().toISOString(),
    currentStep: 'identification',
    classroomUrl: ACADEMIC_CONFIG.defaultClassroomUrl,
    identification: {
      fullName: '',
      registration: '',
      classShift: 'MANHA',
      teamName: '',
      projectName: '',
      systemDescription: '',
      problemStatement: '',
    },
    requirements: [],
    useCaseLab: {
      actors: [],
      useCases: [],
      relationships: [],
    },
    activityLab: {
      selectedUseCaseId: '',
      featureName: '',
      startTrigger: 'Usuário acessa a funcionalidade no sistema',
      steps: [],
      endOutcome: 'Operação concluída e resultado exibido ao usuário',
    },
    classLab: {
      classes: [],
      relationships: [],
    },
    sequenceLab: {
      featureName: '',
      c4ReferenceNote: '',
      participants: [],
      messages: [],
    },
    reflection: {
      detailedFeature: '',
      implementationHelp: '',
      clarifiedRule: '',
    },
  };
}

export function loadWorkspace(): UmlLabWorkspace {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createEmptyWorkspace();
    const parsed = JSON.parse(raw) as Partial<UmlLabWorkspace>;
    const base = createEmptyWorkspace();
    return {
      ...base,
      ...parsed,
      identification: { ...base.identification, ...(parsed.identification ?? {}) },
      requirements: Array.isArray(parsed.requirements) ? parsed.requirements : [],
      useCaseLab: { ...base.useCaseLab, ...(parsed.useCaseLab ?? {}) },
      activityLab: { ...base.activityLab, ...(parsed.activityLab ?? {}) },
      classLab: { ...base.classLab, ...(parsed.classLab ?? {}) },
      sequenceLab: { ...base.sequenceLab, ...(parsed.sequenceLab ?? {}) },
      reflection: { ...base.reflection, ...(parsed.reflection ?? {}) },
    };
  } catch {
    return createEmptyWorkspace();
  }
}

export function saveWorkspace(workspace: UmlLabWorkspace): void {
  try {
    const payload: UmlLabWorkspace = {
      ...workspace,
      updatedAt: new Date().toISOString(),
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignora falhas de cota em navegação privada
  }
}

export function clearWorkspace(): UmlLabWorkspace {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignora
  }
  return createEmptyWorkspace();
}

export function exportWorkspaceBackup(workspace: UmlLabWorkspace): string {
  return JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      platform: 'UML Lab — UEPB',
      workspace,
    },
    null,
    2,
  );
}

export function importWorkspaceBackup(rawJson: string): UmlLabWorkspace {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    throw new Error('O arquivo selecionado não contém um JSON válido.');
  }
  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Estrutura de backup inválida.');
  }
  const candidate =
    'workspace' in parsed && parsed.workspace && typeof parsed.workspace === 'object'
      ? (parsed.workspace as Partial<UmlLabWorkspace>)
      : (parsed as Partial<UmlLabWorkspace>);

  if (!candidate.identification || !candidate.useCaseLab || !candidate.classLab) {
    throw new Error('O arquivo JSON não corresponde a um backup válido do UML Lab.');
  }

  const base = createEmptyWorkspace();
  return {
    ...base,
    ...candidate,
    identification: { ...base.identification, ...candidate.identification },
    requirements: Array.isArray(candidate.requirements) ? candidate.requirements : [],
    useCaseLab: { ...base.useCaseLab, ...candidate.useCaseLab },
    activityLab: { ...base.activityLab, ...(candidate.activityLab ?? {}) },
    classLab: { ...base.classLab, ...candidate.classLab },
    sequenceLab: { ...base.sequenceLab, ...(candidate.sequenceLab ?? {}) },
    reflection: { ...base.reflection, ...(candidate.reflection ?? {}) },
  };
}
