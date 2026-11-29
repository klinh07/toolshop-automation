# User Login, Account Locking and TOTP — Test Plan

## Application Overview

Requirements-based functional test plan for the User login feature, supported by live Playwright exploration. It contains 29 independent scenarios across seven suites.

## Scope and sources

Requirements: `requirements/userlogin.md`, `requirements/images/login-mockup.png`, and the normative AC4 state-transition diagram `requirements/images/state-transition-diagram.png`. Application: http://localhost:4200/#/. Login: http://localhost:4200/#/auth/login. Seed: `tests/seed.spec.ts`.

Cover AC1–AC10: form rendering, role redirects, credential errors, three consecutive failures and account locking, administrator exemption, disabled accounts, TOTP challenge/completion/errors, and Google popup authentication. Registration/recovery destinations and observed password visibility are supplemental; their full downstream workflows are outside this scope.

## Observed application and limits

The seed ran successfully and paused on the homepage. Sign in opened the login route. Live snapshots showed the Login heading, email/password inputs, password visibility button, Login submit button, registration link, and recovery link. Registration and recovery opened `#/auth/register` and `#/auth/forgot-password`. A deliberately unregistered address with an incorrect password displayed exactly "Invalid email or password". Empty submission also displayed that message; field-specific validation is not specified by the acceptance criteria. The Google button was absent from the explored login snapshot: record an AC1 gap, retain AC10 coverage, and do not substitute a passing absence assertion. TOTP, successful role login, disabled accounts, and lock transitions were not exercised because suitable known credentials/fixtures were not provided. These scenarios describe required behavior, not verified passes. Console errors were present; successful page access was still confirmed.

## Independent starting state and fixture contract

EVERY scenario and EVERY parameterized variant begins with a new blank browser context with no cookies, local/session storage, authentication, or open OAuth windows. Run the seed and open login unless a scenario explicitly starts on the homepage. Restore server-side fixture state before each scenario: account enabled, unlocked, zero failed attempts, and only the stated role/TOTP configuration. Browser reset alone does not reset server-side counters. Use distinct accounts per parallel test and restore mutations afterward. No scenario depends on another test's login, failed-attempt count, or TOTP enrollment.

Provide controlled fixtures before execution:

- `U`: enabled ordinary user, known valid email/password, TOTP off, zero failures.
- `A`: enabled administrator, known valid credentials, TOTP off, zero failures.
- `D-U` and `D-A`: disabled user/admin with otherwise valid credentials.
- `T-U` and `T-A`: enabled unlocked user/admin with TOTP enabled; known enrolled secret and controlled/synchronized clock.
- `Z-U`: isolated TOTP user whose secret/clock fixture can produce a currently valid six-digit code beginning with zero.
- `U2`: separate enabled ordinary user for isolation testing.
- `G`: controlled Google account and configured test OAuth provider/approved sandbox; successful callback maps to an ordinary user.
- `N`: guaranteed unregistered, syntactically valid email. Use an incorrect password distinct from every fixture's correct password.

Resolve actual fixture values through the approved test data setup; do not invent credentials or infer missing capabilities from lack of data. If unavailable, mark affected scenarios BLOCKED with the missing dependency, not passed. A provider double may support deterministic app tests, but the real popup and successful provider integration still require an integration run; do not replace application credential/locking responses with stubs when verifying those acceptance criteria.

Record actual login/TOTP request responses using browser network tooling. Discover the actual endpoint rather than hard-coding an unverified API path. Attach response listeners before submitting. Do not assert unspecified status codes for invalid credentials or disabled accounts. AC4 explicitly requires HTTP 423 on an attempt made after three consecutive failures.

## Oracles, transition interpretation, and reporting

For this hash-routed application, role paths mean `#/account` for users and `#/admin/dashboard` for admins; verify the actual route and a role-appropriate page marker. A URL change alone is insufficient evidence of authentication. Use an authenticated identity/session check or authorized account request to confirm success; on rejection verify no usable authenticated session and no protected access.

The diagram allows correct credentials on attempt 1, attempt 2 after one failure, and attempt 3 after two failures. Incorrect credentials on attempt 3 transition the account to locked. The prose explicitly requires the NEXT attempt after those three failures to display "Account locked, too many failed attempts. Please contact the administrator." and return HTTP 423. Verify third-failure lock state and fourth-attempt UI/status; do not invent a mandated third-response status. The word "consecutively" is interpreted to mean a successful login resets the failure streak; scenario LOCK-04 checks that assumption.

Success means every stated expected outcome holds. Any unexpected authentication, wrong role destination, wrong specified message/status, missing required control, or incorrect lock transition fails that scenario. Missing fixtures/provider configuration yield BLOCKED, with evidence; observed requirement gaps yield FAILED. Supplemental scenarios explicitly identify expectations that go beyond the acceptance criteria and should not silently redefine them.

## Requirement traceability

| Requirement | Scenarios |
|---|---|
| AC1 | FORM-01, FORM-02 |
| AC2 | AUTH-01, AUTH-02, LOCK-01, TOTP-02 |
| AC3 | AUTH-03, AUTH-04 |
| AC4 + diagram | LOCK-01 through LOCK-06 |
| AC5 | LOCK-07 |
| AC6 | DISABLED-01, DISABLED-02 |
| AC7 | TOTP-01, TOTP-06 |
| AC8 | TOTP-02, TOTP-04 |
| AC9 | TOTP-03, TOTP-05 |
| AC10 | GOOGLE-01, GOOGLE-02 |
| Supplemental validation/navigation/resilience | FORM-03 through FORM-05, TOTP-07, GOOGLE-03, ROBUST-01 |

## Execution notes

Prioritize form presence, both successful roles, invalid credentials, three-failure boundary/HTTP 423, admin exemption, disabled rejection, TOTP, and Google success. Record browser/project, fixture identity alias (never passwords or TOTP secrets), route, visible message, relevant response status, and pass/fail/blocked evidence. Test plans do not constitute automated execution results.

## Test Scenarios

### 1. Login form and supplemental interaction

**Seed:** `tests/seed.spec.ts`

#### 1.1. FORM-01 — Open login from the homepage

**File:** `tests/userlogin/form-01.spec.ts`

**Steps:**
  1. Start from a fresh blank browser context. Reset/provision no account fixture according to the fixture contract; run tests/seed.spec.ts and navigate to http://localhost:4200/#/auth/login unless the first action below specifies the homepage.
    - expect: No authenticated session or prior scenario state is present; required fixture configuration is confirmed. If the fixture is unavailable, mark BLOCKED.
  2. Navigate to http://localhost:4200/#/ and activate the Sign in navigation link.
    - expect: The route becomes #/auth/login and the Login form is visible.
  3. Inspect the form against AC1 and the mockup.
    - expect: Email and password fields and a Login submit control are visible and usable.
    - expect: A button labeled "Sign in with Google" is shown. Its absence is an AC1 failure (it was absent during exploration).
    - expect: Both fields are empty in the fresh context; password is masked by default.
  4. Evaluate the scenario and clean up its isolated account/session state.
    - expect: Success: All required form controls are present on the login route.
    - expect: Failure: any stated expected outcome is absent or contradicted. Record the observed UI, route, and relevant response evidence; do not count missing dependencies as a pass.

#### 1.2. FORM-02 — Load the login route directly

**File:** `tests/userlogin/form-02.spec.ts`

**Steps:**
  1. Start from a fresh blank browser context. Reset/provision no account fixture according to the fixture contract; run tests/seed.spec.ts and navigate to http://localhost:4200/#/auth/login unless the first action below specifies the homepage.
    - expect: No authenticated session or prior scenario state is present; required fixture configuration is confirmed. If the fixture is unavailable, mark BLOCKED.
  2. Open http://localhost:4200/#/auth/login directly, then reload once.
    - expect: The login page renders on both visits without requiring prior navigation.
    - expect: Email, password, Login, and Sign in with Google controls remain available; the visitor remains unauthenticated.
  3. Evaluate the scenario and clean up its isolated account/session state.
    - expect: Success: Direct entry and reload preserve access to the required login form.
    - expect: Failure: any stated expected outcome is absent or contradicted. Record the observed UI, route, and relevant response evidence; do not count missing dependencies as a pass.

#### 1.3. FORM-03 — Reject incomplete and malformed credential submissions (supplemental)

**File:** `tests/userlogin/form-03.spec.ts`

**Steps:**
  1. Start from a fresh blank browser context. Reset/provision U; reset each variant independently according to the fixture contract; run tests/seed.spec.ts and navigate to http://localhost:4200/#/auth/login unless the first action below specifies the homepage.
    - expect: No authenticated session or prior scenario state is present; required fixture configuration is confirmed. If the fixture is unavailable, mark BLOCKED.
  2. For separate fresh variants submit: (a) both fields blank, (b) U email with blank password, (c) blank email with U password, and (d) malformed email 'not-an-email' with an incorrect password.
    - expect: No variant authenticates or opens a protected page. Required/format validation may block submission; if submitted, authentication is rejected. Exact client validation wording is not specified.
  3. Correct the fields to U's valid credentials and submit.
    - expect: The form remains usable and U can authenticate to #/account; isolate/reset counters before the correction if rejected submissions have reached a lock threshold.
  4. Evaluate the scenario and clean up its isolated account/session state.
    - expect: Success: Incomplete or malformed input never authenticates, and correction remains possible. Treat field-specific validation wording as supplemental.
    - expect: Failure: any stated expected outcome is absent or contradicted. Record the observed UI, route, and relevant response evidence; do not count missing dependencies as a pass.

#### 1.4. FORM-04 — Toggle password visibility without changing its value (supplemental)

**File:** `tests/userlogin/form-04.spec.ts`

**Steps:**
  1. Start from a fresh blank browser context. Reset/provision no account fixture according to the fixture contract; run tests/seed.spec.ts and navigate to http://localhost:4200/#/auth/login unless the first action below specifies the homepage.
    - expect: No authenticated session or prior scenario state is present; required fixture configuration is confirmed. If the fixture is unavailable, mark BLOCKED.
  2. Enter a non-secret test password and activate the visibility control once.
    - expect: The same entered characters become visible and are not altered.
  3. Activate the visibility control again.
    - expect: The password is masked again with the value preserved; toggling alone does not submit or authenticate.
  4. Evaluate the scenario and clean up its isolated account/session state.
    - expect: Success: The observed visibility control changes masking only.
    - expect: Failure: any stated expected outcome is absent or contradicted. Record the observed UI, route, and relevant response evidence; do not count missing dependencies as a pass.

#### 1.5. FORM-05 — Follow registration and recovery links independently (supplemental)

**File:** `tests/userlogin/form-05.spec.ts`

**Steps:**
  1. Start from a fresh blank browser context. Reset/provision no account fixture; fresh context for each variant according to the fixture contract; run tests/seed.spec.ts and navigate to http://localhost:4200/#/auth/login unless the first action below specifies the homepage.
    - expect: No authenticated session or prior scenario state is present; required fixture configuration is confirmed. If the fixture is unavailable, mark BLOCKED.
  2. In variant A activate Register your account. In a separate fresh variant activate Forgot your Password?.
    - expect: Variant A opens #/auth/register.
    - expect: Variant B opens #/auth/forgot-password; neither navigation authenticates the visitor.
  3. Evaluate the scenario and clean up its isolated account/session state.
    - expect: Success: Both observed login-assistance links reach their respective routes.
    - expect: Failure: any stated expected outcome is absent or contradicted. Record the observed UI, route, and relevant response evidence; do not count missing dependencies as a pass.

### 2. Credentials and role-based authentication

**Seed:** `tests/seed.spec.ts`

#### 2.1. AUTH-01 — Authenticate an ordinary user

**File:** `tests/userlogin/auth-01.spec.ts`

**Steps:**
  1. Start from a fresh blank browser context. Reset/provision U according to the fixture contract; run tests/seed.spec.ts and navigate to http://localhost:4200/#/auth/login unless the first action below specifies the homepage.
    - expect: No authenticated session or prior scenario state is present; required fixture configuration is confirmed. If the fixture is unavailable, mark BLOCKED.
  2. Fill U's valid email and password, then click Login.
    - expect: U is fully authenticated and redirected to #/account.
    - expect: An account-page marker and authenticated identity belong to U; the admin dashboard is not the destination.
  3. Reload the account page and check authenticated identity again.
    - expect: U can still access the authenticated account view within the same session.
  4. Evaluate the scenario and clean up its isolated account/session state.
    - expect: Success: Valid ordinary-user credentials produce the required authenticated user destination.
    - expect: Failure: any stated expected outcome is absent or contradicted. Record the observed UI, route, and relevant response evidence; do not count missing dependencies as a pass.

#### 2.2. AUTH-02 — Authenticate an administrator

**File:** `tests/userlogin/auth-02.spec.ts`

**Steps:**
  1. Start from a fresh blank browser context. Reset/provision A according to the fixture contract; run tests/seed.spec.ts and navigate to http://localhost:4200/#/auth/login unless the first action below specifies the homepage.
    - expect: No authenticated session or prior scenario state is present; required fixture configuration is confirmed. If the fixture is unavailable, mark BLOCKED.
  2. Fill A's valid email and password, then click Login.
    - expect: A is fully authenticated and redirected to #/admin/dashboard.
    - expect: The admin dashboard renders and the authenticated identity/role is A.
  3. Evaluate the scenario and clean up its isolated account/session state.
    - expect: Success: Valid administrator credentials produce the required admin destination.
    - expect: Failure: any stated expected outcome is absent or contradicted. Record the observed UI, route, and relevant response evidence; do not count missing dependencies as a pass.

#### 2.3. AUTH-03 — Reject a known user's incorrect password

**File:** `tests/userlogin/auth-03.spec.ts`

**Steps:**
  1. Start from a fresh blank browser context. Reset/provision U according to the fixture contract; run tests/seed.spec.ts and navigate to http://localhost:4200/#/auth/login unless the first action below specifies the homepage.
    - expect: No authenticated session or prior scenario state is present; required fixture configuration is confirmed. If the fixture is unavailable, mark BLOCKED.
  2. Submit U's correct email with one deliberately incorrect password.
    - expect: The exact error "Invalid email or password" is visible.
    - expect: The visitor remains on login, has no usable authenticated session, and cannot access protected account content.
  3. Evaluate the scenario and clean up its isolated account/session state.
    - expect: Success: A wrong password is rejected with the exact AC3 message.
    - expect: Failure: any stated expected outcome is absent or contradicted. Record the observed UI, route, and relevant response evidence; do not count missing dependencies as a pass.

#### 2.4. AUTH-04 — Reject an unregistered email with the same credential error

**File:** `tests/userlogin/auth-04.spec.ts`

**Steps:**
  1. Start from a fresh blank browser context. Reset/provision N according to the fixture contract; run tests/seed.spec.ts and navigate to http://localhost:4200/#/auth/login unless the first action below specifies the homepage.
    - expect: No authenticated session or prior scenario state is present; required fixture configuration is confirmed. If the fixture is unavailable, mark BLOCKED.
  2. Submit guaranteed-unregistered N with a nonempty password.
    - expect: The exact error "Invalid email or password" is visible.
    - expect: No authenticated identity, account redirect, or protected access is granted.
  3. Evaluate the scenario and clean up its isolated account/session state.
    - expect: Success: An unregistered identity is rejected using the required credential error.
    - expect: Failure: any stated expected outcome is absent or contradicted. Record the observed UI, route, and relevant response evidence; do not count missing dependencies as a pass.

### 3. Account locking and normative state transitions

**Seed:** `tests/seed.spec.ts`

#### 3.1. LOCK-01 — Allow success at each pre-lock attempt boundary

**File:** `tests/userlogin/lock-01.spec.ts`

**Steps:**
  1. Start from a fresh blank browser context. Reset/provision U; independent reset for each parameter k = 0, 1, 2 according to the fixture contract; run tests/seed.spec.ts and navigate to http://localhost:4200/#/auth/login unless the first action below specifies the homepage.
    - expect: No authenticated session or prior scenario state is present; required fixture configuration is confirmed. If the fixture is unavailable, mark BLOCKED.
  2. For each fresh variant, submit U's email with an incorrect password exactly k times, waiting for each response before the next submit.
    - expect: Every failed submission is rejected with "Invalid email or password"; U has k consecutive failures and is not yet locked.
  3. Next submit U's valid credentials.
    - expect: Authentication succeeds to #/account on attempt 1 for k=0, attempt 2 for k=1, or attempt 3 for k=2, matching all three successful diagram transitions.
  4. Evaluate the scenario and clean up its isolated account/session state.
    - expect: Success: Correct credentials succeed before a third consecutive incorrect attempt.
    - expect: Failure: any stated expected outcome is absent or contradicted. Record the observed UI, route, and relevant response evidence; do not count missing dependencies as a pass.

#### 3.2. LOCK-02 — Lock after three consecutive failures and reject a fourth incorrect attempt

**File:** `tests/userlogin/lock-02.spec.ts`

**Steps:**
  1. Start from a fresh blank browser context. Reset/provision U according to the fixture contract; run tests/seed.spec.ts and navigate to http://localhost:4200/#/auth/login unless the first action below specifies the homepage.
    - expect: No authenticated session or prior scenario state is present; required fixture configuration is confirmed. If the fixture is unavailable, mark BLOCKED.
  2. Capture the login responses; submit U's email with an incorrect password three separate times, waiting between responses.
    - expect: Attempts 1 and 2 display "Invalid email or password" and do not authenticate.
    - expect: The third incorrect attempt transitions U to locked according to the diagram. Inspect fixture/account state if an approved observable exists; otherwise subsequent rejection is black-box evidence. The third response's precise status is not prescribed.
  3. Make a fourth attempt with the same incorrect password and inspect its API response.
    - expect: The exact error "Account locked, too many failed attempts. Please contact the administrator." is displayed.
    - expect: The fourth attempt's API response is HTTP 423; U remains unauthenticated.
  4. Evaluate the scenario and clean up its isolated account/session state.
    - expect: Success: The third failure locks U and the next failed login returns the exact locked message and HTTP 423.
    - expect: Failure: any stated expected outcome is absent or contradicted. Record the observed UI, route, and relevant response evidence; do not count missing dependencies as a pass.

#### 3.3. LOCK-03 — Reject correct credentials once the account has been locked

**File:** `tests/userlogin/lock-03.spec.ts`

**Steps:**
  1. Start from a fresh blank browser context. Reset/provision U according to the fixture contract; run tests/seed.spec.ts and navigate to http://localhost:4200/#/auth/login unless the first action below specifies the homepage.
    - expect: No authenticated session or prior scenario state is present; required fixture configuration is confirmed. If the fixture is unavailable, mark BLOCKED.
  2. Within this scenario submit three incorrect passwords for U, waiting after each response.
    - expect: U has reached the diagram's locked state without authenticating.
  3. On the fourth attempt submit U's correct password and capture the response.
    - expect: The exact error "Account locked, too many failed attempts. Please contact the administrator." is displayed.
    - expect: HTTP 423 is returned and no authenticated user session or account access is granted.
  4. Evaluate the scenario and clean up its isolated account/session state.
    - expect: Success: Correct credentials cannot bypass an existing lock.
    - expect: Failure: any stated expected outcome is absent or contradicted. Record the observed UI, route, and relevant response evidence; do not count missing dependencies as a pass.

#### 3.4. LOCK-04 — Reset the consecutive-failure streak after successful login

**File:** `tests/userlogin/lock-04.spec.ts`

**Steps:**
  1. Start from a fresh blank browser context. Reset/provision U according to the fixture contract; run tests/seed.spec.ts and navigate to http://localhost:4200/#/auth/login unless the first action below specifies the homepage.
    - expect: No authenticated session or prior scenario state is present; required fixture configuration is confirmed. If the fixture is unavailable, mark BLOCKED.
  2. Submit two incorrect passwords, then U's correct password.
    - expect: The valid third attempt succeeds to #/account.
  3. End that session, start a new blank context without resetting U's server-side failure state, and submit one incorrect password.
    - expect: The failure starts a new streak and shows "Invalid email or password", rather than a locked-account error.
  4. Submit U's correct password.
    - expect: Login succeeds to #/account, consistent with failures being consecutive rather than cumulative across successes.
  5. Evaluate the scenario and clean up its isolated account/session state.
    - expect: Success: Successful authentication clears the prior failure streak (documented interpretation of 'consecutively').
    - expect: Failure: any stated expected outcome is absent or contradicted. Record the observed UI, route, and relevant response evidence; do not count missing dependencies as a pass.

#### 3.5. LOCK-05 — Retain a server-side lock across a blank browser context

**File:** `tests/userlogin/lock-05.spec.ts`

**Steps:**
  1. Start from a fresh blank browser context. Reset/provision U according to the fixture contract; run tests/seed.spec.ts and navigate to http://localhost:4200/#/auth/login unless the first action below specifies the homepage.
    - expect: No authenticated session or prior scenario state is present; required fixture configuration is confirmed. If the fixture is unavailable, mark BLOCKED.
  2. Within this scenario produce three incorrect attempts for U.
    - expect: U is locked.
  3. Close the browser context and open a new blank context on the login page without resetting U's server-side state.
    - expect: No client session remains; U's account remains locked.
  4. Submit U's valid credentials and capture the response.
    - expect: The exact locked-account message is displayed and HTTP 423 is returned.
    - expect: Clearing browser state does not authenticate or unlock U.
  5. Evaluate the scenario and clean up its isolated account/session state.
    - expect: Success: The locked account remains rejected in a new client context.
    - expect: Failure: any stated expected outcome is absent or contradicted. Record the observed UI, route, and relevant response evidence; do not count missing dependencies as a pass.

#### 3.6. LOCK-06 — Isolate account failure counters

**File:** `tests/userlogin/lock-06.spec.ts`

**Steps:**
  1. Start from a fresh blank browser context. Reset/provision U and U2; both independently reset according to the fixture contract; run tests/seed.spec.ts and navigate to http://localhost:4200/#/auth/login unless the first action below specifies the homepage.
    - expect: No authenticated session or prior scenario state is present; required fixture configuration is confirmed. If the fixture is unavailable, mark BLOCKED.
  2. Submit two incorrect passwords for U; then one incorrect password for U2.
    - expect: Each submitted incorrect credential pair is rejected; no account is authenticated.
  3. Submit U2's valid credentials in a fresh context without changing server counters.
    - expect: U2 succeeds to #/account; U's failures did not lock U2.
  4. In another blank context submit a third incorrect password for U, then try U's valid credentials.
    - expect: U is locked by its own third failure; the next attempt shows the exact locked message and HTTP 423.
  5. Evaluate the scenario and clean up its isolated account/session state.
    - expect: Success: Consecutive failure counts and locking are associated with the correct account.
    - expect: Failure: any stated expected outcome is absent or contradicted. Record the observed UI, route, and relevant response evidence; do not count missing dependencies as a pass.

#### 3.7. LOCK-07 — Keep enabled administrator accounts exempt from locking

**File:** `tests/userlogin/lock-07.spec.ts`

**Steps:**
  1. Start from a fresh blank browser context. Reset/provision A according to the fixture contract; run tests/seed.spec.ts and navigate to http://localhost:4200/#/auth/login unless the first action below specifies the homepage.
    - expect: No authenticated session or prior scenario state is present; required fixture configuration is confirmed. If the fixture is unavailable, mark BLOCKED.
  2. Submit A's email with an incorrect password five consecutive times, waiting for every response.
    - expect: Every failure is rejected with "Invalid email or password".
    - expect: No attempt returns HTTP 423 or the account-locked message; A is never marked locked.
  3. Submit A's valid credentials.
    - expect: A authenticates and reaches #/admin/dashboard despite the failure streak.
  4. Evaluate the scenario and clean up its isolated account/session state.
    - expect: Success: Administrator failure handling crosses the ordinary-user threshold without locking.
    - expect: Failure: any stated expected outcome is absent or contradicted. Record the observed UI, route, and relevant response evidence; do not count missing dependencies as a pass.

### 4. Disabled accounts

**Seed:** `tests/seed.spec.ts`

#### 4.1. DISABLED-01 — Reject a disabled ordinary user with valid credentials

**File:** `tests/userlogin/disabled-01.spec.ts`

**Steps:**
  1. Start from a fresh blank browser context. Reset/provision D-U according to the fixture contract; run tests/seed.spec.ts and navigate to http://localhost:4200/#/auth/login unless the first action below specifies the homepage.
    - expect: No authenticated session or prior scenario state is present; required fixture configuration is confirmed. If the fixture is unavailable, mark BLOCKED.
  2. Submit D-U's otherwise valid credentials.
    - expect: The exact error "Account disabled." is visible.
    - expect: No authenticated session or #/account access is granted.
  3. Evaluate the scenario and clean up its isolated account/session state.
    - expect: Success: A disabled user cannot authenticate with a correct password.
    - expect: Failure: any stated expected outcome is absent or contradicted. Record the observed UI, route, and relevant response evidence; do not count missing dependencies as a pass.

#### 4.2. DISABLED-02 — Reject a disabled administrator despite the lock exemption

**File:** `tests/userlogin/disabled-02.spec.ts`

**Steps:**
  1. Start from a fresh blank browser context. Reset/provision D-A according to the fixture contract; run tests/seed.spec.ts and navigate to http://localhost:4200/#/auth/login unless the first action below specifies the homepage.
    - expect: No authenticated session or prior scenario state is present; required fixture configuration is confirmed. If the fixture is unavailable, mark BLOCKED.
  2. Submit D-A's valid credentials.
    - expect: The exact error "Account disabled." is visible.
    - expect: No authenticated admin session or dashboard access is granted; locking exemption does not imply disabled-account exemption.
  3. Evaluate the scenario and clean up its isolated account/session state.
    - expect: Success: Disabled-account rejection also applies to administrators.
    - expect: Failure: any stated expected outcome is absent or contradicted. Record the observed UI, route, and relevant response evidence; do not count missing dependencies as a pass.

### 5. Two-factor authentication

**Seed:** `tests/seed.spec.ts`

#### 5.1. TOTP-01 — Show a six-digit challenge after valid primary credentials

**File:** `tests/userlogin/totp-01.spec.ts`

**Steps:**
  1. Start from a fresh blank browser context. Reset/provision T-U according to the fixture contract; run tests/seed.spec.ts and navigate to http://localhost:4200/#/auth/login unless the first action below specifies the homepage.
    - expect: No authenticated session or prior scenario state is present; required fixture configuration is confirmed. If the fixture is unavailable, mark BLOCKED.
  2. Submit T-U's valid email and password.
    - expect: A TOTP input requesting a six-digit code is displayed.
    - expect: The visitor is not yet fully authenticated and has not reached the authenticated account view.
  3. Before supplying a code, attempt protected account access in the same context; return to the challenge as needed.
    - expect: Protected account data remains inaccessible before TOTP completion. Do not confuse a temporary challenge token with full authentication.
  4. Evaluate the scenario and clean up its isolated account/session state.
    - expect: Success: Valid primary credentials lead to the six-digit challenge without premature authentication.
    - expect: Failure: any stated expected outcome is absent or contradicted. Record the observed UI, route, and relevant response evidence; do not count missing dependencies as a pass.

#### 5.2. TOTP-02 — Complete TOTP for both required role destinations

**File:** `tests/userlogin/totp-02.spec.ts`

**Steps:**
  1. Start from a fresh blank browser context. Reset/provision T-U and T-A; separate fresh variants according to the fixture contract; run tests/seed.spec.ts and navigate to http://localhost:4200/#/auth/login unless the first action below specifies the homepage.
    - expect: No authenticated session or prior scenario state is present; required fixture configuration is confirmed. If the fixture is unavailable, mark BLOCKED.
  2. For each fixture, submit valid primary credentials.
    - expect: The six-digit TOTP challenge appears.
  3. Generate the fixture's currently valid code using its enrolled secret and synchronized clock; enter exactly six digits and submit.
    - expect: The identity is fully authenticated only after valid TOTP verification.
    - expect: T-U reaches #/account and T-A reaches #/admin/dashboard with the corresponding page marker and authenticated identity.
  4. Evaluate the scenario and clean up its isolated account/session state.
    - expect: Success: Valid TOTP completes authentication and respects each role's destination.
    - expect: Failure: any stated expected outcome is absent or contradicted. Record the observed UI, route, and relevant response evidence; do not count missing dependencies as a pass.

#### 5.3. TOTP-03 — Reject an incorrect six-digit TOTP code

**File:** `tests/userlogin/totp-03.spec.ts`

**Steps:**
  1. Start from a fresh blank browser context. Reset/provision T-U according to the fixture contract; run tests/seed.spec.ts and navigate to http://localhost:4200/#/auth/login unless the first action below specifies the homepage.
    - expect: No authenticated session or prior scenario state is present; required fixture configuration is confirmed. If the fixture is unavailable, mark BLOCKED.
  2. Submit valid primary credentials and obtain the challenge.
    - expect: The TOTP form appears without full authentication.
  3. Choose a six-digit code verified not to match any accepted code for the controlled time window; submit it.
    - expect: The exact error "Invalid TOTP" is displayed.
    - expect: No fully authenticated session or protected account access is granted.
  4. Evaluate the scenario and clean up its isolated account/session state.
    - expect: Success: An incorrect six-digit code produces the exact AC9 error without authenticating.
    - expect: Failure: any stated expected outcome is absent or contradicted. Record the observed UI, route, and relevant response evidence; do not count missing dependencies as a pass.

#### 5.4. TOTP-04 — Accept a valid TOTP code with a leading zero

**File:** `tests/userlogin/totp-04.spec.ts`

**Steps:**
  1. Start from a fresh blank browser context. Reset/provision Z-U according to the fixture contract; run tests/seed.spec.ts and navigate to http://localhost:4200/#/auth/login unless the first action below specifies the homepage.
    - expect: No authenticated session or prior scenario state is present; required fixture configuration is confirmed. If the fixture is unavailable, mark BLOCKED.
  2. Submit Z-U's valid primary credentials at its controlled test time.
    - expect: The TOTP challenge appears.
  3. Generate and submit the fixture's valid six-character code beginning with 0, preserving all digits.
    - expect: The leading zero is retained; the input is not numerically truncated.
    - expect: Z-U becomes authenticated and reaches #/account.
  4. Evaluate the scenario and clean up its isolated account/session state.
    - expect: Success: All six digits, including a leading zero, are accepted for a valid code.
    - expect: Failure: any stated expected outcome is absent or contradicted. Record the observed UI, route, and relevant response evidence; do not count missing dependencies as a pass.

#### 5.5. TOTP-05 — Recover from an invalid code using a valid code

**File:** `tests/userlogin/totp-05.spec.ts`

**Steps:**
  1. Start from a fresh blank browser context. Reset/provision T-U according to the fixture contract; run tests/seed.spec.ts and navigate to http://localhost:4200/#/auth/login unless the first action below specifies the homepage.
    - expect: No authenticated session or prior scenario state is present; required fixture configuration is confirmed. If the fixture is unavailable, mark BLOCKED.
  2. Obtain the challenge after valid credentials and submit one known incorrect six-digit code.
    - expect: The exact error "Invalid TOTP" appears; no full authentication is granted.
  3. Replace it with a currently valid code from T-U's secret and submit.
    - expect: The code is accepted, the prior error no longer blocks the flow, and T-U is fully authenticated at #/account.
  4. Evaluate the scenario and clean up its isolated account/session state.
    - expect: Success: A correct subsequent TOTP code completes the same login journey.
    - expect: Failure: any stated expected outcome is absent or contradicted. Record the observed UI, route, and relevant response evidence; do not count missing dependencies as a pass.

#### 5.6. TOTP-06 — Keep the TOTP challenge behind valid primary credentials

**File:** `tests/userlogin/totp-06.spec.ts`

**Steps:**
  1. Start from a fresh blank browser context. Reset/provision T-U and U according to the fixture contract; run tests/seed.spec.ts and navigate to http://localhost:4200/#/auth/login unless the first action below specifies the homepage.
    - expect: No authenticated session or prior scenario state is present; required fixture configuration is confirmed. If the fixture is unavailable, mark BLOCKED.
  2. Submit T-U's correct email with an incorrect password.
    - expect: The exact error "Invalid email or password" is displayed.
    - expect: No TOTP challenge or full authenticated session is granted.
  3. In a separate fresh variant, submit U's valid credentials with TOTP disabled.
    - expect: U authenticates directly to #/account without an unnecessary TOTP challenge.
  4. Evaluate the scenario and clean up its isolated account/session state.
    - expect: Success: TOTP is prompted only after valid primary credentials for a TOTP-enabled account.
    - expect: Failure: any stated expected outcome is absent or contradicted. Record the observed UI, route, and relevant response evidence; do not count missing dependencies as a pass.

#### 5.7. TOTP-07 — Exercise TOTP format and expired-code boundaries (supplemental)

**File:** `tests/userlogin/totp-07.spec.ts`

**Steps:**
  1. Start from a fresh blank browser context. Reset/provision T-U; independent fixture/context reset per variant according to the fixture contract; run tests/seed.spec.ts and navigate to http://localhost:4200/#/auth/login unless the first action below specifies the homepage.
    - expect: No authenticated session or prior scenario state is present; required fixture configuration is confirmed. If the fixture is unavailable, mark BLOCKED.
  2. Obtain the challenge, then separately try: blank input, 5 digits, 7 digits, alphabetic characters, and a code outside the configured accepted time window.
    - expect: No malformed/expired variant grants full authentication. If submitted to verification as an incorrect code, "Invalid TOTP" is displayed; client validation may prevent malformed submission.
  3. Record accepted window and format validation behavior.
    - expect: Exact validation copy, time step, drift tolerance, and rate limits are not specified; record configuration and confirm these supplemental expectations with product requirements rather than inventing limits.
  4. Evaluate the scenario and clean up its isolated account/session state.
    - expect: Success: Malformed or expired codes do not authenticate; unspecified policy is explicitly recorded.
    - expect: Failure: any stated expected outcome is absent or contradicted. Record the observed UI, route, and relevant response evidence; do not count missing dependencies as a pass.

### 6. Google social login

**Seed:** `tests/seed.spec.ts`

#### 6.1. GOOGLE-01 — Open the required Google authentication popup

**File:** `tests/userlogin/google-01.spec.ts`

**Steps:**
  1. Start from a fresh blank browser context. Reset/provision configured Google test integration; no existing provider session according to the fixture contract; run tests/seed.spec.ts and navigate to http://localhost:4200/#/auth/login unless the first action below specifies the homepage.
    - expect: No authenticated session or prior scenario state is present; required fixture configuration is confirmed. If the fixture is unavailable, mark BLOCKED.
  2. Find Sign in with Google and attach a popup listener before clicking it.
    - expect: The button is visible per AC1. If absent, record a failure and do not invent an alternative login control.
  3. Click once and inspect the new popup.
    - expect: A separate Google authentication popup opens with requested content-window dimensions 500×400 CSS pixels; inspect window.innerWidth/innerHeight in a controlled browser, allowing for browser chrome separately.
    - expect: The popup targets the configured trusted Google authorization flow; opening it alone does not authenticate the app.
  4. Evaluate the scenario and clean up its isolated account/session state.
    - expect: Success: The required button opens a 500×400 authentication popup.
    - expect: Failure: any stated expected outcome is absent or contradicted. Record the observed UI, route, and relevant response evidence; do not count missing dependencies as a pass.

#### 6.2. GOOGLE-02 — Authenticate successfully through Google

**File:** `tests/userlogin/google-02.spec.ts`

**Steps:**
  1. Start from a fresh blank browser context. Reset/provision G and configured provider; no existing app or provider session according to the fixture contract; run tests/seed.spec.ts and navigate to http://localhost:4200/#/auth/login unless the first action below specifies the homepage.
    - expect: No authenticated session or prior scenario state is present; required fixture configuration is confirmed. If the fixture is unavailable, mark BLOCKED.
  2. Open the popup using Sign in with Google.
    - expect: The Google authentication popup appears.
  3. Complete Google authentication and consent using G in the approved test environment, then allow the success callback to reach the app.
    - expect: The app obtains an authenticated identity for G and redirects to #/account.
    - expect: The account view renders and is accessible as G; no password/TOTP bypass is inferred from a URL change alone.
  4. Evaluate the scenario and clean up its isolated account/session state.
    - expect: Success: Successful Google authentication logs the user into the account destination.
    - expect: Failure: any stated expected outcome is absent or contradicted. Record the observed UI, route, and relevant response evidence; do not count missing dependencies as a pass.

#### 6.3. GOOGLE-03 — Cancel or fail Google authentication without logging in (supplemental)

**File:** `tests/userlogin/google-03.spec.ts`

**Steps:**
  1. Start from a fresh blank browser context. Reset/provision configured Google integration; independent fresh variant for cancellation and provider error according to the fixture contract; run tests/seed.spec.ts and navigate to http://localhost:4200/#/auth/login unless the first action below specifies the homepage.
    - expect: No authenticated session or prior scenario state is present; required fixture configuration is confirmed. If the fixture is unavailable, mark BLOCKED.
  2. Open Google login, then in separate fresh variants (a) close/cancel the popup, and (b) trigger a controlled provider denial/error callback.
    - expect: Neither variant authenticates the visitor or opens protected account data. The app remains recoverable; exact error wording is not specified.
  3. Retry the Google control after cancellation/error.
    - expect: A new authentication attempt can be initiated without stale-popup or in-progress state blocking the user.
  4. Evaluate the scenario and clean up its isolated account/session state.
    - expect: Success: Cancellation/provider denial leave the visitor unauthenticated and allow retry.
    - expect: Failure: any stated expected outcome is absent or contradicted. Record the observed UI, route, and relevant response evidence; do not count missing dependencies as a pass.

### 7. Supplemental login resilience

**Seed:** `tests/seed.spec.ts`

#### 7.1. ROBUST-01 — Recover from a login transport failure without false authentication

**File:** `tests/userlogin/robust-01.spec.ts`

**Steps:**
  1. Start from a fresh blank browser context. Reset/provision U; browser-controlled one-request network failure according to the fixture contract; run tests/seed.spec.ts and navigate to http://localhost:4200/#/auth/login unless the first action below specifies the homepage.
    - expect: No authenticated session or prior scenario state is present; required fixture configuration is confirmed. If the fixture is unavailable, mark BLOCKED.
  2. Set up a one-shot transport failure for the actual login request, enter U's valid credentials, and click Login.
    - expect: The app does not claim authentication or render authorized account data; the user is not left in an unrecoverable loading state. Exact failure message is not specified.
  3. Restore normal networking and submit U's valid credentials again.
    - expect: U authenticates and reaches #/account; a transport error did not create a spurious account lock.
  4. Evaluate the scenario and clean up its isolated account/session state.
    - expect: Success: A transient transport failure does not authenticate and normal login remains recoverable.
    - expect: Failure: any stated expected outcome is absent or contradicted. Record the observed UI, route, and relevant response evidence; do not count missing dependencies as a pass.
