1. Playwright Test Planner
Agent: playwright-test-planner

Input: requirements/cart.md

Output: specs/baseline/cart-test-plan.md
---------
Generate a test plan for the Shopping Cart feature based on the requirements in requirements/cart.md.

Application URL: http://localhost:4200/#/
Seed test: tests/seed.spec.ts
Output file: specs/cart-test-plan.md


2. Playwright Test Generator
Agent: playwright-test-generator

Input: specs/baseline/cart-test-plan.md

Output: tests/baseline/cart_after_generator.spec.ts
----------
Generate Playwright TypeScript automated tests based on the test plan in `specs/cart-test-plan.md`.

- Application URL: http://localhost:4200/#/
- Seed test: `tests/seed.spec.ts`
- Output file: `tests/cart.spec.ts`

Use the Playwright MCP tools to interact with the application and generate executable test scripts for all scenarios in the test plan.

Run the generated tests and report the execution results.

Do not modify the original requirements or test plan.

3. Playwright Test Healer
Agent: playwright-test-healer

Trước khi chạy, duplicate file cart_after_generator.spec.ts thành cart_after_healer.spec.ts để giữ nguyên kết quả của Generator.
----------
Run and heal the failing Playwright tests in `tests/baseline/cart_after_healer.spec.ts`.

- Application URL: http://localhost:4200/#/
- Test plan: `specs/baseline/cart-test-plan.md`
- Browser: Chromium

Use the Playwright MCP tools to investigate failures, identify root causes, and fix the failing tests.

Preserve the original test intent and expected business behavior.

Run the tests again and report:
- Root causes of failures
- Changes made
- Final execution results
- Remaining unresolved failures

Only modify `tests/baseline/cart_after_healer.spec.ts`. Do not modify the original Generator scripts, requirements, test plan, or application source code.

