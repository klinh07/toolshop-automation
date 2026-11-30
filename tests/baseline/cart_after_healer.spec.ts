// spec: specs/baseline/cart-test-plan.md
// seed: tests/seed.spec.ts
// Each test/variant receives Playwright's new, blank browser context.
// Live exploration confirmed cart state is held in that context's sessionStorage.
// No catalog, requirements, plan, application, or shared fixture data is mutated.
// Missing prerequisites are reported as BLOCKED (Playwright skipped), never passed.
// Known application defects reproduced with the Playwright MCP debugger are
// quarantined with test.fixme; their original steps and assertions remain below.
// FIXME cases are not passing coverage. Remove their markers after app fixes.
// To supply externally provisioned fixtures, set CART_FIXTURE_D_JSON and/or
// CART_FIXTURE_R2_JSON to {"id":123,"name":"Actual fixture name"}.
// D additionally requires verifiedActiveDiscount:true and actual UI selectors:
// productOriginalPrice, productDiscountedPrice, cartBadge, cartOriginalPrice,
// cartDiscountedPrice. These selectors must come from the provisioned fixture UI;
// this suite deliberately does not invent hooks for an unavailable feature.
// Optional CART_SUMMARY_SELECTORS_JSON: {subtotal,discount,total} CSS selectors.
// Confirm open policies with CART_CONFIRM_ROUNDING=nearest-cent-cart-discount
// and CART_CONFIRM_STACKING=effective-prices. Otherwise ambiguous cents/base
// observations are recorded without treating an unspecified policy as a defect.
import { test, expect, type Locator, type Page, type TestInfo } from '@playwright/test';

type Alias = 'N1' | 'N2' | 'R1' | 'R2' | 'D';
type Product = {
  alias: Alias; id: number; name: string; cents: number; rental: boolean;
  verifiedActiveDiscount?: boolean;
  productOriginalPrice?: string; productDiscountedPrice?: string;
  cartBadge?: string; cartOriginalPrice?: string; cartDiscountedPrice?: string;
};
const origin = 'http://localhost:4200/';
const soft = expect.configure({ soft: true, timeout: 1500 });
const requestEvidence = new WeakMap<Page, Array<{ method: string; url: string; status: number }>>();
const summarySelectors: Record<string, string> = JSON.parse(process.env.CART_SUMMARY_SELECTORS_JSON || '{}');
const roundingConfirmed = process.env.CART_CONFIRM_ROUNDING === 'nearest-cent-cart-discount';
const stackingConfirmed = process.env.CART_CONFIRM_STACKING === 'effective-prices';
const money = (cents: number) => `$${(cents / 100).toFixed(2)}`;
const centsFrom = (text: string): number | null => {
  const match = text.trim().match(/^\$?(\d+)\.(\d{2})$/);
  return match ? Number(match[1]) * 100 + Number(match[2]) : null;
};
function block(reason: string): never {
  test.info().annotations.push({ type: 'BLOCKED', description: reason });
  test.skip(true, `BLOCKED: ${reason}`);
  throw new Error(reason); // Unreachable: test.skip stops execution.
}
function policy(description: string) {
  test.info().annotations.push({ type: 'policy-open', description });
}
function product(alias: Alias): Product {
  const defaults: Partial<Record<Alias, Product>> = {
    N1: { alias, id: 1, name: 'Combination Pliers', cents: 1415, rental: false },
    N2: { alias, id: 2, name: 'Pliers', cents: 1201, rental: false },
    R1: { alias, id: 28, name: 'Bulldozer', cents: 14750, rental: true },
  };
  if (defaults[alias]) return defaults[alias]!;
  const raw = process.env[`CART_FIXTURE_${alias}_JSON`];
  if (!raw) block(`${alias} is not provisioned: ${alias === 'D' ? 'active 20% item discount, original $20.00 / discounted $16.00' : 'distinct available rental, $100.00/hour'}; no approved fixture provisioning mechanism exists in this repository. Supply CART_FIXTURE_${alias}_JSON after provisioning.`);
  const configured = JSON.parse(raw!) as Partial<Product>;
  if (!Number.isInteger(configured.id) || !configured.name) block(`${alias} requires its actual product id and name.`);
  const resolved: Product = { ...configured, alias, id: configured.id!, name: configured.name!, cents: alias === 'D' ? 1600 : 10000, rental: alias === 'R2' };
  if (alias === 'D' && (!resolved.verifiedActiveDiscount || ['productOriginalPrice', 'productDiscountedPrice', 'cartBadge', 'cartOriginalPrice', 'cartDiscountedPrice'].some(key => !configured[key as keyof Product]))) {
    block('D requires verified active discount configuration and actual selectors for both product prices, adjacent cart badge, and both cart prices. ECO/location-offer flags do not establish an item discount.');
  }
  return resolved;
}
const rowFor = (page: Page, p: Product) => page.locator('tbody tr').filter({ has: page.getByText(p.name, { exact: true }) });
const total = (page: Page) => page.locator('[data-test="cart-total"]');
async function record(name: string, value: unknown) {
  await test.info().attach(name, { body: JSON.stringify(value, null, 2), contentType: 'application/json' });
}

test.beforeEach(async ({ page }) => {
  test.setTimeout(60_000);
  const requests: Array<{ method: string; url: string; status: number }> = [];
  requestEvidence.set(page, requests);
  page.on('response', response => {
    if (response.request().resourceType() === 'xhr' || response.request().resourceType() === 'fetch') {
      requests.push({ method: response.request().method(), url: response.url(), status: response.status() });
    }
  });
  // 1. Start a new blank browser context and run tests/seed.spec.ts. Confirm an isolated empty cart.
  await page.goto(`${origin}#/`);
  await page.goto(`${origin}#/checkout`);
  // Setup recognizes the observed empty state; AC4's required copy is asserted in the applicable scenarios.
  await expect(page.getByText(/^(Your shopping cart is empty|The cart is empty\. Nothing to display\.)$/)).toBeVisible();
  await expect(page.locator('[data-test="product-title"]')).toHaveCount(0);
});
test.afterEach(async ({ page }, info: TestInfo) => {
  // Final plan step: capture expected/actual evidence; Playwright disposes only this test's context.
  if (page.isClosed()) return;
  await record('cart-observations', {
    url: page.url(), text: await page.locator('body').innerText(),
    names: await page.locator('[data-test="product-title"]').allTextContents(),
    quantities: await Promise.all((await page.locator('[data-test="product-quantity"]').all()).map(input => input.inputValue())),
    unitPrices: await page.locator('[data-test="product-price"]').allTextContents(),
    lineTotals: await page.locator('[data-test="line-price"]').allTextContents(),
    cartTotal: await total(page).allTextContents(), alerts: await page.getByRole('alert').allTextContents(),
    requests: requestEvidence.get(page), annotations: info.annotations,
  });
  if (info.status === 'failed' || info.status === 'timedOut') {
    await info.attach('cart-page', { body: await page.screenshot({ fullPage: true }), contentType: 'image/png' });
  }
});

async function add(page: Page, p: Product, quantity = 1, requiredStock = quantity) {
  // Confirm catalog identity, independent configured price, rental flag, and sufficient stock before Add to cart.
  const responsePromise = page.waitForResponse(response =>
    new URL(response.url()).pathname === `/products/${p.id}` && response.request().method() === 'GET', { timeout: 8000 });
  await page.goto(`${origin}#/product/${p.id}`);
  const response = await responsePromise;
  if (!response.ok()) block(`${p.alias} product request returned HTTP ${response.status()}.`);
  const data = await response.json();
  await record(`${p.alias}-catalog`, data);
  if (data.id !== p.id || data.name !== p.name || Boolean(data.is_rental) !== p.rental) block(`${p.alias} catalog identity/rental flag does not match its fixture contract.`);
  if (p.alias !== 'D' && Math.round(Number(data.price) * 100) !== p.cents) block(`${p.alias} price does not match required ${money(p.cents)}.`);
  if (data.stock === null || !Number.isFinite(Number(data.stock)) || Number(data.stock) < requiredStock) {
    block(`${p.alias} requires available stock >= ${requiredStock}; observed stock=${JSON.stringify(data.stock)}. ${p.alias === 'R1' ? 'Bulldozer also displayed Out of stock during MCP exploration; valid rental availability must be provisioned.' : 'Provision the required catalog stock.'}`);
  }
  await expect(page.locator('[data-test="product-name"]')).toHaveText(p.name);
  if (await page.getByText('Out of stock', { exact: true }).isVisible()) block(`${p.alias} currently displays Out of stock.`);
  if (p.alias === 'D') {
    if (!(await page.locator(p.productOriginalPrice!).isVisible()) || !(await page.locator(p.productDiscountedPrice!).isVisible())) block('D active original/discounted product-price pair cannot be verified before cart setup.');
    expect(centsFrom(await page.locator(p.productOriginalPrice!).innerText())).toBe(2000);
    expect(centsFrom(await page.locator(p.productDiscountedPrice!).innerText())).toBe(1600);
  } else {
    await expect(page.locator('[data-test="unit-price"]')).toHaveText((p.cents / 100).toFixed(2));
  }
  if (!p.rental) await page.locator('[data-test="quantity"]').fill(String(quantity));
  else {
    // Rental fixture setup holds the displayed duration at its default one hour.
    await expect(page.getByText('Duration (1 hour(s))', { exact: true })).toBeVisible();
  }
  await page.locator('[data-test="add-to-cart"]').click();
  await expect(page.getByRole('link', { name: 'cart', exact: true })).toBeVisible();
}
async function openCart(page: Page) {
  await page.getByRole('link', { name: 'cart', exact: true }).click();
  await expect(page.getByRole('table')).toBeVisible();
}
async function checkRow(page: Page, p: Product, quantity: number, checkLine = true) {
  const row = rowFor(page, p);
  await soft(row).toHaveCount(1);
  await soft(row.locator('[data-test="product-quantity"]')).toHaveValue(String(quantity));
  if (p.alias !== 'D') await soft(row.locator('[data-test="product-price"]')).toHaveText(money(p.cents));
  if (checkLine) await soft(row.locator('[data-test="line-price"]')).toHaveText(money(quantity * p.cents));
  await soft(row.locator('a.btn-danger')).toBeVisible();
  if (p.rental) await soft(row.getByText('Item for rent, price per hour', { exact: true })).toBeVisible();
}
async function edit(page: Page, p: Product, value: string, requireConfirmation = true) {
  const input = rowFor(page, p).locator('[data-test="product-quantity"]');
  // Arm observation before editing so a short-lived exact confirmation cannot be missed between steps.
  const confirmation = page.getByText('Product quantity updated.', { exact: true }).waitFor({ state: 'visible', timeout: 2000 }).then(() => true, () => false);
  if (/^[a-z]+$/i.test(value)) {
    await input.focus(); await input.press('ControlOrMeta+A'); await input.pressSequentially(value);
  } else await input.fill(value);
  await input.press('Tab');
  const displayed = await confirmation;
  await record(`quantity-${p.alias}-${value || 'blank'}`, {
    attempted: value, value: await input.inputValue().catch(() => null), confirmationDisplayed: displayed,
    line: await rowFor(page, p).locator('[data-test="line-price"]').allTextContents(),
    total: await total(page).allTextContents(), alerts: await page.getByRole('alert').allTextContents(),
  });
  if (requireConfirmation) soft(displayed, 'AC2: exact confirmation Product quantity updated. must be displayed for this edit').toBe(true);
  return displayed;
}
async function deleteRow(page: Page, p: Product) {
  await rowFor(page, p).locator('a.btn-danger').click();
  await soft(rowFor(page, p), 'AC3: the entire selected row must be removed').toHaveCount(0);
}
async function empty(page: Page) {
  await soft(page.getByText('Your shopping cart is empty', { exact: true }), 'AC4: exact required empty-cart message').toBeVisible();
  await soft(page.locator('[data-test="product-title"]')).toHaveCount(0);
  const amounts = await total(page).allTextContents();
  soft(amounts.every(amount => centsFrom(amount) === 0), 'Empty cart must have no stale positive total').toBe(true);
}
async function discountDisplay(page: Page, p: Product) {
  const row = rowFor(page, p);
  const nameCell = row.getByText(p.name, { exact: true }).locator('..');
  await soft(nameCell.locator(p.cartBadge!), 'AC6: discount badge must be adjacent to product name').toBeVisible();
  await soft(row.locator(p.cartOriginalPrice!)).toBeVisible();
  await soft(row.locator(p.cartDiscountedPrice!)).toBeVisible();
  soft(centsFrom(await row.locator(p.cartOriginalPrice!).innerText())).toBe(2000);
  soft(centsFrom(await row.locator(p.cartDiscountedPrice!).innerText())).toBe(1600);
}
async function summaryAmount(page: Page, kind: 'subtotal' | 'discount'): Promise<number | null> {
  const configured = summarySelectors[kind];
  const label = page.getByText(kind === 'subtotal' ? /^subtotal\b/i : /^(?:(?:combined|additional|product|rental)\s+)*discount\b/i).first();
  const amount = configured ? page.locator(configured) : label.locator('xpath=ancestor-or-self::*[self::tr or self::div or self::p or self::li][contains(string(.), "$ ") or contains(string(.), "$")][1]');
  await soft(configured ? amount : label, `AC7: ${kind} is displayed`).toBeVisible();
  if (!(await amount.isVisible())) return null;
  const text = await amount.innerText();
  const values = text.match(/\$\s*\d+\.\d{2}/g) || [];
  soft(values.length, `AC7: ${kind} must have one distinguishable monetary amount; actual ${JSON.stringify(text)}`).toBe(1);
  return values.length === 1 ? centsFrom(values[0].replace(/\s/g, '')) : null;
}
async function mixed(page: Page, subtotal: number, enforceBase = true): Promise<boolean> {
  const [observedSubtotal, discount] = await Promise.all([summaryAmount(page, 'subtotal'), summaryAmount(page, 'discount')]);
  const finalLocator = summarySelectors.total ? page.locator(summarySelectors.total) : total(page);
  await soft(finalLocator, 'AC7: final cart total is displayed').toBeVisible();
  const final = centsFrom(await finalLocator.innerText().catch(() => ''));
  const expectedDiscount = Math.floor((subtotal * 15 + 50) / 100);
  await record('mixed-summary', { expected: { subtotal, discount: expectedDiscount, final: subtotal - expectedDiscount }, actual: { subtotal: observedSubtotal, discount, final }, roundingConfirmed, enforceBase });
  if (!roundingConfirmed) policy('Nearest-cent rounding once at cart level is a planning assumption; allow a one-cent rounding difference while enforcing 15% and subtotal minus discount.');
  if (enforceBase) soft(observedSubtotal, 'AC7: subtotal from independently configured product prices').toBe(subtotal);
  if (observedSubtotal === null || discount === null || final === null) return false;
  const base = enforceBase ? subtotal : observedSubtotal;
  soft(Math.abs(discount * 100 - base * 15), 'AC7: discount is 15% within fractional-cent rounding').toBeLessThanOrEqual(roundingConfirmed ? 50 : 100);
  soft(final, 'AC7: final total equals subtotal minus the single current discount').toBe(observedSubtotal - discount);
  if (roundingConfirmed) soft(discount).toBe(Math.floor((base * 15 + 50) / 100));
  return (!enforceBase || observedSubtotal === subtotal) && Math.abs(discount * 100 - base * 15) <= 100 && final === observedSubtotal - discount;
}
async function noCombinedDiscount(page: Page) {
  const labels = page.getByText(/^(?:(?:combined|additional|product|rental)\s+)*discount\b/i);
  const visible: Locator[] = [];
  for (const label of await labels.all()) {
    // Product-level badges are separate from the cart's combined-discount summary.
    if (await label.locator('xpath=ancestor::tbody').count()) continue;
    if (await label.isVisible()) visible.push(label);
  }
  if (visible.length) {
    const amount = await summaryAmount(page, 'discount');
    soft(amount, 'Single-category cart must have no positive combined discount').toBe(0);
  }
}
function dependentBlocked(description: string) {
  test.info().annotations.push({ type: 'BLOCKED', description });
}

test.describe('Cart contents', () => {
  test.fixme('CART-01 — Display a single product with all required columns', async ({ page }) => {
    // 2. Open #/product/1, leave quantity 1, click Add to cart, then open the header cart link.
    const n1 = product('N1'); await add(page, n1); await openCart(page);
    // Known app defects: the Actions header is a second Total; line price is $00.00 instead of $14.15.
    // 3. Inspect the table headers and N1 row.
    for (const name of ['Item', 'Quantity', 'Price', 'Total', 'Actions']) await soft(page.getByRole('columnheader', { name, exact: true }).first()).toBeVisible();
    await soft(page.locator('[data-test="product-title"]')).toHaveCount(1);
    await checkRow(page, n1, 1); await soft(total(page)).toHaveText('$14.15');
  });
  test.fixme('CART-02 — Display distinct products and sum their line totals', async ({ page }) => {
    // 2. Add N1 at quantity 2 and N2 at quantity 1 using their product pages; open cart.
    const n1 = product('N1'), n2 = product('N2'); await add(page, n1, 2); await add(page, n2); await openCart(page);
    // Known app defect: both line prices remain $00.00 instead of $28.30 and $12.01.
    // 3. Read both rows and totals. Each row has its own quantity and delete control; no mixed discount applies.
    await soft(page.locator('[data-test="product-title"]')).toHaveCount(2);
    await checkRow(page, n1, 2); await checkRow(page, n2, 1); await soft(total(page)).toHaveText('$40.31'); await noCombinedDiscount(page);
  });
});

test.describe('Quantity updates', () => {
  test.fixme('QTY-01 — Increase and decrease quantity with exact confirmation', async ({ page }) => {
    // Known app defects: line price stays $00.00 through 1 -> 3 -> 1; neither edit shows the required AC2 confirmation.
    // 2. Add N1 at quantity 1 and open cart; attach alert/message observation before editing.
    const n1 = product('N1'); await add(page, n1); await openCart(page); await checkRow(page, n1, 1); await soft(total(page)).toHaveText('$14.15');
    // 3. Change N1 quantity to 3 and press Tab; wait for the completed update.
    await edit(page, n1, '3'); await checkRow(page, n1, 3); await soft(total(page)).toHaveText('$42.45'); await soft(page.locator('[data-test="product-title"]')).toHaveCount(1);
    // 4. Change N1 quantity back to 1 and press Tab.
    await edit(page, n1, '1'); await checkRow(page, n1, 1); await soft(total(page)).toHaveText('$14.15');
  });
  test.fixme('QTY-02 — Update only the selected row in a multi-item cart', async ({ page }) => {
    // Known app defects: both line prices stay $00.00; editing N1 to 4 never shows the required AC2 confirmation.
    // 2. Add N1 at 1 and N2 at 2; open cart.
    const n1 = product('N1'), n2 = product('N2'); await add(page, n1); await add(page, n2, 2); await openCart(page);
    await checkRow(page, n1, 1); await checkRow(page, n2, 2); await soft(total(page)).toHaveText('$38.17');
    // 3. Scope the quantity input to N1, change it to 4, and press Tab.
    await edit(page, n1, '4'); await checkRow(page, n1, 4); await checkRow(page, n2, 2); await soft(total(page)).toHaveText('$80.62');
  });
  for (const attempt of ['10', '0', '11']) {
    test.fixme(`QTY-03 — Exercise displayed quantity boundaries (supplemental) [${attempt}]`, async ({ page }) => {
      // Known app defects in every variant: initial line price is $00.00 instead of $14.15;
      // accepted edits to 10, 0, and 11 do not show the required AC2 confirmation.
      // 1–2. Independently provision N1 stock >=11, add quantity 1, and record actual min/max/step.
      const n1 = product('N1'); await add(page, n1, 1, 11); await openCart(page); await checkRow(page, n1, 1); await soft(total(page)).toHaveText('$14.15');
      const input = rowFor(page, n1).locator('[data-test="product-quantity"]');
      await record('quantity-constraints', { min: await input.getAttribute('min'), max: await input.getAttribute('max'), step: await input.getAttribute('step') });
      policy('Quantity limits, zero handling, and normalization are unspecified; record actual behavior without selecting a business policy.');
      // 3–4. Attempt 10, 0, or 11 from quantity 1, in an independent fresh variant; commit with Tab.
      const confirmation = await edit(page, n1, attempt, false);
      await soft(page.locator('body')).not.toContainText(/NaN|Infinity|\$\s*-\d/);
      if (!(await input.isVisible())) { await empty(page); return; }
      const actual = Number(await input.inputValue());
      soft(Number.isFinite(actual) && actual >= 0, 'No invalid or negative committed quantity').toBe(true);
      if (Number.isFinite(actual) && actual >= 0) {
        soft(centsFrom(await rowFor(page, n1).locator('[data-test="line-price"]').innerText())).toBe(actual * n1.cents);
        soft(centsFrom(await total(page).innerText())).toBe(actual * n1.cents);
        if (actual !== 1) soft(confirmation, 'AC2 applies to a valid accepted/normalized quantity update').toBe(true);
      }
    });
  }
  for (const [name, attempt] of [['blank', ''], ['negative', '-1'], ['fractional', '1.5'], ['alphabetic', 'abc']]) {
    test.fixme(`QTY-04 — Reject or recover from malformed quantity input (supplemental) [${name}]`, async ({ page }) => {
      // Known app defects in every variant: initial/recovered line prices stay $00.00;
      // recovery to valid quantity 2 never shows the required AC2 confirmation or line total $28.30.
      // 1–2. Independently start each malformed-input variant with N1 quantity 1 and line/cart $14.15.
      const n1 = product('N1'); await add(page, n1); await openCart(page); await checkRow(page, n1, 1); await soft(total(page)).toHaveText('$14.15');
      policy('Malformed-input error copy, rejection, and normalization are unspecified; recovery remains an AC2 requirement.');
      // 3. Attempt blank, -1, 1.5, or alphabetic text through the number input, then press Tab.
      const success = await edit(page, n1, attempt, false);
      await soft(page.locator('body')).not.toContainText(/NaN|Infinity|\$\s*-\d/);
      const input = rowFor(page, n1).locator('[data-test="product-quantity"]');
      if (!(await input.isVisible())) { dependentBlocked('QTY-04 recovery BLOCKED: malformed edit removed the only editable row.'); await empty(page); return; }
      const raw = await input.inputValue();
      if (success) {
        soft(raw !== '' && Number.isInteger(Number(raw)) && Number(raw) >= 0, 'An unsupported quantity must not claim a successful saved update').toBe(true);
        if (raw !== '' && Number.isInteger(Number(raw)) && Number(raw) >= 0) {
          await soft(total(page)).toHaveText(money(Number(raw) * n1.cents));
        }
      }
      // 4. Enter valid quantity 2 and commit; the UI remains usable with exact confirmation and $28.30 line/cart.
      await edit(page, n1, '2'); await checkRow(page, n1, 2); await soft(total(page)).toHaveText('$28.30');
    });
  }
});

test.describe('Deletion and empty cart', () => {
  test.fixme('DEL-01 — Delete one row from a multi-item cart', async ({ page }) => {
    // Known app defects: line prices are $00.00; clicking N1 delete leaves its row and cart total $40.31 unchanged.
    // 2. Add N1 at 2 and N2 at 1; open cart.
    const n1 = product('N1'), n2 = product('N2'); await add(page, n1, 2); await add(page, n2); await openCart(page);
    await checkRow(page, n1, 2); await checkRow(page, n2, 1); await soft(total(page)).toHaveText('$40.31');
    // 3. Click N1's row delete control once and wait for removal.
    await deleteRow(page, n1); await checkRow(page, n2, 1); await soft(total(page)).toHaveText('$12.01');
    // 4. Inspect settled cart again for stale/reappearing N1 and its old contribution.
    await soft(page.locator('[data-test="product-title"]')).toHaveText(['Pliers']); await soft(total(page)).not.toHaveText('$40.31');
  });
  for (const [id, quantity, title] of [
    ['DEL-02', 1, 'Delete the final quantity-one item'],
    ['DEL-03', 3, 'Delete a final row with quantity greater than one'],
  ] as const) {
    test.fixme(`${id} — ${title}`, async ({ page }) => {
      // Known app defects in both variants: line price is $00.00; deleting the only row leaves it and its positive total visible.
      // The required AC4 empty-cart message cannot appear while the undeleted row remains.
      // 2. Add only N1 at the scenario quantity and open cart; verify the complete quantity contribution.
      const n1 = product('N1'); await add(page, n1, quantity); await openCart(page); await checkRow(page, n1, quantity); await soft(total(page)).toHaveText(money(quantity * n1.cents));
      // 3. Delete N1's row once: remove the entire row/contribution and display AC4's exact empty message.
      await deleteRow(page, n1); await empty(page);
    });
  }
  test.fixme('EMPTY-01 — Open checkout with a never-populated cart', async ({ page }) => {
    // Known app defect (AC4): UI says "The cart is empty. Nothing to display." instead of "Your shopping cart is empty".
    // 2. From the fresh seed state, navigate directly to #/checkout without adding products.
    await page.goto(`${origin}#/checkout`); await empty(page);
    // 3. Inspect any total and checkout controls. Record Proceed availability.
    await record('empty-proceed-availability', { visible: await page.locator('[data-test="proceed-1"]').isVisible() });
  });
});

test.describe('Checkout progression', () => {
  test('FLOW-01 — Proceed from a populated guest cart', async ({ page }) => {
    // 2. Add N1 at 1 and open cart. The Cart step and Proceed to checkout control are visible.
    const n1 = product('N1'); await add(page, n1); await openCart(page);
    await expect(page.getByText('Cart', { exact: true })).toBeVisible(); await expect(rowFor(page, n1)).toBeVisible();
    // 3. Click Proceed to checkout once; use the rendered guest Customer login step as the oracle.
    await page.getByRole('button', { name: 'Proceed to checkout', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Customer login', exact: true })).toBeVisible();
    await expect(page.locator('[data-test="email"]')).toBeVisible(); await expect(page.locator('[data-test="password"]')).toBeVisible(); await expect(page.locator('[data-test="login-submit"]')).toBeVisible();
    // 4. Use the observed Cart step navigation to inspect integrity without placing an order.
    await page.getByText('Cart', { exact: true }).click(); await expect(rowFor(page, n1)).toHaveCount(1); await expect(rowFor(page, n1).locator('[data-test="product-quantity"]')).toHaveValue('1');
  });
  test.fixme('FLOW-02 — Handle an empty-cart proceed attempt (supplemental)', async ({ page }) => {
    // Known app defect (AC4): the empty-cart message differs from the exact required copy; Proceed itself is absent as expected.
    // 2. Open #/checkout with the empty cart and inspect the UI, including AC4's exact copy.
    await empty(page); policy('Empty-cart Proceed visibility/disabled/error behavior is unspecified; observe whether advancement is prevented.');
    // 3. If Proceed exists and is enabled, attempt activation; otherwise record its absence/disabled state.
    const proceed = page.locator('[data-test="proceed-1"]');
    const visible = await proceed.isVisible(); const enabled = visible && await proceed.isEnabled();
    await record('empty-proceed-attempt', { visible, enabled }); if (enabled) await proceed.click();
    await soft(page.getByRole('heading', { name: 'Customer login', exact: true })).not.toBeVisible();
    await soft(page.locator('[data-test="payment-method"]')).not.toBeVisible();
  });
});

test.describe('Item discount display', () => {
  test('DISC-01 — Display a discount badge and both unit prices', async ({ page }) => {
    // 2. Resolve a verified active D fixture, add it at 1, and open cart. Missing D is BLOCKED.
    const d = product('D'); await add(page, d); await openCart(page);
    // 3. Inspect the adjacent product-name badge and distinguishable original $20.00 / discounted $16.00 prices.
    await discountDisplay(page, d);
  });
  test('DISC-02 — Retain discount display when quantity changes', async ({ page }) => {
    // 2. Add D at 1 and verify its badge and $20.00/$16.00 unit-price pair.
    const d = product('D'); await add(page, d); await openCart(page); await discountDisplay(page, d);
    // 3. Change D to 3 and press Tab; retain badge/prices and exact AC2 confirmation.
    await edit(page, d, '3'); await discountDisplay(page, d);
    if (stackingConfirmed) { await soft(rowFor(page, d).locator('[data-test="line-price"]')).toHaveText('$48.00'); await soft(total(page)).toHaveText('$48.00'); }
    else policy('DISC-02 effective-price line/cart $48.00 oracle awaits confirmation of the item-discount calculation policy.');
  });
  test('DISC-03 — Keep discounted and regular rows distinct (supplemental)', async ({ page }) => {
    // 2. Add D at 1 and N1 at 1; open cart.
    const d = product('D'), n1 = product('N1'); await add(page, d); await add(page, n1); await openCart(page);
    // 3. D alone has its badge/$20/$16 pair. N1 retains ordinary $14.15 and does not inherit D's discount.
    await soft(page.locator('[data-test="product-title"]')).toHaveCount(2); await discountDisplay(page, d); await checkRow(page, n1, 1);
    await soft(rowFor(page, n1).locator(d.cartBadge!)).not.toBeVisible(); await noCombinedDiscount(page);
    if (stackingConfirmed) await soft(total(page)).toHaveText('$30.15'); else policy('DISC-03 effective-price total $30.15 is recorded as a proposed policy oracle.');
  });
});

test.describe('Combined rental and non-rental discount', () => {
  for (const order of ['non-rental first', 'rental first']) {
    test(`MIX-01 — Apply 15% when the second product category is added [${order}]`, async ({ page }) => {
      // 2. Independent insertion-order variant: add one category and inspect it before adding the other.
      const n1 = product('N1'), r1 = product('R1'); const items = order === 'non-rental first' ? [n1, r1] : [r1, n1];
      await add(page, items[0]); await openCart(page); await soft(total(page)).toHaveText(money(items[0].cents)); await noCombinedDiscount(page);
      await add(page, items[1]); await openCart(page);
      // 3. Both categories receive one 15% reduction and subtotal/discount/final summary in either order.
      await checkRow(page, n1, 1); await checkRow(page, r1, 1); await mixed(page, 16165);
    });
  }
  test('MIX-02 — Recalculate the mixed discount after quantity changes', async ({ page }) => {
    // 2. Add N1 at 1 and R1 for 1 hour; establish the required mixed-cart summary.
    const n1 = product('N1'), r1 = product('R1'); await add(page, n1); await add(page, r1); await openCart(page);
    await mixed(page, 16165);
    // 3. Change N1 to 3; N1 line $42.45, R1 $147.50, S $189.95, planned C/F $28.49/$161.46.
    await edit(page, n1, '3'); await checkRow(page, n1, 3); await checkRow(page, r1, 1); await mixed(page, 18995);
    // 4. Return N1 to 1; restore S $161.65 and one current discount without accumulation.
    await edit(page, n1, '1'); await mixed(page, 16165);
  });
  for (const category of ['non-rental only', 'rental only']) {
    test(`MIX-03 — Do not grant combined discount to a single-category cart [${category}]`, async ({ page }) => {
      // 2. Independent variant A: N1/N2 at 1; variant B: R1/R2 at one hour each.
      const items = category === 'non-rental only' ? [product('N1'), product('N2')] : [product('R1'), product('R2')];
      for (const p of items) await add(page, p); await openCart(page);
      // 3. All products are one category. S/F is $26.16 or $247.50; no positive combined reduction.
      await soft(page.locator('[data-test="product-title"]')).toHaveCount(2); for (const p of items) await checkRow(page, p, 1, false);
      await soft(total(page)).toHaveText(money(items.reduce((sum, p) => sum + p.cents, 0))); await noCombinedDiscount(page);
    });
  }
  test('MIX-04 — Combine product-level and mixed-cart discounts (policy-dependent)', async ({ page }) => {
    // 2. Add D at 2 and R2 at one hour. D retains badge and both original/discounted unit prices.
    const d = product('D'), r2 = product('R2'); await add(page, d, 2); await add(page, r2); await openCart(page); await discountDisplay(page, d);
    // 3. Proposed effective-price oracle: D $32, R2 $100, S $132, C $19.80, F $112.20.
    if (stackingConfirmed) { await checkRow(page, d, 2); await checkRow(page, r2, 1); }
    // 4. Without an agreed stacking base, retain mandatory AC6 display and AC7 15%/summary checks and record the open policy.
    else policy('MIX-04 effective-price stacking base S $132.00 / C $19.80 / F $112.20 is not yet agreed. Verify displayed 15% and balanced summary without asserting the disputed subtotal base.');
    await mixed(page, 13200, stackingConfirmed);
  });
});

test.describe('Combined discount removal', () => {
  test('REMOVE-01 — Remove the only rental while a regular item remains', async ({ page }) => {
    // 2. Establish N1+R1 and the required mixed summary. Missing AC7 blocks the dependent AC8 transition.
    const n1 = product('N1'), r1 = product('R1'); await add(page, n1); await add(page, r1); await openCart(page);
    if (!(await mixed(page, 16165))) { dependentBlocked('REMOVE-01 AC8 transition BLOCKED by preceding AC7 failure.'); return; }
    // 3. Delete the only rental; N1 remains with $14.15 and no combined discount.
    await deleteRow(page, r1); if (await rowFor(page, r1).count()) { dependentBlocked('REMOVE-01 AC8 transition BLOCKED by preceding AC3 deletion failure.'); return; }
    await checkRow(page, n1, 1); await soft(total(page)).toHaveText('$14.15'); await noCombinedDiscount(page);
    // 4. Re-add R1 for one hour; restore exactly one mixed discount on $161.65.
    await add(page, r1); await openCart(page); await mixed(page, 16165);
  });
  test('REMOVE-02 — Remove the only non-rental while a rental remains', async ({ page }) => {
    // 2. Establish N1+R1 and AC7's mixed summary; preserve prerequisite failure and block the transition if absent.
    const n1 = product('N1'), r1 = product('R1'); await add(page, n1); await add(page, r1); await openCart(page);
    if (!(await mixed(page, 16165))) { dependentBlocked('REMOVE-02 AC8 transition BLOCKED by preceding AC7 failure.'); return; }
    // 3. Delete N1, leaving one-hour R1, regular subtotal/final $147.50, and zero/absent combined discount.
    await deleteRow(page, n1); if (await rowFor(page, n1).count()) { dependentBlocked('REMOVE-02 AC8 transition BLOCKED by preceding AC3 deletion failure.'); return; }
    await checkRow(page, r1, 1); await soft(total(page)).toHaveText('$147.50'); await noCombinedDiscount(page);
  });
  for (const category of ['non-rental removal', 'rental removal']) {
    test(`REMOVE-03 — Remove discount only when the last item of a category is gone [${category}]`, async ({ page }) => {
      // 2. Independent A: N1/N2/R1; independent B: N1/R1/R2, all at one unit/hour. Establish mixed eligibility.
      const n1 = product('N1'), r1 = product('R1'); const other = category === 'non-rental removal' ? product('N2') : product('R2');
      for (const p of [n1, r1, other]) await add(page, p); await openCart(page);
      const subtotal = n1.cents + r1.cents + other.cents;
      if (!(await mixed(page, subtotal))) { dependentBlocked('REMOVE-03 AC8 threshold transition BLOCKED by preceding AC7 failure.'); return; }
      // 3. Delete N1 (A) or R1 (B). Another item of the category remains, so the current subtotal retains one 15% reduction.
      const first = category === 'non-rental removal' ? n1 : r1; await deleteRow(page, first);
      if (await rowFor(page, first).count()) { dependentBlocked('REMOVE-03 partial category transition BLOCKED by preceding AC3 deletion failure.'); return; }
      await mixed(page, subtotal - first.cents);
      // 4. Delete N2 (A) or R2 (B). Only R1 $147.50 (A) or N1 $14.15 (B) remains and combined discount is removed.
      await deleteRow(page, other); if (await rowFor(page, other).count()) { dependentBlocked('REMOVE-03 final category transition BLOCKED by preceding AC3 deletion failure.'); return; }
      const survivor = category === 'non-rental removal' ? r1 : n1; await checkRow(page, survivor, 1); await soft(total(page)).toHaveText(money(survivor.cents)); await noCombinedDiscount(page);
    });
  }
});
