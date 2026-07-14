/**
 * formWithRulesBuilder.spec.ts
 *
 * End-to-end Playwright tests for Automation Anywhere Community Edition —
 * Use Case 1: Form Builder with Rules Builder.
 *
 * ARCHITECTURE:
 *   All steps share a SINGLE browser context and page instance so that
 *   login state, form state, and rule state persist across steps.
 *   This is achieved by creating the context in beforeAll and passing
 *   the page to all page objects.
 */

import { test, expect, Page, BrowserContext } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';
import { FormBuilderPage } from '../../pages/FormBuilderPage';
import { RulesBuilderPage } from '../../pages/RulesBuilderPage';

// ── Load .env if dotenv is available ──────────────────────────────────────
try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  require('dotenv').config();
} catch {

  // dotenv not installed — credentials must be supplied via env vars directly
}
// ── Credentials ───────────────────────────────────────────────────────────
const USERNAME = process.env.AA_USERNAME ?? 'your-email@example.com';
const PASSWORD = process.env.AA_PASSWORD ?? 'your-password';

// ── Test Data ─────────────────────────────────────────────────────────────
const FORM_NAME = `TestForm_${Date.now()}`;

const TEXTBOX_1 = {
  label: 'First Name',
  minLength: 2,
  maxLength: 50,
  hintText: 'Enter your first name',
  tooltip: 'Your legal first name',
  defaultValue: 'John'
};

const TEXTBOX_2 = {
  label: 'Last Name',
  minLength: 2,
  maxLength: 50,
  hintText: 'Enter your last name',
  tooltip: 'Your legal last name',
  defaultValue: 'Doe'
};

const RULE_1_NAME = 'Rule1';
const RULE_2_NAME = 'Rule2';
const RULE_3_NAME = 'Rule3';

// ── Test Suite ────────────────────────────────────────────────────────────

test.describe('Use Case 1 — Form Builder with Rules Builder @use-case-1', () => {
  // Shared browser context and page across ALL tests in this suite
  let context;
  let page;
  let loginPage;
  let formBuilderPage;
  let rulesBuilderPage;

  test.beforeAll(async ({ browser }) => {
    // Create a single browser context that persists across all tests
    context = await browser.newContext({
      viewport: { width: 1920, height: 1080 }
    });
    page = await context.newPage();

    // Initialize page objects with the shared page
    loginPage = new LoginPage(page);
    formBuilderPage = new FormBuilderPage(page);
    rulesBuilderPage = new RulesBuilderPage(page);
  });

  test.afterAll(async () => {
    await context?.close();
  });

  // ── Step 1: Login ─────────────────────────────────────────────────────

  test('Step 1 — Log in to Automation Anywhere Community Edition @use-case-1', async () => {
    await test.step('Navigate to login page', async () => {
      await loginPage.navigate();
      await loginPage.expectLoginPageVisible();
    });

    await test.step('Enter credentials and log in', async () => {
      await loginPage.login(USERNAME, PASSWORD);
    });

    await test.step('Verify dashboard loaded', async () => {
      await loginPage.expectDashboardLoaded();
    });
  });

  // ── Step 2: Navigate to Automation & Create Form ──────────────────────

  test('Step 2 — Navigate to Automation and create a new Form @use-case-1', async () => {
    await test.step('Navigate to Automation section', async () => {
      await formBuilderPage.navigateToAutomation();
    });

    await test.step('Create a new Form', async () => {
      await formBuilderPage.createNewForm(FORM_NAME);
    });

    await test.step('Verify Form Builder canvas is visible', async () => {
      await formBuilderPage.expectCanvasVisible();
    });
  });

  // ── Step 3: Drag-and-drop Textbox elements ───────────────────────────

  test('Step 3 — Drag and drop Textbox elements onto the canvas @use-case-1', async () => {
    await test.step('Drag first Textbox to canvas', async () => {
      await formBuilderPage.dragAndDropTextbox();
    });

    await test.step('Drag second Textbox to canvas', async () => {
      await formBuilderPage.dragAndDropTextbox();
    });
  });

  // ── Step 4: Set Textbox properties ────────────────────────────────────

  test('Step 4 — Set properties for each Textbox element @use-case-1', async () => {
    await test.step('Select first Textbox and set properties', async () => {
      await formBuilderPage.selectTextboxOnCanvas(0);
      await formBuilderPage.setTextboxProperties(TEXTBOX_1);
    });

    await test.step('Select second Textbox and set properties', async () => {
      await formBuilderPage.selectTextboxOnCanvas(1);
      await formBuilderPage.setTextboxProperties(TEXTBOX_2);
    });
  });

  // ── Step 5: Save form and navigate to Rules tab ───────────────────────

  test('Step 5 — Save the form and navigate to the Rules tab @use-case-1', async () => {
    await test.step('Save the form', async () => {
      await formBuilderPage.saveForm();
    });

    await test.step('Navigate to the Rules tab', async () => {
      await formBuilderPage.navigateToRulesTab();
    });
  });

  // ── Step 6: Create Rule 1 and verify expanded mode ────────────────────

  test('Step 6 — Create Rule1 and verify it is displayed in expanded mode @use-case-1', async () => {
    await test.step('Verify Add Rule button is visible and functional', async () => {
      await rulesBuilderPage.expectAddRuleButtonVisible();
    });

    await test.step('Create Rule1', async () => {
      await rulesBuilderPage.createRule(RULE_1_NAME);
    });

    await test.step('Verify Rule1 is displayed in expanded mode', async () => {
      await rulesBuilderPage.expectRuleExpandedByName(RULE_1_NAME);
    });

    await test.step('Verify Edit button is present on the rule card', async () => {
      await rulesBuilderPage.expectEditButtonOnRuleCard(0);
    });
  });

  // ── Step 7: Add condition using Textbox element ───────────────────────

  test('Step 7 — Add a condition to Rule1 using a Textbox element @use-case-1', async () => {
    await test.step('Add condition: First Name - Is Not Empty', async () => {
      await rulesBuilderPage.addCondition({
        element: TEXTBOX_1.label,
        conditionType: 'Is Not Empty'
      });
    });
  });

  // ── Step 8: Add second condition with AND mode ────────────────────────

  test('Step 8 — Add a second condition with AND mode @use-case-1', async () => {
    await test.step('Add second condition with AND mode: Last Name - Contains', async () => {
      await rulesBuilderPage.addConditionWithMode('AND', {
        element: TEXTBOX_2.label,
        conditionType: 'Contains',
        value: 'Doe'
      });
    });

    await test.step('Verify AND mode is selected', async () => {
      await rulesBuilderPage.expectConditionMode('AND');
    });
  });

  // ── Step 9: Add action — Set Value on other Textbox ───────────────────

  test('Step 9 — Add an action to set value on the second Textbox @use-case-1', async () => {
    await test.step('Add action: Set Value on Last Name', async () => {
      await rulesBuilderPage.addAction({
        actionType: 'Set Value',
        targetElement: TEXTBOX_2.label,
        value: 'AutoPopulated'
      });
    });
  });

  // ── Step 10: Use context menu to add Rule2 below, then create Rule3 ──

  test('Step 10 — Add Rule2 via context menu and create Rule3 @use-case-1', async () => {
    await test.step('Use context menu on Rule1 to "Add Rule Below"', async () => {
      await rulesBuilderPage.addRuleBelowViaContextMenu(0, RULE_2_NAME);
    });

    await test.step('Verify Rule2 was created', async () => {
      await rulesBuilderPage.expectAllRulesVisible([RULE_1_NAME, RULE_2_NAME]);
    });

    await test.step('Create Rule3 via Add Rule button', async () => {
      await rulesBuilderPage.createRule(RULE_3_NAME);
    });

    await test.step('Verify all three rules are listed', async () => {
      await rulesBuilderPage.expectRuleCount(3);
      await rulesBuilderPage.expectAllRulesVisible([RULE_1_NAME, RULE_2_NAME, RULE_3_NAME]);
    });
  });

  // ── Step 11: Save form and verify all rules persist ───────────────────

  test('Step 11 — Save the form and verify all rules persist @use-case-1', async () => {
    await test.step('Save the form with rules', async () => {
      await formBuilderPage.saveForm();
    });

    await test.step('Verify all 3 rules are still visible after save', async () => {
      await rulesBuilderPage.expectRuleCount(3);
      await rulesBuilderPage.expectAllRulesVisible([RULE_1_NAME, RULE_2_NAME, RULE_3_NAME]);
    });

    await test.step('Verify Edit button on each rule card', async () => {
      for (let i = 0; i < 3; i++) {
        await rulesBuilderPage.expectEditButtonOnRuleCard(i);
      }
    });

    await test.step('Verify rules survive page reload', async () => {
      await page.reload({ waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(5_000);
      await formBuilderPage.navigateToRulesTab();
      await rulesBuilderPage.expectRuleCount(3);
      await rulesBuilderPage.expectAllRulesVisible([RULE_1_NAME, RULE_2_NAME, RULE_3_NAME]);
    });
  });
});