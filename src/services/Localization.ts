export type LocalePack = Record<string, string>

const LANG_STORAGE_KEY = 'gvquest_lang'
const FALLBACK_LANG = 'en'

type DualLine = { primary: string; secondary: string }

class LocalizationImpl {
  private locales = new Map<string, LocalePack>()
  private currentLang = FALLBACK_LANG

  async bootstrap() {
    const preferred = this.getStoredLang() ?? this.detectNavigatorLang()
    await this.load(preferred)
  }

  async load(lang: string) {
    const normalized = (lang || FALLBACK_LANG).toLowerCase()
    const [primary, fallback] = await Promise.all([this.fetchLocale(normalized), this.ensureFallback()])
    this.locales.set(normalized, primary ?? {})
    if (fallback) this.locales.set(FALLBACK_LANG, fallback)
    this.currentLang = normalized
    this.storeLang(normalized)
  }

  t(key: string, params?: Record<string, string | number>, lang?: string): string {
    const targetLang = (lang || this.currentLang).toLowerCase()
    const pack = this.locales.get(targetLang) ?? {}
    const fallbackPack = this.locales.get(FALLBACK_LANG) ?? {}
    const template = pack[key] ?? fallbackPack[key] ?? key
    return this.format(template, params)
  }

  dual(key: string, params?: Record<string, string | number>): DualLine {
    const english = this.t(key, params, FALLBACK_LANG)
    const local = this.currentLang === FALLBACK_LANG ? '' : this.t(key, params, this.currentLang)
    return { primary: english, secondary: local }
  }

  getCurrentLang() {
    return this.currentLang
  }

  private async ensureFallback() {
    if (this.locales.has(FALLBACK_LANG)) return this.locales.get(FALLBACK_LANG)
    return this.fetchLocale(FALLBACK_LANG)
  }

  private async fetchLocale(lang: string) {
    try {
      const res = await fetch(`/i18n/${lang}.json`)
      if (!res.ok) return {}
      return (await res.json()) as LocalePack
    } catch (err) {
      console.warn('Failed to load locale', lang, err)
      return {}
    }
  }

  private format(template: string, params?: Record<string, string | number>) {
    if (!params) return template
    return template.replace(/{(.*?)}/g, (_, token: string) => `${params[token] ?? ''}`)
  }

  private storeLang(lang: string) {
    if (typeof localStorage === 'undefined') return
    localStorage.setItem(LANG_STORAGE_KEY, lang)
  }

  private getStoredLang(): string | null {
    if (typeof localStorage === 'undefined') return null
    return localStorage.getItem(LANG_STORAGE_KEY)
  }

  private detectNavigatorLang(): string {
    if (typeof navigator === 'undefined') return FALLBACK_LANG
    const code = navigator.language?.slice(0, 2).toLowerCase()
    if (code === 'vi') return 'vi'
    return FALLBACK_LANG
  }
}

export const Localization = new LocalizationImpl()
export { LANG_STORAGE_KEY, FALLBACK_LANG }
