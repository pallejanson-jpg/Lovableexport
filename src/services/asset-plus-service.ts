'use server';

interface SerializableApiConfig {
    tokenUrl: string;
    apiUrl: string;
    clientId: string;
    subscriptionKey: string;
    username: string;
    password?: string;
}

/**
 * Fetches a fresh authentication token from Asset+.
 * This function is not exposed to the client.
 */
const getFreshToken = async (apiConfig: SerializableApiConfig): Promise<string> => {
    const params = new URLSearchParams();
    params.append('grant_type', 'password');
    params.append('client_id', apiConfig.clientId);
    params.append('username', apiConfig.username);
    if (apiConfig.password) {
        params.append('password', apiConfig.password);
    }

    const response = await fetch(apiConfig.tokenUrl, {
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
    return data.access_token;
};


/**
 * Fetches asset data from the AssetPlus API based on a filter.
 * @param filter - The filter to apply to the data fetch.
 * @param apiConfig - The serializable API configuration object.
 * @returns The consolidated data returned from the API.
 */
export async function fetchAssetPlusData(filter: any[], apiConfig: SerializableApiConfig): Promise<any[]> {
    const token = await getFreshToken(apiConfig);

    const payload = { 
        outputType: "raw", 
        apiKey: apiConfig.subscriptionKey,
        filter: filter 
    };

    const apiUrl = `${apiConfig.apiUrl.replace(/\/+$/, '')}/PublishDataServiceGetMerged`;
    console.log("Fetching from Asset+ with payload:", JSON.stringify(payload));

    const response = await fetch(apiUrl, { 
        method: 'POST', 
        headers: { 
            'Authorization': `Bearer ${token}`, 
            'Content-Type': 'application/json',
            'Ocp-Apim-Subscription-Key': apiConfig.subscriptionKey 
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
 * @param apiConfig - The serializable API configuration object.
 * @returns The result from the API.
 */
export async function updateAssetPlus(data: any, apiConfig: SerializableApiConfig): Promise<any> {
    if (!data.fmGuid) {
        throw new Error("fmGuid is required to update an object in Asset+.");
    }
    
    const accessToken = await getFreshToken(apiConfig);

    const updateResponse = await fetch(`${apiConfig.apiUrl}/EditObject?hasFileUpload=false`, {
        method: 'PUT',
        headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
            'Ocp-Apim-Subscription-Key': apiConfig.subscriptionKey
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
