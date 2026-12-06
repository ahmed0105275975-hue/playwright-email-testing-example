# Playwright email testing example

Test **email verification links** and **one-time codes (OTP)** in [Playwright](https://playwright.dev) with real, disposable inboxes, without mocking your mailer.

Each test creates a fresh address with the free [QuickInbox](https://quickinbox.net) API, lets your app send a real email to it, then reads the email, pulls out the link or the code, and finishes the flow.

- No signup and no API key for the free API
- Zero extra dependencies (uses Node's built-in `fetch`)
- One inbox per test, so tests run in parallel safely

## Quick start

```bash
git clone https://github.com/ahmed0105275975-hue/playwright-email-testing-example
cd playwright-email-testing-example
npm install
npx playwright install chromium

# 1. Check the inbox helper works (no app needed)
npx playwright test tests/inbox.spec.ts

# 2. Run the signup examples against your own app
APP_URL=http://localhost:3000 npx playwright test
```

## What's inside

| File | What it does |
|------|--------------|
| [`tests/helpers/inbox.ts`](tests/helpers/inbox.ts) | `createInbox()`, `waitForEmail()`, `extractLink()`, `extractCode()` |
| [`tests/inbox.spec.ts`](tests/inbox.spec.ts) | Self-check: creates an inbox and reads it |
| [`tests/signup.spec.ts`](tests/signup.spec.ts) | Signup with a verification link, and login with an emailed OTP |

## How it works

```ts
const inbox = await createInbox();                      // POST /api/generate
await page.getByLabel('Email').fill(inbox.address);
// ...submit your form...
const email = await waitForEmail(inbox.local, { subject: 'Verify' }); // polls GET /api/inbox/:local
await page.goto(extractLink(email, /\/verify/));
```

Change the labels, button names and URL patterns in `signup.spec.ts` to match your app.

## Tips

- **Give the email time.** The config sets a 90 second test timeout so a slow send doesn't fail the build.
- **Rate limit.** The free API allows about 10 new addresses per minute per IP. For big parallel suites, create one address per worker.
- **Test data only.** A free temporary inbox can be read by anyone who knows its address. Never send real customer data to it.

## Private inboxes, webhooks and CI at scale

For teams and CI, the [QuickInbox Business API](https://quickinbox.net/) gives you private namespaces only your API key can read, webhooks instead of polling, custom domains, SMS/OTP testing, and an [email MCP server](https://quickinbox.net/business-mcp) for AI coding agents. See the [API docs](https://quickinbox.net/business-api-docs).

## Learn more

- Step-by-step guide: [How to test email verification in Playwright](https://quickinbox.net/blog/test-email-verification-playwright)
- [How to test password reset emails](https://quickinbox.net/blog/test-password-reset-emails)
- Same thing for Cypress: [cypress-email-testing-example](https://github.com/ahmed0105275975-hue/cypress-email-testing-example)
- Node, Python and curl: [email-otp-testing-examples](https://github.com/ahmed0105275975-hue/email-otp-testing-examples)

## License

MIT
