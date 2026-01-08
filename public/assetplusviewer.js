import { Viewer, XKTLoaderPlugin } from "https://cdn.jsdelivr.net/npm/@xeokit/xeokit-sdk@2.6.102/dist/xeokit-sdk.es.js";

// Helper function to post log messages back to the parent window
const postLog = (message) => {
    window.parent.postMessage({ type: 'log', message: `IFRAME: ${message}` }, '*');
};

// Helper to post status updates
const postStatus = (status, message) => {
     window.parent.postMessage({ type: 'status', status, message }, '*');
}

let viewer;

const initAndLoad = async ({ fmguid, authToken, baseUrl, apiKey }) => {
    postLog("Initierar viewer med API nyckel.");

    try {
        const canvas = document.getElementById('asset-plus-canvas');
        if (!canvas) throw new Error("Canvas element not found");

        viewer = new Viewer({
            canvasElement: canvas,
            transparent: true,
        });

        viewer.camera.eye = [-3.93, 2.85, -27.0];
        viewer.camera.look = [4.4, 0.0, -0.0];
        viewer.camera.up = [0.46, 0.84, 0.25];

        postStatus('loading', `Hämtar modeller för ${fmguid}...`);
        postLog(`Anropar Asset+ API för byggnad: ${fmguid}`);
        
        // Use the parent window's origin for the API call to avoid CORS issues if they are on the same domain.
        // This is a simplified approach. In production, you'd use the provided `baseUrl`.
        const response = await fetch(`/api/assetplus/models?fmguid=${fmguid}`);

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Kunde inte hämta modeller: ${response.status} - ${errorText}`);
        }
        const data = await response.json();
        const models = data.models;

        if (!models || models.length === 0) {
            throw new Error('Inga modeller returnerades från Asset+ API.');
        }

        postStatus('loading', `Laddar ${models.length} modeller...`);
        postLog(`Hämtade ${models.length} modeller. Startar laddning...`);

        const xktLoader = new XKTLoaderPlugin(viewer);
        let loadedCount = 0;

        models.forEach(modelData => {
            postLog(`Startar laddning av: ${modelData.name}`);
            const model = xktLoader.load({ id: modelData.id, src: modelData.src, edges: true });

            model.on("loaded", () => {
                loadedCount++;
                postLog(`Modell '${modelData.name}' har laddats.`);
                if (loadedCount === models.length) {
                    postLog('Alla modeller har laddats!');
                    postStatus('ready', 'Modeller laddade');
                }
            });
            model.on("error", (e) => {
                postLog(`Fel vid laddning av '${modelData.name}': ${e}`);
                loadedCount++;
                 if (loadedCount === models.length) {
                    postStatus('error', 'Ett fel uppstod vid laddning av en eller flera modeller.');
                }
            });
        });

    } catch (error) {
        console.error("Critical error in viewer:", error);
        postLog(`Kritiskt fel: ${error.message}`);
        postStatus('error', 'Ett allvarligt fel uppstod.');
    }
};


// Listen for messages from the parent window
window.addEventListener('message', event => {
    // Basic security check
    // if (event.origin !== window.location.origin) {
    //     postLog("Warning: Message received from untrusted origin: " + event.origin);
    //     return;
    // }

    const { command } = event.data;

    if (command === 'INIT_AND_LOAD') {
        postLog("Mottog 'INIT_AND_LOAD' från React-värd.");
        initAndLoad(event.data);
    }
});


// Inform the parent window that the script is ready
postStatus('script_ready', "Viewer-skriptet är initierat och redo.");
