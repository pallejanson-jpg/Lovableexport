'use server';

import { ASSET_PLUS_CONFIG } from '@/lib/asset-plus-config';
import { randomUUID } from 'crypto';

let tokenCache = {
    accessToken: '',
    expiresAt: 0
};

/**
 * Fetches a fresh authentication token from Asset+ if the cached one is expired.
 * This function is not exposed to the client.
 */
const getAuthToken = async (): Promise<string> => {
    if (tokenCache.accessToken && Date.now() < tokenCache.expiresAt) {
        return tokenCache.accessToken;
    }

    if (!ASSET_PLUS_CONFIG.tokenUrl || !ASSET_PLUS_CONFIG.clientId || !ASSET_PLUS_CONFIG.username || !ASSET_PLUS_CONFIG.password) {
        throw new Error("Asset+ configuration is incomplete. Please check environment variables.");
    }

    const params = new URLSearchParams();
    params.append('grant_type', 'password');
    params.append('client_id', ASSET_PLUS_CONFIG.clientId);
    params.append('username', ASSET_PLUS_CONFIG.username);
    params.append('password', ASSET_PLUS_CONFIG.password);

    const response = await fetch(ASSET_PLUS_CONFIG.tokenUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: params,
        cache: 'no-store'
    });

    if (!response.ok) {
        const errorBody = await response.text();
        console.error("Asset+ Token Renewal failed:", errorBody);
        throw new Error(`Could not renew token: ${response.status}`);
    }

    const data = await response.json();
    tokenCache = {
        accessToken: data.access_token,
        expiresAt: Date.now() + (data.expires_in - 60) * 1000 // Refresh 1 minute before expiry
    };

    return tokenCache.accessToken;
};


/**
 * Fetches asset data from the AssetPlus API based on a filter.
 * @param filter - The filter to apply to the data fetch.
 * @returns The consolidated data returned from the API.
 */
export async function fetchAssetPlusData(filter: any[]): Promise<any[]> {
    const token = await getAuthToken();

    if (!ASSET_PLUS_CONFIG.apiUrl || !ASSET_PLUS_CONFIG.subscriptionKey) {
        throw new Error("Asset+ API URL or Subscription Key is not configured.");
    }

    const payload = { 
        outputType: "consolidated", 
        apiKey: ASSET_PLUS_CONFIG.subscriptionKey,
        filter: filter 
    };

    const apiUrl = `${ASSET_PLUS_CONFIG.apiUrl.replace(/\/+$/, '')}/PublishDataServiceGetMerged`;
    console.log("Fetching from Asset+ with payload:", JSON.stringify(payload));

    const response = await fetch(apiUrl, { 
        method: 'POST', 
        headers: { 
            'Authorization': `Bearer ${token}`, 
            'Content-Type': 'application/json',
            'Ocp-Apim-Subscription-Key': ASSET_PLUS_CONFIG.subscriptionKey 
        }, 
        body: JSON.stringify(payload),
        cache: 'no-store'
    });

    if (!response.ok) {
        const errorBody = await response.text();
        console.error("Asset+ API Error:", errorBody);
        throw new Error(`API Error: ${response.status} - ${errorBody}`);
    }

    const result = await response.json();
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

    if (!ASSET_PLUS_CONFIG.apiUrl || !ASSET_PLUS_CONFIG.subscriptionKey) {
        throw new Error("Asset+ API URL or Subscription Key is not configured.");
    }
    
    const accessToken = await getAuthToken();

    const updateResponse = await fetch(`${ASSET_PLUS_CONFIG.apiUrl}/EditObject?hasFileUpload=false`, {
        method: 'PUT',
        headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
            'Ocp-Apim-Subscription-Key': ASSET_PLUS_CONFIG.subscriptionKey
        },
        body: JSON.stringify(data),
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
 * Creates a new object in Asset+.
 * @param data - The data for the new object.
 * @returns The created object from the API.
 */
export async function createAssetPlusObject(data: any): Promise<any> {
    if (!data.designation || !data.commonName || !data.category || !data.type) {
        throw new Error("Missing mandatory fields for creating an asset.");
    }

    if (!ASSET_PLUS_CONFIG.apiUrl || !ASSET_PLUS_CONFIG.subscriptionKey) {
        throw new Error("Asset+ API URL or Subscription Key is not configured.");
    }

    const accessToken = await getAuthToken();

    const parentFmGuids = [data.buildingFmGuid, data.levelFmGuid, data.inRoomFmGuid].filter(Boolean);

    const payload = {
        bimObject: {
            fmGuid: randomUUID(),
            designation: data.designation,
            commonName: data.commonName,
            category: data.category, // Correctly use just the category
            type: data.type,         // Correctly use just the type
            externalType: `${data.category}.${data.type}`, // Correctly construct externalType
            objectType: data.objectType,
            existsInModel: data.existsInModel,
        },
        parentFmGuids: parentFmGuids
    };

    const createResponse = await fetch(`${ASSET_PLUS_CONFIG.apiUrl}/AddObject`, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
            'Ocp-Apim-Subscription-Key': ASSET_PLUS_CONFIG.subscriptionKey
        },
        body: JSON.stringify(payload),
        cache: 'no-store'
    });

    if (!createResponse.ok) {
        const errorBody = await createResponse.text();
        console.error("Asset+ Object Creation failed:", errorBody);
        throw new Error(`Object creation failed: ${createResponse.status} - ${errorBody}`);
    }

    return await createResponse.json();
}

/**
 * Returns a valid JWT for the Asset+ API.
 * This function IS exposed to the client to be used by the Asset+ viewer.
 */
export async function getAssetPlusToken(): Promise<string> {
    return getAuthToken();
}
