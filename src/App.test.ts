import { cleanup, render, screen, within } from '@testing-library/vue'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import App from './App.vue'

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

  // As with a native <dialog>, the dimmed backdrop is the dialog element itself:
  // a click that lands on it directly, outside the panel's content, is a backdrop click.
  it('closes when the backdrop is clicked', async () => {
    const { user } = renderApp()
    await user.click(screen.getByRole('button', { name: /^Open cart/ }))

    await user.click(screen.getByRole('dialog', { name: 'Cart' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('stays open when clicking inside the panel', async () => {
    const { user } = renderApp()
    await user.click(screen.getByRole('button', { name: /^Open cart/ }))

    await user.click(screen.getByRole('heading', { name: 'Cart' }))
    await user.click(screen.getByText('Your cart is empty'))

    expect(screen.getByRole('dialog', { name: 'Cart' })).toBeInTheDocument()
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
