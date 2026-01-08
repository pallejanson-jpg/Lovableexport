var viewer;

// Log messages to the parent window
function log(message) {
    window.parent.postMessage({ type: 'log', message: `IFRAME: ${message}` }, '*');
}

// Send status updates to the parent window
function updateStatus(status, message) {
    window.parent.postMessage({ type: 'status', status, message }, '*');
}

async function initAndLoad(config) {
    log("Mottog 'INIT_AND_LOAD' från React-värd.");
    
    if (typeof AssetPlusViewer === 'undefined' || !AssetPlusViewer.init) {
        const errorMsg = "AssetPlusViewer-biblioteket kunde inte hittas. Kontrollera att det är korrekt laddat i HTML-filen.";
        log(errorMsg);
        updateStatus('error', errorMsg);
        return;
    }

    try {
        log(`Initierar viewer med API-nyckel.`);
        viewer = await AssetPlusViewer.init(config.apiKey, "viewer-container", {
             baseUrl: config.baseUrl,
             language: 'sv'
        });

        if (!viewer) {
            throw new Error("Initiering av AssetPlusViewer returnerade ett ogiltigt objekt.");
        }
        
        log(`Viewer initierad. Laddar modell för FMGUID: ${config.fmguid}`);
        await viewer.load(config.fmguid, {
            token: config.authToken
        });

        log("Modell-laddning slutförd (eller pågående i bakgrunden).");
        updateStatus('ready', 'Viewer är redo.');

    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        log(`Kritiskt fel under initiering eller laddning: ${errorMessage}`);
        updateStatus('error', 'Kunde inte ladda modell.');
    }
}

async function loadLocalXkt(url) {
    if (!viewer) {
        log("Kan inte ladda lokal fil, viewern är inte initierad.");
        updateStatus('error', 'Viewern är inte redo.');
        return;
    }
    try {
        log(`Försöker ladda lokal XKT-fil från URL: ${url}`);
        await viewer.load(url);
        log("Lokal XKT-fil har laddats.");
        updateStatus('ready', 'Lokal modell laddad.');
    } catch(error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        log(`Fel vid laddning av lokal XKT: ${errorMessage}`);
        updateStatus('error', 'Kunde inte ladda filen.');
    }
}


window.addEventListener('message', (event) => {
    // Basic security check
    // if (event.origin !== window.location.origin) {
    //     console.warn("Message from untrusted origin ignored:", event.origin);
    //     return;
    // }

    const { command, ...data } = event.data;
    if (command === 'INIT_AND_LOAD') {
        initAndLoad(data);
    } else if (command === 'LOAD_LOCAL_XKT') {
        loadLocalXkt(data.url);
    }
});


// Notify the parent window that the script is ready
log("Viewer-skriptet är initierat och redo.");
window.parent.postMessage({ type: 'status', status: 'script_ready', message: "Viewer-skriptet redo." }, '*');
