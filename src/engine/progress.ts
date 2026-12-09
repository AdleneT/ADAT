// Progression de chaque chapitre (0 à 1), écrite par ScrollTrigger et lue sans re-rendu
// par le DOM et, plus tard, par la scène 3D. Un objet mutable, volontairement hors de React.

export const progress: Record<string, number> = Object.create(null) as Record<string, number>

export const pointer = { x: 0, y: 0, nx: 0, ny: 0 }

type Listener = (id: string, p: number) => void
const listeners = new Set<Listener>()

export function setProgress(id: string, p: number): void {
  progress[id] = p
  listeners.forEach((l) => l(id, p))
}

export function onProgress(l: Listener): () => void {
  listeners.add(l)
  return () => listeners.delete(l)
}
