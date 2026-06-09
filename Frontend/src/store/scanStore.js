// src/store/scanStore.js
import { create } from 'zustand'
import { SCAN_STEPS } from '../config/constants'

export const useScanStore = create((set, get) => ({
  // ─── STATE ─────────────────────────────────────────────────
  repoUrl:       '',        // User ne jo URL paste kiya
  repoId:        null,      // Backend se mila repo ID
  scanId:        null,      // Backend se mila scan ID
  scanStatus:    'idle',    // idle | scanning | complete | error
  currentStep:   0,         // 0-9 (10 steps)
  completedSteps:[],        // Completed step IDs
  bugs:          [],        // Fetched bugs
  errorMessage:  null,

  // ─── ACTIONS ───────────────────────────────────────────────

  setRepoUrl: (url) => set({ repoUrl: url }),

  startScan: (scanId, repoId) => set({
    scanId,
    repoId,
    scanStatus:     'scanning',
    currentStep:    0,
    completedSteps: [],
    errorMessage:   null,
  }),

  // Backend se step update aata hai toh yeh call hoga
  updateStep: (stepId) => {
    const stepIndex = SCAN_STEPS.findIndex((s) => s.id === stepId)
    set((state) => ({
      currentStep:    stepIndex,
      completedSteps: [...state.completedSteps, stepId],
    }))
  },

  completeScan: () => set({
    scanStatus:     'complete',
    completedSteps: SCAN_STEPS.map((s) => s.id),
    currentStep:    SCAN_STEPS.length - 1,
  }),

  setScanError: (message) => set({
    scanStatus:   'error',
    errorMessage: message,
  }),

  setBugs: (bugs) => set({ bugs }),

  resetScan: () => set({
    repoUrl:        '',
    repoId:         null,
    scanId:         null,
    scanStatus:     'idle',
    currentStep:    0,
    completedSteps: [],
    bugs:           [],
    errorMessage:   null,
  }),
}))