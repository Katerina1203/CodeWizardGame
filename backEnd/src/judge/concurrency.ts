type Release = () => void

export function createSemaphore(maxConcurrent: number) {
  let active = 0
  const waiters: Array<(release: Release) => void> = []

  const makeRelease = (): Release => {
    let released = false
    return () => {
      if (released) return
      released = true

      active--
      const next = waiters.shift()
      if (next) {
        active++
        next(makeRelease())
      }
    }
  }

  const acquire = async (): Promise<Release> => {
    if (active < maxConcurrent) {
      active++
      return makeRelease()
    }

    return await new Promise<Release>((resolve) => {
      waiters.push(resolve)
    })
  }

  return { acquire }
}

