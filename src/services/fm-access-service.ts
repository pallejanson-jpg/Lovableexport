'use server';

// This is a placeholder config. In a real app, this would come from a secure source.
// It will be populated from the ApiConfigModal, but we need defaults.
const FM_ACCESS_CONFIG = {
    tokenUrl: "https://auth.bim.cloud/auth/realms/swg_demo/protocol/openid-connect/token",
    apiUrl: "https://api-dev.fma.zone/v2",
    clientId: "HDCAgent Basic",
    username: "paljanson@swg.com",
    password: "Huggej2050!",
    tenantId: "your-fma-tenant-id" // This might need to be configured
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
 * Fetches the latest HDC Version ID.
 * This is a placeholder and needs the correct endpoint.
 */
const getVersionId = async (token: string): Promise<string> => {
    if (versionCache.versionId && Date.now() < versionCache.expiresAt) {
        return versionCache.versionId;
    }

    //
    // TODO: Replace with the actual endpoint for fetching the system version ID.
    //
    const versionEndpoint = `${FM_ACCESS_CONFIG.apiUrl}/system/versions/latest`; 
    console.log("Fetching Version ID from placeholder endpoint:", versionEndpoint);
    
    //
    // --- SIMULATED RESPONSE ---
    //
    // In a real scenario, an actual fetch call would be made, e.g.:
    // const response = await fetch(versionEndpoint, { headers: { 'Authorization': `Bearer ${token}` } });
    // const data = await response.json();
    // const versionId = data.id; 
    //
    const versionId = "mock-version-id-12345"; // Using a mock ID for now
    // --- END SIMULATION ---
    
    if (!versionId) {
        throw new Error("Could not fetch a valid system version ID.");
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

        // --- SIMULATED RESPONSE ---
        // This block now *only* returns mock data after successfully getting a token.
        // If token fails, the error will be thrown and this part won't be reached.
        console.log(`Successfully got token. Now returning SIMULATED document data for fmGuid: ${fmGuid}`);
        
        return [
            { id: 'doc1', name: '(SIMULERAD DATA) Bygglovsritning A-01.pdf', category: 'Ritning', date: '2022-05-10', url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf' },
            { id: 'doc2', name: 'OVK-protokoll 2023.pdf', category: 'Besiktning', date: '2023-11-20', url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf' },
            { id: 'doc3', name: 'Energideklaration.pdf', category: 'Deklaration', date: '2021-08-01', url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf' },
            { id: 'doc4', name: 'Relationshandlingar El.dwg', category: 'Ritning', date: '2022-06-15', url: '#' },
        ];
        // --- END SIMULATION ---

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
