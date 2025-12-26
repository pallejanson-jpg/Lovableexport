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
 * Fetches the entire building hierarchy using the GetBimObjectsByType endpoint.
 * This is a more stable way to get all objects than using a complex filter.
 * @returns The data returned from the API.
 */
export async function getHierarchy(): Promise<any> {
    const config = DEFAULT_APP_CONFIGS.asset_plus;
    const accessToken = await getAssetPlusToken();

    const dataResponse = await fetch(`${config.url}/GetBimObjectsByType`, {
        method: 'GET', // This endpoint uses GET
        headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
            'Ocp-Apim-Subscription-Key': config.subscriptionKey
        },
        cache: 'no-store'
    });

    if (!dataResponse.ok) {
        const errorBody = await dataResponse.text();
        console.error("Asset+ Hierarchy Fetch failed:", errorBody);
        throw new Error(`Hierarchy fetch failed: ${dataResponse.status}`);
    }
    
    const result = await dataResponse.json();
    return result || [];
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

/**
 * Updates an object in Asset+
 * @param data - The data object to update. Must contain an fmGuid.
 * @returns The result from the API.
 */
export async function updateAssetPlus(data: any): Promise<any> {
    if (!data.fmGuid) {
        throw new Error("fmGuid is required to update an object in Asset+.");
    }
    
    const config = DEFAULT_APP_CONFIGS.asset_plus;
    const accessToken = await getAssetPlusToken();

    const payload = {
        "data": [data],
        "identity": ["fmGuid"],
        "ignoreMissing": "false", // Do not create new if not exists
        "purge": "false"
    };

    // The correct endpoint for publishing data changes is PublishDataServicePost
    const updateResponse = await fetch(`${config.url}/PublishDataServicePost`, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
            'Ocp-Apim-Subscription-Key': config.subscriptionKey
        },
        body: JSON.stringify(payload),
        cache: 'no-store'
    });

    if (!updateResponse.ok) {
        const errorBody = await updateResponse.text();
        console.error("Asset+ Data Update failed:", errorBody);
        throw new Error(`Data update failed: ${updateResponse.status} - ${errorBody}`);
    }

    return await updateResponse.json();
}

/**
 * Fetches property data for BIM objects using their fmGuids.
 * @param params - An object containing fmGuids to query.
 * @returns An array of property data for the requested objects.
 */
export async function getBimObjectPropertyData(params: { fmGuids: string[] }): Promise<any[]> {
    const config = DEFAULT_APP_CONFIGS.asset_plus;
    const accessToken = await getAssetPlusToken();

    const payload = {
        apiKey: config.subscriptionKey, // This was the missing piece
        fmGuids: params.fmGuids,
    };

    const response = await fetch(`${config.url}/GetBimObjectPropertyData`, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
            'Ocp-Apim-Subscription-Key': config.subscriptionKey,
        },
        body: JSON.stringify(payload),
        cache: 'no-store',
    });

    if (!response.ok) {
        const errorBody = await response.text();
        console.error("Asset+ GetBimObjectPropertyData failed:", errorBody);
        throw new Error(`GetBimObjectPropertyData failed: ${response.status} - ${errorBody}`);
    }

    return await response.json();
}
    