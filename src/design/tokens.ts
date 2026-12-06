// Tokens de design ADAT OS : la seule source des couleurs, typographies, easings et durées.
// Les valeurs sont exposées en variables CSS (voir cssVariables) et lues telles quelles par le code JS.

export const color = {
  paper: '#ECEAE4',
  paper2: '#E3E0D8',
  ink: '#0E0E0C',
  graphite: '#2A2A27',
  mute: '#5F5D57',
  // Orange signal assombri pour le petit texte sur papier (contraste AA 4,5:1). Le signal pur reste pour les aplats et le fond sombre.
  signalText: '#B5300D',
  line: 'rgba(14,14,12,0.14)',
  signal: '#FF4A1C',
  kernel: '#0B0B0A',
  kernelInk: '#ECEAE4',
} as const

export const font = {
  display: '"General Sans", var(--font-fallback-display), "Helvetica Neue", Arial, sans-serif',
  mono: 'var(--font-mono), ui-monospace, "SFMono-Regular", Menlo, monospace',
} as const

// Échelle radicale : titres en vw, labels en px.
export const size = {
  label: '11px',
  small: '13px',
  body: '17px',
  lead: 'clamp(19px, 1.6vw, 24px)',
  title: 'clamp(44px, 7vw, 120px)',
  monument: 'clamp(56px, 11vw, 210px)',
} as const

export const tracking = {
  display: '-0.04em',
  mono: '0.08em',
} as const

// Easings : mécanique (ressort court), glissé (transitions longues), coupe (états nets).
export const ease = {
  mech: 'cubic-bezier(0.2, 0.9, 0.1, 1.25)',
  glide: 'cubic-bezier(0.65, 0, 0.15, 1)',
  cut: 'cubic-bezier(0.9, 0, 0.1, 1)',
  out: 'cubic-bezier(0.16, 1, 0.3, 1)',
} as const

// Mêmes courbes pour GSAP (CustomEase n'est pas nécessaire pour celles-ci).
export const gsapEase = {
  mech: 'back.out(1.6)',
  glide: 'power3.inOut',
  cut: 'expo.inOut',
  out: 'expo.out',
} as const

export const duration = {
  click: 0.12,
  ui: 0.35,
  shutter: 0.9,
  boot: 0.045, // délai mini entre deux lignes de journal
} as const

export const z = {
  grain: 90,
  cursor: 100,
  bar: 80,
  spotlight: 95,
  boot: 98,
  toast: 96,
} as const

export const layout = {
  bar: 36,
  gutter: 'max(20px, 2.4vw)',
  grid: 12,
} as const

export function cssVariables(): string {
  const v: Record<string, string> = {
    '--paper': color.paper,
    '--paper-2': color.paper2,
    '--ink': color.ink,
    '--graphite': color.graphite,
    '--mute': color.mute,
    '--signal-text': color.signalText,
    '--line': color.line,
    '--signal': color.signal,
    '--kernel': color.kernel,
    '--kernel-ink': color.kernelInk,
    '--f-display': font.display,
    '--f-mono': font.mono,
    '--s-label': size.label,
    '--s-small': size.small,
    '--s-body': size.body,
    '--s-lead': size.lead,
    '--s-title': size.title,
    '--s-monument': size.monument,
    '--t-display': tracking.display,
    '--t-mono': tracking.mono,
    '--e-mech': ease.mech,
    '--e-glide': ease.glide,
    '--e-cut': ease.cut,
    '--e-out': ease.out,
    '--bar': `${layout.bar}px`,
    '--gutter': layout.gutter,
  }
  return `:root{${Object.entries(v).map(([k, val]) => `${k}:${val}`).join(';')}}`
}
