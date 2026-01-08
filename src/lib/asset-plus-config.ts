// This configuration now reads from environment variables for security.
// In a real application, this would come from a secure source.
// NOTE: These are placeholders and should be replaced with actual credentials
// in a secure environment variable management system.
export const ASSET_PLUS_CONFIG = {
    tokenUrl: process.env.ASSETPLUS_TOKEN_URL || 'https://auth.bim.cloud/auth/realms/swg_demo/protocol/openid-connect/token',
    apiUrl: process.env.ASSETPLUS_API_URL || 'https://api-dev.assetplus.zone',
    clientId: process.env.ASSETPLUS_CLIENT_ID || 'AssetPlusRax',
    subscriptionKey: process.env.ASSETPLUS_SUBSCRIPTION_KEY || '29606346a81b4b2b939f5370594384a3',
    username: process.env.ASSETPLUS_USERNAME || 'pal.janson@swg.com',
    password: process.env.ASSETPLUS_PASSWORD || 'HuggeJ2050!'
};
