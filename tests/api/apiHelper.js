import { APIRequestContext, APIResponse } from '@playwright/test';

/**
 * LearningInstanceAPI - Page Object Model for API automation.
 * Encapsulates all API interactions for the Learning Instance flow.
 */
export class LearningInstanceAPI {
  request;
  baseUrl;

  constructor(request, baseUrl) {
    this.request = request;
    this.baseUrl = baseUrl;
  }

  /**
   * Authenticates with the Automation Anywhere API and returns the response.
   * Endpoint: POST /v2/authentication
   */
  async authenticate(credentials) {
    const response = await this.request.post(`${this.baseUrl}/v2/authentication`, {
      data: credentials
    });
    return response;
  }

  /**
   * Creates a new Learning Instance via API.
   * Endpoint: POST /cognitive/v3/learninginstances
   */
  async createLearningInstance(token, payload) {
    const response = await this.request.post(`${this.baseUrl}/cognitive/v3/learninginstances`, {
      headers: {
        'X-Authorization': token,
        'Content-Type': 'application/json'
      },
      data: payload
    });
    return response;
  }
}