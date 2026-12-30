# Playwright Automation Framework with AI-Assisted Testing

**Project Status:** Under active development.

## Project Overview

Building a scalable and maintainable end-to-end automation framework from scratch using Playwright and TypeScript.

The project also explores how AI agents can support test planning, test generation, and test maintenance through structured framework guidelines and human QA oversight.

## Application Under Test

[**Practice Software Testing – Toolshop**](https://github.com/testsmith-io/practice-software-testing)

An open-source e-commerce application with business requirements, APIs, and intentionally introduced defects.

The application is hosted locally using Docker Compose. Built-in bug hints have been removed to support independent testing.

**Testing Scope:** Shopping Cart, User Login, Home Page, and Product Details.

## Tech Stack

| Category | Technology |
| --- | --- |
| Language | TypeScript |
| Automation | Playwright |
| AI Tools | Playwright Agents, Playwright MCP, Codex, GitHub Copilot |
| Test Environment | Docker, Docker Compose |
| Code Quality | ESLint, Prettier, TypeScript |
| Configuration | dotenv |
| CI/CD | GitHub Actions |
| Reporting | Playwright HTML Reporter |

## Framework Architecture

| Directory | Responsibility |
| --- | --- |
| `config/` | Environment configuration |
| `pages/` | Page Objects |
| `components/` | Reusable UI components |
| `fixtures/` | Custom Playwright fixtures |
| `requirements/` | Business requirements and acceptance criteria |
| `specs/` | Test plans and specifications |
| `tests/` | Automated tests |
| `docs/` | Supporting documentation and QA review |

## Project Workflow

### 1. Test Environment Setup — Completed

- Set up the Toolshop application locally using Docker Compose.
- Remove built-in bug hints to support independent testing and defect discovery.

### 2. Initial AI-Assisted Testing & QA Review — In Progress

- Use Playwright Planner, Generator, and Healer agents for test planning, test generation, and test healing.
- Review AI-generated outputs to identify strengths, limitations, and areas requiring QA input.
- Use review findings to guide framework development and improve the testing workflow.

[**Test Plan Review**](specs/baseline/cart-test-plan-review.md) | [**Test Script Review**](docs/baseline/cart-test-script-review.md)

### 3. Framework Development — In Progress

- Set up project configuration and code quality standards.
- Build Page Objects, Component Objects, custom fixtures, test data management, API layer, and reusable utilities.
- Implement authentication and state management.
- Validate framework components.

### 4. AI Agent Guidelines — Planned

- Define automation coding standards and framework usage guidelines.
- Provide specific instructions for Planner, Generator, and Healer agents.

### 5. Framework-Based Test Generation — Planned

- Generate and refine test plans based on business requirements.
- Generate and heal test scripts following framework conventions.
- Review test coverage and requirement traceability, and validate defects.

### 6. Test Execution & CI/CD — In Progress

- Organize and tag automated tests.
- Configure parallel execution, reporting, and debugging.
- Integrate GitHub Actions for automated quality checks and test execution.
- Manage CI environments and test artifacts.

## Getting Started

### Prerequisites

- Node.js and npm
- Docker and Docker Compose
- Toolshop application running locally at `http://localhost:4200`

### Installation

```bash
npm ci
npx playwright install chromium
```

Configure the `BASE_URL` in the `.env` file to match the running Toolshop application.

### Run Architecture Tests

```bash
npx playwright test tests/architecture --project=chromium
```

### Run Code Quality Checks

```bash
npm run lint
npm run format:check
npm run typecheck
```

### View Test Report

```bash
npx playwright show-report
```

## Author

**Mai Vu Khanh Linh**

QA Engineer | Test Automation
