# AI-Assisted Playwright Automation Framework

An end-to-end test automation framework built from scratch using Playwright, TypeScript, and AI-powered testing agents.

## 1. Project Overview

This project explores how AI agents and QA engineering practices can work together to build a scalable, maintainable, and reliable test automation framework.

Instead of relying entirely on AI-generated test scripts, the project focuses on establishing a structured automation foundation that enables AI agents to generate tests following consistent engineering standards.

The framework is developed incrementally, starting with a baseline AI-only experiment and progressing through framework architecture, test data management, reusable components, AI agent guidelines, and CI/CD integration.

## 2. Project Objectives

- Build a Playwright automation framework from scratch.
- Evaluate the capabilities and limitations of AI testing agents.
- Design reusable and maintainable automation components.
- Improve the quality and consistency of AI-generated test scripts.
- Establish an AI-assisted testing workflow with human QA review.
- Integrate automated testing into a CI/CD pipeline.
- Compare AI-generated tests before and after introducing a structured framework.

## 3. Application Under Test

**Toolshop – Practice Software Testing**

Toolshop is an e-commerce application that provides realistic business workflows for software testing practice.

The initial testing scope includes:

- Shopping Cart
- User Login
- Account Locking
- OTP Authentication

## 4. Environment Preparation

To establish a controlled testing environment, the Toolshop application is hosted locally using Docker.

### Environment setup

- Set up the application and its dependencies using Docker Compose.
- Configure the local frontend, backend API, and database environment.
- Verify that the application is accessible locally.
- Remove built-in bug hints and the Bug Hunting Guide from the application interface.

### Why remove bug hints?

The original application provides guidance about known defects.

These hints were removed to reduce bias during AI-assisted testing and allow both AI agents and QA engineers to investigate application behavior independently.

This helps create a more realistic testing environment where defects are identified through requirement analysis, test design, and actual application behavior rather than predefined answers.

## 5. Technology Stack

| Category | Technology |
|---|---|
| Programming Language | TypeScript |
| Test Automation | Playwright |
| AI Testing Agents | Playwright Planner, Generator, Healer |
| Browser Interaction | Playwright MCP |
| AI Development Assistant | Codex, GitHub Copilot |
| Environment | Docker, Docker Compose |
| Code Quality | ESLint, Prettier |
| Environment Configuration | dotenv |
| Version Control | Git, GitHub |
| CI/CD | GitHub Actions |
| Test Reporting | Playwright HTML Reporter |

## 6. Development Roadmap

| Phase | Description | Status |
|---|---|---|
| 0 | AI-only Baseline Experiment | Completed |
| 1 | Foundation | Completed |
| 2 | Page Object Model | In Progress |
| 3 | API & Test Data Management | Planned |
| 4 | Custom Fixtures & Utilities | Planned |
| 5 | AI Agent Guidelines | Planned |
| 6 | Test Generation & QA Review | Planned |
| 7 | Reporting & CI/CD | Planned |
| 8 | Comparative Evaluation | Planned |

## 7. Implementation Journey

### Phase 0 — AI-only Baseline Experiment

**Objective**

Evaluate the capabilities of Playwright AI agents before introducing a custom automation framework.

**Approach**

Three Playwright AI agents were used to generate and maintain automated tests:

- **Planner:** Explores the application and generates test plans based on requirements.
- **Generator:** Converts test plans into executable Playwright test scripts.
- **Healer:** Investigates failed tests and attempts to fix automation issues.

The experiment focused on the Shopping Cart and User Login features.

**Initial Observations**

The AI agents successfully generated test plans and automation scripts. However, many generated tests encountered execution blockers or failed to complete successfully.

The experiment highlighted the need for a structured automation foundation, consistent testing conventions, reusable components, and effective test data management.

**Decision**

Rather than continuing to generate standalone test scripts, the project shifted towards building a complete Playwright automation framework that supports AI-assisted test development.

Baseline test scripts and execution reports are preserved for future comparative evaluation.

### Phase 1 — Foundation

**Objective**

Establish a consistent and maintainable technical foundation for the automation framework.

**Implementation**

- Initialize the Playwright project with TypeScript.
- Configure Playwright test execution.
- Set up environment configuration using dotenv.
- Configure ESLint for code quality.
- Configure Prettier for consistent code formatting.
- Configure TypeScript type checking.
- Define npm scripts for test execution, debugging, reporting, and code quality checks.
- Configure Git version control and ignored files.
- Establish the initial project directory structure.

**Validation**

The following checks were executed successfully:

- ESLint
- Prettier format check
- TypeScript type checking

**Outcome**

The project now has a standardized development environment that supports consistent test development and provides a foundation for subsequent framework components.

### Phase 2 — Page Object Model

**Objective**

Design a reusable Page Object Model architecture that separates UI interactions from test scenarios.

**Implementation**

- Organize Page Objects by application features.
- Encapsulate UI locators and interactions.
- Define reusable business actions.
- Review application requirements and actual behavior before implementing Page Objects.
- Create example tests to validate the Page Object design.

**Current Progress**

The initial Page Object implementation for the Shopping Cart workflow has been validated through three passing example tests.

**Expected Outcome**

- Reduce duplicated locators and UI interaction logic.
- Improve test readability and maintainability.
- Provide reusable components for AI-generated test scripts.
- Reduce the need for AI agents to repeatedly generate low-level UI interactions.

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