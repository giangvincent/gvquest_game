import { api } from '@/lib/api'

export type CombatPrompt = {
  id: string
  question: string
  choices?: string[]
  correctIndex?: number
  audioAlias?: string
  openResponse?: boolean
  timeLimit?: number // seconds
  topic?: string
  level?: string
}

export type PromptRequest = {
  level: string
  topic: string
}

type AdaptiveState = {
  level: string
  topic: string
  accuracy: number
  streak: number
}

class PromptServiceImpl {
  private adaptive: AdaptiveState = {
    level: 'A1',
    topic: 'canteen',
    accuracy: 1,
    streak: 0,
  }

  async fetchPrompts(req?: Partial<PromptRequest>): Promise<CombatPrompt[]> {
    const level = req?.level ?? this.adaptive.level
    const topic = req?.topic ?? this.adaptive.topic
    try {
      const res = await api.get('/prompts', { params: { level, topic } })
      return (res.data as CombatPrompt[]) ?? []
    } catch (err) {
      console.warn('Falling back to sample prompts', err)
      return this.samplePrompts(level, topic)
    }
  }

  recordOutcome(success: boolean) {
    const total = 10
    const hits = Math.max(0, Math.min(total, Math.round(this.adaptive.accuracy * total) + (success ? 1 : -1)))
    this.adaptive.accuracy = hits / total
    this.adaptive.streak = success ? this.adaptive.streak + 1 : 0
    this.adjustDifficulty()
  }

  getAdaptiveState() {
    return { ...this.adaptive }
  }

  private adjustDifficulty() {
    const levels = ['A1', 'A2', 'B1', 'B2', 'C1']
    const topics = ['canteen', 'travel', 'shopping', 'office']
    const currentIndex = Math.max(0, levels.indexOf(this.adaptive.level))
    const direction = this.adaptive.accuracy > 0.75 && this.adaptive.streak >= 3 ? 1 : this.adaptive.accuracy < 0.45 ? -1 : 0
    const nextIndex = Math.max(0, Math.min(levels.length - 1, currentIndex + direction))
    this.adaptive.level = levels[nextIndex] ?? this.adaptive.level
    if (direction > 0) {
      const nextTopicIndex = (topics.indexOf(this.adaptive.topic) + 1) % topics.length
      this.adaptive.topic = topics[nextTopicIndex] ?? this.adaptive.topic
    }
  }

  private samplePrompts(level: string, topic: string): CombatPrompt[] {
    return [
      {
        id: `coffee-${level}-${topic}`,
        question: 'Order politely: Coffee with milk, please.',
        choices: ['Coffee milk please.', 'A coffee with milk, please.', 'Give me coffee milk.'],
        correctIndex: 1,
        timeLimit: 15,
        level,
        topic,
      },
      {
        id: `how-are-you-${level}-${topic}`,
        question: 'Choose the correct response: "How are you?"',
        choices: ["I'm fine, thanks!", 'I fine, thank.', 'You fine?'],
        correctIndex: 0,
        timeLimit: 12,
        level,
        topic,
      },
      {
        id: `open-${level}-${topic}`,
        question: 'Describe your morning in one sentence.',
        openResponse: true,
        timeLimit: 20,
        level,
        topic,
      },
    ]
  }
}

export const PromptService = new PromptServiceImpl()
