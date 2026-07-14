# Automation Anywhere — Playwright Automation Assignment

End-to-end UI and API test automation for the **Automation Anywhere Community Edition** using **Playwright** with the **Page Object Model (POM)** design pattern.

---

## 📁 Project Structure

```
Assignment/
├── pages/                             # Page Object Model classes (UI)
│   ├── LoginPage.ts                   # Login page interactions & assertions
│   ├── FormBuilderPage.ts             # Form builder — canvas, drag-drop, properties
│   └── RulesBuilderPage.ts            # Rules builder — conditions, actions, context menu
│
├── tests/
│   ├── ui/                            # Use Case 1: UI Automation
│   │   └── formWithRulesBuilder.spec.ts
│   │
│   └── api/                           # Use Case 2: API Automation
│       ├── apiHelper.ts               # API helper class (POM for APIs)
│       └── learningInstance.spec.ts    # Learning Instance API tests
│
├── playwright.config.ts               # Playwright configuration (UI & API projects)
├── package.json                       # Dependencies and npm scripts
├── .gitignore                         # Git ignore rules
└── README.md                          # This file
```

---

## 🛠️ Framework and Tools Used

| Tool               | Purpose                                        |
| ------------------- | ---------------------------------------------- |
| **Playwright**      | Test framework for UI and API automation        |
| **TypeScript**      | Programming language                            |
| **Node.js**         | Runtime environment                             |
| **Page Object Model (POM)** | Design pattern for maintainable test code |

---

## ⚙️ Setup and Execution Instructions

### Prerequisites

- **Node.js** v18 or higher
- An **Automation Anywhere Community Edition** account  
  Register at: https://www.automationanywhere.com/products/enterprise/community-edition

### 1. Install Dependencies

```bash
npm install
```

### 2. Install Playwright Browsers (for UI tests)

```bash
npx playwright install chromium
```

### 3. Configure Credentials

#### Option A: Environment Variables

```bash
# Windows (PowerShell)
$env:AA_USERNAME = "your-email@example.com"
$env:AA_PASSWORD = "your-password"

# Windows (CMD)
set AA_USERNAME=your-email@example.com
set AA_PASSWORD=your-password

# Linux / macOS
export AA_USERNAME="your-email@example.com"
export AA_PASSWORD="your-password"
```

#### Option B: `.env` File

Create a `.env` file in the project root (it is git-ignored):

```env
AA_USERNAME=your-email@example.com
AA_PASSWORD=your-password
```

> **Note:** If using `.env`, you must first run `npm install dotenv` so Playwright can load the file automatically.

---

### 4. Run Tests

```bash
# Run all tests (UI + API)
npm test

# Run only UI tests (Use Case 1)
npm run test:ui

# Run only API tests (Use Case 2)
npm run test:api

# Run tests with visible browser (headed mode)
npm run test:headed

# View HTML report after test run
npm run report
```

---

## 🧪 Use Case 1: Form with Rules Builder (UI Automation)

**Tag:** `@use-case-1`  
**Test file:** `tests/ui/formWithRulesBuilder.spec.ts`

### Steps Covered

| Test Name                                          | Step |
| -------------------------------------------------- | ---- |
| Log in to Automation Anywhere Community Edition     | 1    |
| Navigate to Automation and create a new Form        | 2    |
| Drag and drop Textbox elements onto the canvas      | 3    |
| Set properties for each Textbox element             | 4    |
| Save the form and navigate to the Rules tab         | 5    |
| Create Rule1 and verify expanded mode               | 6    |
| Add a condition to Rule1 using a Textbox element    | 7    |
| Add a second condition with AND mode                | 8    |
| Add an action to set value on the second Textbox    | 9    |
| Add Rule2 via context menu and create Rule3         | 10   |
| Save the form and verify all rules persist          | 11   |

### Assertions Covered

- ✅ Add Rule button is visible and functional  
- ✅ Rules are listed and displayed in expanded mode  
- ✅ Edit button is present on each rule card  
- ✅ Conditions are correctly configured (element, condition type, value input visibility)  
- ✅ AND/OR condition mode selection works  
- ✅ Actions (Set Value) are properly assigned to target elements  
- ✅ Context menu "Add Rule Below" functions correctly  
- ✅ All rules (Rule1, Rule2, Rule3) are visible in the rules list after creation  
- ✅ Rules persist after form save and page reload  

### Page Objects

| Page Object         | File                          | Responsibility                        |
| ------------------- | ----------------------------- | ------------------------------------- |
| `LoginPage`         | `pages/LoginPage.ts`         | Login flow and dashboard verification |
| `FormBuilderPage`   | `pages/FormBuilderPage.ts`   | Form creation, drag-drop, properties  |
| `RulesBuilderPage`  | `pages/RulesBuilderPage.ts`  | Rules, conditions, actions, context menu |

---

## 🧪 Use Case 2: Learning Instance API Flow (API Automation)

**Tag:** `@use-case-2`  
**Test file:** `tests/api/learningInstance.spec.ts`

### API Endpoints Used

| Method | Endpoint                                   | Purpose                       |
| ------ | ------------------------------------------ | ----------------------------- |
| POST   | `/v2/authentication`                       | Authenticate and get token    |
| POST   | `/cognitive/v3/learninginstances`          | Create a Learning Instance    |

### Steps Covered

| Test Name                                        | Step       |
| ------------------------------------------------ | ---------- |
| TC-API-01: Authenticate and capture auth token   | Step 1     |
| TC-API-02: Create Learning Instance and validate | Steps 2–4  |

### Assertions Covered

- ✅ HTTP status codes (200 OK, 201 Created)  
- ✅ Response time validation (< 5s for auth, < 10s for instance creation)  
- ✅ Response body schema checks (`token`, `user`, `id`, `name`, `status`)  
- ✅ Field-level type validation (string, object)  
- ✅ Functional accuracy — name matches, status is `PRIVATE`  

### API Helper (POM for APIs)

| Class                  | File                        | Responsibility                     |
| ---------------------- | --------------------------- | ---------------------------------- |
| `LearningInstanceAPI`  | `tests/api/apiHelper.ts`   | Auth and Learning Instance API calls |

---

## 🌐 Environment / Configuration Notes

- **Base URL:** `https://community.cloud.automationanywhere.digital`  
- **Browser:** Chromium (headed mode with `slowMo: 500ms` for UI visibility)  
- **Viewport:** 1920 × 1080  
- **Test execution:** Serial (tests depend on previous state)  
- **Workers:** 1 (to maintain test order)  
- **Reports:** HTML report generated in `playwright-report/` folder  
- **Screenshots:** Captured automatically on test failure  
- **Traces:** Collected on first retry for debugging  

> **⚠️ Selector Note:** UI selectors use flexible, role-based and pattern-based locators. Since the Automation Anywhere application is a dynamic SPA, some selectors may require fine-tuning based on the actual DOM structure. Each selector includes inline comments where adjustments might be needed.

---

## 📊 Viewing Test Reports

After a test run, open the HTML report:

```bash
npm run report
```

This opens an interactive report in your browser showing test results, screenshots, and traces.
