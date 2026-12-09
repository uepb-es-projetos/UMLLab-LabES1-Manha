import React, { useState } from 'react';
import type { ClassTeamInfo } from '../config/teams';

interface ProjectsDirectoryPageProps {
  teams: ClassTeamInfo[];
  shiftLabel: string;
  onSelectTeam: (team: ClassTeamInfo) => void;
}

export const ProjectsDirectoryPage: React.FC<ProjectsDirectoryPageProps> = ({
  teams,
  shiftLabel,
  onSelectTeam,
}) => {
  const [query, setQuery] = useState('');

  const normalized = query.trim().toLowerCase();
  const filtered = normalized
    ? teams.filter(
        (t) =>
          t.id.toLowerCase().includes(normalized) ||
          t.name.toLowerCase().includes(normalized) ||
          t.po.toLowerCase().includes(normalized) ||
          t.integrantes.toLowerCase().includes(normalized) ||
          t.description.toLowerCase().includes(normalized),
      )
    : teams;

  return (
    <div className="rounded border border-[#E2E8F0] bg-white overflow-hidden">
      {/* Barra superior da lista — mesmo padrão do painel da imagem */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] px-5 py-3.5">
        <div className="flex items-center gap-2.5">
          <h2 className="text-[15px] font-bold text-[#0F172A]">
            Projetos ({filtered.length})
          </h2>
          <span className="text-xs text-[#64748B]">&middot; {shiftLabel}</span>
        </div>

        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar projeto ou integrante..."
          className="w-full sm:w-64 rounded border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#9E1B22] focus:outline-none"
        />
      </div>

      {/* Linhas de Projetos */}
      <div className="divide-y divide-[#E2E8F0]">
        {filtered.length === 0 ? (
          <div className="px-5 py-8 text-center text-xs text-[#64748B]">
            Nenhum projeto encontrado para &ldquo;{query}&rdquo;.
          </div>
        ) : (
          filtered.map((team) => (
            <div
              key={team.id}
              className="grid gap-4 px-5 py-4 md:grid-cols-12 md:items-center hover:bg-[#F8FAFC]/60 transition"
            >
              {/* Coluna 1: ID + Nome + Descrição */}
              <div className="md:col-span-5 space-y-1">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center justify-center rounded border border-[#E2E8F0] bg-[#F8FAFC] px-1.5 py-0.5 font-mono text-[11px] font-bold text-[#334155]">
                    {team.id}
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelectTeam(team)}
                    className="text-left text-[14px] font-bold text-[#0F172A] hover:text-[#9E1B22]"
                  >
                    {team.name}
                  </button>
                </div>
                <p className="text-xs text-[#475569] leading-relaxed">
                  {team.description}
                </p>
              </div>

              {/* Coluna 2: PO + Integrantes */}
              <div className="md:col-span-5 space-y-1 text-xs">
                <div>
                  <span className="font-bold text-[#9E1B22] mr-1">PO:</span>
                  <span className="font-semibold text-[#0F172A]">{team.po}</span>
                </div>
                <p className="text-[11.5px] text-[#64748B] leading-relaxed">
                  {team.integrantes}
                </p>
              </div>

              {/* Coluna 3: Botão Acessar UML */}
              <div className="md:col-span-2 flex md:justify-end">
                <button
                  type="button"
                  onClick={() => onSelectTeam(team)}
                  className="inline-flex items-center justify-center rounded bg-[#9E1B22] px-4 py-2 text-xs font-bold text-white hover:bg-[#7E1218] transition whitespace-nowrap"
                >
                  Acessar UML
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
