// This file acts as the host environment for the Asset+ Viewer inside the iframe.
// It communicates with the main React application via window.postMessage.

(function () {
    let viewer;
    const containerId = 'viewer-container';

    // Log messages to the parent window
    const log = (message) => {
        window.parent.postMessage({ type: 'log', message: `IFRAME: ${message}` }, '*');
    };

    const setStatus = (status, message) => {
        window.parent.postMessage({ type: 'status', status, message }, '*');
    };

    // --- Core Viewer Initialization and Loading ---

    const initAndLoad = async (config) => {
        const { fmguid, authToken, baseUrl, apiKey } = config;
        log("Mottog 'INIT_AND_LOAD' från React-värd.");
        
        try {
            log("Initierar viewer med API nyckel.");
            // AssetPlusViewer is expected to be on the window object from the loaded script
            if (typeof AssetPlusViewer === 'undefined') {
                throw new Error("AssetPlusViewer-biblioteket är inte laddat.");
            }

            viewer = new AssetPlusViewer(containerId, {
                api: {
                    baseUrl: baseUrl,
                    apiKey: apiKey
                },
                auth: {
                    token: authToken
                },
                callbacks: {
                    onLog: (msg) => log(`[VIEWER] ${msg}`),
                    onError: (err) => {
                        log(`[VIEWER ERROR] ${err}`);
                        setStatus('error', 'Ett fel uppstod i viewern.');
                    },
                }
            });

            log(`Anropar Asset+ API för byggnad: ${fmguid}`);
            
            // The viewer's load method should handle fetching models internally
            await viewer.load({ fmGuid: fmguid });

            setStatus('ready', 'Modeller laddade framgångsrikt.');

        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : String(error);
            log(`Kritiskt fel: ${errorMessage}`);
            setStatus('error', `Misslyckades med att ladda modeller: ${errorMessage}`);
        }
    };


    // --- Event Listener for Commands from React App ---

    const handleHostMessage = (event) => {
        // Basic security check: ensure the message is from the parent window.
        if (event.source !== window.parent) return;

        const { command, ...data } = event.data;

        switch (command) {
            case 'INIT_AND_LOAD':
                initAndLoad(data);
                break;
            case 'LOAD_LOCAL_XKT':
                if (viewer && viewer.loadLocalXkt) {
                    log("Mottog kommando för att ladda lokal XKT-fil.");
                    viewer.loadLocalXkt(data.url);
                } else {
                    log("Fel: 'loadLocalXkt' är inte tillgänglig på viewer-instansen.");
                }
                break;
            default:
                // Ignore unknown commands
                break;
        }
    };

    window.addEventListener('message', handleHostMessage);

    // --- Initial Handshake ---
    // Let the parent window know that this script is ready to receive commands.
    log("Viewer-skriptet är initierat och redo.");
    window.parent.postMessage({ type: 'status', status: 'script_ready', message: 'Viewer-värd är redo att ta emot kommandon.' }, '*');

})();
