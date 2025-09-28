import axios from 'axios'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
})

export const reviewCard = (cardId: number, outcome: 'again' | 'hard' | 'good' | 'easy') =>
  api.post(`/cards/${cardId}/review`, { outcome })

export const advanceQuest = (code: string, task: string) =>
  api.post(`/quests/${code}/progress`, { task })
