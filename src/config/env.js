/**
 * Machina Predictive Maintenance - Environment & API Configuration
 */
const ENV_CONFIG = {
  // Production Webhook URL from SNS Hub AgentBuilder
  DEFAULT_WEBHOOK_URL: 'https://api.agents.snsihub.ai/webhook/0210ba9a-3b98-49bf-9a32-6a0f13fd467b',
  
  // Storage key for user override
  STORAGE_KEY_WEBHOOK: 'machina_production_webhook_url',
  STORAGE_KEY_POLL_INTERVAL: 'machina_poll_interval_ms',
  STORAGE_KEY_AUTO_SYNC: 'machina_auto_sync_enabled',
  
  // Request timeout in milliseconds
  REQUEST_TIMEOUT_MS: 15000,
  
  // Default Polling cadence (15s, 30s, or 60s)
  DEFAULT_POLL_INTERVAL_MS: 30000,
  
  // HTTP configuration
  HTTP_METHOD: 'POST',
  HEADERS: {
    'Content-Type': 'application/json',
    'Accept': 'application/json, text/plain, */*'
  },
  
  getWebhookUrl() {
    return localStorage.getItem(this.STORAGE_KEY_WEBHOOK) || this.DEFAULT_WEBHOOK_URL;
  },
  
  setWebhookUrl(url) {
    if (url && typeof url === 'string') {
      localStorage.setItem(this.STORAGE_KEY_WEBHOOK, url.trim());
    }
  },
  
  getPollInterval() {
    const val = localStorage.getItem(this.STORAGE_KEY_POLL_INTERVAL);
    return val ? parseInt(val, 10) : this.DEFAULT_POLL_INTERVAL_MS;
  },
  
  setPollInterval(ms) {
    localStorage.setItem(this.STORAGE_KEY_POLL_INTERVAL, String(ms));
  }
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = ENV_CONFIG;
}
