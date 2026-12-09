import React from 'react';
import type { UseCaseLabData } from '../types/uml';

interface UseCaseSvgProps {
  projectName: string;
  data: UseCaseLabData;
  svgRef?: React.Ref<SVGSVGElement>;
}

function wrapText(text: string, maxChars: number): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = '';
  for (const w of words) {
    if ((current + ' ' + w).trim().length <= maxChars) {
      current = (current + ' ' + w).trim();
    } else {
      if (current) lines.push(current);
      current = w;
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, 3);
}

export const UseCaseSvg: React.FC<UseCaseSvgProps> = ({ projectName, data, svgRef }) => {
  const { actors, useCases, relationships } = data;

  const actorCount = Math.max(actors.length, 1);
  const ucCount = Math.max(useCases.length, 1);
  const actorSpacing = 120;
  const ucSpacing = 84;

  const contentHeight = Math.max(actorCount * actorSpacing + 80, ucCount * ucSpacing + 120, 400);
  const width = 840;
  const height = contentHeight;

  const sysX = 215;
  const sysW = 410;
  const sysY = 36;
  const sysH = height - 72;

  const leftActors = actors.filter((_, i) => i % 2 === 0 || actors.length <= 3);
  const rightActors = actors.length <= 3 ? [] : actors.filter((_, i) => i % 2 === 1);

  const actorPositions = new Map<string, { x: number; y: number; side: 'left' | 'right' }>();
  leftActors.forEach((actor, idx) => {
    const step = sysH / (leftActors.length + 1);
    actorPositions.set(actor.id, { x: 95, y: sysY + step * (idx + 1), side: 'left' });
  });
  rightActors.forEach((actor, idx) => {
    const step = sysH / (rightActors.length + 1);
    actorPositions.set(actor.id, { x: 745, y: sysY + step * (idx + 1), side: 'right' });
  });

  const ucPositions = new Map<string, { x: number; y: number }>();
  useCases.forEach((uc, idx) => {
    const step = (sysH - 40) / (useCases.length + 1);
    ucPositions.set(uc.id, { x: sysX + sysW / 2, y: sysY + 34 + step * (idx + 1) });
  });

  return (
    <svg
      ref={svgRef}
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`0 0 ${width} ${height}`}
      width={width}
      height={height}
      className="bg-white select-none"
      role="img"
      aria-label="Diagrama de Casos de Uso UML"
    >
      <defs>
        <marker
          id="uc-open-arrow"
          markerWidth="10"
          markerHeight="10"
          refX="9"
          refY="5"
          orient="auto"
        >
          <path d="M 1 1 L 9 5 L 1 9" fill="none" stroke="#9E1B22" strokeWidth="1.7" />
        </marker>
        <marker
          id="uc-triangle-arrow"
          markerWidth="12"
          markerHeight="12"
          refX="11"
          refY="6"
          orient="auto"
        >
          <polygon points="1,1 11,6 1,11" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.5" />
        </marker>
      </defs>

      <rect x={0} y={0} width={width} height={height} fill="#FFFFFF" />

      {/* Fronteira do Sistema */}
      <rect
        x={sysX}
        y={sysY}
        width={sysW}
        height={sysH}
        rx={6}
        fill="#F8FAFC"
        stroke="#0F172A"
        strokeWidth={1.8}
      />
      <text
        x={sysX + sysW / 2}
        y={sysY + 24}
        textAnchor="middle"
        fontSize={13}
        fontWeight={700}
        fill="#0F172A"
      >
        {projectName.trim() || 'Sistema do Projeto'}
      </text>
      <line x1={sysX} y1={sysY + 34} x2={sysX + sysW} y2={sysY + 34} stroke="#CBD5E1" strokeWidth={1} />

      {/* Associações Ator -> Caso de Uso (linha contínua sem seta) */}
      {useCases.map((uc) => {
        const ucPos = ucPositions.get(uc.id);
        if (!ucPos) return null;
        return uc.actorIds.map((actorId) => {
          const aPos = actorPositions.get(actorId);
          if (!aPos) return null;
          const actor = actors.find((a) => a.id === actorId);
          const isBoxActor = actor?.actorKind === 'organization' || actor?.actorKind === 'external_system';
          const offset = isBoxActor ? 58 : 22;
          const startX = aPos.side === 'left' ? aPos.x + offset : aPos.x - offset;
          const endX = aPos.side === 'left' ? ucPos.x - 102 : ucPos.x + 102;
          return (
            <line
              key={`assoc-${actorId}-${uc.id}`}
              x1={startX}
              y1={aPos.y}
              x2={endX}
              y2={ucPos.y}
              stroke="#334155"
              strokeWidth={1.4}
            />
          );
        });
      })}

      {/* Relacionamentos Include / Extend / Generalização */}
      {relationships.map((rel, idx) => {
        if (rel.type === 'generalization') {
          const child = actorPositions.get(rel.sourceId);
          const parent = actorPositions.get(rel.targetId);
          if (!child || !parent) return null;
          const goingUp = parent.y < child.y;
          return (
            <line
              key={rel.id}
              x1={child.x}
              y1={goingUp ? child.y - 30 : child.y + 44}
              x2={parent.x}
              y2={goingUp ? parent.y + 44 : parent.y - 30}
              stroke="#0F172A"
              strokeWidth={1.6}
              markerEnd="url(#uc-triangle-arrow)"
            />
          );
        }

        const src = ucPositions.get(rel.sourceId);
        const tgt = ucPositions.get(rel.targetId);
        if (!src || !tgt) return null;

        const side = idx % 2 === 0 ? 1 : -1;
        const startX = side > 0 ? src.x + 102 : src.x - 102;
        const endX = side > 0 ? tgt.x + 104 : tgt.x - 104;
        const ctrlX = src.x + side * 185;
        const midY = (src.y + tgt.y) / 2;
        const labelX = 0.25 * startX + 0.5 * ctrlX + 0.25 * endX;
        const labelText =
          rel.type === 'extend' && rel.condition?.trim()
            ? `«extend» [${rel.condition.trim().slice(0, 14)}]`
            : `«${rel.type}»`;
        const boxW = Math.max(74, labelText.length * 5.8 + 12);

        return (
          <g key={rel.id}>
            <path
              d={`M ${startX} ${src.y} Q ${ctrlX} ${midY} ${endX} ${tgt.y}`}
              fill="none"
              stroke="#9E1B22"
              strokeWidth={1.7}
              strokeDasharray="6 4"
              markerEnd="url(#uc-open-arrow)"
            />
            <rect
              x={labelX - boxW / 2}
              y={midY - 10}
              width={boxW}
              height={18}
              rx={3}
              fill="#FEF2F2"
              stroke="#FCA5A5"
              strokeWidth={1}
            />
            <text
              x={labelX}
              y={midY + 3}
              textAnchor="middle"
              fontSize={10}
              fontWeight={700}
              fill="#9E1B22"
            >
              {labelText}
            </text>
          </g>
        );
      })}

      {/* Casos de Uso (Elipses) */}
      {useCases.map((uc) => {
        const pos = ucPositions.get(uc.id);
        if (!pos) return null;
        const lines = wrapText(uc.name, 22);
        return (
          <g key={uc.id}>
            <ellipse
              cx={pos.x}
              cy={pos.y}
              rx={102}
              ry={27}
              fill="#FFFFFF"
              stroke="#0F172A"
              strokeWidth={1.6}
            />
            {lines.map((line, lineIdx) => (
              <text
                key={lineIdx}
                x={pos.x}
                y={pos.y + (lineIdx - (lines.length - 1) / 2) * 13 + 4}
                textAnchor="middle"
                fontSize={11.5}
                fontWeight={600}
                fill="#0F172A"
              >
                {line}
              </text>
            ))}
          </g>
        );
      })}

      {/* Atores */}
      {actors.map((actor) => {
        const pos = actorPositions.get(actor.id);
        if (!pos) return null;

        if (actor.actorKind === 'organization' || actor.actorKind === 'external_system') {
          const stereo =
            actor.actorKind === 'external_system' ? '«sistema externo»' : '«organização»';
          return (
            <g key={actor.id}>
              <rect
                x={pos.x - 56}
                y={pos.y - 22}
                width={112}
                height={44}
                rx={4}
                fill="#F8FAFC"
                stroke="#0F172A"
                strokeWidth={1.6}
              />
              <text x={pos.x} y={pos.y - 5} textAnchor="middle" fontSize={9.5} fill="#64748B">
                {stereo}
              </text>
              <text x={pos.x} y={pos.y + 12} textAnchor="middle" fontSize={11} fontWeight={700} fill="#0F172A">
                {actor.name.slice(0, 16)}
              </text>
            </g>
          );
        }

        return (
          <g key={actor.id}>
            <circle cx={pos.x} cy={pos.y - 20} r={9} fill="#FFFFFF" stroke="#0F172A" strokeWidth={1.7} />
            <line x1={pos.x} y1={pos.y - 11} x2={pos.x} y2={pos.y + 10} stroke="#0F172A" strokeWidth={1.7} />
            <line x1={pos.x - 14} y1={pos.y - 3} x2={pos.x + 14} y2={pos.y - 3} stroke="#0F172A" strokeWidth={1.7} />
            <line x1={pos.x} y1={pos.y + 10} x2={pos.x - 11} y2={pos.y + 25} stroke="#0F172A" strokeWidth={1.7} />
            <line x1={pos.x} y1={pos.y + 10} x2={pos.x + 11} y2={pos.y + 25} stroke="#0F172A" strokeWidth={1.7} />
            <text
              x={pos.x}
              y={pos.y + 41}
              textAnchor="middle"
              fontSize={11.5}
              fontWeight={700}
              fill="#0F172A"
            >
              {actor.name}
            </text>
          </g>
        );
      })}

      {actors.length === 0 && useCases.length === 0 && (
        <text x={width / 2} y={height / 2} textAnchor="middle" fontSize={13} fill="#64748B">
          Adicione atores e funcionalidades à esquerda para gerar o diagrama em tempo real.
        </text>
      )}
    </svg>
  );
};
