'use server';

// This configuration now reads from environment variables for security.
type FmAccessConfig = {
    tokenUrl: string;
    apiUrl: string;
    clientId: string;
    username: string;
    password: string;
    tenantId: string;
};

// Function to get config, trying localStorage first for demo purposes, then env variables.
const getFmAccessConfig = (): FmAccessConfig => {
    if (typeof window !== 'undefined') {
        const storedConfig = localStorage.getItem('fmAccessConfig');
        if (storedConfig) {
            return JSON.parse(storedConfig);
        }
    }
    return {
        tokenUrl: process.env.NEXT_PUBLIC_FMACCESS_TOKEN_URL || '',
        apiUrl: process.env.NEXT_PUBLIC_FMACCESS_API_URL || '',
        clientId: process.env.NEXT_PUBLIC_FMACCESS_CLIENT_ID || '',
        username: process.env.NEXT_PUBLIC_FMACCESS_USERNAME || '',
        password: process.env.NEXT_PUBLIC_FMACCESS_PASSWORD || '',
        tenantId: process.env.NEXT_PUBLIC_FMACCESS_TENANT_ID || ''
    };
};

const getSystemInfoUrl = (apiUrl: string): string => {
    if (!apiUrl) return '';
    try {
        // Example apiUrl: https://swg-demo.bim.cloud/api/v2
        // We want: https://swg-demo.bim.cloud/api/systeminfo/json
        const url = new URL(apiUrl);
        // Go up one level from /api/v2 to /api/
        const basePath = url.pathname.substring(0, url.pathname.lastIndexOf('/'));
        url.pathname = `${basePath}/systeminfo/json`;
        return url.href;
    } catch (e) {
        console.error("Could not derive system info URL from API URL:", apiUrl);
        return '';
    }
}


let tokenCache = {
    accessToken: '',
    expiresAt: 0
};

let versionCache: Record<string, { versionId: string, expiresAt: number }> = {};


/**
 * Fetches a fresh authentication token from FM Access if the cached one is expired.
 */
const getAuthToken = async (config: FmAccessConfig): Promise<string> => {
    if (tokenCache.accessToken && Date.now() < tokenCache.expiresAt) {
        return tokenCache.accessToken;
    }

    if (!config.tokenUrl || !config.clientId || !config.username || !config.password) {
        throw new Error("FM Access-konfigurationen är ofullständig. Kontrollera API-inställningarna.");
    }

    const params = new URLSearchParams();
    params.append('grant_type', 'password');
    params.append('client_id', config.clientId);
    params.append('username', config.username);
    params.append('password', config.password);
    params.append('scope', 'openid');

    const response = await fetch(config.tokenUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: params,
        cache: 'no-store'
    });

    if (!response.ok) {
        const errorBody = await response.text();
        console.error("FM Access Token Renewal failed:", errorBody);
        throw new Error(`Kunde inte förnya FM Access-token: ${response.status}`);
    }

    const data = await response.json();
    tokenCache = {
        accessToken: data.access_token,
        expiresAt: Date.now() + (data.expires_in - 60) * 1000 // Refresh 1 minute before expiry
    };

    return tokenCache.accessToken;
};


/**
 * Fetches the latest HDC Version ID from the /systeminfo/json endpoint.
 * Caches the version ID per tenant.
 */
const getVersionId = async (config: FmAccessConfig, token: string): Promise<string> => {
    const tenantId = config.tenantId;
    if (!tenantId) {
        throw new Error("FM Access Tenant ID (Domänkod) är inte konfigurerat.");
    }

    if (versionCache[tenantId] && Date.now() < versionCache[tenantId].expiresAt) {
        return versionCache[tenantId].versionId;
    }
    
    const systemInfoUrl = getSystemInfoUrl(config.apiUrl);
    if (!systemInfoUrl) {
         throw new Error("Kunde inte härleda System Info URL från API URL. Kontrollera att API URL är korrekt.");
    }

    console.log(`Fetching Version ID for tenant ${tenantId} from endpoint:`, systemInfoUrl);
    
    const response = await fetch(systemInfoUrl, { 
        headers: { 
            'Authorization': `Bearer ${token}`,
            'X-Hdc-Tenant-Id': tenantId,
            'Content-Type': 'application/json'
        },
        cache: 'no-store'
    });

    if (!response.ok) {
        const errorBody = await response.text();
        throw new Error(`Kunde inte hämta Version ID: ${response.status} - ${errorBody}`);
    }

    const data = await response.json();
    const versionId = data?.defaultVersion?.defaultVersionId;
    
    if (!versionId) {
        console.error("Kunde inte hitta defaultVersion.defaultVersionId i API-svaret:", data);
        throw new Error("Kunde inte extrahera ett giltigt systemversions-ID från API-svaret.");
    }
    
    versionCache[tenantId] = {
        versionId: String(versionId), // Ensure it's a string
        expiresAt: Date.now() + (5 * 60 * 1000) // Cache version ID for 5 minutes
    };

    return versionCache[tenantId].versionId;
}


/**
 * Fetches documents from the FM Access API for a specific facility (fmGuid).
 * @param fmGuid - The fmGuid of the building to fetch documents for.
 * @returns An array of document objects.
 */
export async function fetchFmAccessDocuments(fmGuid: string): Promise<any[]> {
    if (!fmGuid) {
        throw new Error("fmGuid krävs för att hämta dokument från FM Access.");
    }

    const config = getFmAccessConfig();

    try {
        const token = await getAuthToken(config);
        const versionId = await getVersionId(config, token);

        const documentsEndpoint = `${config.apiUrl}/documents?fmGuid=${fmGuid}`;
        console.log(`Fetching documents from: ${documentsEndpoint} with versionId: ${versionId}`);

        const response = await fetch(documentsEndpoint, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'X-Hdc-Version-Id': versionId,
                'X-Hdc-Tenant-Id': config.tenantId,
                'Content-Type': 'application/json'
            },
            cache: 'no-store'
        });

        const responseText = await response.text();
        // console.log('FM Access Raw Response:', responseText);

        if (!response.ok) {
            throw new Error(`Misslyckades med att hämta dokument: ${response.status} - ${responseText}`);
        }
        
        if (!responseText) {
            console.log('FM Access API returnerade ett tomt svar.');
            return [];
        }

        let documents;
        try {
            documents = JSON.parse(responseText);
        } catch (jsonError) {
             console.error("Misslyckades med att tolka JSON från FM Access:", jsonError);
             throw new Error(`API:et returnerade ogiltig data som inte kunde tolkas. Svarskropp: ${responseText}`);
        }

        if (!Array.isArray(documents)) {
             console.error("Data från FM Access är inte en array:", documents);
             throw new Error('API:et returnerade inte en giltig lista med dokument.');
        }
        
        const baseUrl = new URL(config.apiUrl).origin;

        return documents.map((doc: any) => {
            let absoluteUrl = doc.url;
            if (doc.url && !doc.url.startsWith('http')) {
                // If URL is relative, construct the full URL
                absoluteUrl = new URL(doc.url, baseUrl).href;
            }
             return {
                id: doc.id,
                name: doc.fileName || 'Namnlöst dokument',
                category: doc.documentType?.name || 'Okategoriserad',
                date: doc.createdDate ? new Date(doc.createdDate).toLocaleDateString() : 'Okänt datum',
                url: absoluteUrl,
            }
        });

    } catch (error) {
        // Logga felet och kasta det vidare för att fångas av anropande komponent
        console.error("Fel i fetchFmAccessDocuments:", error);
        throw error;
    }
}


/**
 * Tests the connection to FM Access by trying to fetch a token and then a version ID.
 * @param configOverride - Optional config to use for the test instead of the default.
 * @returns {Promise<boolean>} True if successful, otherwise throws an error.
 */
export async function testFmAccessConnection(configOverride?: Partial<FmAccessConfig>): Promise<boolean> {
    // Invalidate cache to ensure a fresh login attempt
    tokenCache = { accessToken: '', expiresAt: 0 };
    versionCache = {}; // Also clear version cache
    
    // Merge provided config with defaults
    const defaultConfig = getFmAccessConfig();
    const config: FmAccessConfig = { ...defaultConfig, ...configOverride };

    try {
        const token = await getAuthToken(config);
        // Additionally test if we can get a versionId, which validates the token and tenant ID.
        if (token) {
            await getVersionId(config, token);
        }
        return !!token;
    } catch (error) {
        // The error from getAuthToken or getVersionId is descriptive enough, just re-throw it.
        throw error;
    }
}
