import themeArt from './art'
import getThemeDay, { themeDay } from './day'
import themeDream from './dream'
import themeFriday from './friday'
import { getRandom } from './functions'
import themeFunny from './funny'
import themeHappy from './happy'
import { readHistory } from './history'
import themeHoly from './holy'
import themeLabor from './labor'
import themeMonday from './monday'
import themeTokusatsu from './tokusatsu'
import { DayTheme, FuncTheme, MessageType } from './types'
import themeWednesday from './wednesday'

export const listThemeGenre = [
  themeHappy,
  themeHoly,
  themeFunny,
  themeTokusatsu,
  themeArt,
  themeLabor,
  themeDream
]

export const listAllTheme = [
  ...listThemeGenre,
  themeMonday,
  themeWednesday,
  themeFriday
]

const libraries: Array<MessageType> = []
libraries.push(...themeDay())
libraries.push(...themeMonday())
libraries.push(...themeWednesday())
libraries.push(...themeFriday())
libraries.push(...themeHappy())
libraries.push(...themeHoly())
libraries.push(...themeFunny())
libraries.push(...themeTokusatsu())
libraries.push(...themeArt())
libraries.push(...themeLabor())
libraries.push(...themeDream())

export const completeLibraries = libraries

const weekdayThemes: Record<number, FuncTheme> = {
  1: themeMonday,
  3: themeWednesday,
  5: themeFriday
}

const getMessage = (
  history: ReadonlyArray<string> = readHistory(),
  random: () => number = Math.random,
  today: Date = new Date()
): MessageType => {
  const dayTheme: DayTheme | undefined = getThemeDay(today)
  if (dayTheme && !history.includes(dayTheme.id) && random() < 0.5) {
    return dayTheme
  }

  // Every non-date phrase goes into one flat pool, so all have the same chance
  const pool: Array<MessageType> = [
    ...(weekdayThemes[today.getDay()]?.() ?? []),
    ...listThemeGenre.flatMap((theme) => theme())
  ]

  return getRandom(pool, history, random)
}

export default getMessage
