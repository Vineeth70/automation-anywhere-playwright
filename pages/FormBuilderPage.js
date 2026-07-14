import { Page, FrameLocator, expect } from '@playwright/test';










/**
 * FormBuilderPage — Page Object for the AA CE Form Builder.
 *
 * Architecture (confirmed via codegen):
 *   MAIN PAGE: Automation navigation, Form creation dialogs
 *   IFRAME:    Palette, Canvas, Properties panel, Save button, Rules tab
 */
export class FormBuilderPage {
  page;

  constructor(page) {
    this.page = page;
  }

  /** The form builder iframe containing EVERYTHING related to the form */
  get builderFrame() {
    return this.page.locator('iframe').first().contentFrame();
  }

  // ── Navigation (main page) ────────────────────────────────────────────

  async navigateToAutomation() {
    await this.page.waitForTimeout(3_000);
    await this.page.getByRole('link', { name: 'Automation', exact: true }).click();
    await this.page.waitForTimeout(3_000);
  }

  // ── Form Creation (main page dialogs) ─────────────────────────────────

  async createNewForm(formName) {
    await this.page.getByRole('heading', { name: 'Automation Create Manage' }).
    getByLabel('Create').click();
    await this.page.waitForTimeout(2_000);

    await this.page.getByRole('button', { name: /Form/i }).click();
    await this.page.waitForTimeout(2_000);

    await this.page.getByRole('textbox', { name: 'Name' }).click();
    await this.page.getByRole('textbox', { name: 'Name' }).fill(formName);

    await this.page.getByRole('button', { name: 'Create & edit' }).click();
    await this.page.waitForTimeout(5_000);
  }

  // ── Drag & Drop (inside IFRAME) ───────────────────────────────────────

  /**
   * Add a "Text Box" from the palette onto the canvas.
   * We must use Playwright's dragTo API since clicking does not add it.
   */
  async dragAndDropTextbox() {
    const frame = this.builderFrame;
    const textBoxItem = frame.getByRole('button', { name: /Text\s*Box/i });

    await textBoxItem.waitFor({ state: 'visible', timeout: 15_000 });

    // The drop target is the white canvas area
    const canvas = frame.locator('[class*="canvas"], [class*="drop"], [class*="form-body"], form').first();
    await canvas.waitFor({ state: 'visible', timeout: 10_000 });

    // Perform the drag and drop
    await textBoxItem.dragTo(canvas);
    await this.page.waitForTimeout(2_000);
  }

  // ── Textbox Properties (inside IFRAME) ────────────────────────────────

  /** Click on a textbox element on the canvas to select it */
  async selectTextboxOnCanvas(index = 0) {
    const frame = this.builderFrame;
    // Codegen: The placed textbox has role='textbox' and name='TextBox' (by default)
    // We select the nth one to edit it.
    const placedTextBox = frame.locator('input[class*="textbox"], input[type="text"], div[data-type="textbox"]').nth(index);

    // Try clicking it to open properties
    await placedTextBox.click({ force: true });
    await this.page.waitForTimeout(1_500);
  }

  /** Set properties on the currently selected textbox (inside IFRAME) */
  async setTextboxProperties(options) {
    const frame = this.builderFrame;

    if (options.label) {
      const el = frame.getByRole('textbox', { name: 'Element label' });
      await el.click();
      await el.fill(options.label);
    }
    if (options.defaultValue) {
      const el = frame.getByRole('textbox', { name: 'Default value' });
      await el.click();
      await el.fill(options.defaultValue);
    }
    if (options.minLength !== undefined) {
      const el = frame.getByRole('textbox', { name: 'Min' });
      await el.click();
      await el.fill(String(options.minLength));
    }
    if (options.maxLength !== undefined) {
      const el = frame.getByRole('textbox', { name: 'Max' });
      await el.click();
      await el.fill(String(options.maxLength));
    }
    if (options.hintText) {
      const el = frame.getByRole('textbox', { name: 'Hint below field' });
      await el.click();
      await el.fill(options.hintText);
    }
    if (options.tooltip) {
      const el = frame.locator('textarea[name="toolTip"]');
      await el.click();
      await el.fill(options.tooltip);
    }
    await this.page.waitForTimeout(1_000);
  }

  // ── Save & Navigate (inside IFRAME) ───────────────────────────────────

  /** Save the form */
  async saveForm() {
    // Codegen: Save button is INSIDE the iframe
    const saveBtn = this.builderFrame.getByRole('button', { name: /save/i }).first();
    await saveBtn.waitFor({ state: 'visible', timeout: 10_000 });
    await saveBtn.click();
    await this.page.waitForTimeout(3_000);
  }

  /** Switch to the "Form rules" tab */
  async navigateToRulesTab() {
    const frame = this.builderFrame;

    // After page reloads, the iframe might take time to render.
    // Wait for the tablist to be visible first.
    await frame.getByRole('tablist').waitFor({ state: 'visible', timeout: 15_000 }).catch(() => {});

    // Codegen showed the tab name might be bugged as '[object Object]'.
    // We filter tabs by text 'rules' (e.g. "Form rules (1)")
    const rulesTab = frame.getByRole('tab').filter({ hasText: /rules/i }).first();

    // Wait for the specific tab and click it
    await rulesTab.waitFor({ state: 'visible', timeout: 15_000 });
    await rulesTab.click();
    await this.page.waitForTimeout(2_000);
  }

  // ── Assertions ────────────────────────────────────────────────────────

  async expectCanvasVisible() {
    const iframe = this.page.locator('iframe').first();
    await expect(iframe).toBeVisible({ timeout: 15_000 });
  }

  async expectTextboxCount(count) {
    // Any added textbox will be in the canvas
    const elements = this.builderFrame.locator('input[class*="textbox"], input[type="text"], div[data-type="textbox"]');
    await expect(elements).toHaveCount(count, { timeout: 10_000 });
  }
}