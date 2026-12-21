# Cart Test Script Review

**File:** `tests/baseline/cart_after_healer.spec.ts`  
**Status:** In progress

## 1. Purpose

Use the AI-only baseline to identify good practices and areas where framework design, clearer prompts, and QA review can improve AI-generated tests.

The original prompts focused on generating and healing tests, not building a framework. Therefore, architecture findings are areas for improvement, not AI errors.

## 2. Script Overview

| Metric | Count |
| --- | ---: |
| Lines of code | 472 |
| Total test variants | 30 |
| FIXME | 16 (53.3%) |
| Active tests | 14 |

Active tests are not necessarily passing tests. These counts are based on the code, not execution results.

## 3. Architecture and Code Quality

| ID | Observation | Suggested improvement |
| --- | --- | --- |
| ARCH-001 | Locators and functions are inside the spec file. | Use Page Objects and Components. |
| ARCH-002 | Timeout values are hardcoded in multiple places. | Use shared configuration and override only when needed. |
| ARCH-003 | Product data and input values are inside the spec file. | Use separate JSON or TypeScript data files. |
| ARCH-004 | Product data is validated through UI navigation and API responses. | Consider the `request` fixture when only data validation is needed. |
| ARCH-005 | `beforeEach` opens Home and Checkout for every test. | Check whether both steps are necessary. |
| ARCH-006 | `afterEach` collects detailed evidence for every executed test. | Use built-in reporting and collect custom evidence when useful. |
| ARCH-007 | Application URL is hardcoded. | Use `baseURL` in Playwright config. |

**Notes:**
- The script uses conditional waiting, not fixed sleeps. The concern is hardcoded timeout values, especially the 1.5-second assertion timeout.
- `beforeEach` listens to network responses; it does not directly call APIs. The `add()` helper reads product API responses to validate test data.
- `afterEach` records UI state, network responses, annotations and failure screenshots. It does not perform data cleanup.

## 4. AI Strengths

- Reusable functions and TypeScript types.
- Data-driven testing and independent browser contexts.
- Conditional waiting for UI elements and API responses.
- Useful evidence for debugging.
- Independent expected price calculations.
- Support for external test data and reporting of missing prerequisites.
- Records unclear business rules instead of inventing them.

## 5. Healing Strategy

The script marks 16 tests as `test.fixme()` due to reported application defects.

**Strength:** Expected results and assertions remain in the code instead of being changed to match incorrect application behavior.

**Concern:** `test.fixme()` skips the entire test, including checks unrelated to the known defect. This reduces execution coverage and prevents automatic detection when the defect is fixed.

**Suggested improvement:** Define when to keep tests failing, use `test.fail()`, use `test.fixme()`, or split independent checks. Note that `test.fail()` can also hide failures caused by unrelated issues.

**Status:** Needs verification against the pre-Healer script and execution reports.

## 6. Input for AI Guidelines

- Use existing Page Objects, Components and fixtures.
- Follow shared configuration and test data conventions.
- Use API helpers when appropriate and the API contract is known.
- Reuse reporting tools and avoid unnecessary setup.
- Preserve expected behavior and follow the agreed failure-handling strategy.

## 7. Review Summary

AI already follows several good practices. A clear framework structure and better guidance can help improve readability, reusability and maintainability.

Detailed test logic and coverage review is pending. The pre-Healer script and execution reports have not been compared, and tests have not been rerun during this review. No baseline code has been changed.
