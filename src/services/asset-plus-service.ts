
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
 * Performs a single API call to fetch data based on a filter.
 * @param token - The authentication token.
 * @param filter - The filter to apply to the query.
 * @returns The data returned from the API.
 */
const performApiCall = async (token: string, filter: any): Promise<any[]> => {
    const payload = { 
        outputType: "raw", 
        apiKey: DEFAULT_CONFIG.subscriptionKey, 
        filter: filter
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
        console.error(`Asset+ API Error for filter ${JSON.stringify(filter)}:`, errorBody);
        throw new Error(`API Error: ${response.status} - ${errorBody}`);
    }

    const result = await response.json(); 
    return result.data || [];
};

/**
 * Fetches asset data from the AssetPlus API. If no filter is provided, it fetches a default
 * set of objects (buildings, levels, spaces, assets) by making separate calls for each object type
 * to avoid server-side memory limits.
 * @param filter - Optional specific filter. If not provided, fetches all default types.
 * @returns The consolidated data returned from the API.
 */
export async function fetchAssetPlusData(filter?: any): Promise<any[]> {
    const token = await getFreshToken();

    // If a specific filter is provided, use it directly.
    if (filter) {
        return await performApiCall(token, filter);
    }

    // If no filter is provided, fetch all object types in separate calls to avoid memory limits on the server.
    const objectTypesToFetch = [2, 3, 4]; // 2=Buildings, 3=Spaces, 4=Assets
    const allData: any[] = [];

    // Use Promise.all to run requests in parallel.
    const promises = objectTypesToFetch.map(objectType => 
        performApiCall(token, [["objectType", "=", objectType]])
    );

    const results = await Promise.all(promises);

    // Flatten the array of arrays into a single array.
    results.forEach(data => allData.push(...data));

    return allData;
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
