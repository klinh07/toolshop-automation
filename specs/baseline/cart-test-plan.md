# Shopping Cart Test Plan

## Application Overview

Test plan for the Shopping Cart / Checkout Cart Review feature, covering cart rendering, quantity and deletion updates, empty-cart behavior, proceeding, item and combined discounts, and data/validation edge cases.

## Test Scenarios

### 1. Cart Contents and Navigation

**Seed:** `tests/seed.spec.ts`

#### 1.1. Cart table displays item details and columns

**File:** `tests/cart.spec.ts`

**Steps:**
  1. Start from a fresh browser state and add an in-stock product to the cart.
    - expect: The cart is represented by the cart icon/count in the header.
    - expect: A cart count is displayed and increments after add-to-cart.
  2. Navigate through the header cart icon to the checkout cart page at http://localhost:4200/#/checkout.
    - expect: The Checkout/Cart step is shown.
    - expect: A cart table is visible.
  3. Inspect the table headers and the added product row.
    - expect: Columns are Item, Quantity, Price, Total, and Actions.
    - expect: The added product name, unit price, quantity of 1, line total, and a remove/delete control are displayed.
    - expect: The cart subtotal or Total reflects the sum of the line totals.

#### 1.2. Update item quantity recalculates totals

**File:** `tests/cart.spec.ts`

**Steps:**
  1. With one cart item at quantity 1, locate the item quantity field and change it to 3.
    - expect: The quantity field accepts the new value.
  2. Wait for the cart update to complete.
    - expect: A confirmation message "Product quantity updated." is displayed.
    - expect: The line item total equals unit price multiplied by 3.
    - expect: The cart subtotal and final cart total are recalculated consistently.
    - expect: No duplicate cart row is created.
  3. Change the quantity to 1 again.
    - expect: A confirmation message "Product quantity updated." is displayed.
    - expect: The line item total and cart total revert to the quantity-1 values.

#### 1.3. Quantity boundary and invalid input handling

**File:** `tests/cart.spec.ts`

**Steps:**
  1. With one item in the cart, enter a quantity of 0 or clear the quantity field.
    - expect: The UI prevents an invalid quantity or clearly reports validation; quantity is not saved as zero.
    - expect: The cart remains consistent and does not show NaN, negative values, or an incorrect total.
  2. Enter a negative quantity, a decimal quantity, or a non-numeric quantity.
    - expect: The UI rejects or normalizes unsupported values.
    - expect: No item total or cart total becomes negative or non-numeric.
    - expect: The prior valid quantity remains in effect if the update is rejected.
  3. Enter a very large quantity if the control permits it.
    - expect: The UI applies a valid supported quantity or shows an appropriate stock/limit validation.
    - expect: Totals are not overflowed or otherwise corrupted.
    - expect: The cart and confirmation behavior remain consistent.

#### 1.4. Delete a cart item

**File:** `tests/cart.spec.ts`

**Steps:**
  1. Add one item to an otherwise empty cart and open the checkout cart page.
    - expect: The item row and calculated cart total are visible.
  2. Click the delete/remove control for the item.
    - expect: The item row is removed from the table.
    - expect: The header cart count is updated or removed.
    - expect: The cart total is recalculated.
    - expect: The empty-cart message is shown if no items remain.
  3. Repeat with a cart containing at least two different items.
    - expect: Deleting one item removes only that row.
    - expect: The remaining item and all totals are recalculated correctly.
    - expect: The cart count is reduced by the deleted line quantity or item count according to the application's cart-count convention.

#### 1.5. Empty cart state

**File:** `tests/cart.spec.ts`

**Steps:**
  1. Start with a fresh browser state and remove or ensure there are no cart items.
    - expect: Opening the cart page does not show item rows.
    - expect: The message "Your shopping cart is empty" is displayed.
    - expect: Subtotal/final total controls do not show a misleading positive amount.
    - expect: Proceed is disabled or absent so it cannot advance without an item.

#### 1.6. Proceed advances checkout

**File:** `tests/cart.spec.ts`

**Steps:**
  1. Add at least one in-stock item and open the checkout cart page.
    - expect: At least one cart row is displayed and Proceed to checkout is available.
  2. Click "Proceed to checkout".
    - expect: The user advances from the Cart step to the next checkout step.
    - expect: The active checkout step and step indicator update correctly.
    - expect: Cart contents are retained during navigation.

### 2. Discount Display and Combined Discounts

**Seed:** `tests/seed.spec.ts`

#### 2.1. Discount badge and original/discounted prices

**File:** `tests/cart.spec.ts`

**Steps:**
  1. Using existing catalog/test data or a controlled fixture, add a cart item known to have a product discount.
    - expect: The product's discount badge is visible next to the product name in the cart row.
  2. Inspect the item's price presentation.
    - expect: Both the original price and discounted price are displayed.
    - expect: The discounted price is used in the line total and cart subtotal calculations.
    - expect: The badge, original price, and discounted price remain consistent after quantity changes.
  3. Change or delete the discounted item.
    - expect: A quantity increase recalculates the discounted line and subtotal correctly.
    - expect: Deleting the final discounted item removes its price contribution and associated badge.

#### 2.2. Combined rental and non-rental discount

**File:** `tests/cart.spec.ts`

**Steps:**
  1. Using controlled catalog/test data, add at least one rental item and at least one non-rental item to an initially empty cart.
    - expect: Both item types are present in the cart.
  2. Open or refresh the cart and inspect totals.
    - expect: A 15% additional discount is applied to the cart subtotal.
    - expect: The cart shows the subtotal, the combined-discount amount, and the final total.
    - expect: Final total equals subtotal minus exactly 15% of the subtotal, accounting for displayed currency rounding.
    - expect: The discount is clearly represented and distinguishable from item-level discounts.
  3. Change quantities or delete items while both categories remain present.
    - expect: Totals and the 15% combined discount continue to calculate on the current eligible subtotal.
    - expect: Item-level discounts, if present, are handled without double counting.

#### 2.3. Combined discount removed after category removal

**File:** `tests/cart.spec.ts`

**Steps:**
  1. Create a cart containing both rental and non-rental items, confirm the 15% combined discount is visible, and calculate the regular subtotal.
    - expect: The combined discount and final total are initially shown correctly.
  2. Remove all rental items while leaving at least one non-rental item.
    - expect: The 15% combined discount is removed.
    - expect: The cart no longer shows the combined-discount amount.
    - expect: The final total reverts to the regular subtotal, subject only to item-level discounts.
  3. Restore rental items and then remove all non-rental items.
    - expect: The 15% combined discount is removed again.
    - expect: The final total reverts to the regular rental-item subtotal.
    - expect: No stale combined-discount amount or state remains after the cart is recalculated.

#### 2.4. Cart state survives page refresh and navigation

**File:** `tests/cart.spec.ts`

**Steps:**
  1. Add one or more items, update quantity, and open the cart.
    - expect: The cart contains the expected items and quantities.
  2. Refresh the checkout page.
    - expect: Cart items and quantities persist.
    - expect: Totals are recalculated exactly as before.
    - expect: The cart total, discounts, and update confirmation state are consistent.
  3. Navigate away and return to the cart using the header cart icon.
    - expect: The cart contents remain intact and no duplicate items or stale totals are introduced.
