// Runs anywhere, no app needed: checks that a fresh inbox can be created and read.
import { test, expect } from '@playwright/test';
import { createInbox } from './helpers/inbox';

test('creates a fresh, empty inbox', async () => {
  const inbox = await createInbox(5);
  expect(inbox.address).toMatch(/^[a-z0-9]+@/);

  const res = await fetch(`https://quickinbox.net/api/inbox/${inbox.local}`);
  expect(res.ok).toBeTruthy();
  const { messages } = await res.json();
  expect(messages).toEqual([]);
});
