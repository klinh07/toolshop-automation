# AI-Assisted Playwright Automation Framework

An end-to-end test automation framework built from scratch using Playwright, TypeScript, and AI testing agents.

## Project Overview

This project aims to build an end-to-end automation framework from scratch using Playwright and TypeScript, while exploring how AI agents and QA engineering practices can work together to improve test quality, stability, and maintainability.

## Project Objectives

- Build a Playwright automation framework from scratch.
- Explore the use of AI agents in test automation.
- Develop reusable and maintainable framework components.
- Improve test quality through human QA review.
- Integrate automated tests into a CI/CD pipeline.

## Application Under Test

**Toolshop – Practice Software Testing**

An e-commerce application with common business workflows for software testing practice. Toolshop was selected because it provides business requirements, APIs, and intentionally introduced defects, making it suitable for both manual and automated testing.
The application is hosted locally using Docker. Built-in bug hints have been removed to allow defects to be identified independently through requirement analysis and application testing.

Testing scope:

- Home Page
- Product Detail
- Shopping Cart
- User Login

## Technology Stack

| Category                  | Technology                                               |
| ------------------------- | -------------------------------------------------------- |
| Language                  | TypeScript                                               |
| Test Automation           | Playwright                                               |
| AI Tools                  | Playwright Agents, Playwright MCP, Codex, GitHub Copilot |
| Test Environment          | Docker, Docker Compose                                   |
| Code Quality              | ESLint, Prettier                                         |
| Environment Configuration | dotenv                                                   |
| Version Control           | Git, GitHub                                              |
| CI/CD                     | GitHub Actions (Planned)                                 |
| Reporting                 | Playwright HTML Reporter                                 |

## Framework Architecture

| Component            | Description                                    |
| -------------------- | ---------------------------------------------- |
| Configuration        | Environment and test execution settings        |
| Page Objects         | Reusable page-specific locators and methods    |
| Component Objects    | Shared UI components                           |
| Custom Fixtures      | Framework object initialization and test setup |
| Test Specifications  | Requirements and test plans                    |
| Architecture Tests   | Validation of framework components             |
| Test Data Management | Reusable test data (In Progress)               |

## Development Progress

| Phase                     | Status      |
| ------------------------- | ----------- |
| AI Baseline Experiment    | Completed   |
| Foundation                | Completed   |
| Framework Architecture    | In Progress |
| AI Agent Guidelines       | Planned     |
| QA-guided Test Generation | Planned     |
| Test Execution & CI/CD    | Planned     |
| Comparative Evaluation    | Planned     |

### Implemented Features

- Playwright and TypeScript configuration.
- Environment configuration and code quality checks.
- Page Object Model.
- Reusable UI components.
- Custom Playwright fixtures.
- Architecture validation tests.

## Validation Results

Architecture test results after implementing Page Objects and Component Objects:

| Metric           | Result   |
| ---------------- | -------- |
| Browser          | Chromium |
| Parallel Workers | 4        |
| Total Tests      | 16       |
| Passed           | 16       |
| Failed           | 0        |
| Pass Rate        | 100%     |

Additional architecture tests have been added to validate custom fixtures.

---

**Project Status:** Under active development.
