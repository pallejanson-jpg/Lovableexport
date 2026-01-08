'use server';

type FmAccessConfig = {
    tokenUrl: string;
    apiUrl: string;
    clientId: string;
    username: string;
    password: string;
    tenantId: string;
    versionId: string; // Added versionId
};

const getFmAccessConfig = (): FmAccessConfig => {
    if (typeof window !== 'undefined') {
        const storedConfig = localStorage.getItem('fmAccessConfig');
        if (storedConfig) {
            const parsed = JSON.parse(storedConfig);
            // Ensure versionId has a default
            return { ...parsed, versionId: parsed.versionId || '397' };
        }
    }
    return {
        tokenUrl: process.env.NEXT_PUBLIC_FMACCESS_TOKEN_URL || 'https://auth.bim.cloud/auth/realms/swg_demo/protocol/openid-connect/token',
        apiUrl: process.env.NEXT_PUBLIC_FMACCESS_API_URL || 'https://swg-demo.bim.cloud/api/v2',
        clientId: process.env.NEXT_PUBLIC_FMACCESS_CLIENT_ID || 'HDCAgent Basic',
        username: process.env.NEXT_PUBLIC_FMACCESS_USERNAME || 'paljanson@swg.com',
        password: process.env.NEXT_PUBLIC_FMACCESS_PASSWORD || 'Huggej2050!',
        tenantId: process.env.NEXT_PUBLIC_FMACCESS_TENANT_ID || '39',
        versionId: process.env.NEXT_PUBLIC_FMACCESS_VERSION_ID || '397' // Added versionId
    };
};

const getSystemInfoUrl = (apiUrl: string): string => {
    if (!apiUrl) return '';
    try {
        const url = new URL(apiUrl);
        // Correctly go up one level from /api/v2 to /api and then append systeminfo/json
        const basePath = url.pathname.substring(0, url.pathname.lastIndexOf('/'));
        url.pathname = `${basePath}/systeminfo/json`;
        return url.href;
    } catch (e) {
        console.error("Could not derive system info URL from API URL:", apiUrl);
        return '';
    }
};

let tokenCache = {
    accessToken: '',
    expiresAt: 0
};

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
        expiresAt: Date.now() + (data.expires_in - 60) * 1000
    };

    return tokenCache.accessToken;
};

const getVersionId = async (config: FmAccessConfig, token: string): Promise<string> => {
    // This is now hardcoded to use the value from the config modal
    if (!config.versionId) {
        throw new Error("FM Access Version ID är inte konfigurerat.");
    }
    return config.versionId;
};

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
        console.error("Fel i fetchFmAccessDocuments:", error);
        throw error;
    }
}

export async function testFmAccessConnection(configOverride?: Partial<FmAccessConfig>): Promise<boolean> {
    tokenCache = { accessToken: '', expiresAt: 0 };
    
    const defaultConfig = getFmAccessConfig();
    const config: FmAccessConfig = { ...defaultConfig, ...configOverride };

    try {
        const token = await getAuthToken(config);
        if (token) {
            // Test if we can "get" the version ID from config
            const versionId = await getVersionId(config, token);
            if (!versionId) {
                throw new Error("Version ID är inte konfigurerat.");
            }
            // For a more robust test, we could try a simple, cheap API call here,
            // but just getting the token and checking for versionId is a good start.
        }
        return !!token;
    } catch (error) {
        throw error;
    }
}
