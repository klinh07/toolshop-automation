# AI-Generated Cart Test Plan — QA Review

## Overview

**Baseline:** `specs/baseline/cart-test-plan.md` — Playwright Planner Agent, without human refinement.  
**Method:** Test plan review and manual verification in Toolshop.  
**Scope:** Exploration, fixtures, reporting and 15/22 scenarios (through DISC-03). MIX and REMOVE were not reviewed in detail.

## Strengths (+)

| Strength | Concrete example |
|---|---|
| Accurate application exploration | Detected an empty table header initially overlooked by QA and later confirmed in DevTools. |
| Evidence-based defect detection | Identified missing quantity confirmation, deletion failure and missing 15% mixed-cart discount ($189.95 vs. expected $161.46 under the stated rounding assumption). |
| Appropriate UI assertions | Verified checkout progression through the Sign in UI rather than URL changes. QA confirmed navigation back to Cart. |
| Careful handling of uncertainty | Documented rounding assumptions and marked missing fixtures or failed prerequisites as BLOCKED. |
| Clear evaluation and reporting | Required all mandatory outcomes to pass, captured expected/actual results and avoided inventing API details. |
| Good negative and business-rule testing | Checked recovery after invalid input, discount retention after quantity changes and discount isolation between products. |

## Weaknesses (−)

### 1. Requirement clarification and UI/UX — High

- **CART-01:** Accepts an extra image/spacer column without confirming its purpose, potentially overlooking a missing image defect.
- **QTY-03:** Designs supplemental boundary tests using DOM limits (0–10) rather than confirmed business rules.

**Improvement:** Clarify column purpose, quantity limits and validation UX. Prioritize requirements and intended UI/UX over implementation details.

### 2. Integration coverage — High

The reviewed scenarios focus on individual cart functions but miss some related interactions.

| Scenario | Suggested verification |
|---|---|
| Product Details → Cart: N1 quantity 1; add 4 more. | One row, quantity 5, total $70.75, synchronized badge. |
| Cart → Header: update quantity or delete an item. | Cart badge reflects cart state. QA observed that the badge did not update after quantity changes, including zero. |
| Cart → Checkout: remove the final item. | Proceed button updates when the cart becomes empty. FLOW-02 only covers a fresh empty cart. |

**Improvement:** Cover cross-feature interactions and state transitions. Confirm accumulation, badge and checkout rules. Coverage gaps remain provisional for unreviewed scenarios.

### 3. Test data management — Medium

Fixed product IDs/prices and proposed rental/discount fixtures lack concrete provisioning steps. No active discounted product was found, although product creation/deletion APIs are available.

**Improvement:** Centralize test data in JSON, use supported APIs for setup and teardown, capture generated IDs and calculate expected values independently. Verify API support for stock and discounts. Fixed data is acceptable for a controlled catalog.

### 4. Risk-based prioritization — Medium

Scenarios map to acceptance criteria but lack explicit priorities.

**Improvement:** Prioritize critical business flows, monetary calculations and high-impact failures.

### 5. Readability and maintainability — Low

Dense policy paragraphs, multiple ID prefixes and repeated setup/evaluation steps make review harder.

**Improvement:** Use consistent IDs, a dedicated clarification table and shared setup/cleanup instructions.

## Overall Assessment

The AI provides a useful starting point for functional testing, exploration and defect discovery. Human QA adds value through requirement clarification, integration coverage, practical test data management and risk-based prioritization.

The plan needs refinement before automation execution. This partial qualitative review does not measure full coverage or automation execution quality.
