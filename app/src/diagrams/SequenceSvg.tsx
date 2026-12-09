import React from 'react';
import type { SequenceLabData, SequenceParticipantKind } from '../types/uml';

interface SequenceSvgProps {
  data: SequenceLabData;
  svgRef?: React.Ref<SVGSVGElement>;
}

function getStereotype(kind: SequenceParticipantKind): string {
  switch (kind) {
    case 'actor':
      return '';
    case 'boundary':
      return '«interface»';
    case 'control':
      return '«controlador»';
    case 'database':
      return '«banco de dados»';
    default:
      return '«entidade»';
  }
}

export const SequenceSvg: React.FC<SequenceSvgProps> = ({ data, svgRef }) => {
  const { featureName, participants, messages } = data;

  const colSpacing = 175;
  const marginX = 95;
  const width = Math.max(marginX * 2 + Math.max(participants.length - 1, 1) * colSpacing, 760);

  const headerY = 66;
  const lifelineStartY = headerY + 52;
  const msgSpacing = 54;
  const lifelineEndY = Math.max(lifelineStartY + messages.length * msgSpacing + 55, 320);
  const height = lifelineEndY + 36;

  const participantX = new Map<string, number>();
  participants.forEach((p, idx) => {
    participantX.set(p.id, marginX + idx * colSpacing);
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
      aria-label="Diagrama de Sequência UML"
    >
      <defs>
        <marker id="seq-sync" markerWidth="10" markerHeight="10" refX="9" refY="5" orient="auto">
          <polygon points="1,1 9,5 1,9" fill="#0F172A" />
        </marker>
        <marker id="seq-open" markerWidth="10" markerHeight="10" refX="9" refY="5" orient="auto">
          <path d="M 1 1 L 9 5 L 1 9" fill="none" stroke="#334155" strokeWidth="1.5" />
        </marker>
      </defs>

      <rect x={0} y={0} width={width} height={height} fill="#FFFFFF" />

      <text x={24} y={28} fontSize={12.5} fontWeight={700} fill="#0F172A">
        Sequência: {featureName.trim() || 'Selecione ou informe a funcionalidade'}
      </text>
      <line x1={24} y1={36} x2={width - 24} y2={36} stroke="#E2E8F0" strokeWidth={1} />

      {/* Participantes e Linhas de Vida */}
      {participants.map((p) => {
        const cx = participantX.get(p.id) ?? marginX;
        const stereo = getStereotype(p.kind);

        return (
          <g key={p.id}>
            {/* Linha de vida */}
            <line
              x1={cx}
              y1={lifelineStartY}
              x2={cx}
              y2={lifelineEndY}
              stroke="#94A3B8"
              strokeWidth={1.4}
              strokeDasharray="6 5"
            />

            {p.kind === 'actor' ? (
              <g>
                <circle cx={cx} cy={headerY} r={7} fill="#FFFFFF" stroke="#0F172A" strokeWidth={1.6} />
                <line x1={cx} y1={headerY + 7} x2={cx} y2={headerY + 23} stroke="#0F172A" strokeWidth={1.6} />
                <line x1={cx - 10} y1={headerY + 13} x2={cx + 10} y2={headerY + 13} stroke="#0F172A" strokeWidth={1.6} />
                <line x1={cx} y1={headerY + 23} x2={cx - 8} y2={headerY + 34} stroke="#0F172A" strokeWidth={1.6} />
                <line x1={cx} y1={headerY + 23} x2={cx + 8} y2={headerY + 34} stroke="#0F172A" strokeWidth={1.6} />
                <text x={cx} y={headerY + 48} textAnchor="middle" fontSize={11.5} fontWeight={700} fill="#0F172A">
                  {p.name}
                </text>
              </g>
            ) : (
              <g>
                <rect
                  x={cx - 66}
                  y={headerY}
                  width={132}
                  height={44}
                  rx={4}
                  fill="#F8FAFC"
                  stroke="#0F172A"
                  strokeWidth={1.6}
                />
                {stereo && (
                  <text x={cx} y={headerY + 15} textAnchor="middle" fontSize={9.5} fill="#64748B">
                    {stereo}
                  </text>
                )}
                <text
                  x={cx}
                  y={headerY + (stereo ? 32 : 26)}
                  textAnchor="middle"
                  fontSize={11.5}
                  fontWeight={700}
                  fill="#0F172A"
                >
                  {p.name.length > 18 ? `${p.name.slice(0, 17)}…` : p.name}
                </text>
              </g>
            )}
          </g>
        );
      })}

      {/* Mensagens */}
      {messages.map((msg, idx) => {
        const fromX = participantX.get(msg.fromId);
        const toX = participantX.get(msg.toId);
        if (fromX === undefined || toX === undefined) return null;

        const y = lifelineStartY + 34 + idx * msgSpacing;
        const isSelf = msg.fromId === msg.toId;
        const isReturn = msg.type === 'return';
        const marker = msg.type === 'sync' ? 'url(#seq-sync)' : 'url(#seq-open)';
        const labelText = `${idx + 1}. ${msg.condition ? `[${msg.condition}] ` : ''}${msg.label}`;

        if (isSelf) {
          return (
            <g key={msg.id}>
              <path
                d={`M ${fromX} ${y} L ${fromX + 42} ${y} L ${fromX + 42} ${y + 22} L ${fromX + 4} ${y + 22}`}
                fill="none"
                stroke="#0F172A"
                strokeWidth={1.5}
                markerEnd={marker}
              />
              <text x={fromX + 48} y={y + 14} fontSize={10.5} fontWeight={600} fill="#0F172A">
                {labelText}
              </text>
            </g>
          );
        }

        const dir = toX > fromX ? 1 : -1;
        const midX = (fromX + toX) / 2;

        return (
          <g key={msg.id}>
            {/* Barra de ativação discreta no destino */}
            <rect
              x={toX - 4}
              y={y - 6}
              width={8}
              height={22}
              fill="#E2E8F0"
              stroke="#64748B"
              strokeWidth={0.8}
            />
            <line
              x1={fromX + dir * 4}
              y1={y}
              x2={toX - dir * 6}
              y2={y}
              stroke={isReturn ? '#9E1B22' : '#0F172A'}
              strokeWidth={1.5}
              strokeDasharray={isReturn ? '5 4' : undefined}
              markerEnd={marker}
            />
            <rect
              x={midX - Math.min(labelText.length * 3.1 + 10, 120)}
              y={y - 21}
              width={Math.min(labelText.length * 6.2 + 20, 240)}
              height={16}
              rx={3}
              fill="#FFFFFF"
            />
            <text
              x={midX}
              y={y - 9}
              textAnchor="middle"
              fontSize={10.5}
              fontWeight={600}
              fill={isReturn ? '#9E1B22' : '#0F172A'}
            >
              {labelText.length > 38 ? `${labelText.slice(0, 37)}…` : labelText}
            </text>
          </g>
        );
      })}

      {participants.length === 0 && (
        <text x={width / 2} y={height / 2} textAnchor="middle" fontSize={13} fill="#64748B">
          Adicione participantes e mensagens à esquerda para gerar o Diagrama de Sequência.
        </text>
      )}
    </svg>
  );
};
