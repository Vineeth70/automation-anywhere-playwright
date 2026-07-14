import { Page, expect } from '@playwright/test';

/**
 * LoginPage — Page Object for the Automation Anywhere CE login page.
 *
 * Selectors verified via `npx playwright codegen`.
 */
export class LoginPage {
  page;
  baseUrl = 'https://community.cloud.automationanywhere.digital';

  constructor(page) {
    this.page = page;
  }

  // ── Locators (verified via codegen) ───────────────────────────────────

  get usernameInput() {
    return this.page.getByRole('textbox', { name: 'Username' });
  }

  get passwordInput() {
    return this.page.getByRole('textbox', { name: 'Password' });
  }

  get loginButton() {
    return this.page.getByRole('button', { name: 'Log in' });
  }

  // ── Actions ───────────────────────────────────────────────────────────

  async navigate() {
    await this.page.goto(this.baseUrl, { waitUntil: 'domcontentloaded' });
    await this.usernameInput.waitFor({ state: 'visible', timeout: 30_000 });
  }

  async login(username, password) {
    await this.usernameInput.fill(username);
    await this.passwordInput.click();
    await this.passwordInput.fill(password);
    await this.loginButton.click();
    // Wait for the SPA to navigate away from login
    await this.page.waitForTimeout(5_000);
  }

  // ── Assertions ────────────────────────────────────────────────────────

  async expectLoginPageVisible() {
    await expect(this.usernameInput).toBeVisible({ timeout: 30_000 });
    await expect(this.passwordInput).toBeVisible();
    await expect(this.loginButton).toBeVisible();
  }

  async expectDashboardLoaded() {
    // Wait until URL no longer contains "login"
    await expect(this.page).not.toHaveURL(/login/i, { timeout: 30_000 });
  }
}