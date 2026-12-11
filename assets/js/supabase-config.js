/* JM VERTEX TECHNOLOGIES PVT LTD — Production Site Configuration (Static / Web3Forms) */
(function (global) {
  'use strict';

  var WEB3FORMS_CONFIG = {
    // Web3Forms Access Keys (per-form keys are also embedded in contact.html and hiring.html):
    accessKey: '18aa1f27-e406-45a0-970c-8e6c6440ea82',
    hiringAccessKey: '7586d20e-9907-440b-9f58-1bbc2e3b27c4',
    endpoint: 'https://api.web3forms.com/submit',
    fromName: 'JM Vertex Technologies Website',
    primaryRecipient: 'founder@jmvertextechnologies.com',
    ccRecipient: 'founder.cao@jmvertextechnologies.com'
  };

  // No database configured (static site deployment)
  global.JM_SUPABASE_CONFIG = { url: '', anonKey: '', isConfigured: false };
  global.JM_WEB3FORMS_CONFIG = WEB3FORMS_CONFIG;
})(window);
