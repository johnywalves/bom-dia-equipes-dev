import { MessageType } from './types'

export const getRandom = (
  list: Array<MessageType>,
  excludedIds: ReadonlyArray<string> = [],
  random: () => number = Math.random
): MessageType => {
  const excluded = new Set(excludedIds)
  const available = list.filter(({ id }) => !excluded.has(id))
  const source = available.length > 0 ? available : list

  return source[Math.trunc(random() * source.length)]
}
