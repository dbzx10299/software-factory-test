import { cleanup, render, screen, within } from '@testing-library/vue'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import App from './App.vue'

/**
 * The dimmed backdrop has no role of its own: it is the element the Cart Drawer's
 * dialog panel sits in, so a click landing on it directly is a backdrop click.
 */
function backdrop(): HTMLElement {
  const backdrop = screen.getByRole('dialog', { name: 'Cart' }).parentElement
  if (!backdrop) throw new Error('The Cart Drawer dialog has no backdrop')
  return backdrop
}

function renderApp() {
  const user = userEvent.setup()
  render(App)
  return { user }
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
    await user.click(screen.getByRole('button', { name: 'Add to cart' }))
    cleanup()

    renderApp()

    expect(screen.getByRole('button', { name: 'Add to cart' })).toBeEnabled()
    expect(screen.getByRole('button', { name: 'Open cart' })).toBeInTheDocument()
  })
})

describe('Cart Badge', () => {
  it('is hidden, and the cart button name has no count, when the Cart is empty', () => {
    renderApp()

    const cartButton = screen.getByRole('button', { name: 'Open cart' })
    expect(cartButton).not.toHaveTextContent(/\d/)
  })

  it('shows 1 after adding a Product', async () => {
    const { user } = renderApp()

    await user.click(screen.getByRole('button', { name: 'Add to cart' }))

    const cartButton = screen.getByRole('button', { name: 'Open cart, 1 Product' })
    expect(cartButton).toHaveTextContent('1')
  })
})

describe('Cart button', () => {
  it('hides its decorative icon from assistive technology', () => {
    renderApp()

    const icon = screen.getByRole('button', { name: /^Open cart/ }).querySelector('svg')
    expect(icon).toHaveAttribute('aria-hidden', 'true')
  })
})

describe('Adding a Product to the Cart', () => {
  it('turns "Add to cart" into a disabled "In cart"', async () => {
    const { user } = renderApp()

    await user.click(screen.getByRole('button', { name: 'Add to cart' }))

    expect(screen.queryByRole('button', { name: 'Add to cart' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'In cart' })).toBeDisabled()
  })

  it('does not open the Cart Drawer', async () => {
    const { user } = renderApp()

    await user.click(screen.getByRole('button', { name: 'Add to cart' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})

describe('Cart Drawer', () => {
  it('opens as a modal dialog named "Cart" from the cart button', async () => {
    const { user } = renderApp()

    await user.click(screen.getByRole('button', { name: /^Open cart/ }))

    const drawer = screen.getByRole('dialog', { name: 'Cart' })
    expect(drawer).toHaveAttribute('aria-modal', 'true')
    expect(screen.getByRole('heading', { name: 'Cart' })).toBeVisible()
  })

  it('says "Your cart is empty" when opened with an empty Cart', async () => {
    const { user } = renderApp()

    await user.click(screen.getByRole('button', { name: /^Open cart/ }))

    expect(within(screen.getByRole('dialog', { name: 'Cart' })).getByText('Your cart is empty')).toBeVisible()
  })

  it('shows a Cart Line with the Product image, title and price after adding the Product', async () => {
    const { user } = renderApp()
    await user.click(screen.getByRole('button', { name: 'Add to cart' }))

    await user.click(screen.getByRole('button', { name: /^Open cart/ }))

    const drawer = within(screen.getByRole('dialog', { name: 'Cart' }))
    const cartLine = drawer.getByRole('listitem')
    expect(within(cartLine).getByRole('img', { name: 'Ceramic Mug' })).toBeInTheDocument()
    expect(cartLine).toHaveTextContent('Ceramic Mug')
    expect(cartLine).toHaveTextContent('$12.00')
    expect(drawer.queryByText('Your cart is empty')).not.toBeInTheDocument()
  })

  it('shows the Total formatted in USD with the Product in the Cart', async () => {
    const { user } = renderApp()
    await user.click(screen.getByRole('button', { name: 'Add to cart' }))

    await user.click(screen.getByRole('button', { name: /^Open cart/ }))

    const drawer = within(screen.getByRole('dialog', { name: 'Cart' }))
    expect(drawer.getByText(/^Total\s*\$12\.00$/)).toBeVisible()
  })

  // Decision: the Total is always shown, so an empty Cart reads "$0.00".
  it('shows a Total of $0.00 when the Cart is empty', async () => {
    const { user } = renderApp()

    await user.click(screen.getByRole('button', { name: /^Open cart/ }))

    const drawer = within(screen.getByRole('dialog', { name: 'Cart' }))
    expect(drawer.getByText(/^Total\s*\$0\.00$/)).toBeVisible()
  })

  it('closes with the "Close cart" button', async () => {
    const { user } = renderApp()
    await user.click(screen.getByRole('button', { name: /^Open cart/ }))

    await user.click(screen.getByRole('button', { name: 'Close cart' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('closes when Escape is pressed', async () => {
    const { user } = renderApp()
    await user.click(screen.getByRole('button', { name: /^Open cart/ }))

    await user.keyboard('{Escape}')

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('closes when the backdrop is clicked', async () => {
    const { user } = renderApp()
    await user.click(screen.getByRole('button', { name: /^Open cart/ }))

    await user.click(backdrop())

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('stays open when clicking inside the panel', async () => {
    const { user } = renderApp()
    await user.click(screen.getByRole('button', { name: /^Open cart/ }))

    await user.click(screen.getByRole('dialog', { name: 'Cart' }))
    await user.click(screen.getByRole('heading', { name: 'Cart' }))
    await user.click(screen.getByText('Your cart is empty'))

    expect(screen.getByRole('dialog', { name: 'Cart' })).toBeInTheDocument()
  })
})

type User = ReturnType<typeof userEvent.setup>

/** Every way to close an open Cart Drawer. */
const closeMethods = {
  'the "Close cart" button': (user: User) => user.click(screen.getByRole('button', { name: 'Close cart' })),
  Escape: (user: User) => user.keyboard('{Escape}'),
  'the backdrop': (user: User) => user.click(backdrop()),
}

// jsdom doesn't lay out pages, so the scroll lock is checked through the document's style.
describe('Cart Drawer scroll lock', () => {
  it('locks page scroll while the Cart Drawer is open', async () => {
    const { user } = renderApp()
    expect(document.documentElement.style.overflow).toBe('')

    await user.click(screen.getByRole('button', { name: /^Open cart/ }))

    expect(document.documentElement.style.overflow).toBe('hidden')
  })

  it.each(Object.entries(closeMethods))('restores page scroll after closing with %s', async (_, close) => {
    const { user } = renderApp()
    await user.click(screen.getByRole('button', { name: /^Open cart/ }))

    await close(user)

    expect(document.documentElement.style.overflow).toBe('')
  })

  it('restores page scroll when the App unmounts with the Cart Drawer open', async () => {
    const { user } = renderApp()
    await user.click(screen.getByRole('button', { name: /^Open cart/ }))

    cleanup()

    expect(document.documentElement.style.overflow).toBe('')
  })
})

describe('Cart Drawer focus', () => {
  it('moves focus into the dialog when it opens', async () => {
    const { user } = renderApp()

    await user.click(screen.getByRole('button', { name: /^Open cart/ }))

    expect(screen.getByRole('dialog', { name: 'Cart' })).toContainElement(document.activeElement as HTMLElement)
  })

  // The Product is in the Cart so the dialog holds every kind of control it can have.
  async function openCartDrawerWithProduct() {
    const { user } = renderApp()
    await user.click(screen.getByRole('button', { name: 'Add to cart' }))
    await user.click(screen.getByRole('button', { name: /^Open cart/ }))
    const controls = within(screen.getByRole('dialog', { name: 'Cart' })).getAllByRole('button')
    return { user, first: controls[0], last: controls[controls.length - 1] }
  }

  it('wraps Tab from the last control in the dialog to the first', async () => {
    const { user, first, last } = await openCartDrawerWithProduct()
    last.focus()

    await user.tab()

    expect(first).toHaveFocus()
  })

  it('wraps Shift+Tab from the first control in the dialog to the last', async () => {
    const { user, first, last } = await openCartDrawerWithProduct()
    first.focus()

    await user.tab({ shift: true })

    expect(last).toHaveFocus()
  })

  it.each(Object.entries(closeMethods))('returns focus to the cart button after closing with %s', async (_, close) => {
    const { user } = renderApp()
    await user.click(screen.getByRole('button', { name: /^Open cart/ }))

    await close(user)

    expect(screen.getByRole('button', { name: /^Open cart/ })).toHaveFocus()
  })
})

describe('Removing a Product from the Cart', () => {
  async function renderAppWithProductInOpenCart() {
    const { user } = renderApp()
    await user.click(screen.getByRole('button', { name: 'Add to cart' }))
    await user.click(screen.getByRole('button', { name: /^Open cart/ }))
    return { user, drawer: within(screen.getByRole('dialog', { name: 'Cart' })) }
  }

  it('takes the Cart Line out, keeps the drawer open and says "Your cart is empty"', async () => {
    const { user, drawer } = await renderAppWithProductInOpenCart()

    await user.click(drawer.getByRole('button', { name: 'Remove Ceramic Mug from cart' }))

    expect(screen.getByRole('dialog', { name: 'Cart' })).toBeInTheDocument()
    expect(drawer.queryByRole('listitem')).not.toBeInTheDocument()
    expect(drawer.getByText('Your cart is empty')).toBeVisible()
  })

  it('moves focus to the "Close cart" button when the last Cart Line is removed', async () => {
    const { user, drawer } = await renderAppWithProductInOpenCart()

    await user.click(drawer.getByRole('button', { name: 'Remove Ceramic Mug from cart' }))

    expect(drawer.getByRole('button', { name: 'Close cart' })).toHaveFocus()
  })

  // Decision: the Total is always shown, so it reads "$0.00" after the last removal.
  it('updates the Total to $0.00', async () => {
    const { user, drawer } = await renderAppWithProductInOpenCart()

    await user.click(drawer.getByRole('button', { name: 'Remove Ceramic Mug from cart' }))

    expect(drawer.getByText(/^Total\s*\$0\.00$/)).toBeVisible()
  })

  it('hides the Cart Badge and drops the count from the cart button name', async () => {
    const { user, drawer } = await renderAppWithProductInOpenCart()

    await user.click(drawer.getByRole('button', { name: 'Remove Ceramic Mug from cart' }))
    await user.click(screen.getByRole('button', { name: 'Close cart' }))

    const cartButton = screen.getByRole('button', { name: 'Open cart' })
    expect(cartButton).not.toHaveTextContent(/\d/)
  })

  it('brings back an enabled "Add to cart" on the Product Card, and adding again works', async () => {
    const { user, drawer } = await renderAppWithProductInOpenCart()

    await user.click(drawer.getByRole('button', { name: 'Remove Ceramic Mug from cart' }))
    await user.click(screen.getByRole('button', { name: 'Close cart' }))

    const addButton = screen.getByRole('button', { name: 'Add to cart' })
    expect(addButton).toBeEnabled()
    await user.click(addButton)
    expect(screen.getByRole('button', { name: 'In cart' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Open cart, 1 Product' })).toHaveTextContent('1')
  })
})
