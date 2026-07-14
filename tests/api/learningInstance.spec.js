import { test, expect } from '@playwright/test';
import { LearningInstanceAPI } from './apiHelper';
import { LEARNING_INSTANCE_PAYLOAD } from './payload';

/*
 * =====================================================
 * CONFIGURATION — Update these before running the tests
 * =====================================================
 */
const BASE_URL = 'https://community.cloud.automationanywhere.digital';

const USER_CREDENTIALS = {
  username: process.env.AA_USERNAME ?? 'your-email@example.com',
  password: process.env.AA_PASSWORD ?? 'your-password'
};

/*
 * ===================================================
 * Use Case 2: Learning Instance API Flow
 * ===================================================
 * Steps:
 *   1. Authenticate via API and capture auth token
 *   2. Create a Learning Instance (document type: Invoice) via API
 *   3. Validate the created instance
 *
 * Assertions:
 *   - HTTP status codes (200 OK, 201 Created)
 *   - Response time
 *   - Response body schema and field-level checks (id, name, status)
 *   - Functional accuracy (instance created with correct data and status)
 */
test.describe('@use-case-2 Learning Instance API Flow', () => {
  let authToken;
  let api;

  // The payload is now imported from payload.ts

  // We will initialize LearningInstanceAPI within each test using the test's request fixture

  // -----------------------------------------------------------
  // Step 1: Authenticate via API using credentials and capture
  //         the auth token for subsequent requests.
  // -----------------------------------------------------------
  test('TC-API-01: Authenticate and capture auth token', async ({ request }) => {
    const api = new LearningInstanceAPI(request, BASE_URL);
    const startTime = Date.now();

    const response = await api.authenticate(USER_CREDENTIALS);

    const responseTime = Date.now() - startTime;

    // Assert HTTP status code is 200 OK
    expect(response.status(), 'Authentication should return 200 OK').toBe(200);

    // Assert response time is reasonable (< 5 seconds)
    console.log(`  Authentication Response Time: ${responseTime} ms`);
    expect(responseTime, 'Response time should be less than 5 seconds').toBeLessThan(5000);

    const body = await response.json();

    // Assert response body contains the 'token' field
    expect(body, 'Response should contain a token field').toHaveProperty('token');
    expect(typeof body.token, 'Token should be a string').toBe('string');
    expect(body.token.length, 'Token should not be empty').toBeGreaterThan(0);

    // Assert response body contains the 'user' object
    expect(body, 'Response should contain a user object').toHaveProperty('user');
    expect(typeof body.user, 'User should be an object').toBe('object');

    // Store token for subsequent tests
    authToken = body.token;
    console.log(`  Auth Token captured successfully (length: ${authToken.length})`);
  });

  // -----------------------------------------------------------
  // Step 2 & 3: Create a Learning Instance with document type
  //             Invoice and validate the created instance.
  // -----------------------------------------------------------
  test('TC-API-02: Create Learning Instance and validate response', async ({ request }) => {
    // Ensure authentication was successful before proceeding
    test.skip(!authToken, 'Skipping: Auth token is required — run TC-API-01 first');

    const api = new LearningInstanceAPI(request, BASE_URL);
    const startTime = Date.now();

    // Append timestamp to ensure name uniqueness
    const payload = { ...LEARNING_INSTANCE_PAYLOAD, name: `Invoice_Test_${Date.now()}` };
    const response = await api.createLearningInstance(authToken, payload);

    const responseTime = Date.now() - startTime;

    // ---- Assertion 1: HTTP Status Code ----
    expect(
      [200, 201].includes(response.status()),
      `Expected 200 or 201, got ${response.status()}`
    ).toBeTruthy();
    console.log(`  Create Instance Status: ${response.status()}`);

    // ---- Assertion 2: Response Time ----
    console.log(`  Create Instance Response Time: ${responseTime} ms`);
    expect(responseTime, 'Response time should be less than 10 seconds').toBeLessThan(10000);

    const body = await response.json();
    console.log(`  Response Body:`, JSON.stringify(body, null, 2));

    // ---- Assertion 3: Response Body Schema Checks ----
    // Verify 'id' field exists and is a valid type
    expect(body, 'Response should contain an id field').toHaveProperty('id');
    expect(
      ['string', 'number'].includes(typeof body.id),
      `id should be a string or number, got ${typeof body.id}`
    ).toBeTruthy();

    // Verify 'name' field matches the request payload
    expect(body, 'Response should contain a name field').toHaveProperty('name');
    expect(body.name, 'Name should match the requested name').toBe(payload.name);

    // Verify 'status' field exists and equals 'PRIVATE'
    expect(body, 'Response should contain a status field').toHaveProperty('status');
    expect(body.status, 'Status should be PRIVATE for a newly created instance').toBe('PRIVATE');

    // ---- Assertion 4: Functional Accuracy ----
    // Instance was created with correct data
    console.log(`  ✓ Learning Instance created successfully`);
    console.log(`    ID: ${body.id}`);
    console.log(`    Name: ${body.name}`);
    console.log(`    Status: ${body.status}`);
  });
});