1. Playwright Test Planner
Use the playwright_test_planner agent to generate a test plan for the Shopping Cart feature based on the requirements in `requirements/cart.md`.

- Application URL: [http://localhost:4200/#/](http://localhost:4200/#/)
- Seed test: `tests/seed.spec.ts`
- Output file: `specs/baseline/cart-test-plan.md`

Do not modify the original requirements.


2. Playwright Test Generator
Use the playwright_test_generator agent to generate Playwright TypeScript automated tests based on the test plan in `specs/baseline/cart-test-plan.md`.

- Application URL: http://localhost:4200/#/
- Seed test: `tests/seed.spec.ts`
- Output file: `tests/baseline/cart_after_generator.spec.ts`

Use the Playwright MCP tools to interact with the application and generate executable test scripts for all scenarios in the test plan.

Run the generated tests and report the execution results.

Do not modify the original requirements or test plan.

3. Playwright Test Healer
Use the playwright_test_healer agent to run and heal the failing Playwright tests in `tests/baseline/cart_after_healer.spec.ts`.

Use the Playwright MCP tools to investigate the failures and fix the test scripts.

Do not modify the application source code, original requirements, test plan, or original generated test scripts.

Run the healed tests and report the execution results.