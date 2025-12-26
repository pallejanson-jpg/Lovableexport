'use server';

import { DEFAULT_APP_CONFIGS } from '@/lib/constants';

// This is a simplified representation. A real implementation should handle token caching and refreshing.
async function getAssetPlusToken() {
    const config = DEFAULT_APP_CONFIGS.asset_plus;
    if (!config.url || !config.authUrl || !config.clientId || !config.username || !config.password) {
        throw new Error("Asset+ configuration is incomplete.");
    }

    const tokenParams = new URLSearchParams();
    tokenParams.append('grant_type', 'password');
    tokenParams.append('client_id', config.clientId);
    tokenParams.append('username', config.username);
    tokenParams.append('password', config.password);

    const tokenResponse = await fetch(config.authUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: tokenParams,
        cache: 'no-store' // Avoid caching token requests
    });

    if (!tokenResponse.ok) {
        const errorBody = await tokenResponse.text();
        console.error("Asset+ Authentication failed:", errorBody);
        throw new Error(`Authentication failed: ${tokenResponse.status}`);
    }
    
    const tokenData = await tokenResponse.json();
    return tokenData.access_token;
}

/**
 * Queries the Asset+ API with a given filter.
 * @param filter - The filter to apply to the query, following the Asset+ API's filter format.
 * @returns The data returned from the API.
 */
export async function queryAssetPlus(filter: any[]): Promise<any> {
    const config = DEFAULT_APP_CONFIGS.asset_plus;
    const accessToken = await getAssetPlusToken();

    const payload = {
        outputType: "raw",
        apiKey: config.subscriptionKey,
        filter: filter
    };

    const dataResponse = await fetch(`${config.url}/PublishDataServiceGetMerged`, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
            'Ocp-Apim-Subscription-Key': config.subscriptionKey
        },
        body: JSON.stringify(payload),
        cache: 'no-store' // Ensure fresh data for each query
    });

    if (!dataResponse.ok) {
        const errorBody = await dataResponse.text();
        console.error("Asset+ Data Fetch failed:", errorBody);
        throw new Error(`Data fetch failed: ${dataResponse.status}`);
    }
    
    const result = await dataResponse.json();
    return result.data || [];
}
