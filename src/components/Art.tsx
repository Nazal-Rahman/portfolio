import type { ReactNode } from 'react';
import type { ProjectKind } from '../data/types';

/**
 * Small illustrations used as project "cover art". Drawn in the same
 * flat, thick-outline style as the rest of the interface so the site
 * works without any photo files. Real photos can replace them later.
 */

const INK = '#1A1410';
const CREAM = '#F5EFE4';
const ORANGE = '#FF7A33';
const MINT = '#98D9CE';
const YELLOW = '#FFC93C';
const NAVY = '#3B4BA5';

function Frame({ children, title }: { children: ReactNode; title: string }) {
  return (
    <svg
      viewBox="0 0 160 120"
      className="art"
      role="img"
      aria-label={title}
      preserveAspectRatio="xMidYMid slice"
    >
      <rect width="160" height="120" fill={CREAM} />
      {children}
    </svg>
  );
}

function BoardArt() {
  return (
    <Frame title="Illustration of an ESP32 development board">
      <rect x="0" y="0" width="160" height="120" fill={MINT} />
      <rect x="34" y="14" width="92" height="92" rx="8" fill={NAVY} stroke={INK} strokeWidth="3" />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <g key={i}>
          <rect x={44 + i * 11} y="8" width="6" height="12" fill={YELLOW} stroke={INK} strokeWidth="2" />
          <rect x={44 + i * 11} y="100" width="6" height="12" fill={YELLOW} stroke={INK} strokeWidth="2" />
        </g>
      ))}
      <rect x="52" y="32" width="56" height="42" rx="3" fill={INK} />
      <rect x="58" y="38" width="44" height="30" rx="2" fill="none" stroke={CREAM} strokeWidth="2" />
      <path d="M62 62l8-14 8 8 8-12 8 18" fill="none" stroke={ORANGE} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
      <circle cx="112" cy="86" r="5" fill={ORANGE} stroke={INK} strokeWidth="2" />
      <rect x="50" y="82" width="26" height="10" rx="2" fill={CREAM} stroke={INK} strokeWidth="2" />
    </Frame>
  );
}

function BreadboardArt() {
  const cols = Array.from({ length: 14 }, (_, i) => i);
  return (
    <Frame title="Illustration of a breadboard with a 555 timer chip">
      <rect x="10" y="16" width="140" height="88" rx="6" fill="#FFFDF7" stroke={INK} strokeWidth="3" />
      <path d="M16 26h128" stroke={ORANGE} strokeWidth="3" />
      <path d="M16 94h128" stroke={NAVY} strokeWidth="3" />
      {cols.map((c) =>
        [34, 42, 50, 70, 78, 86].map((y) => <circle key={`${c}-${y}`} cx={20 + c * 9.2} cy={y} r="1.6" fill={INK} />),
      )}
      <rect x="52" y="44" width="56" height="20" rx="3" fill={INK} />
      <circle cx="58" cy="54" r="2.5" fill={CREAM} />
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <rect x={58 + i * 12} y="39" width="4" height="6" fill="#B8B2A6" stroke={INK} strokeWidth="1.5" />
          <rect x={58 + i * 12} y="63" width="4" height="6" fill="#B8B2A6" stroke={INK} strokeWidth="1.5" />
        </g>
      ))}
      <path d="M28 34 28 24 64 24 64 39" fill="none" stroke={ORANGE} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M118 78 118 94 94 94 94 69" fill="none" stroke={NAVY} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="120" y="42" width="20" height="8" rx="3" fill={YELLOW} stroke={INK} strokeWidth="2" />
    </Frame>
  );
}

function SchematicArt() {
  return (
    <Frame title="Illustration of a hand-drawn schematic">
      <g stroke="#BFD6EE" strokeWidth="1">
        {Array.from({ length: 8 }, (_, i) => (
          <path key={`h${i}`} d={`M0 ${14 + i * 14}H160`} />
        ))}
        {Array.from({ length: 12 }, (_, i) => (
          <path key={`v${i}`} d={`M${12 + i * 14} 0V120`} />
        ))}
      </g>
      <g fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 56h30l4-12 8 24 8-24 8 24 4-12h30" />
        <path d="M112 56h12" />
        <path d="M124 40v32" />
        <path d="M134 40v32" />
        <path d="M134 56h12" />
        <path d="M14 56V96h132V56" />
        <path d="M70 96v10M60 106h20M64 111h12" />
      </g>
      <circle cx="14" cy="56" r="4" fill={ORANGE} stroke={INK} strokeWidth="2" />
      <circle cx="146" cy="56" r="4" fill={ORANGE} stroke={INK} strokeWidth="2" />
      <path d="M20 22l10 0" stroke={NAVY} strokeWidth="3" strokeLinecap="round" />
      <path d="M22 18v8M30 18v8" stroke={NAVY} strokeWidth="2" />
    </Frame>
  );
}

function WebArt() {
  return (
    <Frame title="Illustration of a web page in a browser window">
      <rect width="160" height="120" fill={YELLOW} />
      <rect x="16" y="16" width="128" height="92" rx="6" fill={CREAM} stroke={INK} strokeWidth="3" />
      <path d="M16 36h128" stroke={INK} strokeWidth="3" />
      <circle cx="28" cy="26" r="3" fill={ORANGE} stroke={INK} strokeWidth="1.5" />
      <circle cx="38" cy="26" r="3" fill={YELLOW} stroke={INK} strokeWidth="1.5" />
      <circle cx="48" cy="26" r="3" fill={MINT} stroke={INK} strokeWidth="1.5" />
      <rect x="26" y="46" width="52" height="8" rx="2" fill={INK} />
      <rect x="26" y="60" width="72" height="5" rx="2" fill="#B8B2A6" />
      <rect x="26" y="70" width="60" height="5" rx="2" fill="#B8B2A6" />
      <rect x="26" y="84" width="30" height="12" rx="3" fill={ORANGE} stroke={INK} strokeWidth="2" />
      <rect x="92" y="48" width="42" height="48" rx="3" fill={NAVY} stroke={INK} strokeWidth="2" />
    </Frame>
  );
}

function ToolArt() {
  const bands: [number, string][] = [
    [58, YELLOW],
    [72, '#7A4BA0'],
    [86, '#D8412B'],
    [108, '#C9A227'],
  ];
  return (
    <Frame title="Illustration of a resistor with colour bands">
      <rect width="160" height="120" fill={ORANGE} />
      <path d="M8 60h34M118 60h34" stroke={INK} strokeWidth="5" strokeLinecap="round" />
      <path d="M40 40q-2 20 0 40h8q4-4 8-4h48q4 0 8 4h8q2-20 0-40h-8q-4 4-8 4H56q-4 0-8-4z" fill="#E8D3A8" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      {bands.map(([x, fill]) => (
        <rect key={x} x={x} y="45" width="8" height="30" fill={fill} stroke={INK} strokeWidth="2" />
      ))}
    </Frame>
  );
}

export function Art({ kind }: { kind: ProjectKind }) {
  switch (kind) {
    case 'iot':
      return <BoardArt />;
    case 'breadboard':
      return <BreadboardArt />;
    case 'circuit':
      return <SchematicArt />;
    case 'tool':
      return <ToolArt />;
    default:
      return <WebArt />;
  }
}
