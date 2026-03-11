import { test, expect } from '@playwright/test';

test.describe('LifeOS End-to-End Tests', () => {
  
  test.beforeEach(async ({ page }) => {
    // Go to the local preview server
    await page.goto('http://localhost:4173/');
  });

  test('should navigate through all main sidebar links', async ({ page }) => {
    // Check we start on Dashboard
    await expect(page.getByText('Good morning.')).toBeVisible();
    await expect(page.getByText('Active Goals')).toBeVisible();

    // Click Agents Hub
    await page.getByRole('link', { name: 'Agents Hub' }).click();
    await expect(page.getByRole('heading', { name: 'Agents Hub', exact: true })).toBeVisible();

    // Click Idea to Execution
    await page.getByRole('link', { name: 'Idea to Execution' }).click();
    await expect(page.getByRole('heading', { name: 'Idea to Execution' })).toBeVisible();

    // Click Life Memory
    await page.getByRole('link', { name: 'Life Memory' }).click();
    await expect(page.getByRole('heading', { name: 'Life Memory' })).toBeVisible();
  });

  test('should simulate the Idea to Execution generation flow entirely', async ({ page }) => {
    // Go to Idea to Execution
    await page.goto('http://localhost:4173/execute');
    
    // Check initial state
    await expect(page.getByPlaceholder('e.g., Start a local junk removal business...')).toBeVisible();
    
    // Type an idea and submit it
    await page.getByPlaceholder('e.g., Start a local junk removal business...').fill('Start a lemonade stand');
    await page.getByRole('button', { name: 'Execute' }).click();

    // Verify loading state
    await expect(page.getByText(/Building out the foundation for: "Start a lemonade stand"/)).toBeVisible();
    
    // Wait for the generation to complete (progress bar is mocked to 5 seconds max based on 100/1 every 50ms)
    // We add an extra safety buffer.
    await expect(page.getByText('Generation Complete')).toBeVisible({ timeout: 10000 });

    // Verify the results rendered correctly
    await expect(page.getByRole('heading', { name: '"Start a lemonade stand"' })).toBeVisible();
    await expect(page.getByText('Action Plan')).toBeVisible();
    await expect(page.getByText('Generated Assets')).toBeVisible();
    await expect(page.getByText('Competitor Pricing Matrix.csv')).toBeVisible();
  });

  test('should simulate chat in Agents Hub', async ({ page }) => {
    await page.goto('http://localhost:4173/agents');

    // Default agent is Marketing
    await expect(page.getByRole('heading', { name: 'Marketing Agent', exact: true }).first()).toBeVisible();

    // Switch to Finance agent
    await page.getByRole('button', { name: 'Finance Agent Bookkeeping, forecasting, invoices.' }).click();
    await expect(page.getByRole('heading', { name: 'Finance Agent', exact: true }).first()).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Finance Agent', exact: true })).toHaveCount(2); // One in sidebar, one in chat header

    // Type a message
    const input = page.getByPlaceholder('Message Finance Agent...');
    await input.fill('What is my current MRR?');
    await page.locator('button[type="submit"]').click();

    // Wait for agent simulation response
    await expect(page.getByText('I\'ve received your request regarding: "What is my current MRR?". Let me process that for you.')).toBeVisible({ timeout: 3000 });
  });

});
