# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: baseline/cart_after_healer.spec.ts >> Deletion and empty cart >> DEL-01 — Delete one row from a multi-item cart
- Location: tests/baseline/cart_after_healer.spec.ts:303:3

# Error details

```
Error: expect(locator).toHaveText(expected) failed

Locator:  locator('tbody tr').filter({ has: getByText('Combination Pliers', { exact: true }) }).locator('[data-test="line-price"]')
Expected: "$28.30"
Received: "$00.00"
Timeout:  1500ms

Call log:
  - Expect "soft toHaveText" locator('tbody tr').filter({ has: getByText('Combination Pliers', { exact: true }) }).locator('[data-test="line-price"]') with timeout 1500ms
  - waiting for locator('tbody tr').filter({ has: getByText('Combination Pliers', { exact: true }) }).locator('[data-test="line-price"]')
    15 × locator resolved to <td data-test="line-price" _ngcontent-ng-c1226357352="" class="col-md-2 align-middle">$00.00</td>
       - unexpected value "$00.00"

```

```yaml
- cell "$00.00"
```

```
Error: expect(locator).toHaveText(expected) failed

Locator:  locator('tbody tr').filter({ has: getByText('Pliers', { exact: true }) }).locator('[data-test="line-price"]')
Expected: "$12.01"
Received: "$00.00"
Timeout:  1500ms

Call log:
  - Expect "soft toHaveText" locator('tbody tr').filter({ has: getByText('Pliers', { exact: true }) }).locator('[data-test="line-price"]') with timeout 1500ms
  - waiting for locator('tbody tr').filter({ has: getByText('Pliers', { exact: true }) }).locator('[data-test="line-price"]')
    16 × locator resolved to <td data-test="line-price" _ngcontent-ng-c1226357352="" class="col-md-2 align-middle">$00.00</td>
       - unexpected value "$00.00"

```

```yaml
- cell "$00.00"
```

```
Error: AC3: the entire selected row must be removed

expect(locator).toHaveCount(expected) failed

Locator:  locator('tbody tr').filter({ has: getByText('Combination Pliers', { exact: true }) })
Expected: 0
Received: 1
Timeout:  1500ms

Call log:
  - AC3: the entire selected row must be removed locator('tbody tr').filter({ has: getByText('Combination Pliers', { exact: true }) }) with timeout 1500ms
  - waiting for locator('tbody tr').filter({ has: getByText('Combination Pliers', { exact: true }) })
    16 × locator resolved to 1 element
       - unexpected value "1"

```

```
Error: expect(locator).toHaveText(expected) failed

Locator:  locator('tbody tr').filter({ has: getByText('Pliers', { exact: true }) }).locator('[data-test="line-price"]')
Expected: "$12.01"
Received: "$00.00"
Timeout:  1500ms

Call log:
  - Expect "soft toHaveText" locator('tbody tr').filter({ has: getByText('Pliers', { exact: true }) }).locator('[data-test="line-price"]') with timeout 1500ms
  - waiting for locator('tbody tr').filter({ has: getByText('Pliers', { exact: true }) }).locator('[data-test="line-price"]')
    16 × locator resolved to <td data-test="line-price" _ngcontent-ng-c1226357352="" class="col-md-2 align-middle">$00.00</td>
       - unexpected value "$00.00"

```

```yaml
- cell "$00.00"
```

```
Error: expect(locator).toHaveText(expected) failed

Locator:  locator('[data-test="cart-total"]')
Expected: "$12.01"
Received: "$40.31"
Timeout:  1500ms

Call log:
  - Expect "soft toHaveText" locator('[data-test="cart-total"]') with timeout 1500ms
  - waiting for locator('[data-test="cart-total"]')
    16 × locator resolved to <td class="col-md-2" data-test="cart-total" _ngcontent-ng-c1226357352="">$40.31</td>
       - unexpected value "$40.31"

```

```yaml
- cell "$40.31"
```

```
Error: expect(locator).toHaveText(expected) failed

Locator: locator('[data-test="product-title"]')
Timeout: 1500ms
- Expected  - 0
+ Received  + 1

  Array [
+   "Combination Pliers",
    "Pliers",
  ]

Call log:
  - Expect "soft toHaveText" locator('[data-test="product-title"]') with timeout 1500ms
  - waiting for locator('[data-test="product-title"]')
    16 × locator resolved to 2 elements

```

```
Error: expect(locator).not.toHaveText(expected) failed

Locator:  locator('[data-test="cart-total"]')
Expected: not "$40.31"
Received: "$40.31"
Timeout:  1500ms

Call log:
  - Expect "soft not toHaveText" locator('[data-test="cart-total"]') with timeout 1500ms
  - waiting for locator('[data-test="cart-total"]')
    16 × locator resolved to <td class="col-md-2" data-test="cart-total" _ngcontent-ng-c1226357352="">$40.31</td>
       - unexpected value "$40.31"

```

```yaml
- cell "$40.31"
```

# Test source

```ts
  210 |   const visible: Locator[] = [];
  211 |   for (const label of await labels.all()) {
  212 |     // Product-level badges are separate from the cart's combined-discount summary.
  213 |     if (await label.locator('xpath=ancestor::tbody').count()) continue;
  214 |     if (await label.isVisible()) visible.push(label);
  215 |   }
  216 |   if (visible.length) {
  217 |     const amount = await summaryAmount(page, 'discount');
  218 |     soft(amount, 'Single-category cart must have no positive combined discount').toBe(0);
  219 |   }
  220 | }
  221 | function dependentBlocked(description: string) {
  222 |   test.info().annotations.push({ type: 'BLOCKED', description });
  223 | }
  224 | 
  225 | test.describe('Cart contents', () => {
  226 |   test('CART-01 — Display a single product with all required columns', async ({ page }) => {
  227 |     // 2. Open #/product/1, leave quantity 1, click Add to cart, then open the header cart link.
  228 |     const n1 = product('N1'); await add(page, n1); await openCart(page);
  229 |     // 3. Inspect the table headers and N1 row.
  230 |     for (const name of ['Item', 'Quantity', 'Price', 'Total', 'Actions']) await soft(page.getByRole('columnheader', { name, exact: true }).first()).toBeVisible();
  231 |     await soft(page.locator('[data-test="product-title"]')).toHaveCount(1);
  232 |     await checkRow(page, n1, 1); await soft(total(page)).toHaveText('$14.15');
  233 |   });
  234 |   test('CART-02 — Display distinct products and sum their line totals', async ({ page }) => {
  235 |     // 2. Add N1 at quantity 2 and N2 at quantity 1 using their product pages; open cart.
  236 |     const n1 = product('N1'), n2 = product('N2'); await add(page, n1, 2); await add(page, n2); await openCart(page);
  237 |     // 3. Read both rows and totals. Each row has its own quantity and delete control; no mixed discount applies.
  238 |     await soft(page.locator('[data-test="product-title"]')).toHaveCount(2);
  239 |     await checkRow(page, n1, 2); await checkRow(page, n2, 1); await soft(total(page)).toHaveText('$40.31'); await noCombinedDiscount(page);
  240 |   });
  241 | });
  242 | 
  243 | test.describe('Quantity updates', () => {
  244 |   test('QTY-01 — Increase and decrease quantity with exact confirmation', async ({ page }) => {
  245 |     // 2. Add N1 at quantity 1 and open cart; attach alert/message observation before editing.
  246 |     const n1 = product('N1'); await add(page, n1); await openCart(page); await checkRow(page, n1, 1); await soft(total(page)).toHaveText('$14.15');
  247 |     // 3. Change N1 quantity to 3 and press Tab; wait for the completed update.
  248 |     await edit(page, n1, '3'); await checkRow(page, n1, 3); await soft(total(page)).toHaveText('$42.45'); await soft(page.locator('[data-test="product-title"]')).toHaveCount(1);
  249 |     // 4. Change N1 quantity back to 1 and press Tab.
  250 |     await edit(page, n1, '1'); await checkRow(page, n1, 1); await soft(total(page)).toHaveText('$14.15');
  251 |   });
  252 |   test('QTY-02 — Update only the selected row in a multi-item cart', async ({ page }) => {
  253 |     // 2. Add N1 at 1 and N2 at 2; open cart.
  254 |     const n1 = product('N1'), n2 = product('N2'); await add(page, n1); await add(page, n2, 2); await openCart(page);
  255 |     await checkRow(page, n1, 1); await checkRow(page, n2, 2); await soft(total(page)).toHaveText('$38.17');
  256 |     // 3. Scope the quantity input to N1, change it to 4, and press Tab.
  257 |     await edit(page, n1, '4'); await checkRow(page, n1, 4); await checkRow(page, n2, 2); await soft(total(page)).toHaveText('$80.62');
  258 |   });
  259 |   for (const attempt of ['10', '0', '11']) {
  260 |     test(`QTY-03 — Exercise displayed quantity boundaries (supplemental) [${attempt}]`, async ({ page }) => {
  261 |       // 1–2. Independently provision N1 stock >=11, add quantity 1, and record actual min/max/step.
  262 |       const n1 = product('N1'); await add(page, n1, 1, 11); await openCart(page); await checkRow(page, n1, 1); await soft(total(page)).toHaveText('$14.15');
  263 |       const input = rowFor(page, n1).locator('[data-test="product-quantity"]');
  264 |       await record('quantity-constraints', { min: await input.getAttribute('min'), max: await input.getAttribute('max'), step: await input.getAttribute('step') });
  265 |       policy('Quantity limits, zero handling, and normalization are unspecified; record actual behavior without selecting a business policy.');
  266 |       // 3–4. Attempt 10, 0, or 11 from quantity 1, in an independent fresh variant; commit with Tab.
  267 |       const confirmation = await edit(page, n1, attempt, false);
  268 |       await soft(page.locator('body')).not.toContainText(/NaN|Infinity|\$\s*-\d/);
  269 |       if (!(await input.isVisible())) { await empty(page); return; }
  270 |       const actual = Number(await input.inputValue());
  271 |       soft(Number.isFinite(actual) && actual >= 0, 'No invalid or negative committed quantity').toBe(true);
  272 |       if (Number.isFinite(actual) && actual >= 0) {
  273 |         soft(centsFrom(await rowFor(page, n1).locator('[data-test="line-price"]').innerText())).toBe(actual * n1.cents);
  274 |         soft(centsFrom(await total(page).innerText())).toBe(actual * n1.cents);
  275 |         if (actual !== 1) soft(confirmation, 'AC2 applies to a valid accepted/normalized quantity update').toBe(true);
  276 |       }
  277 |     });
  278 |   }
  279 |   for (const [name, attempt] of [['blank', ''], ['negative', '-1'], ['fractional', '1.5'], ['alphabetic', 'abc']]) {
  280 |     test(`QTY-04 — Reject or recover from malformed quantity input (supplemental) [${name}]`, async ({ page }) => {
  281 |       // 1–2. Independently start each malformed-input variant with N1 quantity 1 and line/cart $14.15.
  282 |       const n1 = product('N1'); await add(page, n1); await openCart(page); await checkRow(page, n1, 1); await soft(total(page)).toHaveText('$14.15');
  283 |       policy('Malformed-input error copy, rejection, and normalization are unspecified; recovery remains an AC2 requirement.');
  284 |       // 3. Attempt blank, -1, 1.5, or alphabetic text through the number input, then press Tab.
  285 |       const success = await edit(page, n1, attempt, false);
  286 |       await soft(page.locator('body')).not.toContainText(/NaN|Infinity|\$\s*-\d/);
  287 |       const input = rowFor(page, n1).locator('[data-test="product-quantity"]');
  288 |       if (!(await input.isVisible())) { dependentBlocked('QTY-04 recovery BLOCKED: malformed edit removed the only editable row.'); await empty(page); return; }
  289 |       const raw = await input.inputValue();
  290 |       if (success) {
  291 |         soft(raw !== '' && Number.isInteger(Number(raw)) && Number(raw) >= 0, 'An unsupported quantity must not claim a successful saved update').toBe(true);
  292 |         if (raw !== '' && Number.isInteger(Number(raw)) && Number(raw) >= 0) {
  293 |           await soft(total(page)).toHaveText(money(Number(raw) * n1.cents));
  294 |         }
  295 |       }
  296 |       // 4. Enter valid quantity 2 and commit; the UI remains usable with exact confirmation and $28.30 line/cart.
  297 |       await edit(page, n1, '2'); await checkRow(page, n1, 2); await soft(total(page)).toHaveText('$28.30');
  298 |     });
  299 |   }
  300 | });
  301 | 
  302 | test.describe('Deletion and empty cart', () => {
  303 |   test('DEL-01 — Delete one row from a multi-item cart', async ({ page }) => {
  304 |     // 2. Add N1 at 2 and N2 at 1; open cart.
  305 |     const n1 = product('N1'), n2 = product('N2'); await add(page, n1, 2); await add(page, n2); await openCart(page);
  306 |     await checkRow(page, n1, 2); await checkRow(page, n2, 1); await soft(total(page)).toHaveText('$40.31');
  307 |     // 3. Click N1's row delete control once and wait for removal.
  308 |     await deleteRow(page, n1); await checkRow(page, n2, 1); await soft(total(page)).toHaveText('$12.01');
  309 |     // 4. Inspect settled cart again for stale/reappearing N1 and its old contribution.
> 310 |     await soft(page.locator('[data-test="product-title"]')).toHaveText(['Pliers']); await soft(total(page)).not.toHaveText('$40.31');
      |                                                                                                                 ^ Error: expect(locator).not.toHaveText(expected) failed
  311 |   });
  312 |   for (const [id, quantity, title] of [
  313 |     ['DEL-02', 1, 'Delete the final quantity-one item'],
  314 |     ['DEL-03', 3, 'Delete a final row with quantity greater than one'],
  315 |   ] as const) {
  316 |     test(`${id} — ${title}`, async ({ page }) => {
  317 |       // 2. Add only N1 at the scenario quantity and open cart; verify the complete quantity contribution.
  318 |       const n1 = product('N1'); await add(page, n1, quantity); await openCart(page); await checkRow(page, n1, quantity); await soft(total(page)).toHaveText(money(quantity * n1.cents));
  319 |       // 3. Delete N1's row once: remove the entire row/contribution and display AC4's exact empty message.
  320 |       await deleteRow(page, n1); await empty(page);
  321 |     });
  322 |   }
  323 |   test('EMPTY-01 — Open checkout with a never-populated cart', async ({ page }) => {
  324 |     // 2. From the fresh seed state, navigate directly to #/checkout without adding products.
  325 |     await page.goto(`${origin}#/checkout`); await empty(page);
  326 |     // 3. Inspect any total and checkout controls. Record Proceed availability.
  327 |     await record('empty-proceed-availability', { visible: await page.locator('[data-test="proceed-1"]').isVisible() });
  328 |   });
  329 | });
  330 | 
  331 | test.describe('Checkout progression', () => {
  332 |   test('FLOW-01 — Proceed from a populated guest cart', async ({ page }) => {
  333 |     // 2. Add N1 at 1 and open cart. The Cart step and Proceed to checkout control are visible.
  334 |     const n1 = product('N1'); await add(page, n1); await openCart(page);
  335 |     await expect(page.getByText('Cart', { exact: true })).toBeVisible(); await expect(rowFor(page, n1)).toBeVisible();
  336 |     // 3. Click Proceed to checkout once; use the rendered guest Customer login step as the oracle.
  337 |     await page.getByRole('button', { name: 'Proceed to checkout', exact: true }).click();
  338 |     await expect(page.getByRole('heading', { name: 'Customer login', exact: true })).toBeVisible();
  339 |     await expect(page.locator('[data-test="email"]')).toBeVisible(); await expect(page.locator('[data-test="password"]')).toBeVisible(); await expect(page.locator('[data-test="login-submit"]')).toBeVisible();
  340 |     // 4. Use the observed Cart step navigation to inspect integrity without placing an order.
  341 |     await page.getByText('Cart', { exact: true }).click(); await expect(rowFor(page, n1)).toHaveCount(1); await expect(rowFor(page, n1).locator('[data-test="product-quantity"]')).toHaveValue('1');
  342 |   });
  343 |   test('FLOW-02 — Handle an empty-cart proceed attempt (supplemental)', async ({ page }) => {
  344 |     // 2. Open #/checkout with the empty cart and inspect the UI, including AC4's exact copy.
  345 |     await empty(page); policy('Empty-cart Proceed visibility/disabled/error behavior is unspecified; observe whether advancement is prevented.');
  346 |     // 3. If Proceed exists and is enabled, attempt activation; otherwise record its absence/disabled state.
  347 |     const proceed = page.locator('[data-test="proceed-1"]');
  348 |     const visible = await proceed.isVisible(); const enabled = visible && await proceed.isEnabled();
  349 |     await record('empty-proceed-attempt', { visible, enabled }); if (enabled) await proceed.click();
  350 |     await soft(page.getByRole('heading', { name: 'Customer login', exact: true })).not.toBeVisible();
  351 |     await soft(page.locator('[data-test="payment-method"]')).not.toBeVisible();
  352 |   });
  353 | });
  354 | 
  355 | test.describe('Item discount display', () => {
  356 |   test('DISC-01 — Display a discount badge and both unit prices', async ({ page }) => {
  357 |     // 2. Resolve a verified active D fixture, add it at 1, and open cart. Missing D is BLOCKED.
  358 |     const d = product('D'); await add(page, d); await openCart(page);
  359 |     // 3. Inspect the adjacent product-name badge and distinguishable original $20.00 / discounted $16.00 prices.
  360 |     await discountDisplay(page, d);
  361 |   });
  362 |   test('DISC-02 — Retain discount display when quantity changes', async ({ page }) => {
  363 |     // 2. Add D at 1 and verify its badge and $20.00/$16.00 unit-price pair.
  364 |     const d = product('D'); await add(page, d); await openCart(page); await discountDisplay(page, d);
  365 |     // 3. Change D to 3 and press Tab; retain badge/prices and exact AC2 confirmation.
  366 |     await edit(page, d, '3'); await discountDisplay(page, d);
  367 |     if (stackingConfirmed) { await soft(rowFor(page, d).locator('[data-test="line-price"]')).toHaveText('$48.00'); await soft(total(page)).toHaveText('$48.00'); }
  368 |     else policy('DISC-02 effective-price line/cart $48.00 oracle awaits confirmation of the item-discount calculation policy.');
  369 |   });
  370 |   test('DISC-03 — Keep discounted and regular rows distinct (supplemental)', async ({ page }) => {
  371 |     // 2. Add D at 1 and N1 at 1; open cart.
  372 |     const d = product('D'), n1 = product('N1'); await add(page, d); await add(page, n1); await openCart(page);
  373 |     // 3. D alone has its badge/$20/$16 pair. N1 retains ordinary $14.15 and does not inherit D's discount.
  374 |     await soft(page.locator('[data-test="product-title"]')).toHaveCount(2); await discountDisplay(page, d); await checkRow(page, n1, 1);
  375 |     await soft(rowFor(page, n1).locator(d.cartBadge!)).not.toBeVisible(); await noCombinedDiscount(page);
  376 |     if (stackingConfirmed) await soft(total(page)).toHaveText('$30.15'); else policy('DISC-03 effective-price total $30.15 is recorded as a proposed policy oracle.');
  377 |   });
  378 | });
  379 | 
  380 | test.describe('Combined rental and non-rental discount', () => {
  381 |   for (const order of ['non-rental first', 'rental first']) {
  382 |     test(`MIX-01 — Apply 15% when the second product category is added [${order}]`, async ({ page }) => {
  383 |       // 2. Independent insertion-order variant: add one category and inspect it before adding the other.
  384 |       const n1 = product('N1'), r1 = product('R1'); const items = order === 'non-rental first' ? [n1, r1] : [r1, n1];
  385 |       await add(page, items[0]); await openCart(page); await soft(total(page)).toHaveText(money(items[0].cents)); await noCombinedDiscount(page);
  386 |       await add(page, items[1]); await openCart(page);
  387 |       // 3. Both categories receive one 15% reduction and subtotal/discount/final summary in either order.
  388 |       await checkRow(page, n1, 1); await checkRow(page, r1, 1); await mixed(page, 16165);
  389 |     });
  390 |   }
  391 |   test('MIX-02 — Recalculate the mixed discount after quantity changes', async ({ page }) => {
  392 |     // 2. Add N1 at 1 and R1 for 1 hour; establish the required mixed-cart summary.
  393 |     const n1 = product('N1'), r1 = product('R1'); await add(page, n1); await add(page, r1); await openCart(page);
  394 |     await mixed(page, 16165);
  395 |     // 3. Change N1 to 3; N1 line $42.45, R1 $147.50, S $189.95, planned C/F $28.49/$161.46.
  396 |     await edit(page, n1, '3'); await checkRow(page, n1, 3); await checkRow(page, r1, 1); await mixed(page, 18995);
  397 |     // 4. Return N1 to 1; restore S $161.65 and one current discount without accumulation.
  398 |     await edit(page, n1, '1'); await mixed(page, 16165);
  399 |   });
  400 |   for (const category of ['non-rental only', 'rental only']) {
  401 |     test(`MIX-03 — Do not grant combined discount to a single-category cart [${category}]`, async ({ page }) => {
  402 |       // 2. Independent variant A: N1/N2 at 1; variant B: R1/R2 at one hour each.
  403 |       const items = category === 'non-rental only' ? [product('N1'), product('N2')] : [product('R1'), product('R2')];
  404 |       for (const p of items) await add(page, p); await openCart(page);
  405 |       // 3. All products are one category. S/F is $26.16 or $247.50; no positive combined reduction.
  406 |       await soft(page.locator('[data-test="product-title"]')).toHaveCount(2); for (const p of items) await checkRow(page, p, 1, false);
  407 |       await soft(total(page)).toHaveText(money(items.reduce((sum, p) => sum + p.cents, 0))); await noCombinedDiscount(page);
  408 |     });
  409 |   }
  410 |   test('MIX-04 — Combine product-level and mixed-cart discounts (policy-dependent)', async ({ page }) => {
```