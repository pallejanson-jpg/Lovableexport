// public/vendor/assetplusviewer.js

// This IIFE pattern is used to avoid polluting the global scope.
(() => {
    // --- UTILITY FUNCTIONS ---
    const log = (message, isError = false) => {
        // Posts a 'log' message back to the parent window (the React app)
        window.parent.postMessage({ type: 'log', message: `IFRAME: ${message}` }, '*');
        if (isError) console.error(`IFRAME: ${message}`);
    };

    const setStatus = (status, message) => {
        // Posts a 'status' update back to the parent window
        window.parent.postMessage({ type: 'status', status, message }, '*');
    };

    // --- CORE LOGIC ---
    let viewer; // Holds the Xeokit viewer instance

    /**
     * Initializes the Xeokit Viewer instance on the canvas.
     * @param {string} apiKey - The Asset+ API key (though not directly used by Xeokit viewer itself).
     */
    const initializeViewer = (apiKey) => {
        log("Initierar viewer med API nyckel.");
        const canvas = document.getElementById('xeokit-canvas');
        if (!canvas) {
            throw new Error("Canvas-elementet 'xeokit-canvas' hittades inte.");
        }

        // Dynamically import xeokit modules
        import('https://cdn.jsdelivr.net/npm/@xeokit/xeokit-sdk@2.6.102/dist/xeokit-sdk.es.min.js').then(({ Viewer, XKTLoaderPlugin }) => {
            viewer = new Viewer({
                canvasElement: canvas,
                transparent: true,
            });

            viewer.camera.eye = [-3.933, 2.855, -27.013];
            viewer.camera.look = [4.400, 0.000, -0.000];
            viewer.camera.up = [0.466, 0.844, 0.252];

            // Attach the loader plugin
            new XKTLoaderPlugin(viewer);
            
            log("Xeokit Viewer och XKTLoaderPlugin har initierats.");
        }).catch(err => {
             log(`Kritiskt fel vid dynamisk import av Xeokit: ${err.message}`, true);
             setStatus('error', 'Kunde inte ladda 3D-motorn.');
        });
    };

    /**
     * Fetches model metadata from the mock API and then loads the models.
     * @param {string} fmguid - The facility management GUID for the building.
     * @param {string} authToken - The JWT for authentication.
     * @param {string} baseUrl - The base URL for the Asset+ API.
     * @param {string} apiKey - The subscription key for the Asset+ API.
     */
    const fetchAndLoadModels = async (fmguid, authToken, baseUrl, apiKey) => {
        log(`Anropar Asset+ API för byggnad: ${fmguid}`);
        
        try {
            // In a real app, this API endpoint would be part of your backend.
            // For this demo, it's a mock endpoint in the Next.js app.
            const response = await fetch(`/api/assetplus/models?fmguid=${fmguid}`);
            if (!response.ok) {
                throw new Error(`Kunde inte hämta modell-lista: ${response.statusText}`);
            }
            const data = await response.json();
            const models = data.models;

            if (!models || models.length === 0) {
                throw new Error("Inga modeller returnerades från API:et.");
            }

            log(`Hämtade ${models.length} modeller. Startar laddning...`);
            loadModels(models, viewer);
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : String(error);
            log(`Fel vid hämtning av modeller: ${errorMessage}`, true);
            setStatus('error', 'Kunde inte hämta modeller.');
        }
    };

    /**
     * Loads multiple XKT models into the viewer from their sources.
     * @param {Array<Object>} models - An array of model objects with id, name, and src.
     * @param {any} viewerInstance - The initialized Xeokit viewer instance.
     */
    const loadModels = (models, viewerInstance) => {
        if (!viewerInstance) {
            log("Viewer är inte initierad, kan inte ladda modeller.", true);
            return;
        }

        const xktLoader = viewerInstance.plugins.XKTLoaderPlugin;
        if (!xktLoader) {
             log("XKTLoaderPlugin är inte tillgängligt i viewer-instansen.", true);
             return;
        }

        let loadedCount = 0;
        let hasError = false;

        models.forEach(modelData => {
            log(`Startar laddning av: ${modelData.name}`);
            
            // The load method can take a 'src' URL directly.
            // Xeokit handles the fetching internally.
            const model = xktLoader.load({
                id: modelData.id,
                src: modelData.src,
                edges: true,
            });

            model.on("loaded", () => {
                log(`Modell '${modelData.name}' har laddats.`);
                loadedCount++;
                if (loadedCount === models.length && !hasError) {
                    log('Alla modeller har laddats!');
                    setStatus('ready', 'Modeller laddade');
                }
            });

            model.on("error", (e) => {
                hasError = true;
                // 'e' is often just a string in case of network errors.
                // We create a more descriptive message.
                log(`Fel vid laddning av '${modelData.name}': ${e}`, true);
                setStatus('error', `Fel vid laddning av ${modelData.name}.`);
            });
        });
    };


    // --- EVENT LISTENER ---
    /**
     * Listens for 'message' events from the parent window.
     */
    window.addEventListener('message', async (event) => {
        // Optional: Add a security check for the origin of the message
        // if (event.origin !== 'http://your-react-app-origin') return;
        
        const { command, fmguid, authToken, baseUrl, apiKey, url } = event.data;

        if (command === 'INIT_AND_LOAD') {
            log("Mottog 'INIT_AND_LOAD' från React-värd.");
            try {
                // Initialize the viewer first
                initializeViewer(apiKey);
                
                // Then fetch and load the models for the given FMGUID
                await fetchAndLoadModels(fmguid, authToken, baseUrl, apiKey);

            } catch (error) {
                const errorMessage = error instanceof Error ? error.message : String(error);
                log(`Kritiskt fel under 'INIT_AND_LOAD': ${errorMessage}`, true);
                setStatus('error', 'Ett allvarligt fel uppstod.');
            }
        } else if (command === 'LOAD_LOCAL_XKT') {
            log(`Mottog 'LOAD_LOCAL_XKT' med URL: ${url}`);
            if (viewer && viewer.plugins.XKTLoaderPlugin) {
                 viewer.plugins.XKTLoaderPlugin.load({
                     id: `local-model-${Date.now()}`,
                     src: url,
                     edges: true
                 });
                 setStatus('loading', 'Laddar lokal .xkt-fil...');
            } else {
                log("Kan inte ladda lokal fil, viewer eller plugin är inte redo.", true);
            }
        }
    });

    // Inform the parent window that this script is ready to receive commands.
    log("Viewer-skriptet är initierat och redo.");
    setStatus('script_ready', 'Iframe redo att ta emot kommandon.');

})();
