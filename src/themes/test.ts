import getMessage, { listThemeGenre } from '.'
import { getRandom } from './functions'
import {
  HISTORY_KEY,
  HISTORY_LIMIT,
  readHistory,
  recordHistory
} from './history'

const allGenre = listThemeGenre.flatMap((theme) => theme())

describe('themes', () => {
  beforeEach(() => localStorage.clear())

  describe('getRandom', () => {
    const list = [
      { id: 'a', text: 'A' },
      { id: 'b', text: 'B' },
      { id: 'c', text: 'C' }
    ]

    it('should skip excluded ids', () => {
      expect(getRandom(list, ['a', 'b'], () => 0).id).toBe('c')
    })

    it('should fall back to the full list when all are excluded', () => {
      expect(getRandom(list, ['a', 'b', 'c'], () => 0.99).id).toBe('c')
    })
  })

  describe('history', () => {
    it('should keep only the last records without repeating ids', () => {
      for (let i = 0; i < HISTORY_LIMIT + 20; i++) recordHistory(`id-${i}`)
      recordHistory('id-110')

      const history = readHistory()
      expect(history).toHaveLength(HISTORY_LIMIT)
      expect(history[history.length - 1]).toBe('id-110')
      expect(history.filter((id) => id === 'id-110')).toHaveLength(1)
      expect(history).not.toContain('id-0')
    })

    it('should ignore corrupted storage', () => {
      localStorage.setItem(HISTORY_KEY, '{invalid')
      expect(readHistory()).toEqual([])

      localStorage.setItem(HISTORY_KEY, JSON.stringify({ a: 1 }))
      expect(readHistory()).toEqual([])
    })
  })

  describe('getMessage', () => {
    it('should have unique ids on non-date themes', () => {
      const ids = allGenre.map(({ id }) => id)
      expect(new Set(ids).size).toBe(ids.length)
    })

    it('should not repeat any of the last 100 messages', () => {
      const date = new Date(2024, 0, 3) // Wednesday, no date theme
      for (let i = 0; i < 300; i++) {
        const { id } = getMessage(readHistory(), Math.random, date)
        expect(readHistory()).not.toContain(id)
        recordHistory(id)
      }
    })

    it('should give every non-date phrase the same chance', () => {
      const date = new Date(2024, 0, 2) // Tuesday
      const total = allGenre.length

      const ids = Array.from({ length: total }, (_, i) =>
        getMessage([], () => (i + 0.5) / total, date)
      ).map(({ id }) => id)

      expect(new Set(ids).size).toBe(total)
    })

    it('should add weekday phrases only on their weekday', () => {
      const monday = new Date(2024, 0, 8)
      const mondayIds = new Set(
        Array.from({ length: allGenre.length + 20 }, (_, i) =>
          getMessage([], () => (i + 0.5) / (allGenre.length + 20), monday)
        ).map(({ id }) => id)
      )
      expect([...mondayIds].some((id) => id.startsWith('monday-'))).toBe(true)

      const tuesday = new Date(2024, 0, 9)
      const tuesdayIds = Array.from({ length: allGenre.length }, (_, i) =>
        getMessage([], () => (i + 0.5) / allGenre.length, tuesday)
      ).map(({ id }) => id)
      expect(tuesdayIds.some((id) => id.startsWith('monday-'))).toBe(false)
    })

    it('should return date theme only when not in history', () => {
      const date = new Date(2024, 1, 19)
      expect(getMessage([], () => 0, date).id).toBe('day-0219-a')
      expect(getMessage(['day-0219-a'], () => 0, date).id).not.toBe(
        'day-0219-a'
      )
    })
  })
})
