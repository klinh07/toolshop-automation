# Shopping Cart Test Plan

## Application Overview

Requirements-based plan for Checkout – Cart Review, covering AC1–AC8 from `requirements/cart.md`. Application: http://localhost:4200/#/. Cart: http://localhost:4200/#/checkout. Seed: `tests/seed.spec.ts`. This is a plan, not a completed test run; 22 independent scenarios are specified below. Do not change the original requirements.

## Live exploration evidence and known gaps

The seed ran successfully in Chromium on 2026-11-30. Exploration used browser snapshots and normal UI interactions.

| Area | Observed behavior | Requirement implication |
| --- | --- | --- |
| Empty cart | “The cart is empty. Nothing to display.”; no Proceed control | AC4 requires exactly “Your shopping cart is empty”; retain that expected text. |
| Populated table | Headers Item, blank, Quantity, Price, Total, Total; delete is an unlabeled red icon/link | AC1 requires an Actions column; current final header differs. |
| Quantity | Combination Pliers quantity 1 → 3 via input then Tab changed cart total $14.15 → $42.45; row total remained $00.00 | AC2 line-total gap. “Product quantity updated.” was not observed in inspected snapshots; capture transient alerts during execution before concluding it is missing. |
| Proceed | “Proceed to checkout” opens Customer login / Sign in step while route remains #/checkout | Use the rendered next step as the AC5 oracle, not URL change alone. |
| Mixed cart | 3 Combination Pliers plus 1-hour Bulldozer displayed $189.95 with no subtotal/15% discount breakdown | AC7 gap: required discounted total is approximately $161.46 under the rounding assumption below. |
| Delete | Clicking Bulldozer’s row delete link and its inner icon left the row/totals unchanged | Observed AC3 gap; AC8 removal transitions cannot be verified until deletion works. |
| Fixtures | Combination Pliers #/product/1 $14.15 and Pliers #/product/2 $12.01 observed; Bulldozer #/product/28 $147.50/hour observed and added | Bulldozer said Out of stock yet added; provision valid rental stock for execution, and record the stock inconsistency separately. |
| Item discounts | No verified active item-discount fixture or original/discounted price pair found in explored data | AC6 and stacking scenarios need fixture D; absence of suitable data is BLOCKED, not a passing absence assertion. ECO and is_location_offer alone do not prove a discount. |

Console errors and generic “Oeps, something went wrong.” alerts occurred during exploration. These do not replace required success messages or establish a particular backend cause. The exploration session was sequential for discovery only; all planned tests below must be isolated. No order placement or payment is in scope.

## Independent starting state and fixture contract

EVERY scenario and EVERY listed variant starts with a new blank browser context: no cookies, local/session storage, authentication, or existing cart. Run the seed, confirm an empty cart at #/checkout, then create ONLY that scenario’s items through product Add to cart controls. A fresh context alone may not reset server-side state: provision/reset an isolated cart and required catalog data using the environment’s approved fixture mechanism. Do not depend on the delete feature to create an empty initial state. Never depend on a previous scenario’s result. Clean up only the isolated test’s state; use distinct identities/carts in parallel.

Fixture values below are deterministic execution contracts. N1, N2, and R1 names/prices/routes were observed; controlled stock and D/R2 are proposed setup prerequisites, not fixtures created or verified during planning. Confirm identifiers, prices, rental flags, and discount configuration before running. If unavailable, report BLOCKED with the missing dependency. Do not silently change the math or mock away the cart calculation under test.

| Alias | Required configuration and UI setup |
| --- | --- |
| N1 | Combination Pliers; #/product/1; non-rental; no item discount; $14.15; sufficient stock (at least 11 for quantity boundaries). Set product quantity then Add to cart. |
| N2 | Pliers; #/product/2; non-rental; no item discount; $12.01; sufficient stock. Same setup. |
| R1 | Bulldozer; #/product/28; rental; no item discount; $147.50/hour; provision valid stock/availability. Leave Duration at 1 hour and Add to cart. Confirm “Item for rent, price per hour” in its cart row. |
| R2 | Proposed distinct rental product; $100.00/hour; 1-hour duration; no item discount; available. Resolve its actual product route through fixture setup. Used for rental-only, stacking, and multiple-rental threshold variants. |
| D | Proposed non-rental discounted product with original $20.00 and discounted unit price $16.00 (20% off), available stock. Resolve actual name/route and active discount using controlled setup; do not infer from ECO/location-offer flags. |

To open the cart after setup, use the header “cart” link, which targets #/checkout, or navigate directly for empty-cart tests. The visible advance control is “Proceed to checkout”, corresponding to the requirement’s “Proceed”. Scope each quantity/delete locator to the row’s product name. Observed hooks: data-test=product-title, product-quantity, product-price, line-price, and proceed-1. Quantity changes were committed by filling the number input and pressing Tab. The observed delete target is the row’s a.btn-danger / inner remove icon; use the actual control without inventing a named button. Missing accessible labeling is supplemental to functional coverage.

## Calculation oracles and open policies

Read configured prices independently of displayed computed totals. Calculate with decimal currency or integer cents; do not derive expected totals from the app’s footer or use floating-point equality.

For undiscounted lines L = quantity × unit price. For mixed rental/non-rental carts, required combined discount C = 15% × subtotal S, and final F = S − C. With a single category, combined C = 0 and F = S. Rental fixture quantity is held at 1 hour unless stated; multi-hour rental semantics are outside the requirements and need clarification.

The requirements do not specify fractional-cent rounding, item-discount stacking base, quantity limits, zero/invalid-quantity behavior, persistence, or network-error copy. Planning assumptions for supplemental checks: round the combined discount to the nearest cent once at cart level, then subtract from the subtotal; subtotal uses effective item prices after product discounts. Confirm these policies before treating ambiguous rounding/stacking/validation outcomes as acceptance failures. D quantity 2 with R2 $100 gives S $132.00, C $19.80, F $112.20 with no fractional-cent ambiguity. MIX-04 uses that exact example. All mixed examples elsewhere identify the rounding assumption explicitly.

For N1 + R1: S $161.65; C $24.25; F $137.40. For 3×N1 + R1: S $189.95; C $28.49; F $161.46. These expected cents follow the stated planning rounding rule.

## Traceability and reporting

| Criterion | Scenarios |
| --- | --- |
| AC1 – table contents/columns | CART-01, CART-02 |
| AC2 – quantity totals and confirmation | QTY-01, QTY-02; supplemental QTY-03, QTY-04 |
| AC3 – delete/recalculate | DEL-01, DEL-02, DEL-03 |
| AC4 – empty message | EMPTY-01, DEL-02, DEL-03 |
| AC5 – proceed | FLOW-01; supplemental FLOW-02 |
| AC6 – badge and both prices | DISC-01, DISC-02; supplemental DISC-03 |
| AC7 – mixed 15% and summary | MIX-01, MIX-02, MIX-03, MIX-04 |
| AC8 – discount removed for either category | REMOVE-01, REMOVE-02, REMOVE-03 |

Success requires every stated expected outcome for that scenario. Missing mandatory copy/control, incorrect arithmetic, stale rows, or an incorrect checkout transition fails the applicable acceptance criterion. Missing fixtures yield BLOCKED. If an earlier feature failure prevents reaching a later transition, record the earlier failure and mark the dependent transition BLOCKED; never claim AC8 passed merely because AC7 never appeared. Supplemental policy-dependent checks are labeled and need agreed behavior. Record expected/actual quantities, unit/line/subtotal/discount/final amounts, UI messages, and relevant observed request results; do not invent endpoint paths or response status codes.

## Test Scenarios

### 1. Cart contents

**Seed:** `tests/seed.spec.ts`

#### 1.1. CART-01 — Display a single product with all required columns

**File:** `tests/cart/cart-01.spec.ts`

**Steps:**
  1. Start a new blank browser context and run tests/seed.spec.ts. Reset an isolated cart and provision N1 per the fixture contract. Open #/checkout and confirm the cart starts empty; then perform the setup below.
    - expect: No prior scenario state is present. Required fixture values are confirmed; missing setup is BLOCKED.
  2. Open #/product/1, leave quantity 1, click Add to cart, then open the header cart link.
    - expect: Checkout Cart is displayed with one product row.
  3. Inspect the table headers and N1 row.
    - expect: Headers include Item, Quantity, Price, Total, and Actions. An extra image/spacer column is acceptable; a repeated Total header does not satisfy Actions.
    - expect: N1 name, quantity 1, price $14.15, line total $14.15, and its delete control are visible. Cart total is $14.15.
  4. Evaluate the scenario and clean up only its isolated cart/context and fixture mutations.
    - expect: Success: all five required column names and accurate single-item details are visible (AC1).
    - expect: Failure: any stated mandatory expected outcome is contradicted or missing; capture evidence. Missing dependencies are BLOCKED. Supplemental policy-dependent results require an agreed policy before being acceptance failures.

#### 1.2. CART-02 — Display distinct products and sum their line totals

**File:** `tests/cart/cart-02.spec.ts`

**Steps:**
  1. Start a new blank browser context and run tests/seed.spec.ts. Reset an isolated cart and provision N1 and N2 per the fixture contract. Open #/checkout and confirm the cart starts empty; then perform the setup below.
    - expect: No prior scenario state is present. Required fixture values are confirmed; missing setup is BLOCKED.
  2. Add N1 at quantity 2 and N2 at quantity 1 using their product pages; open cart.
    - expect: Exactly the intended product rows appear with quantities 2 and 1.
  3. Read both rows and totals.
    - expect: N1 line total is $28.30; N2 line total is $12.01; cart total is $40.31.
    - expect: Each row has its own quantity and delete control; no mixed-category discount applies.
  4. Evaluate the scenario and clean up only its isolated cart/context and fixture mutations.
    - expect: Success: multiple products render correctly without duplicate/stale rows (AC1; arithmetic support).
    - expect: Failure: any stated mandatory expected outcome is contradicted or missing; capture evidence. Missing dependencies are BLOCKED. Supplemental policy-dependent results require an agreed policy before being acceptance failures.

### 2. Quantity updates

**Seed:** `tests/seed.spec.ts`

#### 2.1. QTY-01 — Increase and decrease quantity with exact confirmation

**File:** `tests/cart/qty-01.spec.ts`

**Steps:**
  1. Start a new blank browser context and run tests/seed.spec.ts. Reset an isolated cart and provision N1 per the fixture contract. Open #/checkout and confirm the cart starts empty; then perform the setup below.
    - expect: No prior scenario state is present. Required fixture values are confirmed; missing setup is BLOCKED.
  2. Add N1 at quantity 1 and open cart; attach alert/message observation before editing.
    - expect: Initial N1 line and cart totals are $14.15.
  3. Change N1 quantity to 3 and press Tab; wait for the completed update.
    - expect: The exact confirmation “Product quantity updated.” is displayed.
    - expect: Quantity is 3; N1 line and cart totals both become $42.45; no duplicate row appears.
  4. Change N1 quantity back to 1 and press Tab.
    - expect: The exact confirmation appears for this update; line and cart totals both return to $14.15.
  5. Evaluate the scenario and clean up only its isolated cart/context and fixture mutations.
    - expect: Success: both directions recalculate the line/cart and show the specified message (AC2).
    - expect: Failure: any stated mandatory expected outcome is contradicted or missing; capture evidence. Missing dependencies are BLOCKED. Supplemental policy-dependent results require an agreed policy before being acceptance failures.

#### 2.2. QTY-02 — Update only the selected row in a multi-item cart

**File:** `tests/cart/qty-02.spec.ts`

**Steps:**
  1. Start a new blank browser context and run tests/seed.spec.ts. Reset an isolated cart and provision N1 and N2 per the fixture contract. Open #/checkout and confirm the cart starts empty; then perform the setup below.
    - expect: No prior scenario state is present. Required fixture values are confirmed; missing setup is BLOCKED.
  2. Add N1 at 1 and N2 at 2; open cart.
    - expect: Line totals are $14.15 and $24.02; cart total is $38.17.
  3. Scope the quantity input to N1, change it to 4, and press Tab.
    - expect: “Product quantity updated.” appears; N1 line is $56.60.
    - expect: N2 remains at 2 with line $24.02; cart total is $80.62.
  4. Evaluate the scenario and clean up only its isolated cart/context and fixture mutations.
    - expect: Success: editing one row recalculates the cart and leaves the other row intact (AC2).
    - expect: Failure: any stated mandatory expected outcome is contradicted or missing; capture evidence. Missing dependencies are BLOCKED. Supplemental policy-dependent results require an agreed policy before being acceptance failures.

#### 2.3. QTY-03 — Exercise displayed quantity boundaries (supplemental)

**File:** `tests/cart/qty-03.spec.ts`

**Steps:**
  1. Start a new blank browser context and run tests/seed.spec.ts. Reset an isolated cart and provision N1 with stock at least 11 per the fixture contract. Open #/checkout and confirm the cart starts empty; then perform the setup below.
    - expect: No prior scenario state is present. Required fixture values are confirmed; missing setup is BLOCKED.
  2. Add N1 at 1 and open cart. Record actual input min/max/step; observed markup was min 0, max 10, default integer step.
    - expect: Constraints are captured as observed behavior, not invented business rules.
  3. Set quantity to 10 and commit with Tab.
    - expect: If supported by the agreed limit policy, line/cart totals are $141.50 and AC2 confirmation appears. Otherwise explicit validation preserves the prior valid cart.
  4. In independent fresh variants, attempt 0 and 11 from quantity 1.
    - expect: Record whether zero removes, is rejected, or is retained, and whether 11 is accepted or rejected. The requirements do not choose these policies.
    - expect: No NaN, negative amount, or inconsistent quantity/total is committed. If zero legitimately removes the last item, AC4’s exact empty message applies; a rejected update preserves $14.15.
  5. Evaluate the scenario and clean up only its isolated cart/context and fixture mutations.
    - expect: Success: quantity limit behavior is recorded consistently and valid accepted updates satisfy AC2; undefined policies remain open.
    - expect: Failure: any stated mandatory expected outcome is contradicted or missing; capture evidence. Missing dependencies are BLOCKED. Supplemental policy-dependent results require an agreed policy before being acceptance failures.

#### 2.4. QTY-04 — Reject or recover from malformed quantity input (supplemental)

**File:** `tests/cart/qty-04.spec.ts`

**Steps:**
  1. Start a new blank browser context and run tests/seed.spec.ts. Reset an isolated cart and provision N1; reset for every input variant per the fixture contract. Open #/checkout and confirm the cart starts empty; then perform the setup below.
    - expect: No prior scenario state is present. Required fixture values are confirmed; missing setup is BLOCKED.
  2. Add N1 at 1 and open cart separately for each variant: blank, -1, 1.5, and alphabetic text.
    - expect: Each variant begins at quantity 1 with line/cart totals $14.15.
  3. Attempt the variant through the number input and press Tab; record browser prevention or app validation.
    - expect: Unsupported input does not corrupt totals, leave NaN/negative amounts, or claim a successful update that was not saved. Exact error copy and normalization policy are unspecified.
  4. Enter valid quantity 2 and commit.
    - expect: The UI remains usable; quantity 2, line/cart $28.30, and “Product quantity updated.” are shown.
  5. Evaluate the scenario and clean up only its isolated cart/context and fixture mutations.
    - expect: Success: invalid input is handled coherently and a valid subsequent edit recovers (supplemental; recovery checks AC2).
    - expect: Failure: any stated mandatory expected outcome is contradicted or missing; capture evidence. Missing dependencies are BLOCKED. Supplemental policy-dependent results require an agreed policy before being acceptance failures.

### 3. Deletion and empty cart

**Seed:** `tests/seed.spec.ts`

#### 3.1. DEL-01 — Delete one row from a multi-item cart

**File:** `tests/cart/del-01.spec.ts`

**Steps:**
  1. Start a new blank browser context and run tests/seed.spec.ts. Reset an isolated cart and provision N1 and N2 per the fixture contract. Open #/checkout and confirm the cart starts empty; then perform the setup below.
    - expect: No prior scenario state is present. Required fixture values are confirmed; missing setup is BLOCKED.
  2. Add N1 at 2 and N2 at 1; open cart.
    - expect: N1 line $28.30, N2 line $12.01, total $40.31.
  3. Click N1’s row delete control once and wait for removal.
    - expect: Only N1 disappears. N2 stays at 1; remaining line and cart total are $12.01.
  4. Inspect the settled cart again.
    - expect: N1 has not reappeared and there is no stale $28.30 contribution.
  5. Evaluate the scenario and clean up only its isolated cart/context and fixture mutations.
    - expect: Success: the selected product and its full quantity contribution are removed (AC3).
    - expect: Failure: any stated mandatory expected outcome is contradicted or missing; capture evidence. Missing dependencies are BLOCKED. Supplemental policy-dependent results require an agreed policy before being acceptance failures.

#### 3.2. DEL-02 — Delete the final quantity-one item

**File:** `tests/cart/del-02.spec.ts`

**Steps:**
  1. Start a new blank browser context and run tests/seed.spec.ts. Reset an isolated cart and provision N1 per the fixture contract. Open #/checkout and confirm the cart starts empty; then perform the setup below.
    - expect: No prior scenario state is present. Required fixture values are confirmed; missing setup is BLOCKED.
  2. Add N1 at 1 and open cart.
    - expect: One row and $14.15 total are present.
  3. Click that row’s delete control and wait for settled state.
    - expect: N1 is removed and its contribution is no longer included (AC3).
    - expect: The exact message “Your shopping cart is empty” is displayed (AC4); no stale positive cart total remains.
  4. Evaluate the scenario and clean up only its isolated cart/context and fixture mutations.
    - expect: Success: deleting the final item produces the required empty state (AC3/AC4).
    - expect: Failure: any stated mandatory expected outcome is contradicted or missing; capture evidence. Missing dependencies are BLOCKED. Supplemental policy-dependent results require an agreed policy before being acceptance failures.

#### 3.3. DEL-03 — Delete a final row with quantity greater than one

**File:** `tests/cart/del-03.spec.ts`

**Steps:**
  1. Start a new blank browser context and run tests/seed.spec.ts. Reset an isolated cart and provision N1 per the fixture contract. Open #/checkout and confirm the cart starts empty; then perform the setup below.
    - expect: No prior scenario state is present. Required fixture values are confirmed; missing setup is BLOCKED.
  2. Add N1 at 3 and open cart.
    - expect: One row, quantity 3, line/cart total $42.45.
  3. Delete N1’s row once.
    - expect: The entire row is removed, not merely one unit. The cart has no remaining N1 units or positive contribution.
    - expect: “Your shopping cart is empty” is displayed.
  4. Evaluate the scenario and clean up only its isolated cart/context and fixture mutations.
    - expect: Success: one delete removes the complete row and enters empty state (AC3/AC4).
    - expect: Failure: any stated mandatory expected outcome is contradicted or missing; capture evidence. Missing dependencies are BLOCKED. Supplemental policy-dependent results require an agreed policy before being acceptance failures.

#### 3.4. EMPTY-01 — Open checkout with a never-populated cart

**File:** `tests/cart/empty-01.spec.ts`

**Steps:**
  1. Start a new blank browser context and run tests/seed.spec.ts. Reset an isolated cart and provision no product fixtures per the fixture contract. Open #/checkout and confirm the cart starts empty; then perform the setup below.
    - expect: No prior scenario state is present. Required fixture values are confirmed; missing setup is BLOCKED.
  2. From the fresh seed state, navigate directly to #/checkout without adding products.
    - expect: The exact text “Your shopping cart is empty” is visible; no product row is present.
  3. Inspect any total and checkout controls.
    - expect: No stale positive total is displayed. Record Proceed availability; preventing advance without an item is covered as supplemental FLOW-02.
  4. Evaluate the scenario and clean up only its isolated cart/context and fixture mutations.
    - expect: Success: the required empty-cart message is rendered for a fresh cart (AC4).
    - expect: Failure: any stated mandatory expected outcome is contradicted or missing; capture evidence. Missing dependencies are BLOCKED. Supplemental policy-dependent results require an agreed policy before being acceptance failures.

### 4. Checkout progression

**Seed:** `tests/seed.spec.ts`

#### 4.1. FLOW-01 — Proceed from a populated guest cart

**File:** `tests/cart/flow-01.spec.ts`

**Steps:**
  1. Start a new blank browser context and run tests/seed.spec.ts. Reset an isolated cart and provision N1 per the fixture contract. Open #/checkout and confirm the cart starts empty; then perform the setup below.
    - expect: No prior scenario state is present. Required fixture values are confirmed; missing setup is BLOCKED.
  2. Add N1 at 1 and open cart.
    - expect: The Cart step and “Proceed to checkout” control are visible.
  3. Click “Proceed to checkout” once.
    - expect: Checkout advances to the next step. For the observed guest flow, Customer login with email/password/Login controls appears and Sign in is the next step.
    - expect: The route may remain #/checkout; a URL change alone is not required or sufficient.
  4. Use the Cart step navigation if available to inspect the cart again.
    - expect: N1 quantity 1 is retained; progression did not delete or duplicate the item (supporting integrity assertion).
  5. Evaluate the scenario and clean up only its isolated cart/context and fixture mutations.
    - expect: Success: a nonempty cart advances to the next checkout step (AC5).
    - expect: Failure: any stated mandatory expected outcome is contradicted or missing; capture evidence. Missing dependencies are BLOCKED. Supplemental policy-dependent results require an agreed policy before being acceptance failures.

#### 4.2. FLOW-02 — Handle an empty-cart proceed attempt (supplemental)

**File:** `tests/cart/flow-02.spec.ts`

**Steps:**
  1. Start a new blank browser context and run tests/seed.spec.ts. Reset an isolated cart and provision no product fixtures per the fixture contract. Open #/checkout and confirm the cart starts empty; then perform the setup below.
    - expect: No prior scenario state is present. Required fixture values are confirmed; missing setup is BLOCKED.
  2. Open #/checkout with the empty cart and inspect the UI.
    - expect: AC4’s exact message is visible; observed UI had no Proceed control.
  3. If Proceed exists, attempt to activate it; otherwise record its absence.
    - expect: Under the proposed empty-cart policy, the app does not advance to a checkout state requiring items. Exact disabled/hidden/error behavior is unspecified and needs confirmation.
  4. Evaluate the scenario and clean up only its isolated cart/context and fixture mutations.
    - expect: Success: empty-cart navigation behavior is safe and documented; AC5 does not explicitly specify this negative case.
    - expect: Failure: any stated mandatory expected outcome is contradicted or missing; capture evidence. Missing dependencies are BLOCKED. Supplemental policy-dependent results require an agreed policy before being acceptance failures.

### 5. Item discount display

**Seed:** `tests/seed.spec.ts`

#### 5.1. DISC-01 — Display a discount badge and both unit prices

**File:** `tests/cart/disc-01.spec.ts`

**Steps:**
  1. Start a new blank browser context and run tests/seed.spec.ts. Reset an isolated cart and provision D per the fixture contract. Open #/checkout and confirm the cart starts empty; then perform the setup below.
    - expect: No prior scenario state is present. Required fixture values are confirmed; missing setup is BLOCKED.
  2. Resolve D’s actual fixture route; add D at quantity 1 and open cart.
    - expect: D is confirmed to have an active product discount before evaluating AC6; unavailable D is BLOCKED.
  3. Inspect the product-name area and price presentation in D’s row.
    - expect: A discount badge is shown next to D’s name; both original $20.00 and discounted $16.00 prices are visible and distinguishable.
    - expect: A badge elsewhere in the catalog, ECO badge, or only one price does not satisfy AC6.
  4. Evaluate the scenario and clean up only its isolated cart/context and fixture mutations.
    - expect: Success: the discounted row includes the required adjacent badge and both prices (AC6).
    - expect: Failure: any stated mandatory expected outcome is contradicted or missing; capture evidence. Missing dependencies are BLOCKED. Supplemental policy-dependent results require an agreed policy before being acceptance failures.

#### 5.2. DISC-02 — Retain discount display when quantity changes

**File:** `tests/cart/disc-02.spec.ts`

**Steps:**
  1. Start a new blank browser context and run tests/seed.spec.ts. Reset an isolated cart and provision D per the fixture contract. Open #/checkout and confirm the cart starts empty; then perform the setup below.
    - expect: No prior scenario state is present. Required fixture values are confirmed; missing setup is BLOCKED.
  2. Add D at 1 and open cart; verify its discount badge and $20.00/$16.00 price pair.
    - expect: AC6’s presentation is present.
  3. Change D quantity to 3 and press Tab.
    - expect: “Product quantity updated.” appears; original and discounted unit prices remain identifiable and badge stays next to D.
    - expect: Under the stated effective-price assumption, line/cart total is $48.00 rather than $60.00; confirm stacking/calculation policy before enforcing this additional oracle.
  4. Evaluate the scenario and clean up only its isolated cart/context and fixture mutations.
    - expect: Success: AC6 display survives an AC2 quantity update with coherent totals.
    - expect: Failure: any stated mandatory expected outcome is contradicted or missing; capture evidence. Missing dependencies are BLOCKED. Supplemental policy-dependent results require an agreed policy before being acceptance failures.

#### 5.3. DISC-03 — Keep discounted and regular rows distinct (supplemental)

**File:** `tests/cart/disc-03.spec.ts`

**Steps:**
  1. Start a new blank browser context and run tests/seed.spec.ts. Reset an isolated cart and provision D and N1 per the fixture contract. Open #/checkout and confirm the cart starts empty; then perform the setup below.
    - expect: No prior scenario state is present. Required fixture values are confirmed; missing setup is BLOCKED.
  2. Add D at 1 and N1 at 1; open cart.
    - expect: Both intended products are present.
  3. Inspect each row independently.
    - expect: D has its adjacent discount badge and $20.00/$16.00 pair. N1 retains its ordinary $14.15 unit price and does not inherit D’s discount.
    - expect: Under the effective-price assumption the cart total is $30.15; no combined rental discount applies.
  4. Evaluate the scenario and clean up only its isolated cart/context and fixture mutations.
    - expect: Success: one product’s discount does not leak to the regular product; D satisfies AC6.
    - expect: Failure: any stated mandatory expected outcome is contradicted or missing; capture evidence. Missing dependencies are BLOCKED. Supplemental policy-dependent results require an agreed policy before being acceptance failures.

### 6. Combined rental and non-rental discount

**Seed:** `tests/seed.spec.ts`

#### 6.1. MIX-01 — Apply 15% when the second product category is added

**File:** `tests/cart/mix-01.spec.ts`

**Steps:**
  1. Start a new blank browser context and run tests/seed.spec.ts. Reset an isolated cart and provision N1 and R1; independent fresh variant for each insertion order per the fixture contract. Open #/checkout and confirm the cart starts empty; then perform the setup below.
    - expect: No prior scenario state is present. Required fixture values are confirmed; missing setup is BLOCKED.
  2. Variant A: add N1 at 1 and inspect cart, then add R1 for 1 hour. Variant B: reset fully, add R1 first, inspect cart, then add N1 at 1.
    - expect: Before the second category, total is the single product subtotal ($14.15 or $147.50) with no 15% combined reduction.
  3. Open cart after both categories are present.
    - expect: Subtotal, combined-discount amount, and final total are displayed.
    - expect: S = $161.65, C = 15% of S, F = S − C. With the stated rounding rule, C = $24.25 and F = $137.40.
    - expect: Eligibility and amounts are the same in either insertion order.
  4. Evaluate the scenario and clean up only its isolated cart/context and fixture mutations.
    - expect: Success: the mixed cart receives one additional 15% discount with all required summary amounts (AC7).
    - expect: Failure: any stated mandatory expected outcome is contradicted or missing; capture evidence. Missing dependencies are BLOCKED. Supplemental policy-dependent results require an agreed policy before being acceptance failures.

#### 6.2. MIX-02 — Recalculate the mixed discount after quantity changes

**File:** `tests/cart/mix-02.spec.ts`

**Steps:**
  1. Start a new blank browser context and run tests/seed.spec.ts. Reset an isolated cart and provision N1 and R1 per the fixture contract. Open #/checkout and confirm the cart starts empty; then perform the setup below.
    - expect: No prior scenario state is present. Required fixture values are confirmed; missing setup is BLOCKED.
  2. Add N1 at 1 and R1 for 1 hour; open cart and establish the required 15% summary.
    - expect: If the required mixed discount is absent, record AC7 failure; do not treat unchanged undiscounted totals as a pass.
  3. Change N1 quantity to 3 and commit.
    - expect: “Product quantity updated.” appears; N1 line is $42.45 and R1 line stays $147.50.
    - expect: Subtotal becomes $189.95; combined discount remains exactly 15% of it; under the stated rounding rule C = $28.49 and F = $161.46.
  4. Change N1 quantity back to 1.
    - expect: Subtotal returns to $161.65 and the discounted amounts return to C $24.25 / F $137.40 under that rule. No cumulative second 15% reduction occurs.
  5. Evaluate the scenario and clean up only its isolated cart/context and fixture mutations.
    - expect: Success: quantity edits recalculate line/cart amounts and retain one current mixed discount (AC2/AC7).
    - expect: Failure: any stated mandatory expected outcome is contradicted or missing; capture evidence. Missing dependencies are BLOCKED. Supplemental policy-dependent results require an agreed policy before being acceptance failures.

#### 6.3. MIX-03 — Do not grant combined discount to a single-category cart

**File:** `tests/cart/mix-03.spec.ts`

**Steps:**
  1. Start a new blank browser context and run tests/seed.spec.ts. Reset an isolated cart and provision N1/N2 or R1/R2; independent fresh variant per category per the fixture contract. Open #/checkout and confirm the cart starts empty; then perform the setup below.
    - expect: No prior scenario state is present. Required fixture values are confirmed; missing setup is BLOCKED.
  2. Variant A: add N1 and N2 at 1 each. Variant B: reset fully and add R1 and R2 for 1 hour each.
    - expect: All products within a variant belong to one category only; two distinct products do not by themselves make a mixed cart.
  3. Open cart and inspect totals.
    - expect: Non-rental-only S/F = $26.16. Rental-only S/F = $247.50. No 15% combined reduction is applied.
    - expect: A summary may omit the discount or show zero; AC7 does not prescribe single-category formatting.
  4. Evaluate the scenario and clean up only its isolated cart/context and fixture mutations.
    - expect: Success: combined discount eligibility depends on both rental categories, not item count (negative AC7 coverage).
    - expect: Failure: any stated mandatory expected outcome is contradicted or missing; capture evidence. Missing dependencies are BLOCKED. Supplemental policy-dependent results require an agreed policy before being acceptance failures.

#### 6.4. MIX-04 — Combine product-level and mixed-cart discounts (policy-dependent)

**File:** `tests/cart/mix-04.spec.ts`

**Steps:**
  1. Start a new blank browser context and run tests/seed.spec.ts. Reset an isolated cart and provision D and R2 per the fixture contract. Open #/checkout and confirm the cart starts empty; then perform the setup below.
    - expect: No prior scenario state is present. Required fixture values are confirmed; missing setup is BLOCKED.
  2. Add D at quantity 2 and R2 for 1 hour; open cart.
    - expect: D retains its adjacent badge and original $20.00 / discounted $16.00 unit-price pair (AC6).
  3. Inspect line totals and mixed-cart summary using the proposed effective-price subtotal rule.
    - expect: D line = $32.00; R2 line = $100.00; S = $132.00; C = $19.80; F = $112.20.
    - expect: The 15% is additional and applied once, without losing or double-counting the product discount. This example has no fractional-cent rounding ambiguity.
  4. Record the actual stacking rule if it differs.
    - expect: AC6 display and AC7’s mixed 15%/summary remain mandatory; confirm the undefined stacking base before labeling a disputed monetary base an acceptance failure.
  5. Evaluate the scenario and clean up only its isolated cart/context and fixture mutations.
    - expect: Success: item discount display and the additional combined discount coexist (AC6/AC7; stacking-base assumption explicit).
    - expect: Failure: any stated mandatory expected outcome is contradicted or missing; capture evidence. Missing dependencies are BLOCKED. Supplemental policy-dependent results require an agreed policy before being acceptance failures.

### 7. Combined discount removal

**Seed:** `tests/seed.spec.ts`

#### 7.1. REMOVE-01 — Remove the only rental while a regular item remains

**File:** `tests/cart/remove-01.spec.ts`

**Steps:**
  1. Start a new blank browser context and run tests/seed.spec.ts. Reset an isolated cart and provision N1 and R1 per the fixture contract. Open #/checkout and confirm the cart starts empty; then perform the setup below.
    - expect: No prior scenario state is present. Required fixture values are confirmed; missing setup is BLOCKED.
  2. Add N1 at 1 and R1 for 1 hour; open cart and establish AC7’s required mixed summary.
    - expect: If the discount cannot be established, record AC7 failure and mark the removal transition BLOCKED.
  3. Delete R1’s row and wait for completion.
    - expect: R1 is removed (AC3). The 15% combined reduction is no longer applied; any displayed combined amount is zero or absent.
    - expect: N1 remains at 1; regular subtotal and final total both equal $14.15 (AC8).
  4. Add R1 for 1 hour again and return to cart.
    - expect: Eligibility and 15% summary are restored exactly once for subtotal $161.65; no stale removed-category state remains.
  5. Evaluate the scenario and clean up only its isolated cart/context and fixture mutations.
    - expect: Success: removing the final rental removes the combined discount and re-adding restores eligibility (AC3/AC7/AC8).
    - expect: Failure: any stated mandatory expected outcome is contradicted or missing; capture evidence. Missing dependencies are BLOCKED. Supplemental policy-dependent results require an agreed policy before being acceptance failures.

#### 7.2. REMOVE-02 — Remove the only non-rental while a rental remains

**File:** `tests/cart/remove-02.spec.ts`

**Steps:**
  1. Start a new blank browser context and run tests/seed.spec.ts. Reset an isolated cart and provision N1 and R1 per the fixture contract. Open #/checkout and confirm the cart starts empty; then perform the setup below.
    - expect: No prior scenario state is present. Required fixture values are confirmed; missing setup is BLOCKED.
  2. Add N1 at 1 and R1 for 1 hour; establish the required mixed summary.
    - expect: If it cannot be established, record AC7 failure and mark the transition BLOCKED.
  3. Delete N1’s row.
    - expect: N1 disappears (AC3); R1 remains for 1 hour.
    - expect: The 15% combined reduction is removed; any combined amount is zero or absent; subtotal and final total both equal $147.50 (AC8).
  4. Evaluate the scenario and clean up only its isolated cart/context and fixture mutations.
    - expect: Success: removing all non-rentals restores the rental-only regular subtotal (AC8).
    - expect: Failure: any stated mandatory expected outcome is contradicted or missing; capture evidence. Missing dependencies are BLOCKED. Supplemental policy-dependent results require an agreed policy before being acceptance failures.

#### 7.3. REMOVE-03 — Remove discount only when the last item of a category is gone

**File:** `tests/cart/remove-03.spec.ts`

**Steps:**
  1. Start a new blank browser context and run tests/seed.spec.ts. Reset an isolated cart and provision N1/N2/R1 for non-rental-removal variant; N1/R1/R2 for rental-removal variant; reset fully between variants per the fixture contract. Open #/checkout and confirm the cart starts empty; then perform the setup below.
    - expect: No prior scenario state is present. Required fixture values are confirmed; missing setup is BLOCKED.
  2. Variant A: add N1, N2, and R1 at one unit/hour each. Variant B: add N1, R1, and R2 likewise. Open cart and establish the required combined summary.
    - expect: Variant A S = $173.66; variant B S = $261.65; both include both categories and receive 15% additional discount.
  3. Variant A: delete N1. Variant B: delete R1.
    - expect: Mixed eligibility remains because another item in the removed row’s category remains. The current subtotal still receives one 15% discount.
    - expect: Variant A S = $159.51; variant B S = $114.15. Compute C/F using the agreed rounding rule.
  4. Variant A: delete N2. Variant B: delete R2.
    - expect: The removed category is now entirely absent and combined discount is removed.
    - expect: Variant A retains only R1 with final $147.50. Variant B retains only N1 with final $14.15.
  5. Evaluate the scenario and clean up only its isolated cart/context and fixture mutations.
    - expect: Success: a partial category deletion retains eligibility and final-category deletion removes it in both directions (AC3/AC7/AC8).
    - expect: Failure: any stated mandatory expected outcome is contradicted or missing; capture evidence. Missing dependencies are BLOCKED. Supplemental policy-dependent results require an agreed policy before being acceptance failures.
