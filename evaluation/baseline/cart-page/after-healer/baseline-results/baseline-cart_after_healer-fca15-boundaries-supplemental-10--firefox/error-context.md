# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: baseline/cart_after_healer.spec.ts >> Quantity updates >> QTY-03 — Exercise displayed quantity boundaries (supplemental) [10]
- Location: tests/baseline/cart_after_healer.spec.ts:260:5

# Error details

```
Error: expect(locator).toHaveText(expected) failed

Locator:  locator('tbody tr').filter({ has: getByText('Combination Pliers', { exact: true }) }).locator('[data-test="line-price"]')
Expected: "$14.15"
Received: "$00.00"
Timeout:  1500ms

Call log:
  - Expect "soft toHaveText" locator('tbody tr').filter({ has: getByText('Combination Pliers', { exact: true }) }).locator('[data-test="line-price"]') with timeout 1500ms
  - waiting for locator('tbody tr').filter({ has: getByText('Combination Pliers', { exact: true }) }).locator('[data-test="line-price"]')
    16 × locator resolved to <td data-test="line-price" _ngcontent-ng-c1226357352="" class="col-md-2 align-middle">$00.00</td>
       - unexpected value "$00.00"

```

```yaml
- cell "$00.00"
```

```
Error: expect(received).toBe(expected) // Object.is equality

Expected: 14150
Received: 0
```

```
Error: AC2 applies to a valid accepted/normalized quantity update

expect(received).toBe(expected) // Object.is equality

Expected: true
Received: false
```

# Test source

```ts
  175 |   await soft(nameCell.locator(p.cartBadge!), 'AC6: discount badge must be adjacent to product name').toBeVisible();
  176 |   await soft(row.locator(p.cartOriginalPrice!)).toBeVisible();
  177 |   await soft(row.locator(p.cartDiscountedPrice!)).toBeVisible();
  178 |   soft(centsFrom(await row.locator(p.cartOriginalPrice!).innerText())).toBe(2000);
  179 |   soft(centsFrom(await row.locator(p.cartDiscountedPrice!).innerText())).toBe(1600);
  180 | }
  181 | async function summaryAmount(page: Page, kind: 'subtotal' | 'discount'): Promise<number | null> {
  182 |   const configured = summarySelectors[kind];
  183 |   const label = page.getByText(kind === 'subtotal' ? /^subtotal\b/i : /^(?:(?:combined|additional|product|rental)\s+)*discount\b/i).first();
  184 |   const amount = configured ? page.locator(configured) : label.locator('xpath=ancestor-or-self::*[self::tr or self::div or self::p or self::li][contains(string(.), "$ ") or contains(string(.), "$")][1]');
  185 |   await soft(configured ? amount : label, `AC7: ${kind} is displayed`).toBeVisible();
  186 |   if (!(await amount.isVisible())) return null;
  187 |   const text = await amount.innerText();
  188 |   const values = text.match(/\$\s*\d+\.\d{2}/g) || [];
  189 |   soft(values.length, `AC7: ${kind} must have one distinguishable monetary amount; actual ${JSON.stringify(text)}`).toBe(1);
  190 |   return values.length === 1 ? centsFrom(values[0].replace(/\s/g, '')) : null;
  191 | }
  192 | async function mixed(page: Page, subtotal: number, enforceBase = true): Promise<boolean> {
  193 |   const [observedSubtotal, discount] = await Promise.all([summaryAmount(page, 'subtotal'), summaryAmount(page, 'discount')]);
  194 |   const finalLocator = summarySelectors.total ? page.locator(summarySelectors.total) : total(page);
  195 |   await soft(finalLocator, 'AC7: final cart total is displayed').toBeVisible();
  196 |   const final = centsFrom(await finalLocator.innerText().catch(() => ''));
  197 |   const expectedDiscount = Math.floor((subtotal * 15 + 50) / 100);
  198 |   await record('mixed-summary', { expected: { subtotal, discount: expectedDiscount, final: subtotal - expectedDiscount }, actual: { subtotal: observedSubtotal, discount, final }, roundingConfirmed, enforceBase });
  199 |   if (!roundingConfirmed) policy('Nearest-cent rounding once at cart level is a planning assumption; allow a one-cent rounding difference while enforcing 15% and subtotal minus discount.');
  200 |   if (enforceBase) soft(observedSubtotal, 'AC7: subtotal from independently configured product prices').toBe(subtotal);
  201 |   if (observedSubtotal === null || discount === null || final === null) return false;
  202 |   const base = enforceBase ? subtotal : observedSubtotal;
  203 |   soft(Math.abs(discount * 100 - base * 15), 'AC7: discount is 15% within fractional-cent rounding').toBeLessThanOrEqual(roundingConfirmed ? 50 : 100);
  204 |   soft(final, 'AC7: final total equals subtotal minus the single current discount').toBe(observedSubtotal - discount);
  205 |   if (roundingConfirmed) soft(discount).toBe(Math.floor((base * 15 + 50) / 100));
  206 |   return (!enforceBase || observedSubtotal === subtotal) && Math.abs(discount * 100 - base * 15) <= 100 && final === observedSubtotal - discount;
  207 | }
  208 | async function noCombinedDiscount(page: Page) {
  209 |   const labels = page.getByText(/^(?:(?:combined|additional|product|rental)\s+)*discount\b/i);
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
> 275 |         if (actual !== 1) soft(confirmation, 'AC2 applies to a valid accepted/normalized quantity update').toBe(true);
      |                                                                                                            ^ Error: AC2 applies to a valid accepted/normalized quantity update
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
  310 |     await soft(page.locator('[data-test="product-title"]')).toHaveText(['Pliers']); await soft(total(page)).not.toHaveText('$40.31');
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
```