
'use server';

const DEFAULT_CONFIG = {
  tokenUrl: "https://sso-test.serviceworksglobal.cloud/realms/AssetPlusStaging/protocol/openid-connect/token",
  apiUrl: "https://stage-demo-asset-plus.serviceworksglobal.cloud/api/v1/AssetDB",
  clientId: "asset-api",
  subscriptionKey: "e132b81e-45ba-43a3-8513-83d77ab2dbb7",
  username: "paljanson@swg.com",
  password: "Huggej2050!" 
};

/**
 * Fetches a fresh authentication token from Asset+.
 * This function is not exposed to the client.
 */
const getFreshToken = async (): Promise<string> => {
    const params = new URLSearchParams();
    params.append('grant_type', 'password');
    params.append('client_id', DEFAULT_CONFIG.clientId);
    params.append('username', DEFAULT_CONFIG.username);
    params.append('password', DEFAULT_CONFIG.password);

    const response = await fetch(DEFAULT_CONFIG.tokenUrl, {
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
 * Fetches asset data from the AssetPlus API. If no filter is provided, it fetches a default
 * set of objects (buildings, levels, spaces, assets).
 * @param filter - Optional filter to apply to the query.
 * @returns The data returned from the API.
 */
export async function fetchAssetPlusData(filter?: any): Promise<any[]> {
    const token = await getFreshToken();

    // The filter from the working Tree app fetches buildings, levels, and spaces.
    // This is a good default for the navigator tree. If a specific filter is passed, use it instead.
    const defaultFilter = [
        ["objectType", "=", 2], "or", 
        ["objectType", "=", 3], "or",
        ["objectType", "=", 4]
    ];
    
    const payload = { 
        outputType: "raw", 
        apiKey: DEFAULT_CONFIG.subscriptionKey, 
        filter: filter || defaultFilter
    };

    const apiUrl = `${DEFAULT_CONFIG.apiUrl.replace(/\/+$/, '')}/PublishDataServiceGetMerged`;

    const response = await fetch(apiUrl, { 
        method: 'POST', 
        headers: { 
            'Authorization': `Bearer ${token}`, 
            'Content-Type': 'application/json', 
            'Ocp-Apim-Subscription-Key': DEFAULT_CONFIG.subscriptionKey 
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
    
    const accessToken = await getFreshToken();

    const updateResponse = await fetch(`${DEFAULT_CONFIG.apiUrl}/EditObject?hasFileUpload=false`, {
        method: 'PUT',
        headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
            'Ocp-Apim-Subscription-Key': DEFAULT_CONFIG.subscriptionKey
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
