import { ACADEMIC_CONFIG } from '../config/academic';
import type { ClassTeamInfo } from '../config/teams';
import type { ClassShift, UmlLabWorkspace } from '../types/uml';

function getStorageKey(scopeKey: string): string {
  return `uepb_uml_lab_${scopeKey}_v1`;
}

export function createId(prefix: string): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 8)}_${Date.now().toString(36)}`;
}

export function createEmptyWorkspace(
  shift: ClassShift = 'MANHA',
  team?: ClassTeamInfo,
): UmlLabWorkspace {
  return {
    version: 1,
    updatedAt: new Date().toISOString(),
    currentStep: 'identification',
    classroomUrl: ACADEMIC_CONFIG.defaultClassroomUrl,
    identification: {
      fullName: team ? team.integrantes : '',
      registration: team ? team.id : '',
      classShift: shift,
      teamName: team ? `${team.id} · ${team.name}` : '',
      projectName: team ? team.name : '',
      systemDescription: team ? team.description : '',
      problemStatement: team ? team.problemStatement : '',
    },
    requirements: team?.preloadedRequirements ? [...team.preloadedRequirements] : [],
    useCaseLab: {
      actors: [],
      useCases: [],
      relationships: [],
    },
    mvpScope: {
      expectedOutcome: '',
      simplifiedCriteriaNote: '',
      skills: [],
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

export function loadWorkspace(
  scopeKey = 'default',
  shift: ClassShift = 'MANHA',
  team?: ClassTeamInfo,
): UmlLabWorkspace {
  try {
    const raw = window.localStorage.getItem(getStorageKey(scopeKey));
    const base = createEmptyWorkspace(shift, team);
    if (!raw) return base;
    const parsed = JSON.parse(raw) as Partial<UmlLabWorkspace>;
    const mergedId = { ...base.identification, ...(parsed.identification ?? {}) };
    if (team && !mergedId.problemStatement.trim()) {
      mergedId.problemStatement = team.problemStatement;
    }
    return {
      ...base,
      ...parsed,
      identification: mergedId,
      requirements:
        Array.isArray(parsed.requirements) && parsed.requirements.length > 0
          ? parsed.requirements
          : base.requirements,
      useCaseLab: { ...base.useCaseLab, ...(parsed.useCaseLab ?? {}) },
      mvpScope: { ...base.mvpScope, ...(parsed.mvpScope ?? {}) },
      activityLab: { ...base.activityLab, ...(parsed.activityLab ?? {}) },
      classLab: { ...base.classLab, ...(parsed.classLab ?? {}) },
      sequenceLab: { ...base.sequenceLab, ...(parsed.sequenceLab ?? {}) },
      reflection: { ...base.reflection, ...(parsed.reflection ?? {}) },
    };
  } catch {
    return createEmptyWorkspace(shift, team);
  }
}

export function saveWorkspace(workspace: UmlLabWorkspace, scopeKey = 'default'): void {
  try {
    const payload: UmlLabWorkspace = {
      ...workspace,
      updatedAt: new Date().toISOString(),
    };
    window.localStorage.setItem(getStorageKey(scopeKey), JSON.stringify(payload));
  } catch {
    // Ignora falhas de cota em navegação privada
  }
}

export function clearWorkspace(
  scopeKey = 'default',
  shift: ClassShift = 'MANHA',
  team?: ClassTeamInfo,
): UmlLabWorkspace {
  try {
    window.localStorage.removeItem(getStorageKey(scopeKey));
  } catch {
    // Ignora
  }
  return createEmptyWorkspace(shift, team);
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
