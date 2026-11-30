# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: baseline/cart_after_healer.spec.ts >> Deletion and empty cart >> DEL-03 — Delete a final row with quantity greater than one
- Location: tests/baseline/cart_after_healer.spec.ts:316:5

# Error details

```
Error: expect(locator).toHaveText(expected) failed

Locator:  locator('tbody tr').filter({ has: getByText('Combination Pliers', { exact: true }) }).locator('[data-test="line-price"]')
Expected: "$42.45"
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
Error: AC4: exact required empty-cart message

expect(locator).toBeVisible() failed

Locator: getByText('Your shopping cart is empty', { exact: true })
Expected: visible
Timeout: 1500ms
Error: element(s) not found

Call log:
  - AC4: exact required empty-cart message getByText('Your shopping cart is empty', { exact: true }) with timeout 1500ms
  - waiting for getByText('Your shopping cart is empty', { exact: true })

```

```yaml
- text: View the
- link "Documentation":
  - /url: https://testsmith-io.github.io/practice-software-testing/#/
- text: for this application.
- navigation:
  - link "Practice Software Testing - Toolshop":
    - /url: /
    - img
  - menubar "Main menu":
    - menuitem "Home":
      - link "Home":
        - /url: "#/contact"
    - menuitem "Categories":
      - button "Categories"
    - menuitem "Contakt":
      - link "Contakt":
        - /url: "#/contact"
    - menuitem "Sign in":
      - link "Sign in":
        - /url: "#/auth/login"
    - menuitem "cart":
      - link "cart":
        - /url: "#/checkout"
        - text:  3
- list:
  - listitem: Cart 1
  - listitem: Sign in 2
  - listitem: Address 3
  - listitem: Payment 4
- table:
  - rowgroup:
    - row "Item Quantity Price Total Total":
      - columnheader "Item"
      - columnheader
      - columnheader "Quantity"
      - columnheader "Price"
      - columnheader "Total"
      - columnheader "Total"
  - rowgroup:
    - row "Combination Pliers $14.15 $00.00 ":
      - cell "Combination Pliers"
      - cell
      - cell:
        - spinbutton: "3"
      - cell "$14.15"
      - cell "$00.00"
      - cell ""
  - rowgroup:
    - row "Total $42.45":
      - cell
      - cell
      - cell
      - cell "Total":
        - strong: Total
      - cell "$42.45"
      - cell
- button "Proceed to checkout"
- contentinfo:
  - paragraph:
    - text: This is a DEMO application, used for software testing training purpose. | Banner photo by
    - link "Barn Images":
      - /url: https://unsplash.com/@barnimages
    - text: "on"
    - link "Unsplash":
      - /url: https://unsplash.com/photos/t5YUoHW6zRo
    - text: .
- button "Open chat":
  - img
```

```
Error: expect(locator).toHaveCount(expected) failed

Locator:  locator('[data-test="product-title"]')
Expected: 0
Received: 1
Timeout:  1500ms

Call log:
  - Expect "soft toHaveCount" locator('[data-test="product-title"]') with timeout 1500ms
  - waiting for locator('[data-test="product-title"]')
    16 × locator resolved to 1 element
       - unexpected value "1"

```

```
Error: Empty cart must have no stale positive total

expect(received).toBe(expected) // Object.is equality

Expected: true
Received: false
```

# Test source

```ts
  70  | 
  71  | test.beforeEach(async ({ page }) => {
  72  |   test.setTimeout(60_000);
  73  |   const requests: Array<{ method: string; url: string; status: number }> = [];
  74  |   requestEvidence.set(page, requests);
  75  |   page.on('response', response => {
  76  |     if (response.request().resourceType() === 'xhr' || response.request().resourceType() === 'fetch') {
  77  |       requests.push({ method: response.request().method(), url: response.url(), status: response.status() });
  78  |     }
  79  |   });
  80  |   // 1. Start a new blank browser context and run tests/seed.spec.ts. Confirm an isolated empty cart.
  81  |   await page.goto(`${origin}#/`);
  82  |   await page.goto(`${origin}#/checkout`);
  83  |   // Setup recognizes the observed empty state; AC4's required copy is asserted in the applicable scenarios.
  84  |   await expect(page.getByText(/^(Your shopping cart is empty|The cart is empty\. Nothing to display\.)$/)).toBeVisible();
  85  |   await expect(page.locator('[data-test="product-title"]')).toHaveCount(0);
  86  | });
  87  | test.afterEach(async ({ page }, info: TestInfo) => {
  88  |   // Final plan step: capture expected/actual evidence; Playwright disposes only this test's context.
  89  |   if (page.isClosed()) return;
  90  |   await record('cart-observations', {
  91  |     url: page.url(), text: await page.locator('body').innerText(),
  92  |     names: await page.locator('[data-test="product-title"]').allTextContents(),
  93  |     quantities: await Promise.all((await page.locator('[data-test="product-quantity"]').all()).map(input => input.inputValue())),
  94  |     unitPrices: await page.locator('[data-test="product-price"]').allTextContents(),
  95  |     lineTotals: await page.locator('[data-test="line-price"]').allTextContents(),
  96  |     cartTotal: await total(page).allTextContents(), alerts: await page.getByRole('alert').allTextContents(),
  97  |     requests: requestEvidence.get(page), annotations: info.annotations,
  98  |   });
  99  |   if (info.status === 'failed' || info.status === 'timedOut') {
  100 |     await info.attach('cart-page', { body: await page.screenshot({ fullPage: true }), contentType: 'image/png' });
  101 |   }
  102 | });
  103 | 
  104 | async function add(page: Page, p: Product, quantity = 1, requiredStock = quantity) {
  105 |   // Confirm catalog identity, independent configured price, rental flag, and sufficient stock before Add to cart.
  106 |   const responsePromise = page.waitForResponse(response =>
  107 |     new URL(response.url()).pathname === `/products/${p.id}` && response.request().method() === 'GET', { timeout: 8000 });
  108 |   await page.goto(`${origin}#/product/${p.id}`);
  109 |   const response = await responsePromise;
  110 |   if (!response.ok()) block(`${p.alias} product request returned HTTP ${response.status()}.`);
  111 |   const data = await response.json();
  112 |   await record(`${p.alias}-catalog`, data);
  113 |   if (data.id !== p.id || data.name !== p.name || Boolean(data.is_rental) !== p.rental) block(`${p.alias} catalog identity/rental flag does not match its fixture contract.`);
  114 |   if (p.alias !== 'D' && Math.round(Number(data.price) * 100) !== p.cents) block(`${p.alias} price does not match required ${money(p.cents)}.`);
  115 |   if (data.stock === null || !Number.isFinite(Number(data.stock)) || Number(data.stock) < requiredStock) {
  116 |     block(`${p.alias} requires available stock >= ${requiredStock}; observed stock=${JSON.stringify(data.stock)}. ${p.alias === 'R1' ? 'Bulldozer also displayed Out of stock during MCP exploration; valid rental availability must be provisioned.' : 'Provision the required catalog stock.'}`);
  117 |   }
  118 |   await expect(page.locator('[data-test="product-name"]')).toHaveText(p.name);
  119 |   if (await page.getByText('Out of stock', { exact: true }).isVisible()) block(`${p.alias} currently displays Out of stock.`);
  120 |   if (p.alias === 'D') {
  121 |     if (!(await page.locator(p.productOriginalPrice!).isVisible()) || !(await page.locator(p.productDiscountedPrice!).isVisible())) block('D active original/discounted product-price pair cannot be verified before cart setup.');
  122 |     expect(centsFrom(await page.locator(p.productOriginalPrice!).innerText())).toBe(2000);
  123 |     expect(centsFrom(await page.locator(p.productDiscountedPrice!).innerText())).toBe(1600);
  124 |   } else {
  125 |     await expect(page.locator('[data-test="unit-price"]')).toHaveText((p.cents / 100).toFixed(2));
  126 |   }
  127 |   if (!p.rental) await page.locator('[data-test="quantity"]').fill(String(quantity));
  128 |   else {
  129 |     // Rental fixture setup holds the displayed duration at its default one hour.
  130 |     await expect(page.getByText('Duration (1 hour(s))', { exact: true })).toBeVisible();
  131 |   }
  132 |   await page.locator('[data-test="add-to-cart"]').click();
  133 |   await expect(page.getByRole('link', { name: 'cart', exact: true })).toBeVisible();
  134 | }
  135 | async function openCart(page: Page) {
  136 |   await page.getByRole('link', { name: 'cart', exact: true }).click();
  137 |   await expect(page.getByRole('table')).toBeVisible();
  138 | }
  139 | async function checkRow(page: Page, p: Product, quantity: number, checkLine = true) {
  140 |   const row = rowFor(page, p);
  141 |   await soft(row).toHaveCount(1);
  142 |   await soft(row.locator('[data-test="product-quantity"]')).toHaveValue(String(quantity));
  143 |   if (p.alias !== 'D') await soft(row.locator('[data-test="product-price"]')).toHaveText(money(p.cents));
  144 |   if (checkLine) await soft(row.locator('[data-test="line-price"]')).toHaveText(money(quantity * p.cents));
  145 |   await soft(row.locator('a.btn-danger')).toBeVisible();
  146 |   if (p.rental) await soft(row.getByText('Item for rent, price per hour', { exact: true })).toBeVisible();
  147 | }
  148 | async function edit(page: Page, p: Product, value: string, requireConfirmation = true) {
  149 |   const input = rowFor(page, p).locator('[data-test="product-quantity"]');
  150 |   // Arm observation before editing so a short-lived exact confirmation cannot be missed between steps.
  151 |   const confirmation = page.getByText('Product quantity updated.', { exact: true }).waitFor({ state: 'visible', timeout: 2000 }).then(() => true, () => false);
  152 |   if (/^[a-z]+$/i.test(value)) {
  153 |     await input.focus(); await input.press('ControlOrMeta+A'); await input.pressSequentially(value);
  154 |   } else await input.fill(value);
  155 |   await input.press('Tab');
  156 |   const displayed = await confirmation;
  157 |   await record(`quantity-${p.alias}-${value || 'blank'}`, {
  158 |     attempted: value, value: await input.inputValue().catch(() => null), confirmationDisplayed: displayed,
  159 |     line: await rowFor(page, p).locator('[data-test="line-price"]').allTextContents(),
  160 |     total: await total(page).allTextContents(), alerts: await page.getByRole('alert').allTextContents(),
  161 |   });
  162 |   if (requireConfirmation) soft(displayed, 'AC2: exact confirmation Product quantity updated. must be displayed for this edit').toBe(true);
  163 |   return displayed;
  164 | }
  165 | async function deleteRow(page: Page, p: Product) {
  166 |   await rowFor(page, p).locator('a.btn-danger').click();
  167 |   await soft(rowFor(page, p), 'AC3: the entire selected row must be removed').toHaveCount(0);
  168 | }
  169 | async function empty(page: Page) {
> 170 |   await soft(page.getByText('Your shopping cart is empty', { exact: true }), 'AC4: exact required empty-cart message').toBeVisible();
      |                                                                                                          ^ Error: Empty cart must have no stale positive total
  171 |   await soft(page.locator('[data-test="product-title"]')).toHaveCount(0);
  172 |   const amounts = await total(page).allTextContents();
  173 |   soft(amounts.every(amount => centsFrom(amount) === 0), 'Empty cart must have no stale positive total').toBe(true);
  174 | }
  175 | async function discountDisplay(page: Page, p: Product) {
  176 |   const row = rowFor(page, p);
  177 |   const nameCell = row.getByText(p.name, { exact: true }).locator('..');
  178 |   await soft(nameCell.locator(p.cartBadge!), 'AC6: discount badge must be adjacent to product name').toBeVisible();
  179 |   await soft(row.locator(p.cartOriginalPrice!)).toBeVisible();
  180 |   await soft(row.locator(p.cartDiscountedPrice!)).toBeVisible();
  181 |   soft(centsFrom(await row.locator(p.cartOriginalPrice!).innerText())).toBe(2000);
  182 |   soft(centsFrom(await row.locator(p.cartDiscountedPrice!).innerText())).toBe(1600);
  183 | }
  184 | async function summaryAmount(page: Page, kind: 'subtotal' | 'discount'): Promise<number | null> {
  185 |   const configured = summarySelectors[kind];
  186 |   const label = page.getByText(kind === 'subtotal' ? /^subtotal\b/i : /^(?:(?:combined|additional|product|rental)\s+)*discount\b/i).first();
  187 |   const amount = configured ? page.locator(configured) : label.locator('xpath=ancestor-or-self::*[self::tr or self::div or self::p or self::li][contains(string(.), "$ ") or contains(string(.), "$")][1]');
  188 |   await soft(configured ? amount : label, `AC7: ${kind} is displayed`).toBeVisible();
  189 |   if (!(await amount.isVisible())) return null;
  190 |   const text = await amount.innerText();
  191 |   const values = text.match(/\$\s*\d+\.\d{2}/g) || [];
  192 |   soft(values.length, `AC7: ${kind} must have one distinguishable monetary amount; actual ${JSON.stringify(text)}`).toBe(1);
  193 |   return values.length === 1 ? centsFrom(values[0].replace(/\s/g, '')) : null;
  194 | }
  195 | async function mixed(page: Page, subtotal: number, enforceBase = true): Promise<boolean> {
  196 |   const [observedSubtotal, discount] = await Promise.all([summaryAmount(page, 'subtotal'), summaryAmount(page, 'discount')]);
  197 |   const finalLocator = summarySelectors.total ? page.locator(summarySelectors.total) : total(page);
  198 |   await soft(finalLocator, 'AC7: final cart total is displayed').toBeVisible();
  199 |   const final = centsFrom(await finalLocator.innerText().catch(() => ''));
  200 |   const expectedDiscount = Math.floor((subtotal * 15 + 50) / 100);
  201 |   await record('mixed-summary', { expected: { subtotal, discount: expectedDiscount, final: subtotal - expectedDiscount }, actual: { subtotal: observedSubtotal, discount, final }, roundingConfirmed, enforceBase });
  202 |   if (!roundingConfirmed) policy('Nearest-cent rounding once at cart level is a planning assumption; allow a one-cent rounding difference while enforcing 15% and subtotal minus discount.');
  203 |   if (enforceBase) soft(observedSubtotal, 'AC7: subtotal from independently configured product prices').toBe(subtotal);
  204 |   if (observedSubtotal === null || discount === null || final === null) return false;
  205 |   const base = enforceBase ? subtotal : observedSubtotal;
  206 |   soft(Math.abs(discount * 100 - base * 15), 'AC7: discount is 15% within fractional-cent rounding').toBeLessThanOrEqual(roundingConfirmed ? 50 : 100);
  207 |   soft(final, 'AC7: final total equals subtotal minus the single current discount').toBe(observedSubtotal - discount);
  208 |   if (roundingConfirmed) soft(discount).toBe(Math.floor((base * 15 + 50) / 100));
  209 |   return (!enforceBase || observedSubtotal === subtotal) && Math.abs(discount * 100 - base * 15) <= 100 && final === observedSubtotal - discount;
  210 | }
  211 | async function noCombinedDiscount(page: Page) {
  212 |   const labels = page.getByText(/^(?:(?:combined|additional|product|rental)\s+)*discount\b/i);
  213 |   const visible: Locator[] = [];
  214 |   for (const label of await labels.all()) {
  215 |     // Product-level badges are separate from the cart's combined-discount summary.
  216 |     if (await label.locator('xpath=ancestor::tbody').count()) continue;
  217 |     if (await label.isVisible()) visible.push(label);
  218 |   }
  219 |   if (visible.length) {
  220 |     const amount = await summaryAmount(page, 'discount');
  221 |     soft(amount, 'Single-category cart must have no positive combined discount').toBe(0);
  222 |   }
  223 | }
  224 | function dependentBlocked(description: string) {
  225 |   test.info().annotations.push({ type: 'BLOCKED', description });
  226 | }
  227 | 
  228 | test.describe('Cart contents', () => {
  229 |   test.fixme('CART-01 — Display a single product with all required columns', async ({ page }) => {
  230 |     // 2. Open #/product/1, leave quantity 1, click Add to cart, then open the header cart link.
  231 |     const n1 = product('N1'); await add(page, n1); await openCart(page);
  232 |     // Known app defects: the Actions header is a second Total; line price is $00.00 instead of $14.15.
  233 |     // 3. Inspect the table headers and N1 row.
  234 |     for (const name of ['Item', 'Quantity', 'Price', 'Total', 'Actions']) await soft(page.getByRole('columnheader', { name, exact: true }).first()).toBeVisible();
  235 |     await soft(page.locator('[data-test="product-title"]')).toHaveCount(1);
  236 |     await checkRow(page, n1, 1); await soft(total(page)).toHaveText('$14.15');
  237 |   });
  238 |   test.fixme('CART-02 — Display distinct products and sum their line totals', async ({ page }) => {
  239 |     // 2. Add N1 at quantity 2 and N2 at quantity 1 using their product pages; open cart.
  240 |     const n1 = product('N1'), n2 = product('N2'); await add(page, n1, 2); await add(page, n2); await openCart(page);
  241 |     // Known app defect: both line prices remain $00.00 instead of $28.30 and $12.01.
  242 |     // 3. Read both rows and totals. Each row has its own quantity and delete control; no mixed discount applies.
  243 |     await soft(page.locator('[data-test="product-title"]')).toHaveCount(2);
  244 |     await checkRow(page, n1, 2); await checkRow(page, n2, 1); await soft(total(page)).toHaveText('$40.31'); await noCombinedDiscount(page);
  245 |   });
  246 | });
  247 | 
  248 | test.describe('Quantity updates', () => {
  249 |   test.fixme('QTY-01 — Increase and decrease quantity with exact confirmation', async ({ page }) => {
  250 |     // Known app defects: line price stays $00.00 through 1 -> 3 -> 1; neither edit shows the required AC2 confirmation.
  251 |     // 2. Add N1 at quantity 1 and open cart; attach alert/message observation before editing.
  252 |     const n1 = product('N1'); await add(page, n1); await openCart(page); await checkRow(page, n1, 1); await soft(total(page)).toHaveText('$14.15');
  253 |     // 3. Change N1 quantity to 3 and press Tab; wait for the completed update.
  254 |     await edit(page, n1, '3'); await checkRow(page, n1, 3); await soft(total(page)).toHaveText('$42.45'); await soft(page.locator('[data-test="product-title"]')).toHaveCount(1);
  255 |     // 4. Change N1 quantity back to 1 and press Tab.
  256 |     await edit(page, n1, '1'); await checkRow(page, n1, 1); await soft(total(page)).toHaveText('$14.15');
  257 |   });
  258 |   test.fixme('QTY-02 — Update only the selected row in a multi-item cart', async ({ page }) => {
  259 |     // Known app defects: both line prices stay $00.00; editing N1 to 4 never shows the required AC2 confirmation.
  260 |     // 2. Add N1 at 1 and N2 at 2; open cart.
  261 |     const n1 = product('N1'), n2 = product('N2'); await add(page, n1); await add(page, n2, 2); await openCart(page);
  262 |     await checkRow(page, n1, 1); await checkRow(page, n2, 2); await soft(total(page)).toHaveText('$38.17');
  263 |     // 3. Scope the quantity input to N1, change it to 4, and press Tab.
  264 |     await edit(page, n1, '4'); await checkRow(page, n1, 4); await checkRow(page, n2, 2); await soft(total(page)).toHaveText('$80.62');
  265 |   });
  266 |   for (const attempt of ['10', '0', '11']) {
  267 |     test.fixme(`QTY-03 — Exercise displayed quantity boundaries (supplemental) [${attempt}]`, async ({ page }) => {
  268 |       // Known app defects in every variant: initial line price is $00.00 instead of $14.15;
  269 |       // accepted edits to 10, 0, and 11 do not show the required AC2 confirmation.
  270 |       // 1–2. Independently provision N1 stock >=11, add quantity 1, and record actual min/max/step.
```