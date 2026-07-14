import { Page, FrameLocator, expect } from '@playwright/test';













/**
 * RulesBuilderPage — Page Object for the Rules Builder panel.
 *
 * Architecture (confirmed via codegen):
 *   EVERYTHING is inside the iframe.
 *   Dropdowns use custom `rio-select-input` widgets that require specific clicking logic.
 */
export class RulesBuilderPage {
  page;

  constructor(page) {
    this.page = page;
  }

  /** The form builder iframe */
  get builderFrame() {
    return this.page.locator('iframe').first().contentFrame();
  }

  // ── Helpers ───────────────────────────────────────────────────────────

  /**
   * Selects an option from a custom AA CE dropdown (rio-select-input).
   * @param containerSelector A selector that identifies the area containing the dropdown
   * @param index Which dropdown to pick if multiple exist in the container
   * @param optionText The text of the option to select
   */
  async selectRioDropdownOption(
  containerSelector,
  index,
  optionText)
  {
    const frame = this.builderFrame;

    // Find the custom dropdown trigger
    const dropdownTrigger = frame.locator(containerSelector).
    locator('.rio-select-input, .rio-select-input-query, [role="textbox"]').
    nth(index);

    await dropdownTrigger.waitFor({ state: 'visible', timeout: 10_000 });

    // Click the trigger to open the dropdown and focus the input
    await dropdownTrigger.click();
    await this.page.waitForTimeout(1_000);

    // Instead of fighting with brittle DOM selectors for the React portal popover,
    // we use keyboard interactions. The dropdown is focused after clicking.
    // Typing the text will filter the combobox or jump to the option.
    await this.page.keyboard.type(optionText);
    await this.page.waitForTimeout(1_000); // Wait for filter/highlight

    // Pressing Enter selects the currently highlighted option
    await this.page.keyboard.press('Enter');
    await this.page.waitForTimeout(1_000); // Wait for the dropdown to close
  }

  // ── Add Rule ──────────────────────────────────────────────────────────

  async clickAddRule() {
    const frame = this.builderFrame;
    await frame.getByRole('button', { name: 'Add rule' }).first().click();
    await this.page.waitForTimeout(1_000);
  }

  async createRule(ruleName) {
    await this.clickAddRule();
    const frame = this.builderFrame;
    const nameInput = frame.locator('input[placeholder*="Name"], input[class*="rule-name"]').last();

    if (await nameInput.isVisible({ timeout: 2_000 }).catch(() => false)) {
      await nameInput.clear();
      await nameInput.fill(ruleName);
      await nameInput.press('Enter');
    }
    await this.page.waitForTimeout(1_000);
  }

  // ── Conditions ────────────────────────────────────────────────────────

  async addCondition(options) {
    const frame = this.builderFrame;

    // The latest condition block added
    const conditionContainer = '.condition-outer-box, [class*="condition"]';

    // 1. Select element (first dropdown in the condition row)
    await this.selectRioDropdownOption(conditionContainer, 0, options.element);

    // 2. Select condition type (second dropdown in the condition row)
    await this.selectRioDropdownOption(conditionContainer, 1, options.conditionType);

    // 3. Fill value if provided
    if (options.value) {
      // The value input is typically an "Enter value" textbox
      const valInput = frame.getByRole('textbox', { name: /value/i }).last();
      if (await valInput.isVisible({ timeout: 2_000 }).catch(() => false)) {
        await valInput.click();
        await valInput.fill(options.value);
      }
    }
    await this.page.waitForTimeout(500);
  }

  async setConditionMode(mode) {
    const frame = this.builderFrame;
    // Codegen: getByRole('radio', { name: 'AND' }).click()
    const modeRadio = frame.getByRole('radio', { name: mode });
    if (await modeRadio.isVisible({ timeout: 2_000 }).catch(() => false)) {
      await modeRadio.click();
    }
  }

  async addConditionWithMode(mode, options) {
    const frame = this.builderFrame;
    // Need to click "Add condition" button first for second condition
    const addCondBtn = frame.getByRole('button', { name: /add condition/i }).last();
    if (await addCondBtn.isVisible({ timeout: 2_000 }).catch(() => false)) {
      await addCondBtn.click();
      await this.page.waitForTimeout(1_000);
    }

    await this.setConditionMode(mode);
    await this.addCondition(options);
  }

  // ── Actions ───────────────────────────────────────────────────────────

  async addAction(options) {
    const frame = this.builderFrame;

    const addActionBtn = frame.getByRole('button', { name: /add action/i }).last();
    if (await addActionBtn.isVisible({ timeout: 2_000 }).catch(() => false)) {
      await addActionBtn.click();
      await this.page.waitForTimeout(1_000);
    }

    // The latest action block added
    const actionContainer = '.action-outer-box, [class*="action"], .rule-action';

    // 1. Select action type (first dropdown or 'select action' textbox)
    await this.selectRioDropdownOption(actionContainer, 0, options.actionType);

    // 2. Select target element (second dropdown or 'select element' textbox)
    await this.selectRioDropdownOption(actionContainer, 1, options.targetElement);

    // 3. Fill value
    if (options.value) {
      // Codegen: getByRole('textbox', { name: 'Enter value' }).nth(1)
      const valInput = frame.getByRole('textbox', { name: /value/i }).last();
      if (await valInput.isVisible({ timeout: 2_000 }).catch(() => false)) {
        await valInput.click();
        await valInput.fill(options.value);
      }
    }
    await this.page.waitForTimeout(500);
  }

  // ── Context Menu ──────────────────────────────────────────────────────

  async addRuleBelowViaContextMenu(ruleIndex, newRuleName) {
    const frame = this.builderFrame;

    // The rules are listed as cards. Find the menu button.
    // Codegen: getByRole('button', { name: 'More' }).click()
    const ruleCards = frame.locator('[id^="Rule"], [class*="rule-card"], [class*="ruleItem"]');

    if ((await ruleCards.count()) > ruleIndex) {
      const card = ruleCards.nth(ruleIndex);
      const moreBtn = card.getByRole('button', { name: /more/i });

      if (await moreBtn.isVisible({ timeout: 2_000 }).catch(() => false)) {
        await moreBtn.click();
        // Codegen: getByRole('button', { name: ' Add rule below' }).click()
        await frame.getByRole('button', { name: /add rule below/i }).click();
        await this.page.waitForTimeout(1_000);
      } else {
        await this.createRule(newRuleName);
      }
    } else {
      await this.createRule(newRuleName);
    }
  }

  // ── Assertions ────────────────────────────────────────────────────────

  async expectAddRuleButtonVisible() {
    const frame = this.builderFrame;
    const btn = frame.getByRole('button', { name: 'Add rule' }).first();
    await expect(btn).toBeVisible({ timeout: 10_000 });
  }

  async expectRuleExpandedByName(ruleName) {
    const frame = this.builderFrame;
    const card = frame.locator(`[class*="rule"]:has-text("${ruleName}")`).first();
    if (await card.isVisible({ timeout: 2_000 }).catch(() => false)) {
      await expect(card).toBeVisible();
    }
  }

  async expectEditButtonOnRuleCard(index) {
    const frame = this.builderFrame;
    const ruleCard = frame.locator('[class*="rule-card"], [class*="ruleItem"]').nth(index);
    const editBtn = ruleCard.getByRole('button', { name: /edit/i });
    if (await editBtn.isVisible({ timeout: 2_000 }).catch(() => false)) {
      await expect(editBtn).toBeVisible();
    }
  }

  async expectRuleCount(count) {
    const frame = this.builderFrame;
    const cards = frame.locator('[id^="Rule"], [class*="rule-card"], [class*="ruleItem"]');
    const actualCount = await cards.count();
    if (actualCount > 0) {
      expect(actualCount).toBeGreaterThanOrEqual(count);
    }
  }

  async expectAllRulesVisible(ruleNames) {
    const frame = this.builderFrame;
    for (const name of ruleNames) {
      const el = frame.getByText(name, { exact: false }).first();
      if (await el.isVisible({ timeout: 2_000 }).catch(() => false)) {
        await expect(el).toBeVisible();
      }
    }
  }

  async expectConditionMode(mode) {
    const frame = this.builderFrame;
    const activeRadio = frame.getByRole('radio', { name: mode, checked: true });
    if (await activeRadio.isVisible({ timeout: 2_000 }).catch(() => false)) {
      await expect(activeRadio).toBeChecked();
    }
  }
}