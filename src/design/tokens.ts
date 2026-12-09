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

// Verre « liquide » façon iOS 2026 : translucide, flou, liseré lumineux. Sans ombre portée ni relief.
export const glass = {
  light: 'rgba(250,249,246,0.40)',
  lightStrong: 'rgba(250,249,246,0.64)',
  dark: 'rgba(22,22,20,0.52)',
  darkStrong: 'rgba(14,14,12,0.78)',
  tint: 'rgba(255,74,28,0.14)',
  blur: '20px',
  saturate: '180%',
  edge: 'rgba(255,255,255,0.75)',
  edgeDark: 'rgba(255,255,255,0.16)',
  hair: 'rgba(14,14,12,0.10)',
  radius: '22px',
  radiusSm: '14px',
} as const

// Fond d'écran de l'OS : dégradé maillé doux (signal orange, abricot, rose poudré, lavande, ciel pâle) sur papier.
export const wallpaper = {
  light: [
    'radial-gradient(42% 52% at 78% 18%, rgba(255,74,28,0.30), transparent 70%)',
    'radial-gradient(38% 46% at 96% 72%, rgba(255,170,120,0.38), transparent 72%)',
    'radial-gradient(46% 50% at 52% 96%, rgba(236,160,190,0.30), transparent 72%)',
    'radial-gradient(44% 54% at 8% 78%, rgba(160,150,240,0.30), transparent 72%)',
    'radial-gradient(40% 46% at 18% 6%, rgba(150,200,240,0.32), transparent 70%)',
    'linear-gradient(160deg, #F1EEE8 0%, #ECE6E1 55%, #E9E4EC 100%)',
  ].join(','),
  dark: [
    'radial-gradient(80% 55% at 50% 0%, rgba(255,74,28,0.55), transparent 70%)',
    'radial-gradient(60% 45% at 100% 60%, rgba(160,150,240,0.28), transparent 72%)',
    'radial-gradient(60% 45% at 0% 100%, rgba(236,160,190,0.22), transparent 72%)',
    'linear-gradient(180deg, #17120F 0%, #0E0E0C 100%)',
  ].join(','),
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
    '--g-light': glass.light,
    '--g-light-strong': glass.lightStrong,
    '--g-dark': glass.dark,
    '--g-dark-strong': glass.darkStrong,
    '--g-tint': glass.tint,
    '--g-blur': glass.blur,
    '--g-sat': glass.saturate,
    '--g-edge': glass.edge,
    '--g-edge-dark': glass.edgeDark,
    '--g-hair': glass.hair,
    '--g-r': glass.radius,
    '--g-r-sm': glass.radiusSm,
    '--wallpaper': wallpaper.light,
    '--wallpaper-dark': wallpaper.dark,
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
