// This configuration now reads from environment variables for security.
// In a real application, this would come from a secure source.
export const ASSET_PLUS_CONFIG = {
    tokenUrl: process.env.ASSETPLUS_TOKEN_URL || '',
    apiUrl: process.env.ASSETPLUS_API_URL || '',
    clientId: process.env.ASSETPLUS_CLIENT_ID || '',
    subscriptionKey: process.env.ASSETPLUS_SUBSCRIPTION_KEY || '',
    username: process.env.ASSETPLUS_USERNAME || '',
    password: process.env.ASSETPLUS_PASSWORD || ''
};
