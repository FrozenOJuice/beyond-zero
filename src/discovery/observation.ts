import { create } from 'zustand'
import { studies, type StudyId } from './studies'
export const useObservation = create<{
  id: StudyId | null
  value: number
  open: (id: StudyId) => void
  adjust: (value: number) => void
  close: () => void
}>((set, get) => ({
  id: null,
  value: 0,
  open: (id) => set({ id, value: studies[id].initial }),
  adjust: (value) => {
    const id = get().id
    if (id && Number.isFinite(value))
      set({
        value: Math.min(studies[id].max, Math.max(studies[id].min, value)),
      })
  },
  close: () => set({ id: null }),
}))
