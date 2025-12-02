import { defineStore } from 'pinia'
import { Localization, LANG_STORAGE_KEY } from '@/services/Localization'

const SUBTITLE_STORAGE_KEY = 'gvquest_subtitle_enabled'

function readStoredLang() {
  if (typeof localStorage === 'undefined') return 'en'
  return localStorage.getItem(LANG_STORAGE_KEY) || 'en'
}

function readSubtitleEnabled() {
  if (typeof localStorage === 'undefined') return true
  const raw = localStorage.getItem(SUBTITLE_STORAGE_KEY)
  return raw === null ? true : raw === 'true'
}

export const useGameStore = defineStore('game', {
  state: () => ({
    xp: 0,
    activeQuest: null as string | null,
    dialogOpen: false,
    lang: readStoredLang(),
    subtitleEnabled: readSubtitleEnabled(),
    subtitle: { primary: '', secondary: '' },
    inventory: [] as string[],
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
    async setLanguage(lang: string) {
      this.lang = lang
      await Localization.load(lang)
    },
    setSubtitleEnabled(enabled: boolean) {
      this.subtitleEnabled = enabled
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(SUBTITLE_STORAGE_KEY, String(enabled))
      }
      if (!enabled) this.clearSubtitle()
    },
    showSubtitle(lines: { primary: string; secondary?: string }) {
      this.subtitle.primary = lines.primary
      this.subtitle.secondary = lines.secondary ?? ''
    },
    clearSubtitle() {
      this.subtitle.primary = ''
      this.subtitle.secondary = ''
    },
    addItem(item: string) {
      this.inventory.push(item)
    },
    clearInventory() {
      this.inventory = []
    },
  },
})
