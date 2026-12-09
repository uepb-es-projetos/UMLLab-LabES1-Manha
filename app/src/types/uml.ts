export type ClassShift = 'MANHA' | 'NOITE';

export type LabStepId =
  | 'identification'
  | 'lab-01'
  | 'lab-02'
  | 'lab-03'
  | 'lab-04'
  | 'delivery';

export interface StudentIdentification {
  fullName: string;
  registration: string;
  classShift: ClassShift;
  teamName: string;
  projectName: string;
  systemDescription: string;
  problemStatement: string;
}

export interface ProjectRequirement {
  id: string;
  code: string;
  title: string;
  kind: 'RF' | 'HU'; // Requisito Funcional ou História de Usuário
}

// ---------------- LAB 01: CASOS DE USO ----------------
export interface UseCaseActor {
  id: string;
  name: string;
  roleDescription?: string;
}

export interface UseCaseItem {
  id: string;
  name: string;
  actorIds: string[];
  requirementId?: string;
}

export type UseCaseRelationType = 'include' | 'extend' | 'generalization';

export interface UseCaseRelationship {
  id: string;
  type: UseCaseRelationType;
  sourceId: string; // include/extend: UseCase id; generalization: child Actor id
  targetId: string; // include/extend: UseCase id; generalization: parent Actor id
  condition?: string;
}

export interface UseCaseLabData {
  actors: UseCaseActor[];
  useCases: UseCaseItem[];
  relationships: UseCaseRelationship[];
}

// ---------------- LAB 02: ATIVIDADES ----------------
export type ActivityNodeKind = 'action' | 'decision';

export interface ActivityStepNode {
  id: string;
  kind: ActivityNodeKind;
  label: string; // For action: action name; For decision: condition question
  trueBranchLabel?: string; // e.g., "Dados válidos"
  trueAction?: string; // e.g., "Salvar registro no sistema"
  falseBranchLabel?: string; // e.g., "Dados inválidos"
  falseAction?: string; // e.g., "Exibir erro e solicitar correção"
  falseReturnsToPrevious?: boolean;
}

export interface ActivityLabData {
  selectedUseCaseId: string;
  featureName: string;
  requirementId?: string;
  startTrigger: string;
  steps: ActivityStepNode[];
  endOutcome: string;
}

// ---------------- LAB 03: CLASSES ----------------
export type SimpleAttributeType =
  | 'String'
  | 'int'
  | 'double'
  | 'boolean'
  | 'Date'
  | 'List';

export type Visibility = '-' | '+';

export interface ClassAttribute {
  id: string;
  name: string;
  type: SimpleAttributeType;
  visibility: Visibility;
}

export interface ClassMethod {
  id: string;
  name: string;
  returnType: string;
  visibility: Visibility;
}

export interface UmlClassItem {
  id: string;
  name: string;
  attributes: ClassAttribute[];
  methods: ClassMethod[];
}

export type ClassRelationKind =
  | 'association'
  | 'aggregation'
  | 'composition'
  | 'generalization'
  | 'dependency';

export type Multiplicity = '1' | '0..1' | '0..*' | '1..*' | '';

export interface ClassRelationship {
  id: string;
  kind: ClassRelationKind;
  sourceClassId: string;
  targetClassId: string;
  label?: string;
  sourceMultiplicity: Multiplicity;
  targetMultiplicity: Multiplicity;
}

export interface ClassLabData {
  classes: UmlClassItem[];
  relationships: ClassRelationship[];
}

// ---------------- LAB 04: SEQUÊNCIA ----------------
export type SequenceParticipantKind = 'actor' | 'boundary' | 'control' | 'entity' | 'database';

export interface SequenceParticipant {
  id: string;
  name: string;
  kind: SequenceParticipantKind;
}

export type SequenceMessageType = 'sync' | 'return' | 'async';

export interface SequenceMessage {
  id: string;
  fromId: string;
  toId: string;
  label: string;
  type: SequenceMessageType;
  condition?: string;
}

export interface SequenceLabData {
  featureName: string;
  requirementId?: string;
  c4ReferenceNote: string;
  participants: SequenceParticipant[];
  messages: SequenceMessage[];
}

// ---------------- ATIVIDADE FINAL E ENTREGA ----------------
export interface FinalReflection {
  detailedFeature: string;
  implementationHelp: string;
  clarifiedRule: string;
}

export interface ValidationIssue {
  id: string;
  lab: 'identification' | 'lab-01' | 'lab-02' | 'lab-03' | 'lab-04' | 'delivery';
  severity: 'warning' | 'error';
  title: string;
  howToFix: string;
}

export interface UmlLabWorkspace {
  version: number;
  updatedAt: string;
  currentStep: LabStepId;
  classroomUrl: string;
  identification: StudentIdentification;
  requirements: ProjectRequirement[];
  useCaseLab: UseCaseLabData;
  activityLab: ActivityLabData;
  classLab: ClassLabData;
  sequenceLab: SequenceLabData;
  reflection: FinalReflection;
  pdfGeneratedAt?: string;
}
