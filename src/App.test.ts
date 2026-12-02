import { cleanup, render, screen, within } from '@testing-library/vue'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import App from './App.vue'

type User = ReturnType<typeof userEvent.setup>

function renderApp() {
  const user = userEvent.setup()
  render(App)
  return { user }
}

/** The header's cart icon button; its name carries the Cart Badge count, so match any by default. */
function cartIconButton(name: string | RegExp = /^Open cart/): HTMLElement {
  return screen.getByRole('button', { name })
}

function cartDrawer(): HTMLElement {
  return screen.getByRole('dialog', { name: 'Cart' })
}

/**
 * The dimmed backdrop has no role of its own: it is the element the Cart Drawer's
 * dialog panel sits in, so a click landing on it directly is a backdrop click.
 */
function backdrop(): HTMLElement {
  const backdrop = cartDrawer().parentElement
  if (!backdrop) throw new Error('The Cart Drawer has no backdrop')
  return backdrop
}

function removeCeramicMugButton(): HTMLElement {
  return within(cartDrawer()).getByRole('button', { name: 'Remove Ceramic Mug from cart' })
}

function addCeramicMugToCart(user: User) {
  return user.click(screen.getByRole('button', { name: 'Add to cart' }))
}

/** Renders the App, optionally adds the Product, then opens the Cart Drawer. */
async function renderAppWithOpenCartDrawer({ withProduct = false } = {}) {
  const { user } = renderApp()
  if (withProduct) await addCeramicMugToCart(user)
  await user.click(cartIconButton())
  return { user, drawer: within(cartDrawer()) }
}

/** Every way to close an open Cart Drawer. */
const closeMethods = {
  'the "Close cart" button': (user: User) => user.click(screen.getByRole('button', { name: 'Close cart' })),
  Escape: (user: User) => user.keyboard('{Escape}'),
  'the backdrop': (user: User) => user.click(backdrop()),
}

describe('Product Card', () => {
  it('shows a Product with an image, a title, a USD price and an enabled "Add to cart" button', () => {
    renderApp()

    const card = screen.getByRole('article', { name: 'Ceramic Mug' })
    expect(card).toContainElement(screen.getByRole('img', { name: 'Ceramic Mug' }))
    expect(card).toHaveTextContent('$12.00')
    expect(screen.getByRole('button', { name: 'Add to cart' })).toBeEnabled()
  })
})

describe('Homepage', () => {
  it('has no Vite scaffold content left', () => {
    renderApp()

    expect(screen.queryByText(/vite/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/get started/i)).not.toBeInTheDocument()
  })
})

describe('Cart is in memory only', () => {
  it('starts empty when the App is mounted again', async () => {
    const { user } = renderApp()
    await addCeramicMugToCart(user)
    cleanup()

    renderApp()

    expect(screen.getByRole('button', { name: 'Add to cart' })).toBeEnabled()
    expect(cartIconButton('Open cart')).toBeInTheDocument()
  })
})

describe('Cart Badge', () => {
  it('is hidden, and the cart icon button name has no count, when the Cart is empty', () => {
    renderApp()

    expect(cartIconButton('Open cart')).not.toHaveTextContent(/\d/)
  })

  it('shows 1 after adding a Product', async () => {
    const { user } = renderApp()

    await addCeramicMugToCart(user)

    expect(cartIconButton('Open cart, 1 Product')).toHaveTextContent('1')
  })
})

describe('Cart icon button', () => {
  it('hides its decorative icon from assistive technology', () => {
    renderApp()

    expect(cartIconButton().querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
  })
})

describe('Adding a Product to the Cart', () => {
  it('turns "Add to cart" into a disabled "In cart"', async () => {
    const { user } = renderApp()

    await addCeramicMugToCart(user)

    expect(screen.queryByRole('button', { name: 'Add to cart' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'In cart' })).toBeDisabled()
  })

  it('does not open the Cart Drawer', async () => {
    const { user } = renderApp()

    await addCeramicMugToCart(user)

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})

describe('Cart Drawer', () => {
  it('opens as a modal dialog named "Cart" from the cart icon button', async () => {
    await renderAppWithOpenCartDrawer()

    expect(cartDrawer()).toHaveAttribute('aria-modal', 'true')
    expect(screen.getByRole('heading', { name: 'Cart' })).toBeVisible()
  })

  it('says "Your cart is empty" when opened with an empty Cart', async () => {
    const { drawer } = await renderAppWithOpenCartDrawer()

    expect(drawer.getByText('Your cart is empty')).toBeVisible()
  })

  it('shows a Cart Line with the Product image, title and price after adding the Product', async () => {
    const { drawer } = await renderAppWithOpenCartDrawer({ withProduct: true })

    const cartLine = drawer.getByRole('listitem')
    expect(within(cartLine).getByRole('img', { name: 'Ceramic Mug' })).toBeInTheDocument()
    expect(cartLine).toHaveTextContent('Ceramic Mug')
    expect(cartLine).toHaveTextContent('$12.00')
    expect(drawer.queryByText('Your cart is empty')).not.toBeInTheDocument()
  })

  it('shows the Total formatted in USD with the Product in the Cart', async () => {
    const { drawer } = await renderAppWithOpenCartDrawer({ withProduct: true })

    expect(drawer.getByText(/^Total\s*\$12\.00$/)).toBeVisible()
  })

  // Decision: the Total is always shown, so an empty Cart reads "$0.00".
  it('shows a Total of $0.00 when the Cart is empty', async () => {
    const { drawer } = await renderAppWithOpenCartDrawer()

    expect(drawer.getByText(/^Total\s*\$0\.00$/)).toBeVisible()
  })

  it.each(Object.entries(closeMethods))('closes with %s', async (_, close) => {
    const { user } = await renderAppWithOpenCartDrawer()

    await close(user)

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('stays open when clicking inside the dialog panel', async () => {
    const { user } = await renderAppWithOpenCartDrawer()

    await user.click(cartDrawer())
    await user.click(screen.getByRole('heading', { name: 'Cart' }))
    await user.click(screen.getByText('Your cart is empty'))

    expect(cartDrawer()).toBeInTheDocument()
  })
})

// jsdom doesn't lay out pages, so the scroll lock is checked through the document's style.
describe('Cart Drawer scroll lock', () => {
  it('locks page scroll while the Cart Drawer is open', async () => {
    const { user } = renderApp()
    expect(document.documentElement.style.overflow).toBe('')

    await user.click(cartIconButton())

    expect(document.documentElement.style.overflow).toBe('hidden')
  })

  it.each(Object.entries(closeMethods))('restores page scroll after closing with %s', async (_, close) => {
    const { user } = await renderAppWithOpenCartDrawer()

    await close(user)

    expect(document.documentElement.style.overflow).toBe('')
  })

  it('restores page scroll when the App unmounts with the Cart Drawer open', async () => {
    await renderAppWithOpenCartDrawer()

    cleanup()

    expect(document.documentElement.style.overflow).toBe('')
  })
})

describe('Cart Drawer focus', () => {
  it('moves focus into the Cart Drawer when it opens', async () => {
    await renderAppWithOpenCartDrawer()

    expect(cartDrawer()).toContainElement(document.activeElement as HTMLElement)
  })

  // The Product is in the Cart so the Cart Drawer holds every kind of control it can have.
  async function openCartDrawerControls() {
    const { user, drawer } = await renderAppWithOpenCartDrawer({ withProduct: true })
    const controls = drawer.getAllByRole('button')
    return { user, first: controls[0], last: controls[controls.length - 1] }
  }

  it('wraps Tab from the last control in the Cart Drawer to the first', async () => {
    const { user, first, last } = await openCartDrawerControls()
    last.focus()

    await user.tab()

    expect(first).toHaveFocus()
  })

  it('wraps Shift+Tab from the first control in the Cart Drawer to the last', async () => {
    const { user, first, last } = await openCartDrawerControls()
    first.focus()

    await user.tab({ shift: true })

    expect(last).toHaveFocus()
  })

  it.each(Object.entries(closeMethods))('returns focus to the cart icon button after closing with %s', async (_, close) => {
    const { user } = await renderAppWithOpenCartDrawer()

    await close(user)

    expect(cartIconButton()).toHaveFocus()
  })
})

describe('Removing a Product from the Cart', () => {
  it('takes the Cart Line out, keeps the Cart Drawer open and says "Your cart is empty"', async () => {
    const { user, drawer } = await renderAppWithOpenCartDrawer({ withProduct: true })

    await user.click(removeCeramicMugButton())

    expect(cartDrawer()).toBeInTheDocument()
    expect(drawer.queryByRole('listitem')).not.toBeInTheDocument()
    expect(drawer.getByText('Your cart is empty')).toBeVisible()
  })

  it('moves focus to the "Close cart" button when the last Cart Line is removed', async () => {
    const { user, drawer } = await renderAppWithOpenCartDrawer({ withProduct: true })

    await user.click(removeCeramicMugButton())

    expect(drawer.getByRole('button', { name: 'Close cart' })).toHaveFocus()
  })

  // Decision: the Total is always shown, so it reads "$0.00" after the last removal.
  it('updates the Total to $0.00', async () => {
    const { user, drawer } = await renderAppWithOpenCartDrawer({ withProduct: true })

    await user.click(removeCeramicMugButton())

    expect(drawer.getByText(/^Total\s*\$0\.00$/)).toBeVisible()
  })

  it('hides the Cart Badge and drops the count from the cart icon button name', async () => {
    const { user } = await renderAppWithOpenCartDrawer({ withProduct: true })

    await user.click(removeCeramicMugButton())
    await user.click(screen.getByRole('button', { name: 'Close cart' }))

    expect(cartIconButton('Open cart')).not.toHaveTextContent(/\d/)
  })

  it('brings back an enabled "Add to cart" on the Product Card, and adding again works', async () => {
    const { user } = await renderAppWithOpenCartDrawer({ withProduct: true })

    await user.click(removeCeramicMugButton())
    await user.click(screen.getByRole('button', { name: 'Close cart' }))

    expect(screen.getByRole('button', { name: 'Add to cart' })).toBeEnabled()
    await addCeramicMugToCart(user)
    expect(screen.getByRole('button', { name: 'In cart' })).toBeDisabled()
    expect(cartIconButton('Open cart, 1 Product')).toHaveTextContent('1')
  })
})
