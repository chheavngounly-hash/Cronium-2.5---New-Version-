// Literal Tailwind z-index ladder so Tailwind v4 statically compiles every step
const Z_LADDER: Array<{ value: number; className: string }> = [
  { value: 50, className: 'z-[50]' },
  { value: 60, className: 'z-[60]' },
  { value: 70, className: 'z-[70]' },
  { value: 75, className: 'z-[75]' },
  { value: 80, className: 'z-[80]' },
  { value: 85, className: 'z-[85]' },
  { value: 90, className: 'z-[90]' },
  { value: 95, className: 'z-[95]' },
  { value: 100, className: 'z-[100]' },
  { value: 105, className: 'z-[105]' },
  { value: 110, className: 'z-[110]' },
  { value: 115, className: 'z-[115]' },
  { value: 120, className: 'z-[120]' },
  { value: 125, className: 'z-[125]' },
  { value: 130, className: 'z-[130]' },
  { value: 135, className: 'z-[135]' },
  { value: 140, className: 'z-[140]' },
  { value: 145, className: 'z-[145]' },
  { value: 150, className: 'z-[150]' },
  { value: 155, className: 'z-[155]' },
  { value: 160, className: 'z-[160]' },
  { value: 165, className: 'z-[165]' },
  { value: 170, className: 'z-[170]' },
  { value: 175, className: 'z-[175]' },
  { value: 180, className: 'z-[180]' },
  { value: 185, className: 'z-[185]' },
  { value: 190, className: 'z-[190]' },
  { value: 195, className: 'z-[195]' },
  { value: 200, className: 'z-[200]' },
  { value: 210, className: 'z-[210]' },
  { value: 220, className: 'z-[220]' },
  { value: 230, className: 'z-[230]' },
  { value: 240, className: 'z-[240]' },
  { value: 250, className: 'z-[250]' },
  { value: 260, className: 'z-[260]' },
  { value: 270, className: 'z-[270]' },
  { value: 280, className: 'z-[280]' },
  { value: 290, className: 'z-[290]' },
  { value: 300, className: 'z-[300]' },
];

export function parseZIndex(zIndexClass?: string, fallback = 50): number {
  if (!zIndexClass) return fallback;
  const bracketMatch = zIndexClass.match(/z-\[(\d+)\]/);
  if (bracketMatch) return Number(bracketMatch[1]);
  const plainMatch = zIndexClass.match(/\bz-(\d+)\b/);
  if (plainMatch) return Number(plainMatch[1]);
  return fallback;
}

export function pickZIndexClass(minValue: number): string {
  for (const entry of Z_LADDER) {
    if (entry.value >= minValue) return entry.className;
  }
  return Z_LADDER[Z_LADDER.length - 1].className;
}
