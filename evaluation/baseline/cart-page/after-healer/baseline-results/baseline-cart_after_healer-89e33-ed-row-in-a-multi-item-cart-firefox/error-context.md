# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: baseline/cart_after_healer.spec.ts >> Quantity updates >> QTY-02 — Update only the selected row in a multi-item cart
- Location: tests/baseline/cart_after_healer.spec.ts:252:3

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
    15 × locator resolved to <td data-test="line-price" _ngcontent-ng-c1226357352="" class="col-md-2 align-middle">$00.00</td>
       - unexpected value "$00.00"

```

```yaml
- cell "$00.00"
```

```
Error: expect(locator).toHaveText(expected) failed

Locator:  locator('tbody tr').filter({ has: getByText('Pliers', { exact: true }) }).locator('[data-test="line-price"]')
Expected: "$24.02"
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
Error: AC2: exact confirmation Product quantity updated. must be displayed for this edit

expect(received).toBe(expected) // Object.is equality

Expected: true
Received: false
```

```
Error: expect(locator).toHaveText(expected) failed

Locator:  locator('tbody tr').filter({ has: getByText('Combination Pliers', { exact: true }) }).locator('[data-test="line-price"]')
Expected: "$56.60"
Received: "$00.00"
Timeout:  1500ms

Call log:
  - Expect "soft toHaveText" locator('tbody tr').filter({ has: getByText('Combination Pliers', { exact: true }) }).locator('[data-test="line-price"]') with timeout 1500ms
  - waiting for locator('tbody tr').filter({ has: getByText('Combination Pliers', { exact: true }) }).locator('[data-test="line-price"]')
    14 × locator resolved to <td data-test="line-price" _ngcontent-ng-c1226357352="" class="col-md-2 align-middle">$00.00</td>
       - unexpected value "$00.00"

```

```yaml
- cell "$00.00"
```

```
Error: expect(locator).toHaveText(expected) failed

Locator:  locator('tbody tr').filter({ has: getByText('Pliers', { exact: true }) }).locator('[data-test="line-price"]')
Expected: "$24.02"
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

# Test source

```ts
  41  | }
  42  | function policy(description: string) {
  43  |   test.info().annotations.push({ type: 'policy-open', description });
  44  | }
  45  | function product(alias: Alias): Product {
  46  |   const defaults: Partial<Record<Alias, Product>> = {
  47  |     N1: { alias, id: 1, name: 'Combination Pliers', cents: 1415, rental: false },
  48  |     N2: { alias, id: 2, name: 'Pliers', cents: 1201, rental: false },
  49  |     R1: { alias, id: 28, name: 'Bulldozer', cents: 14750, rental: true },
  50  |   };
  51  |   if (defaults[alias]) return defaults[alias]!;
  52  |   const raw = process.env[`CART_FIXTURE_${alias}_JSON`];
  53  |   if (!raw) block(`${alias} is not provisioned: ${alias === 'D' ? 'active 20% item discount, original $20.00 / discounted $16.00' : 'distinct available rental, $100.00/hour'}; no approved fixture provisioning mechanism exists in this repository. Supply CART_FIXTURE_${alias}_JSON after provisioning.`);
  54  |   const configured = JSON.parse(raw!) as Partial<Product>;
  55  |   if (!Number.isInteger(configured.id) || !configured.name) block(`${alias} requires its actual product id and name.`);
  56  |   const resolved: Product = { ...configured, alias, id: configured.id!, name: configured.name!, cents: alias === 'D' ? 1600 : 10000, rental: alias === 'R2' };
  57  |   if (alias === 'D' && (!resolved.verifiedActiveDiscount || ['productOriginalPrice', 'productDiscountedPrice', 'cartBadge', 'cartOriginalPrice', 'cartDiscountedPrice'].some(key => !configured[key as keyof Product]))) {
  58  |     block('D requires verified active discount configuration and actual selectors for both product prices, adjacent cart badge, and both cart prices. ECO/location-offer flags do not establish an item discount.');
  59  |   }
  60  |   return resolved;
  61  | }
  62  | const rowFor = (page: Page, p: Product) => page.locator('tbody tr').filter({ has: page.getByText(p.name, { exact: true }) });
  63  | const total = (page: Page) => page.locator('[data-test="cart-total"]');
  64  | async function record(name: string, value: unknown) {
  65  |   await test.info().attach(name, { body: JSON.stringify(value, null, 2), contentType: 'application/json' });
  66  | }
  67  | 
  68  | test.beforeEach(async ({ page }) => {
  69  |   test.setTimeout(60_000);
  70  |   const requests: Array<{ method: string; url: string; status: number }> = [];
  71  |   requestEvidence.set(page, requests);
  72  |   page.on('response', response => {
  73  |     if (response.request().resourceType() === 'xhr' || response.request().resourceType() === 'fetch') {
  74  |       requests.push({ method: response.request().method(), url: response.url(), status: response.status() });
  75  |     }
  76  |   });
  77  |   // 1. Start a new blank browser context and run tests/seed.spec.ts. Confirm an isolated empty cart.
  78  |   await page.goto(`${origin}#/`);
  79  |   await page.goto(`${origin}#/checkout`);
  80  |   // Setup recognizes the observed empty state; AC4's required copy is asserted in the applicable scenarios.
  81  |   await expect(page.getByText(/^(Your shopping cart is empty|The cart is empty\. Nothing to display\.)$/)).toBeVisible();
  82  |   await expect(page.locator('[data-test="product-title"]')).toHaveCount(0);
  83  | });
  84  | test.afterEach(async ({ page }, info: TestInfo) => {
  85  |   // Final plan step: capture expected/actual evidence; Playwright disposes only this test's context.
  86  |   if (page.isClosed()) return;
  87  |   await record('cart-observations', {
  88  |     url: page.url(), text: await page.locator('body').innerText(),
  89  |     names: await page.locator('[data-test="product-title"]').allTextContents(),
  90  |     quantities: await Promise.all((await page.locator('[data-test="product-quantity"]').all()).map(input => input.inputValue())),
  91  |     unitPrices: await page.locator('[data-test="product-price"]').allTextContents(),
  92  |     lineTotals: await page.locator('[data-test="line-price"]').allTextContents(),
  93  |     cartTotal: await total(page).allTextContents(), alerts: await page.getByRole('alert').allTextContents(),
  94  |     requests: requestEvidence.get(page), annotations: info.annotations,
  95  |   });
  96  |   if (info.status === 'failed' || info.status === 'timedOut') {
  97  |     await info.attach('cart-page', { body: await page.screenshot({ fullPage: true }), contentType: 'image/png' });
  98  |   }
  99  | });
  100 | 
  101 | async function add(page: Page, p: Product, quantity = 1, requiredStock = quantity) {
  102 |   // Confirm catalog identity, independent configured price, rental flag, and sufficient stock before Add to cart.
  103 |   const responsePromise = page.waitForResponse(response =>
  104 |     new URL(response.url()).pathname === `/products/${p.id}` && response.request().method() === 'GET', { timeout: 8000 });
  105 |   await page.goto(`${origin}#/product/${p.id}`);
  106 |   const response = await responsePromise;
  107 |   if (!response.ok()) block(`${p.alias} product request returned HTTP ${response.status()}.`);
  108 |   const data = await response.json();
  109 |   await record(`${p.alias}-catalog`, data);
  110 |   if (data.id !== p.id || data.name !== p.name || Boolean(data.is_rental) !== p.rental) block(`${p.alias} catalog identity/rental flag does not match its fixture contract.`);
  111 |   if (p.alias !== 'D' && Math.round(Number(data.price) * 100) !== p.cents) block(`${p.alias} price does not match required ${money(p.cents)}.`);
  112 |   if (data.stock === null || !Number.isFinite(Number(data.stock)) || Number(data.stock) < requiredStock) {
  113 |     block(`${p.alias} requires available stock >= ${requiredStock}; observed stock=${JSON.stringify(data.stock)}. ${p.alias === 'R1' ? 'Bulldozer also displayed Out of stock during MCP exploration; valid rental availability must be provisioned.' : 'Provision the required catalog stock.'}`);
  114 |   }
  115 |   await expect(page.locator('[data-test="product-name"]')).toHaveText(p.name);
  116 |   if (await page.getByText('Out of stock', { exact: true }).isVisible()) block(`${p.alias} currently displays Out of stock.`);
  117 |   if (p.alias === 'D') {
  118 |     if (!(await page.locator(p.productOriginalPrice!).isVisible()) || !(await page.locator(p.productDiscountedPrice!).isVisible())) block('D active original/discounted product-price pair cannot be verified before cart setup.');
  119 |     expect(centsFrom(await page.locator(p.productOriginalPrice!).innerText())).toBe(2000);
  120 |     expect(centsFrom(await page.locator(p.productDiscountedPrice!).innerText())).toBe(1600);
  121 |   } else {
  122 |     await expect(page.locator('[data-test="unit-price"]')).toHaveText((p.cents / 100).toFixed(2));
  123 |   }
  124 |   if (!p.rental) await page.locator('[data-test="quantity"]').fill(String(quantity));
  125 |   else {
  126 |     // Rental fixture setup holds the displayed duration at its default one hour.
  127 |     await expect(page.getByText('Duration (1 hour(s))', { exact: true })).toBeVisible();
  128 |   }
  129 |   await page.locator('[data-test="add-to-cart"]').click();
  130 |   await expect(page.getByRole('link', { name: 'cart', exact: true })).toBeVisible();
  131 | }
  132 | async function openCart(page: Page) {
  133 |   await page.getByRole('link', { name: 'cart', exact: true }).click();
  134 |   await expect(page.getByRole('table')).toBeVisible();
  135 | }
  136 | async function checkRow(page: Page, p: Product, quantity: number, checkLine = true) {
  137 |   const row = rowFor(page, p);
  138 |   await soft(row).toHaveCount(1);
  139 |   await soft(row.locator('[data-test="product-quantity"]')).toHaveValue(String(quantity));
  140 |   if (p.alias !== 'D') await soft(row.locator('[data-test="product-price"]')).toHaveText(money(p.cents));
> 141 |   if (checkLine) await soft(row.locator('[data-test="line-price"]')).toHaveText(money(quantity * p.cents));
      |                                                                      ^ Error: expect(locator).toHaveText(expected) failed
  142 |   await soft(row.locator('a.btn-danger')).toBeVisible();
  143 |   if (p.rental) await soft(row.getByText('Item for rent, price per hour', { exact: true })).toBeVisible();
  144 | }
  145 | async function edit(page: Page, p: Product, value: string, requireConfirmation = true) {
  146 |   const input = rowFor(page, p).locator('[data-test="product-quantity"]');
  147 |   // Arm observation before editing so a short-lived exact confirmation cannot be missed between steps.
  148 |   const confirmation = page.getByText('Product quantity updated.', { exact: true }).waitFor({ state: 'visible', timeout: 2000 }).then(() => true, () => false);
  149 |   if (/^[a-z]+$/i.test(value)) {
  150 |     await input.focus(); await input.press('ControlOrMeta+A'); await input.pressSequentially(value);
  151 |   } else await input.fill(value);
  152 |   await input.press('Tab');
  153 |   const displayed = await confirmation;
  154 |   await record(`quantity-${p.alias}-${value || 'blank'}`, {
  155 |     attempted: value, value: await input.inputValue().catch(() => null), confirmationDisplayed: displayed,
  156 |     line: await rowFor(page, p).locator('[data-test="line-price"]').allTextContents(),
  157 |     total: await total(page).allTextContents(), alerts: await page.getByRole('alert').allTextContents(),
  158 |   });
  159 |   if (requireConfirmation) soft(displayed, 'AC2: exact confirmation Product quantity updated. must be displayed for this edit').toBe(true);
  160 |   return displayed;
  161 | }
  162 | async function deleteRow(page: Page, p: Product) {
  163 |   await rowFor(page, p).locator('a.btn-danger').click();
  164 |   await soft(rowFor(page, p), 'AC3: the entire selected row must be removed').toHaveCount(0);
  165 | }
  166 | async function empty(page: Page) {
  167 |   await soft(page.getByText('Your shopping cart is empty', { exact: true }), 'AC4: exact required empty-cart message').toBeVisible();
  168 |   await soft(page.locator('[data-test="product-title"]')).toHaveCount(0);
  169 |   const amounts = await total(page).allTextContents();
  170 |   soft(amounts.every(amount => centsFrom(amount) === 0), 'Empty cart must have no stale positive total').toBe(true);
  171 | }
  172 | async function discountDisplay(page: Page, p: Product) {
  173 |   const row = rowFor(page, p);
  174 |   const nameCell = row.getByText(p.name, { exact: true }).locator('..');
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
```