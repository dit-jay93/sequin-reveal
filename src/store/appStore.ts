import { create } from 'zustand'
import type { DensityKey } from '../core/Sequin'
import type { BackTheme } from '../utils/color'

interface AppState {
  // 이미지
  imageFile: File | null
  imageSrc: string | null
  imageData: ImageData | null
  imageW: number
  imageH: number

  // 스팽글 설정
  density: DensityKey
  brushRadius: number
  backTheme: BackTheme

  // UI 상태
  isSettingsOpen: boolean
  isOnboardingDone: boolean
  isSequinized: boolean

  // 액션
  setImage: (file: File, src: string, data: ImageData, w: number, h: number) => void
  setDensity: (d: DensityKey) => void
  setBrushRadius: (r: number) => void
  setBackTheme: (t: BackTheme) => void
  toggleSettings: () => void
  dismissOnboarding: () => void
  setSequinized: (v: boolean) => void
}

export const useAppStore = create<AppState>((set) => ({
  imageFile: null,
  imageSrc: null,
  imageData: null,
  imageW: 0,
  imageH: 0,

  density: 'high',
  brushRadius: 40,
  backTheme: 'silver',

  isSettingsOpen: false,
  isOnboardingDone: false,
  isSequinized: false,

  setImage: (file, src, data, w, h) =>
    set({ imageFile: file, imageSrc: src, imageData: data, imageW: w, imageH: h, isSequinized: false }),
  setDensity: (d) => set({ density: d }),
  setBrushRadius: (r) => set({ brushRadius: r }),
  setBackTheme: (t) => set({ backTheme: t }),
  toggleSettings: () => set((s) => ({ isSettingsOpen: !s.isSettingsOpen })),
  dismissOnboarding: () => set({ isOnboardingDone: true }),
  setSequinized: (v) => set({ isSequinized: v }),
}))
