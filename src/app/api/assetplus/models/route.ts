
import { NextResponse } from 'next/server';

// This is a mock API endpoint to simulate fetching models from Asset+
// In a real application, this would fetch data from a live API.
export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const fmguid = searchParams.get('fmguid');

    // This FMGUID now matches the one in AssetPlusViewer and has real models.
    // For the hardcoded 'a8fe5835-e293-4ba3-92c6-c7e36f675f23' FMGUID,
    // we return a list of 4 real XKT models that are known to work.
    if (fmguid !== 'a8fe5835-e293-4ba3-92c6-c7e36f675f23') {
        // For any other FMGUID, return an empty list to test the fallback.
        return NextResponse.json({ models: [] });
    }

    console.log(`[Mock API] Returning 4 real models for FMGUID: ${fmguid}`);
    
    // A hardcoded list of REAL models for the specific FMGUID.
    const models = [
        {
            id: "ARK",
            name: "Architecture Model (ARK)",
            src: "https://xeokit.github.io/xeokit-sdk/examples/models/xkt/v8/OTCConferenceCenter/model.xkt"
        },
        {
            id: "MEP",
            name: "Mechanical, Electrical, Plumbing (MEP)",
            src: "https://xeokit.github.io/xeokit-sdk/examples/models/xkt/v8/Duplex/duplex.xkt"
        },
        {
            id: "STR",
            name: "Structural Model (STR)",
            src: "https://xeokit.github.io/xeokit-sdk/examples/models/xkt/v8/schependomlaan/model.xkt"
        },
        {
            id: "SITE",
            name: "Site Model",
            src: "https://xeokit.github.io/xeokit-sdk/examples/models/xkt/v8/HolterTower/HolterTower.xkt"
        }
    ];

    return NextResponse.json({ models });
}
