import { onBeforeUnmount, onMounted, toValue, type MaybeRefOrGetter } from 'vue'

const focusableSelector = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',')

/**
 * While `active` is true, keeps Tab and Shift+Tab inside `container`, wrapping at either end.
 * Listens on the document so keys are caught even if focus has left the container
 * (e.g. after a click on non-focusable content).
 */
export function useFocusTrap(
  container: MaybeRefOrGetter<HTMLElement | null>,
  active: MaybeRefOrGetter<boolean>,
): void {
  // Queried on every Tab, so controls that come and go are always included.
  function focusableElements(): HTMLElement[] {
    return Array.from(toValue(container)?.querySelectorAll<HTMLElement>(focusableSelector) ?? [])
  }

  function onKeydown(event: KeyboardEvent): void {
    if (event.key !== 'Tab' || !toValue(active)) return
    const focusables = focusableElements()
    if (focusables.length === 0) return
    const first = focusables[0]
    const last = focusables[focusables.length - 1]
    const activeElement = document.activeElement
    const focusIsInside = activeElement instanceof HTMLElement && toValue(container)?.contains(activeElement)
    if (event.shiftKey && (activeElement === first || !focusIsInside)) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && (activeElement === last || !focusIsInside)) {
      event.preventDefault()
      first.focus()
    }
  }

  onMounted(() => document.addEventListener('keydown', onKeydown))
  onBeforeUnmount(() => document.removeEventListener('keydown', onKeydown))
}
