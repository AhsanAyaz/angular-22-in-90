import { execSync } from 'node:child_process';
import { expect, Page, test } from '@playwright/test';

const API_JOBS = 'http://localhost:3000/jobs';

function collectErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') {
      errors.push(`console: ${message.text()} (${message.location().url})`);
    }
  });
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
  return errors;
}

test.beforeEach(async ({ request }) => {
  await expect(async () => {
    expect((await request.get(API_JOBS)).ok()).toBe(true);
  }).toPass({ timeout: 30_000 });
});

test.afterAll(() => {
  execSync('git checkout db.json');
});

test('course flow', async ({ page }) => {
  const errors = collectErrors(page);
  const cards = page.getByTestId('job-card');

  await page.goto('/');
  await expect(cards).toHaveCount(8);

  await page.getByTestId('filter-interview').click();
  await expect(cards).toHaveCount(2);
  for (const card of await cards.all()) {
    await expect(card.getByTestId('status-select')).toHaveValue('interview');
  }

  await page.getByTestId('search-input').fill('Bluefern');
  await expect(cards).toHaveCount(1);

  await cards.getByTestId('job-link').click();
  await expect(page).toHaveURL(/\/jobs\/2$/);
  await expect(page.getByText('Angular Developer')).toBeVisible();

  await page.getByRole('link', { name: 'Add application' }).click();
  await page.getByTestId('submit-button').click();
  await expect(page.getByText('Company is required')).toBeVisible();

  await page.getByTestId('company-input').fill('Pinecrest Studio');
  await page.getByTestId('role-input').fill('Frontend Developer');
  await page.getByTestId('location-input').fill('Remote');
  await page.getByTestId('status-input').selectOption('applied');
  await page.getByTestId('applied-on-input').fill('2026-11-20');
  await page.getByTestId('notes-input').fill('Added by the end-to-end test.');
  await page.getByTestId('submit-button').click();
  await expect(page).toHaveURL('/');

  // The Interview filter is saved in localStorage, so switch back to All to see every card.
  await page.getByTestId('filter-all').click();
  await expect(cards).toHaveCount(9);

  await page.reload();
  await expect(cards).toHaveCount(9);

  expect(errors).toEqual([]);
});

test('shows the API error when the API is down', async ({ page }) => {
  const errors = collectErrors(page);
  await page.route(API_JOBS, (route) => route.abort());

  await page.goto('/');
  await expect(page.getByText('Could not reach the API')).toBeVisible();
  await expect(page.getByText('npm start')).toBeVisible();

  // Chromium logs the aborted request as a console error whose location is the request URL.
  // Only that one expected entry is allowed. Any other console error or page error still fails.
  const expected = `console: Failed to load resource: net::ERR_FAILED (${API_JOBS})`;
  expect(errors.filter((error) => error !== expected)).toEqual([]);
});
