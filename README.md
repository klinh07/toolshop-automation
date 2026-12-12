# AI-Assisted Playwright Automation Framework

An end-to-end test automation framework built from scratch using Playwright, TypeScript, and AI testing agents.

## 1. Project Overview

This project focuses on building a Playwright automation framework with the support of AI agents.

Instead of using AI agents to generate standalone test scripts, the goal is to build a structured framework with reusable components and clear coding standards that AI agents can follow.

The project starts with an AI-only experiment, followed by framework setup, Page Object Model, test data management, fixtures, AI agent guidelines, and CI/CD integration.

## 2. Project Objectives

- Build a Playwright automation framework from scratch.
- Understand the capabilities and limitations of AI testing agents.
- Build reusable and maintainable automation components.
- Improve the quality and consistency of AI-generated test scripts.
- Define a testing workflow that combines AI agents and human QA review.
- Integrate automated tests into a CI/CD pipeline.
- Compare AI-generated tests before and after introducing the framework.

## 3. Application Under Test

**Toolshop – Practice Software Testing**

Toolshop is an e-commerce application with common business workflows for software testing practice.

The initial testing scope includes:

- Shopping Cart
- User Login
- Account Locking
- OTP Authentication

## 4. Environment Preparation

The Toolshop application is hosted locally using Docker to provide a controlled test environment.

### Environment setup

- Set up the application and its dependencies using Docker Compose.
- Configure the local frontend, backend API, and database.
- Verify that the application is accessible locally.
- Remove built-in bug hints and the Bug Hunting Guide from the application interface.

### Why remove bug hints?

The original application includes hints about known bugs.

These hints were removed to avoid giving AI agents and QA engineers predefined answers during testing.

The purpose is to identify defects based on requirements, test design, and actual application behavior.

## 5. Technology Stack

| Category                  | Technology                            |
| ------------------------- | ------------------------------------- |
| Programming Language      | TypeScript                            |
| Test Automation           | Playwright                            |
| AI Testing Agents         | Playwright Planner, Generator, Healer |
| Browser Interaction       | Playwright MCP                        |
| AI Development Assistant  | Codex, GitHub Copilot                 |
| Environment               | Docker, Docker Compose                |
| Code Quality              | ESLint, Prettier                      |
| Environment Configuration | dotenv                                |
| Version Control           | Git, GitHub                           |
| CI/CD                     | GitHub Actions                        |
| Test Reporting            | Playwright HTML Reporter              |

## 6. Development Roadmap

| Phase | Description                 | Status      |
| ----- | --------------------------- | ----------- |
| 0     | AI-only Baseline Experiment | Completed   |
| 1     | Foundation                  | Completed   |
| 2     | Page Object Model           | In Progress |
| 3     | API & Test Data Management  | Planned     |
| 4     | Custom Fixtures & Utilities | Planned     |
| 5     | AI Agent Guidelines         | Planned     |
| 6     | Test Generation & QA Review | Planned     |
| 7     | Reporting & CI/CD           | Planned     |
| 8     | Comparative Evaluation      | Planned     |

## 7. Implementation Journey

### Phase 0 — AI-only Baseline Experiment

**Objective**

Understand what Playwright AI agents can do without an existing custom automation framework.

**Approach**

Three Playwright AI agents were used to generate and fix automated tests:

- **Planner:** Explores the application and generates test plans based on requirements.
- **Generator:** Generates Playwright test scripts based on the test plans.
- **Healer:** Investigates failed tests and attempts to fix automation issues.

The experiment focused on the Shopping Cart and User Login features.

**Initial Observations**

The AI agents were able to generate test plans and test scripts. However, many tests encountered blockers or could not run successfully.

The results showed that generating test scripts alone was not enough. The project still needed a proper framework structure, reusable components, consistent coding standards, and test data management.

**Decision**

Instead of continuing to generate standalone test scripts, I decided to build a complete Playwright automation framework that AI agents could work with.

The baseline test scripts and execution reports are kept for later comparison.

### Phase 1 — Foundation

**Objective**

Set up the basic configuration and development standards for the automation framework.

**Implementation**

- Initialize the Playwright project with TypeScript.
- Configure Playwright test execution.
- Set up environment configuration using dotenv.
- Set up ESLint for code quality checks.
- Set up Prettier for code formatting.
- Configure TypeScript type checking.
- Add npm scripts for test execution, debugging, reporting, and code quality checks.
- Set up Git and configure ignored files.
- Create the initial project directory structure.

**Validation**

The following checks passed:

- ESLint
- Prettier format check
- TypeScript type checking

**Outcome**

The basic project configuration is ready. Developers and AI agents can follow the same development standards when adding new automation components and test scripts.

### Phase 2 — Page Object Model & Reusable Components

**Objective**

Build reusable Page Objects and components to separate UI interactions from test scenarios and reduce duplicated code.

**Implementation**

#### Page Object Model

- Organize Page Objects by application features.
- Define locators and UI interactions inside Page Objects.
- Create reusable methods for common business actions.
- Review requirements and actual application behavior before creating Page Objects.
- Write example tests to verify that the Page Objects work correctly.

#### Reusable Components

Some UI elements are shared across multiple pages. Instead of defining the same locators and methods in different Page Objects, these elements are handled by separate Component Objects.

| Component          | Responsibility                                                                         |
| ------------------ | -------------------------------------------------------------------------------------- |
| HeaderComponent    | Handle navigation, shopping cart access, cart count, and responsive mobile navigation. |
| LoginFormComponent | Handle shared login form interactions.                                                 |
| ToastComponent     | Handle toast notifications, message validation, and notification disappearance.        |

Page Objects and test scripts can reuse these components when needed.

**Design Decisions**

- Separate page-specific interactions from shared UI interactions.
- Keep locators and interaction logic in one place.
- Handle desktop and mobile navigation through the same component.
- Reuse the login form across different login workflows.
- Centralize toast notification handling instead of repeating the same logic in multiple tests.
- Use existing Page Objects and components instead of writing duplicated UI interactions in test scripts.

**Validation**

Architecture tests were created to verify that Page Objects and reusable components work correctly before using them in business test scenarios.

The validation covers:

- Shopping Cart interactions.
- Login form interactions.
- Header navigation.
- Responsive mobile navigation.
- Shopping cart access and cart count.
- Toast notification handling.

Execution results:

| Metric           | Result   |
| ---------------- | -------- |
| Browser          | Chromium |
| Parallel Workers | 4        |
| Total Tests      | 16       |
| Passed           | 16       |
| Failed           | 0        |
| Pass Rate        | 100%     |

**Current Progress**

Page Objects and reusable Component Objects have been implemented and validated.

The next step is to introduce custom fixtures to manage Page Object and component initialization.

**Outcome**

- Reduce duplicated locators and UI interaction logic.
- Make test scripts easier to read and maintain.
- Allow shared UI components to be maintained independently.
- Support both desktop and mobile navigation.
- Provide reusable methods for AI-generated test scripts.
- Reduce the need for AI agents to generate the same UI interactions repeatedly.

### Phase 3 — API & Test Data Management

Planned.

### Phase 4 — Custom Fixtures & Utilities

Planned.

### Phase 5 — AI Agent Guidelines

Planned.

### Phase 6 — Test Generation & QA Review

Planned.

### Phase 7 — Reporting & CI/CD

Planned.

### Phase 8 — Comparative Evaluation

Planned.

---

**Project Status:** Under active development.
