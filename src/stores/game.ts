import { defineStore } from 'pinia'

export const useGameStore = defineStore('game', {
  state: () => ({
    xp: 0,
    activeQuest: null as string | null,
    dialogOpen: false,
  }),
  actions: {
    gainXp(amount: number) {
      this.xp += amount
    },
    startQuest(code: string) {
      this.activeQuest = code
    },
    setDialogOpen(open: boolean) {
      this.dialogOpen = open
    },
  },
})
