import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Download, RotateCcw, Upload, AlertTriangle, ArrowLeft } from 'lucide-react';
import { ACADEMIC_CONFIG, getShiftLabel, LAB_STEPS } from './config/academic';
import { ACTIVE_SHIFT, getTeamsForShift, type ClassTeamInfo } from './config/teams';
import { ProjectsDirectoryPage } from './pages/ProjectsDirectoryPage';
import { IdentificationStep } from './pages/IdentificationStep';
import { Lab01UseCasePage } from './pages/Lab01UseCasePage';
import { Lab02ActivityPage } from './pages/Lab02ActivityPage';
import { Lab03ClassPage } from './pages/Lab03ClassPage';
import { Lab04SequencePage } from './pages/Lab04SequencePage';
import { DeliveryPage } from './pages/DeliveryPage';
import {
  clearWorkspace,
  exportWorkspaceBackup,
  importWorkspaceBackup,
  loadWorkspace,
  saveWorkspace,
} from './storage/labStorage';
import type { LabStepId, UmlLabWorkspace } from './types/uml';
import { validateWorkspace } from './validation/structuralValidator';

function readTeamParam(): string | null {
  try {
    const params = new URLSearchParams(window.location.search);
    return params.get('equipe');
  } catch {
    return null;
  }
}

export function App() {
  const teams = useMemo(() => getTeamsForShift(ACTIVE_SHIFT), []);
  const [selectedTeamId, setSelectedTeamId] = useState<string | null>(() => {
    const param = readTeamParam();
    return param && teams.some((t) => t.id.toUpperCase() === param.toUpperCase())
      ? param.toUpperCase()
      : null;
  });

  const activeTeam = useMemo(
    () => teams.find((t) => t.id === selectedTeamId) ?? null,
    [teams, selectedTeamId],
  );

  const scopeKey = activeTeam ? `${ACTIVE_SHIFT}_${activeTeam.id}` : `${ACTIVE_SHIFT}_default`;

  const [workspace, setWorkspace] = useState<UmlLabWorkspace>(() =>
    loadWorkspace(scopeKey, ACTIVE_SHIFT, activeTeam ?? undefined),
  );
  const [confirmReset, setConfirmReset] = useState(false);
  const [backupError, setBackupError] = useState('');
  const importInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (activeTeam) {
      saveWorkspace(workspace, scopeKey);
    }
  }, [workspace, scopeKey, activeTeam]);

  useEffect(() => {
    const onPopState = () => {
      const param = readTeamParam();
      const valid = param && teams.some((t) => t.id.toUpperCase() === param.toUpperCase())
        ? param.toUpperCase()
        : null;
      setSelectedTeamId(valid);
      if (valid) {
        const found = teams.find((t) => t.id === valid);
        setWorkspace(loadWorkspace(`${ACTIVE_SHIFT}_${valid}`, ACTIVE_SHIFT, found));
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [teams]);

  const handleSelectTeam = (team: ClassTeamInfo) => {
    const url = new URL(window.location.href);
    url.searchParams.set('equipe', team.id);
    window.history.pushState({}, '', url.toString());
    setSelectedTeamId(team.id);
    setWorkspace(loadWorkspace(`${ACTIVE_SHIFT}_${team.id}`, ACTIVE_SHIFT, team));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackToProjects = () => {
    const url = new URL(window.location.href);
    url.searchParams.delete('equipe');
    window.history.pushState({}, '', url.toString());
    setSelectedTeamId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const allIssues = useMemo(() => validateWorkspace(workspace), [workspace]);
  const currentStepIdx = LAB_STEPS.findIndex((s) => s.id === workspace.currentStep);
  const progressPercent = Math.round(((currentStepIdx + 1) / LAB_STEPS.length) * 100);

  const goToStep = (step: LabStepId) => {
    setWorkspace((prev) => ({ ...prev, currentStep: step }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleExportJson = () => {
    const content = exportWorkspaceBackup(workspace);
    const blob = new Blob([content], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `uml_lab_${activeTeam?.id ?? 'projeto'}_${workspace.identification.registration || 'rascunho'}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const restored = importWorkspaceBackup(text);
      setWorkspace(restored);
      setBackupError('');
    } catch (err) {
      setBackupError(err instanceof Error ? err.message : 'Erro ao importar backup.');
    } finally {
      e.target.value = '';
    }
  };

  const handleConfirmReset = () => {
    const fresh = clearWorkspace(scopeKey, ACTIVE_SHIFT, activeTeam ?? undefined);
    setWorkspace(fresh);
    setConfirmReset(false);
  };

  const shiftLabel = `Turma da ${getShiftLabel(ACTIVE_SHIFT)}`;

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A] border-t-4 border-[#9E1B22]">
      {/* Cabeçalho Principal no padrão exato UEPB (TaskManager / C4Model) */}
      <header className="bg-white border-b border-[#E2E8F0]">
        <div className="mx-auto max-w-[1200px] px-5 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <img
              src="./logo_uepb.png"
              alt="Universidade Estadual da Paraíba"
              className="h-12 w-auto object-contain cursor-pointer"
              onClick={handleBackToProjects}
            />
            <div className="h-9 w-px bg-[#CBD5E1]" />
            <div>
              <h1 className="text-[15px] font-bold text-[#0F172A] leading-tight">
                {ACADEMIC_CONFIG.discipline}
              </h1>
              <p className="text-xs text-[#64748B]">
                UML Lab &middot; {shiftLabel} &middot; {ACADEMIC_CONFIG.semester}
                {activeTeam ? ` · ${activeTeam.id} (${activeTeam.name})` : ''}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs">
            {activeTeam && (
              <>
                <button
                  type="button"
                  onClick={handleBackToProjects}
                  className="inline-flex items-center gap-1 font-semibold text-[#9E1B22] hover:underline"
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> Projetos ({shiftLabel})
                </button>
                <span className="text-[#CBD5E1]">|</span>
                <button
                  type="button"
                  onClick={handleExportJson}
                  className="inline-flex items-center gap-1 font-medium text-[#334155] hover:text-[#0F172A]"
                >
                  <Download className="h-3.5 w-3.5" /> Backup JSON
                </button>
                <input
                  ref={importInputRef}
                  type="file"
                  accept="application/json,.json"
                  onChange={handleImportJson}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => importInputRef.current?.click()}
                  className="inline-flex items-center gap-1 font-medium text-[#334155] hover:text-[#0F172A]"
                >
                  <Upload className="h-3.5 w-3.5" /> Restaurar
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="inline-flex items-center gap-1 font-medium text-[#64748B] hover:text-[#9E1B22]"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Reiniciar
                </button>
              </>
            )}
          </div>
        </div>

        {/* Abas de Navegação (apenas quando uma equipe está aberta) */}
        {activeTeam && (
          <div className="border-t border-[#E2E8F0] bg-white">
            <div className="mx-auto max-w-[1200px] px-5 flex items-center justify-between gap-4 overflow-x-auto">
              <nav className="flex items-center gap-1" aria-label="Etapas do laboratório">
                {LAB_STEPS.map((step) => {
                  const active = workspace.currentStep === step.id;
                  return (
                    <button
                      key={step.id}
                      type="button"
                      onClick={() => goToStep(step.id)}
                      className={`whitespace-nowrap border-b-2 px-3 py-2.5 text-xs font-semibold transition ${
                        active
                          ? 'border-[#9E1B22] text-[#9E1B22]'
                          : 'border-transparent text-[#64748B] hover:text-[#0F172A] hover:border-[#CBD5E1]'
                      }`}
                    >
                      <span className="font-mono text-[10.5px] mr-1.5 opacity-75">{step.code}</span>
                      <span>{step.shortTitle}</span>
                    </button>
                  );
                })}
              </nav>

              <span className="hidden md:inline-block whitespace-nowrap text-[11px] font-mono text-[#64748B]">
                {currentStepIdx + 1}/{LAB_STEPS.length} ({progressPercent}%)
              </span>
            </div>
            <div className="h-0.5 w-full bg-[#E2E8F0]">
              <div
                className="h-full bg-[#9E1B22] transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        )}
      </header>

      {/* Conteúdo Principal */}
      <main className="flex-1 mx-auto w-full max-w-[1200px] px-5 py-6">
        {backupError && (
          <div className="mb-4 rounded border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
            {backupError}
          </div>
        )}

        {!activeTeam ? (
          <ProjectsDirectoryPage
            teams={teams}
            shiftLabel={shiftLabel}
            onSelectTeam={handleSelectTeam}
          />
        ) : (
          <>
            {workspace.currentStep === 'identification' && (
              <IdentificationStep
                workspace={workspace}
                onUpdateIdentification={(patch) =>
                  setWorkspace((prev) => ({
                    ...prev,
                    identification: { ...prev.identification, ...patch },
                  }))
                }
                onUpdateRequirements={(requirements) =>
                  setWorkspace((prev) => ({ ...prev, requirements }))
                }
                onImportWorkspace={(restored) => setWorkspace(restored)}
                onNext={() => goToStep('lab-01')}
              />
            )}

            {workspace.currentStep === 'lab-01' && (
              <Lab01UseCasePage
                projectName={workspace.identification.projectName}
                data={workspace.useCaseLab}
                requirements={workspace.requirements}
                issues={allIssues.filter((i) => i.lab === 'lab-01')}
                onChange={(useCaseLab) => setWorkspace((prev) => ({ ...prev, useCaseLab }))}
                onPrev={() => goToStep('identification')}
                onNext={() => goToStep('lab-02')}
              />
            )}

            {workspace.currentStep === 'lab-02' && (
              <Lab02ActivityPage
                data={workspace.activityLab}
                useCases={workspace.useCaseLab.useCases}
                issues={allIssues.filter((i) => i.lab === 'lab-02')}
                onChange={(activityLab) => setWorkspace((prev) => ({ ...prev, activityLab }))}
                onPrev={() => goToStep('lab-01')}
                onNext={() => goToStep('lab-03')}
              />
            )}

            {workspace.currentStep === 'lab-03' && (
              <Lab03ClassPage
                data={workspace.classLab}
                issues={allIssues.filter((i) => i.lab === 'lab-03')}
                onChange={(classLab) => setWorkspace((prev) => ({ ...prev, classLab }))}
                onPrev={() => goToStep('lab-02')}
                onNext={() => goToStep('lab-04')}
              />
            )}

            {workspace.currentStep === 'lab-04' && (
              <Lab04SequencePage
                data={workspace.sequenceLab}
                defaultFeatureName={workspace.activityLab.featureName}
                actors={workspace.useCaseLab.actors}
                classes={workspace.classLab.classes}
                issues={allIssues.filter((i) => i.lab === 'lab-04')}
                onChange={(sequenceLab) => setWorkspace((prev) => ({ ...prev, sequenceLab }))}
                onPrev={() => goToStep('lab-03')}
                onNext={() => goToStep('delivery')}
              />
            )}

            {workspace.currentStep === 'delivery' && (
              <DeliveryPage
                workspace={workspace}
                issues={allIssues}
                onUpdateReflection={(patch) =>
                  setWorkspace((prev) => ({
                    ...prev,
                    reflection: { ...prev.reflection, ...patch },
                  }))
                }
                onUpdateClassroomUrl={(classroomUrl) =>
                  setWorkspace((prev) => ({ ...prev, classroomUrl }))
                }
                onReviewActivity={() => goToStep('lab-01')}
              />
            )}
          </>
        )}
      </main>

      {/* Rodapé Institucional */}
      <footer className="border-t border-[#E2E8F0] bg-white">
        <div className="mx-auto max-w-[1200px] px-5 py-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748B]">
          <div>
            <strong className="text-[#0F172A]">{ACADEMIC_CONFIG.institutionUpper}</strong> &middot;{' '}
            {ACADEMIC_CONFIG.campus}
          </div>
          <div>
            {ACADEMIC_CONFIG.discipline} &middot; Professora {ACADEMIC_CONFIG.professor}
          </div>
        </div>
      </footer>

      {/* Modal de Confirmação de Reinício */}
      {confirmReset && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Confirmar reinício"
        >
          <div className="w-full max-w-md rounded border border-[#E2E8F0] bg-white p-5 shadow-lg space-y-4">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="h-5 w-5 text-[#9E1B22] shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-bold text-[#0F172A]">Reiniciar atividade?</h3>
                <p className="mt-1 text-xs text-[#64748B]">
                  Isso apagará todos os diagramas e respostas salvos para esta equipe neste navegador.
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="rounded border border-[#CBD5E1] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#334155] hover:bg-slate-50"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmReset}
                className="rounded bg-[#9E1B22] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#7E1218]"
              >
                Confirmar Reinício
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
