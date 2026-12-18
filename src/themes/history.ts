export const HISTORY_KEY = 'message-history'
export const HISTORY_LIMIT = 100

const getStorage = (): Storage | undefined => {
  try {
    return typeof window === 'undefined' ? undefined : window.localStorage
  } catch {
    return undefined
  }
}

export const readHistory = (): Array<string> => {
  try {
    const parsed: unknown = JSON.parse(
      getStorage()?.getItem(HISTORY_KEY) ?? '[]'
    )

    return Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === 'string')
      : []
  } catch {
    return []
  }
}

export const recordHistory = (id: string): void => {
  if (!id) return

  const history = readHistory().filter((item) => item !== id)
  history.push(id)

  try {
    getStorage()?.setItem(
      HISTORY_KEY,
      JSON.stringify(history.slice(-HISTORY_LIMIT))
    )
  } catch {
    // storage full or blocked: skip history
  }
}
