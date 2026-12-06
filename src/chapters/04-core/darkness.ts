// Obscurité de la scène du noyau selon la progression du chapitre : entrée sur 12 %, sortie sur les 10 derniers %.
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const darknessOf = (p: number) => clamp(p / 0.12) * (1 - clamp((p - 0.9) / 0.1))
