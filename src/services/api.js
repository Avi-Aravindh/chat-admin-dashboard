import axios from 'axios';

const CORE_CHAT_API = 'http://localhost:3001';
const LLM_API = 'http://localhost:3003';

export const api = {
  // Database operations
  async resetDatabase() {
    return axios.post(`${CORE_CHAT_API}/api/admin/reset`);
  },

  // Generate synthetic messages
  async generateMessages(config) {
    return axios.post(`${CORE_CHAT_API}/api/admin/generate`, config);
  },

  // Get all messages
  async getAllMessages() {
    return axios.get(`${CORE_CHAT_API}/api/admin/messages`);
  },

  // Get metrics
  async getMetrics() {
    return axios.get(`${CORE_CHAT_API}/api/admin/metrics`);
  },

  // Test scenarios
  async runScenario(scenarioName) {
    return axios.post(`${CORE_CHAT_API}/api/admin/scenario`, { scenario: scenarioName });
  },

  // LLM operations
  async getSummary(channelId, sinceTimestamp = 0) {
    return axios.post(`${LLM_API}/api/llm/summary`, { channelId, sinceTimestamp });
  },

  async searchMessages(channelId, query) {
    return axios.post(`${LLM_API}/api/llm/search`, { channelId, query });
  }
};