import { Configuration } from '@azure/msal-browser';

// Azure AD B2C Configuration
export const msalConfig: Configuration = {
  auth: {
    clientId: process.env.REACT_APP_AZURE_CLIENT_ID || 'your-client-id',
    authority: process.env.REACT_APP_AZURE_AUTHORITY || 'https://your-tenant.b2clogin.com/your-tenant.onmicrosoft.com/B2C_1_signupsignin',
    knownAuthorities: [process.env.REACT_APP_AZURE_KNOWN_AUTHORITY || 'your-tenant.b2clogin.com'],
    redirectUri: '/',
  },
  cache: {
    cacheLocation: 'sessionStorage',
    storeAuthStateInCookie: false,
  },
};

// Scopes for API access
export const loginRequest = {
  scopes: ['openid', 'profile', 'email'],
};

// API Configuration
export const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'https://your-function-app.azurewebsites.net/api';

// Azure Blob Storage Configuration
export const BLOB_BASE_URL = process.env.REACT_APP_BLOB_BASE_URL || 'https://yourstorageaccount.blob.core.windows.net';