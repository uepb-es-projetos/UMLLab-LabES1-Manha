import type { Multiplicity, UmlLabWorkspace, ValidationIssue } from '../types/uml';

const VALID_MULTIPLICITIES = new Set<Multiplicity>(['1', '0..1', '0..*', '1..*']);

function hasCycle(edges: Array<{ source: string; target: string }>): boolean {
  const adj = new Map<string, string[]>();
  for (const e of edges) {
    const list = adj.get(e.source) ?? [];
    list.push(e.target);
    adj.set(e.source, list);
  }
  const state = new Map<string, 0 | 1 | 2>();
  const dfs = (node: string): boolean => {
    state.set(node, 1);
    for (const next of adj.get(node) ?? []) {
      const s = state.get(next) ?? 0;
      if (s === 1) return true;
      if (s === 0 && dfs(next)) return true;
    }
    state.set(node, 2);
    return false;
  };
  for (const key of adj.keys()) {
    if ((state.get(key) ?? 0) === 0 && dfs(key)) return true;
  }
  return false;
}

export function validateWorkspace(workspace: UmlLabWorkspace): ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  // 0. Identificação da equipe
  const id = workspace.identification;
  if (!id.teamName.trim() || !id.projectName.trim()) {
    issues.push({
      id: 'id-required-fields',
      lab: 'identification',
      severity: 'error',
      title: 'Equipe ou Nome do projeto não preenchido.',
      howToFix:
        'Selecione uma equipe ou preencha os campos Equipe e Projeto na etapa inicial.',
    });
  }
  if (!id.systemDescription.trim() || !id.problemStatement.trim()) {
    issues.push({
      id: 'id-context-fields',
      lab: 'identification',
      severity: 'warning',
      title: 'Descrição do sistema ou problema a resolver está em branco.',
      howToFix:
        'Descreva brevemente o sistema e o problema que ele resolve para contextualizar os diagramas e o relatório PDF.',
    });
  }

  // 1. LAB 01 — Casos de Uso
  const { actors, useCases, relationships } = workspace.useCaseLab;
  if (actors.length === 0) {
    issues.push({
      id: 'uc-no-actors',
      lab: 'lab-01',
      severity: 'error',
      title: 'Nenhum ator cadastrado no Diagrama de Casos de Uso.',
      howToFix: 'Adicione pelo menos um ator (ex.: Aluno, Professor, Cliente, Administrador).',
    });
  }
  if (useCases.length === 0) {
    issues.push({
      id: 'uc-no-usecases',
      lab: 'lab-01',
      severity: 'error',
      title: 'Nenhuma funcionalidade (caso de uso) cadastrada.',
      howToFix: 'Cadastre as principais funcionalidades que os atores executam no sistema.',
    });
  }

  const seenActors = new Set<string>();
  for (const actor of actors) {
    const norm = actor.name.trim().toLowerCase();
    if (norm && seenActors.has(norm)) {
      issues.push({
        id: `uc-actor-dup-${actor.id}`,
        lab: 'lab-01',
        severity: 'error',
        title: `Ator duplicado: "${actor.name}".`,
        howToFix: 'Remova o ator repetido e associe as funcionalidades a um único ator.',
      });
    }
    seenActors.add(norm);

    const hasUseCase = useCases.some((uc) => uc.actorIds.includes(actor.id));
    const hasGen = relationships.some(
      (r) => r.type === 'generalization' && (r.sourceId === actor.id || r.targetId === actor.id),
    );
    if (!hasUseCase && !hasGen) {
      issues.push({
        id: `uc-actor-orphan-${actor.id}`,
        lab: 'lab-01',
        severity: 'warning',
        title: `O ator "${actor.name}" não possui funcionalidades associadas.`,
        howToFix: `Associe "${actor.name}" a pelo menos um caso de uso ou remova o ator se não for utilizado.`,
      });
    }
  }

  const seenUcs = new Set<string>();
  for (const uc of useCases) {
    const norm = uc.name.trim().toLowerCase();
    if (norm && seenUcs.has(norm)) {
      issues.push({
        id: `uc-dup-${uc.id}`,
        lab: 'lab-01',
        severity: 'warning',
        title: `Caso de uso duplicado: "${uc.name}".`,
        howToFix: 'Não duplique funcionalidades; associe múltiplos atores ao mesmo caso de uso.',
      });
    }
    seenUcs.add(norm);

    const hasActor = uc.actorIds.some((aid) => actors.some((a) => a.id === aid));
    const isIncludedOrExtended = relationships.some(
      (r) => (r.type === 'include' || r.type === 'extend') && (r.sourceId === uc.id || r.targetId === uc.id),
    );
    if (!hasActor && !isIncludedOrExtended) {
      issues.push({
        id: `uc-disconnected-${uc.id}`,
        lab: 'lab-01',
        severity: 'warning',
        title: `Caso de uso desconectado: "${uc.name}".`,
        howToFix: `Vincule "${uc.name}" a pelo menos um ator ou a outro caso de uso via «include» / «extend».`,
      });
    }
  }

  for (const rel of relationships) {
    if (rel.sourceId === rel.targetId) {
      issues.push({
        id: `uc-invalid-self-rel-${rel.id}`,
        lab: 'lab-01',
        severity: 'error',
        title: 'Relacionamento inválido: elemento conectado a si mesmo.',
        howToFix: 'Selecione dois elementos diferentes para origem e destino do relacionamento.',
      });
      continue;
    }
    if (rel.type === 'generalization') {
      const ok = actors.some((a) => a.id === rel.sourceId) && actors.some((a) => a.id === rel.targetId);
      if (!ok) {
        issues.push({
          id: `uc-invalid-gen-${rel.id}`,
          lab: 'lab-01',
          severity: 'error',
          title: 'Generalização aponta para ator inexistente.',
          howToFix: 'Remova ou edite este relacionamento selecionando atores válidos.',
        });
      }
    } else {
      const ok = useCases.some((u) => u.id === rel.sourceId) && useCases.some((u) => u.id === rel.targetId);
      if (!ok) {
        issues.push({
          id: `uc-invalid-uc-rel-${rel.id}`,
          lab: 'lab-01',
          severity: 'error',
          title: `Relacionamento «${rel.type}» aponta para caso de uso inexistente.`,
          howToFix: 'Remova ou edite este relacionamento selecionando casos de uso válidos.',
        });
      }
    }
  }

  const actorGenEdges = relationships
    .filter((r) => r.type === 'generalization')
    .map((r) => ({ source: r.sourceId, target: r.targetId }));
  if (hasCycle(actorGenEdges)) {
    issues.push({
      id: 'uc-circular-gen',
      lab: 'lab-01',
      severity: 'error',
      title: 'Generalização circular detectada entre atores.',
      howToFix: 'Um ator não pode herdar direta ou indiretamente de si mesmo. Remova o ciclo.',
    });
  }

  // 2. LAB 02 — Atividades
  const act = workspace.activityLab;
  if (act.selectedUseCaseId && !useCases.some((u) => u.id === act.selectedUseCaseId)) {
    issues.push({
      id: 'act-stale-usecase-ref',
      lab: 'lab-02',
      severity: 'warning',
      title: 'A funcionalidade referenciada do LAB 01 foi removida ou alterada.',
      howToFix: 'Selecione novamente uma funcionalidade atualizada do LAB 01.',
    });
  }
  if (!act.featureName.trim()) {
    issues.push({
      id: 'act-no-feature',
      lab: 'lab-02',
      severity: 'error',
      title: 'Nenhuma funcionalidade selecionada para o Diagrama de Atividades.',
      howToFix: 'Selecione uma funcionalidade cadastrada no LAB 01 ou informe o nome da funcionalidade.',
    });
  }
  if (act.steps.length === 0) {
    issues.push({
      id: 'act-no-steps',
      lab: 'lab-02',
      severity: 'error',
      title: 'Diagrama de Atividades sem etapas ou ações.',
      howToFix: 'Adicione as ações executadas na funcionalidade para formar o fluxo entre início e fim.',
    });
  } else {
    act.steps.forEach((step, idx) => {
      if (step.kind === 'action' && !step.label.trim()) {
        issues.push({
          id: `act-empty-action-${step.id}`,
          lab: 'lab-02',
          severity: 'error',
          title: `Etapa ${idx + 1} (Ação) está sem descrição.`,
          howToFix: 'Informe o nome da ação realizada nesta etapa.',
        });
      }
      if (step.kind === 'decision') {
        if (!step.label.trim() || !step.trueAction?.trim() || !step.falseAction?.trim()) {
          issues.push({
            id: `act-incomplete-decision-${step.id}`,
            lab: 'lab-02',
            severity: 'error',
            title: `Decisão incompleta na etapa ${idx + 1}.`,
            howToFix:
              'Preencha a condição verificada, o caminho [Sim] e o caminho [Não].',
          });
        }
      }
    });
    if (!act.endOutcome.trim()) {
      issues.push({
        id: 'act-no-end',
        lab: 'lab-02',
        severity: 'warning',
        title: 'Atividade sem continuidade final definida.',
        howToFix: 'Informe como a funcionalidade termina para encerrar o fluxo no nó final.',
      });
    }
  }

  // 3. LAB 03 — Classes
  const cls = workspace.classLab;
  if (cls.classes.length === 0) {
    issues.push({
      id: 'cls-empty',
      lab: 'lab-03',
      severity: 'error',
      title: 'Nenhuma classe cadastrada no Diagrama de Classes.',
      howToFix: 'Cadastre os principais elementos do domínio do seu sistema (ex.: Aluno, Pedido, Produto).',
    });
  }

  const seenNames = new Map<string, number>();
  for (const c of cls.classes) {
    if (!c.name.trim()) {
      issues.push({
        id: `cls-unnamed-${c.id}`,
        lab: 'lab-03',
        severity: 'error',
        title: 'Existe uma classe sem nome definido.',
        howToFix: 'Informe um nome claro no singular para cada classe (ex.: Aluno, Turma).',
      });
    }
    const norm = c.name.trim().toLowerCase();
    seenNames.set(norm, (seenNames.get(norm) ?? 0) + 1);
    if (c.attributes.length === 0 && c.methods.length === 0) {
      issues.push({
        id: `cls-empty-members-${c.id}`,
        lab: 'lab-03',
        severity: 'warning',
        title: `A classe "${c.name}" não possui atributos nem operações.`,
        howToFix: `Adicione as informações (atributos) pertencentes a "${c.name}".`,
      });
    }
  }
  for (const [name, count] of seenNames.entries()) {
    if (name && count > 1) {
      issues.push({
        id: `cls-dup-${name}`,
        lab: 'lab-03',
        severity: 'error',
        title: `Classe duplicada detectada: "${name}".`,
        howToFix: 'Renomeie ou remova a classe duplicada para evitar ambiguidade no modelo de domínio.',
      });
    }
  }

  for (const rel of cls.relationships) {
    const srcOk = cls.classes.some((c) => c.id === rel.sourceClassId);
    const tgtOk = cls.classes.some((c) => c.id === rel.targetClassId);
    if (!srcOk || !tgtOk || rel.sourceClassId === rel.targetClassId) {
      issues.push({
        id: `cls-invalid-rel-${rel.id}`,
        lab: 'lab-03',
        severity: 'error',
        title: 'Relacionamento entre classes inválido.',
        howToFix: 'Selecione duas classes distintas e válidas para o relacionamento.',
      });
    }
    if (rel.kind !== 'generalization' && rel.kind !== 'dependency') {
      if (!VALID_MULTIPLICITIES.has(rel.sourceMultiplicity) || !VALID_MULTIPLICITIES.has(rel.targetMultiplicity)) {
        issues.push({
          id: `cls-invalid-mult-${rel.id}`,
          lab: 'lab-03',
          severity: 'warning',
          title: 'Multiplicidade ausente ou inválida em relacionamento de classes.',
          howToFix: 'Escolha uma multiplicidade válida (1, 0..1, 0..* ou 1..*) para ambas as pontas.',
        });
      }
    }
  }

  const classGenEdges = cls.relationships
    .filter((r) => r.kind === 'generalization')
    .map((r) => ({ source: r.sourceClassId, target: r.targetClassId }));
  if (hasCycle(classGenEdges)) {
    issues.push({
      id: 'cls-circular-gen',
      lab: 'lab-03',
      severity: 'error',
      title: 'Herança circular detectada entre classes.',
      howToFix: 'Uma classe não pode herdar direta ou indiretamente de si mesma. Remova o ciclo.',
    });
  }

  // 4. LAB 04 — Sequência
  const seq = workspace.sequenceLab;
  if (seq.participants.length < 2) {
    issues.push({
      id: 'seq-few-participants',
      lab: 'lab-04',
      severity: 'error',
      title: 'Diagrama de Sequência precisa de pelo menos 2 participantes.',
      howToFix: 'Adicione quem inicia a operação (ex.: ator) e quem recebe/processa (ex.: Interface, API).',
    });
  }
  if (seq.messages.length === 0) {
    issues.push({
      id: 'seq-no-messages',
      lab: 'lab-04',
      severity: 'error',
      title: 'Nenhuma mensagem trocada no Diagrama de Sequência.',
      howToFix: 'Cadastre as mensagens em ordem cronológica entre remetente e destinatário.',
    });
  }
  for (const msg of seq.messages) {
    const fromOk = seq.participants.some((p) => p.id === msg.fromId);
    const toOk = seq.participants.some((p) => p.id === msg.toId);
    if (!fromOk || !toOk || !msg.label.trim()) {
      issues.push({
        id: `seq-invalid-msg-${msg.id}`,
        lab: 'lab-04',
        severity: 'error',
        title: 'Mensagem sem origem, destino ou descrição válida.',
        howToFix: 'Verifique se o remetente, o destinatário e o texto da operação estão preenchidos.',
      });
    }
  }

  // 5. Questões finais
  const ref = workspace.reflection;
  if (!ref.detailedFeature.trim() || !ref.implementationHelp.trim() || !ref.clarifiedRule.trim()) {
    issues.push({
      id: 'delivery-reflection-missing',
      lab: 'delivery',
      severity: 'warning',
      title: 'Respostas das questões finais da atividade ainda não preenchidas.',
      howToFix: 'Responda às 3 perguntas curtas na etapa final antes de gerar o relatório PDF.',
    });
  }

  return issues;
}
