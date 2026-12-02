import { cleanup, render, screen } from '@testing-library/vue'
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
