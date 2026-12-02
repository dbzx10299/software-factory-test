import { onBeforeUnmount, watch, type WatchSource } from 'vue'

/** While `locked` is true, the page can't scroll; the previous overflow comes back on unlock or unmount. */
export function useScrollLock(locked: WatchSource<boolean>): void {
  let overflowBeforeLock: string | null = null

  function lock(): void {
    if (overflowBeforeLock !== null) return
    overflowBeforeLock = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
  }

  function unlock(): void {
    if (overflowBeforeLock === null) return
    document.documentElement.style.overflow = overflowBeforeLock
    overflowBeforeLock = null
  }

  watch(locked, (isLocked) => (isLocked ? lock() : unlock()), { immediate: true })
  onBeforeUnmount(unlock)
}
