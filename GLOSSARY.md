# Cart Prototype

A front-end-only prototype of a shopping cart: a shopper adds a product from the homepage and reviews or removes it in a slide-out drawer.

## Language

**Product**:
An item offered for sale, with a title, a small image, and a price in USD.
_Avoid_: Item, SKU

**Product Card**:
The homepage tile presenting a single **Product** with its "Add to cart" button.
_Avoid_: Tile, listing

**Cart**:
The shopper's current selection of **Products**, held for the session only; each **Product** appears in it at most once.
_Avoid_: Basket, bag, order

**Cart Line**:
One **Product**'s entry in the **Cart**; removing it removes the **Product** from the **Cart** entirely.
_Avoid_: Cart item, row

**Cart Drawer**:
The modal panel that slides in from the right to show the **Cart**'s **Cart Lines** and **Total**.
_Avoid_: Cart modal, sidebar, mini-cart

**Cart Badge**:
The count of **Cart Lines** shown on the cart icon, hidden when the **Cart** is empty.
_Avoid_: Counter, bubble

**Total**:
The sum of the prices of every **Product** in the **Cart**.
_Avoid_: Subtotal, grand total
