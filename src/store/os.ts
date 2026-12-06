'use client'
// État global de l'OS du visiteur. Gardé dans le navigateur pour qu'un retour retrouve « son » OS.
// Ce qui change à chaque image (scroll, souris) n'est pas ici : voir engine/progress.ts.
import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { sectorById, type SectorId } from '@/data/sectors'
import type { ModuleId } from '@/data/modules'

export type Quality = 'high' | 'mid' | 'low' | 'static'
export type Chapter = 0 | 1 | 2 | 3 | 4 | 5 | 6

export interface WindowState {
  x: number
  y: number
  w: number
  h: number
  z: number
  open: boolean
}

export interface OSState {
  company: string
  sector: SectorId
  booted: boolean
  chapter: Chapter
  modules: ModuleId[]
  windows: Record<string, WindowState>
  focus: string | null
  sound: boolean
  quality: Quality
  lead: 'idle' | 'sending' | 'sent' | 'error'
  boot: (company?: string, sector?: SectorId) => void
  reset: () => void
  install: (id: ModuleId, at?: number) => void
  uninstall: (id: ModuleId) => void
  moveWindow: (id: string, patch: Partial<WindowState>) => void
  focusWindow: (id: string) => void
  setChapter: (n: Chapter) => void
  setQuality: (q: Quality) => void
  toggleSound: () => void
  setLead: (s: OSState['lead']) => void
}

export const MAX_MODULES = 12

const clean = (s: string): string => s.replace(/\s+/g, ' ').trim().slice(0, 32)

export const useOS = create<OSState>()(
  persist(
    (set, get) => ({
      company: '',
      sector: 'generic',
      booted: false,
      chapter: 0,
      modules: sectorById('generic').modules,
      windows: {},
      focus: null,
      sound: false,
      quality: 'high',
      lead: 'idle',
      boot: (company = '', sector = 'generic') =>
        set({ company: clean(company), sector, booted: true, modules: [...sectorById(sector).modules] }),
      reset: () => set({ booted: false, company: '', sector: 'generic', modules: [...sectorById('generic').modules], windows: {}, lead: 'idle' }),
      install: (id, at) => {
        const m = get().modules.filter((x) => x !== id)
        if (m.length >= MAX_MODULES) return
        m.splice(at ?? m.length, 0, id)
        set({ modules: m })
      },
      uninstall: (id) => set({ modules: get().modules.filter((x) => x !== id) }),
      moveWindow: (id, patch) => {
        const w = get().windows[id] ?? { x: 0, y: 0, w: 420, h: 300, z: 1, open: true }
        set({ windows: { ...get().windows, [id]: { ...w, ...patch } } })
      },
      focusWindow: (id) => {
        const ws = get().windows
        const top = Math.max(0, ...Object.values(ws).map((w) => w.z))
        const w = ws[id] ?? { x: 0, y: 0, w: 420, h: 300, z: 0, open: true }
        set({ focus: id, windows: { ...ws, [id]: { ...w, z: top + 1 } } })
      },
      setChapter: (n) => (get().chapter === n ? undefined : set({ chapter: n })),
      setQuality: (q) => set({ quality: q }),
      toggleSound: () => set({ sound: !get().sound }),
      setLead: (s) => set({ lead: s }),
    }),
    {
      name: 'adat-os',
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ company: s.company, sector: s.sector, booted: s.booted, modules: s.modules, sound: s.sound }),
    },
  ),
)

export const osName = (company: string): string => `${company || 'ADAT'} OS`
