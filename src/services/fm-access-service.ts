'use server';

// This configuration now reads from environment variables for security.
const FM_ACCESS_CONFIG = {
    tokenUrl: process.env.FMACCESS_TOKEN_URL || '',
    apiUrl: process.env.FMACCESS_API_URL || '',
    clientId: process.env.FMACCESS_CLIENT_ID || '',
    username: process.env.FMACCESS_USERNAME || '',
    password: process.env.FMACCESS_PASSWORD || '',
    tenantId: process.env.FMACCESS_TENANT_ID || ''
};

let tokenCache = {
    accessToken: '',
    expiresAt: 0
};

let versionCache = {
    versionId: '',
    expiresAt: 0,
};

/**
 * Fetches a fresh authentication token from FM Access if the cached one is expired.
 */
const getAuthToken = async (): Promise<string> => {
    if (tokenCache.accessToken && Date.now() < tokenCache.expiresAt) {
        return tokenCache.accessToken;
    }

    if (!FM_ACCESS_CONFIG.tokenUrl || !FM_ACCESS_CONFIG.clientId || !FM_ACCESS_CONFIG.username || !FM_ACCESS_CONFIG.password) {
        throw new Error("FM Access configuration is incomplete. Please check environment variables.");
    }

    const params = new URLSearchParams();
    params.append('grant_type', 'password');
    params.append('client_id', FM_ACCESS_CONFIG.clientId);
    params.append('username', FM_ACCESS_CONFIG.username);
    params.append('password', FM_ACCESS_CONFIG.password);
    params.append('scope', 'openid');

    const response = await fetch(FM_ACCESS_CONFIG.tokenUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: params,
        cache: 'no-store'
    });

    if (!response.ok) {
        const errorBody = await response.text();
        console.error("FM Access Token Renewal failed:", errorBody);
        throw new Error(`Could not renew FM Access token: ${response.status}`);
    }

    const data = await response.json();
    tokenCache = {
        accessToken: data.access_token,
        expiresAt: Date.now() + (data.expires_in - 60) * 1000 // Refresh 1 minute before expiry
    };

    return tokenCache.accessToken;
};


/**
 * Fetches the latest HDC Version ID from the /system/versions/latest endpoint.
 */
const getVersionId = async (token: string): Promise<string> => {
    if (versionCache.versionId && Date.now() < versionCache.expiresAt) {
        return versionCache.versionId;
    }

    if (!FM_ACCESS_CONFIG.apiUrl) {
         throw new Error("FM Access API URL is not configured.");
    }

    // Correctly construct the URL for the version endpoint.
    // The version endpoint is likely at the root of the API domain, not under /v2.
    const baseUrl = new URL(FM_ACCESS_CONFIG.apiUrl);
    const versionEndpoint = `${baseUrl.origin}/system/versions/latest`;
    
    console.log("Fetching Version ID from endpoint:", versionEndpoint);
    
    const response = await fetch(versionEndpoint, { 
        headers: { 
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        },
        cache: 'no-store'
    });

    if (!response.ok) {
        const errorBody = await response.text();
        throw new Error(`Could not fetch Version ID: ${response.status} - ${errorBody}`);
    }

    const data = await response.json();
    const versionId = data?.id;
    
    if (!versionId) {
        throw new Error("Could not extract a valid system version ID from the API response.");
    }
    
    versionCache = {
        versionId: versionId,
        expiresAt: Date.now() + (5 * 60 * 1000) // Cache version ID for 5 minutes
    };

    return versionCache.versionId;
}


/**
 * Fetches documents from the FM Access API for a specific facility (fmGuid).
 * @param fmGuid - The fmGuid of the building to fetch documents for.
 * @returns An array of document objects.
 */
export async function fetchFmAccessDocuments(fmGuid: string): Promise<any[]> {
    if (!fmGuid) {
        throw new Error("fmGuid is required to fetch documents from FM Access.");
    }

    try {
        const token = await getAuthToken();
        const versionId = await getVersionId(token);

        const documentsEndpoint = `${FM_ACCESS_CONFIG.apiUrl}/documents?fmGuid=${fmGuid}`;
        console.log(`Fetching documents from: ${documentsEndpoint} with versionId: ${versionId}`);

        const response = await fetch(documentsEndpoint, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'X-Hdc-Version-Id': versionId,
                'Content-Type': 'application/json'
            },
            cache: 'no-store'
        });

        const responseText = await response.text();
        console.log('FM Access Raw Response:', responseText);

        if (!response.ok) {
            throw new Error(`Failed to fetch documents: ${response.status} - ${responseText}`);
        }
        
        if (!responseText) {
            console.log('FM Access API returned an empty response.');
            return [];
        }

        let documents;
        try {
            documents = JSON.parse(responseText);
        } catch (jsonError) {
             console.error("Failed to parse JSON from FM Access:", jsonError);
             throw new Error(`API returned invalid data that could not be parsed. Response body: ${responseText}`);
        }

        if (!Array.isArray(documents)) {
             console.error("Parsed data from FM Access is not an array:", documents);
             throw new Error('API did not return a valid list of documents.');
        }
        
        return documents.map((doc: any) => ({
             id: doc.id,
             name: doc.fileName || 'Unnamed Document',
             category: doc.documentType?.name || 'Okategoriserad',
             date: doc.createdDate ? new Date(doc.createdDate).toLocaleDateString() : 'Okänt datum',
             url: doc.url,
        }));

    } catch (error) {
        // Log the error and re-throw it to be caught by the calling component
        console.error("Error in fetchFmAccessDocuments:", error);
        throw error;
    }
}


/**
 * Tests the connection to FM Access by trying to fetch a token.
 * @returns {Promise<boolean>} True if successful, otherwise throws an error.
 */
export async function testFmAccessConnection(): Promise<boolean> {
    // Invalidate cache to ensure a fresh login attempt
    tokenCache = { accessToken: '', expiresAt: 0 };
    
    try {
        const token = await getAuthToken();
        return !!token;
    } catch (error) {
        // The error from getAuthToken is descriptive enough, just re-throw it.
        throw error;
    }
}
