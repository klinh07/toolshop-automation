1.
Delegate the following task to the playwright_test_planner subagent. Do not perform the planning task yourself.

Generate a test plan for the User login feature based on the requirements in requirements/userlogin.md.

Application URL: [http://localhost:4200/#/](http://localhost:4200/#/)\
Seed test: tests/seed.spec.ts\
Output file: specs/userlogin-test-plan.md

If the application is inaccessible, stop and report the error.

Overwrite the existing test plan.

2. 
Delegate the following task to the playwright_test_generator subagent. Do not generate the test scripts yourself.

Generate Playwright automated tests based on the test plan in specs/userlogin-test-plan.md.

Application URL: http://localhost:4200/#/
Seed test: tests/seed.spec.ts
Output directory: tests/userlogin/

Use the Playwright Test MCP tools and follow the generator agent's configured instructions.

If the application is inaccessible or the required MCP tools are unavailable, stop and report the error.

Do not modify the original test plan or requirement file.

3. 
Delegate the following task to the playwright_test_healer subagent. Do not heal the test scripts yourself.

Input file: tests/baseline/userlogin_after_generator.spec.ts
Output file: tests/baseline/userlogin_after_healer.spec.ts

Application URL: http://localhost:4200/#/
Test plan: specs/userlogin-test-plan.md
Requirements: requirements/userlogin.md

Copy the input file to the output file before healing.

Use the Playwright Test MCP tools and follow the healer agent's configured instructions.

Run and heal the failing tests in the output file.

- Keep all resulting test cases in a single output file.
- Do not modify the original after-generator file.
- Do not modify the application source code, requirements, or test plan.
- Report all script changes, unresolved failures, and skipped tests.
- Provide the final execution results.

