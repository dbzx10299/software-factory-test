import { render, screen } from '@testing-library/vue'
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
