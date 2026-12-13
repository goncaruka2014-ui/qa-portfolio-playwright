# Playwright + TypeScript test framework (demo)

[![Playwright tests](../../actions/workflows/playwright.yml/badge.svg)](../../actions/workflows/playwright.yml)

A small, production-style test framework that I built to show how I set up automation for a web product.
It tests two public practice targets:

- **UI:** [saucedemo.com](https://www.saucedemo.com), a demo online shop
- **API:** [restful-booker](https://restful-booker.herokuapp.com/apidoc/index.html), a demo booking REST API

**59 tests, ~20 seconds**, running in Chrome, Safari (WebKit) and on an iPhone 13 viewport, plus API tests, on every push and every weekday in GitHub Actions.

## What it shows

| Area | How |
|---|---|
| **Page Object Model** | One class per page in [`pages/`](pages), tests read like user steps |
| **Custom fixtures** | [`fixtures/test.ts`](fixtures/test.ts) gives tests ready page objects and a logged-in session |
| **Test design** | Equivalence partitions for login ([`login.spec.ts`](tests/ui/login.spec.ts)), decision table for checkout fields ([`checkout.spec.ts`](tests/ui/checkout.spec.ts)) |
| **Money checks** | Checkout verifies subtotal = sum of items, tax = 8 %, total = subtotal + tax |
| **Cross-browser and mobile** | Chromium and WebKit projects, `@smoke` tests also on iPhone 13 |
| **API testing** | Full CRUD, auth token, negative cases (403 without token, 404, bad credentials) in [`booking.spec.ts`](tests/api/booking.spec.ts) |
| **Known bugs as tests** | Defects found by exploratory testing are pinned with `test.fail()`: the suite turns red when a bug is fixed, so nothing changes unnoticed ([`known-bugs.spec.ts`](tests/ui/known-bugs.spec.ts)) |
| **Bug reports** | Written reports with steps, actual vs expected, severity: [`docs/bug-reports.md`](docs/bug-reports.md) |
| **CI** | GitHub Actions: type check, all browsers, HTML report as an artifact, retries and traces on failure |

## Run it

```bash
npm ci
npx playwright install chromium webkit
npm test            # everything
npm run test:ui     # UI only
npm run test:api    # API only
npm run report      # open the HTML report
```

## Structure

```
pages/            Page Objects (Login, Inventory, Cart, Checkout)
fixtures/         custom test fixtures and test data
tests/ui/         UI tests (login, product list, checkout, known bugs)
tests/api/        API tests (booking CRUD and auth)
docs/             bug reports
.github/workflows CI pipeline
```

## About me

QA Team Lead · manual and automated testing of web and mobile SaaS · Playwright, TypeScript, Postman, GitLab CI · based in Spain.
[LinkedIn](https://www.linkedin.com/in/zakhar-honcharuk)

The credentials in this repo (`secret_sauce`, `password123`) are the public demo credentials published by these practice sites.
