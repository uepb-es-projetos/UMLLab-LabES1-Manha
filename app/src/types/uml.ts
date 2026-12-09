export type ClassShift = 'MANHA' | 'NOITE';

export type LabStepId =
  | 'identification'
  | 'lab-01'
  | 'prioritization'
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
  kind: 'RF' | 'RNF' | 'HU';
}

// ---------------- LAB 01: CASOS DE USO ----------------
export type ActorKind = 'person' | 'organization' | 'external_system';

export interface UseCaseActor {
  id: string;
  name: string;
  actorKind?: ActorKind;
  roleDescription?: string;
}

export type FeaturePriority = 'essential' | 'complementary' | 'future';
export type ImplementationDepth = 'complete' | 'simplified';

export interface UseCaseItem {
  id: string;
  name: string;
  actorIds: string[];
  requirementId?: string;
  priority?: FeaturePriority;
  implementationDepth?: ImplementationDepth;
  mvpNotes?: string;
}

export type SkillMastery = 'known' | 'practice' | 'learn';

export interface ImplementationSkillItem {
  id: string;
  requirementCode?: string;
  featureName: string;
  area: 'interface' | 'logic' | 'data' | 'tests';
  topic: string;
  mastery: SkillMastery;
}

export interface MvpScopeData {
  expectedOutcome: string;
  simplifiedCriteriaNote: string;
  skills: ImplementationSkillItem[];
}

export type UseCaseRelationType = 'include' | 'extend' | 'generalization';

export interface UseCaseRelationship {
  id: string;
  type: UseCaseRelationType;
  sourceId: string;
  targetId: string;
  condition?: string;
}

export interface UseCaseLabData {
  actors: UseCaseActor[];
  useCases: UseCaseItem[];
  relationships: UseCaseRelationship[];
}

// ---------------- LAB 02: ATIVIDADES ----------------
export type ActivityNodeKind = 'action' | 'decision' | 'merge' | 'fork';
export type DecisionFalseOutcomeMode = 'continue' | 'return_previous' | 'end_activity';

export interface ActivityStepNode {
  id: string;
  kind: ActivityNodeKind;
  label: string;
  swimlane?: string;
  trueBranchLabel?: string;
  trueAction?: string;
  falseBranchLabel?: string;
  falseAction?: string;
  falseOutcomeMode?: DecisionFalseOutcomeMode;
  falseReturnsToPrevious?: boolean;
  parallelActions?: string[];
}

export interface ActivityLabData {
  selectedUseCaseId: string;
  featureName: string;
  requirementId?: string;
  startTrigger: string;
  useSwimlanes?: boolean;
  steps: ActivityStepNode[];
  endOutcome: string;
}

// ---------------- LAB 03: CLASSES ----------------
export type SimpleAttributeType =
  | 'String'
  | 'int'
  | 'float'
  | 'double'
  | 'boolean'
  | 'Date'
  | 'List'
  | string;

export type Visibility = '-' | '+' | '#' | '~';

export interface ClassAttribute {
  id: string;
  name: string;
  type: SimpleAttributeType;
  visibility: Visibility;
  defaultValue?: string;
}

export interface ClassMethod {
  id: string;
  name: string;
  parameters?: string;
  returnType: string;
  visibility: Visibility;
}

export interface UmlClassItem {
  id: string;
  name: string;
  responsibility?: string;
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
export type SequenceParticipantKind =
  | 'actor'
  | 'boundary'
  | 'control'
  | 'entity'
  | 'database'
  | 'external';

export interface SequenceParticipant {
  id: string;
  name: string;
  kind: SequenceParticipantKind;
}

export type SequenceMessageType = 'sync' | 'return' | 'async';
export type SequenceFragmentKind = 'none' | 'alt' | 'opt' | 'loop';

export interface SequenceMessage {
  id: string;
  fromId: string;
  toId: string;
  label: string;
  type: SequenceMessageType;
  condition?: string;
  fragmentKind?: SequenceFragmentKind;
  elseLabel?: string;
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
  mvpScope: MvpScopeData;
  activityLab: ActivityLabData;
  classLab: ClassLabData;
  sequenceLab: SequenceLabData;
  reflection: FinalReflection;
  pdfGeneratedAt?: string;
}
