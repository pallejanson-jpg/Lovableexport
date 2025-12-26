import { BUILDING_IMAGES, NORDIC_CITIES } from './constants';

export const getRandomImage = (id: string | number) => {
    if (!id) return BUILDING_IMAGES[0];
    const index = String(id).charCodeAt(0) % BUILDING_IMAGES.length;
    return BUILDING_IMAGES[index];
};

export const getRandomizedCoordinates = () => {
    const city = NORDIC_CITIES[Math.floor(Math.random() * NORDIC_CITIES.length)];
    const latOffset = (Math.random() - 0.5) * 0.1; 
    const lngOffset = (Math.random() - 0.5) * 0.1;
    return {
        lat: city.lat + latOffset,
        lng: city.lng + lngOffset
    };
};

export function buildTree(flatData: any[]) {
    if (!Array.isArray(flatData)) {
        console.error("buildTree received non-array data:", flatData);
        return { tree: [], facilities: [] };
    }

    const itemMap: { [key: string]: any } = {};
    const rootItems: any[] = [];
    const facilities: any[] = [];

    // First pass: create a map of all items and identify root buildings.
    flatData.forEach(item => {
        const id = item.fmGuid;
        if (!id) return;

        itemMap[id] = { 
            ...item,
            id: id, 
            children: [] 
        };

        // Identify root buildings (where objectType is 2)
        if (item.objectType === 2) {
             // Heuristic: If it's a building, its fmGuid might be the same as its buildingFmGuid, or it might not have a levelFmGuid.
             // This logic might need to be adjusted based on the actual data shape.
            const isBuilding = item.fmGuid === item.buildingFmGuid;
            const isLevel = !isBuilding;

             if (isBuilding) {
                if (!rootItems.some(root => root.id === id)) {
                    rootItems.push(itemMap[id]);
                }
            }
        }
    });

    // Second pass: link children to their parents.
    Object.values(itemMap).forEach(item => {
        let parentId: string | null = null;

        if (item.objectType === 4 && item.spaceFmGuid) { // Asset -> Space
            parentId = item.spaceFmGuid;
        } else if (item.objectType === 3 && item.levelFmGuid) { // Space -> Level
            parentId = item.levelFmGuid;
        } else if (item.objectType === 2 && item.fmGuid !== item.buildingFmGuid) { // Level -> Building
             parentId = item.buildingFmGuid;
        }

        if (parentId && itemMap[parentId]) {
            if (!itemMap[parentId].children.some((child: any) => child.id === item.id)) {
                itemMap[parentId].children.push(item);
            }
        } else if (item.objectType === 2 && item.fmGuid !== item.buildingFmGuid) {
            // This is a level whose building might not be in the rootItems yet, add it.
             if (item.buildingFmGuid && itemMap[item.buildingFmGuid] && !rootItems.some(root => root.id === item.buildingFmGuid)) {
                 rootItems.push(itemMap[item.buildingFmGuid]);
             }
        }
    });
    
    // Final assembly of the tree and separate facilities list
    const finalTree = rootItems.map(building => {
        building.name = building.buildingCommonName || building.name || 'Unnamed Building';
        building.type = 'building';
        building.image = getRandomImage(building.id);
        
        if (!building.coordinates?.lat) {
            building.coordinates = getRandomizedCoordinates();
        }
        
        const area = flatData
            .filter(d => d.buildingFmGuid === building.id && d.objectType === 3 && (d.NTA || d.area))
            .reduce((sum, space) => sum + (parseFloat(space.NTA) || parseFloat(space.area) || 0), 0);
        building.area = area > 0 ? `${area.toFixed(0)} m²` : 'N/A';
        
        const buildingFacilityData = { ...building };
        delete buildingFacilityData.children;
        facilities.push(buildingFacilityData);

        // Sort levels
        building.children.sort((a: any, b: any) => (a.levelDesignation || a.designation || '').localeCompare(b.levelDesignation || b.designation || '', undefined, { numeric: true }));

        building.children.forEach((level: any) => {
             level.name = level.commonName || level.levelDesignation || level.designation;
             level.type = 'level';
             
             // Sort spaces within the level
             level.children.sort((a: any, b: any) => (a.designation || '').localeCompare(b.designation || '', undefined, { numeric: true }));
             
             level.children.forEach((space:any) => {
                space.name = space.commonName || space.designation;
                space.type = 'space';
                
                // Sort assets within the space
                space.children.sort((a: any, b: any) => (a.designation || '').localeCompare(b.designation || '', undefined, { numeric: true }));
                space.children.forEach((asset: any) => {
                    asset.name = asset.commonName || asset.designation;
                    asset.type = 'asset';
                });
             });
        });

        return building;
    });
    
    // Sort final lists alphabetically by name
    facilities.sort((a,b) => (a.name || "").localeCompare(b.name || ""));
    finalTree.sort((a,b) => (a.name || "").localeCompare(b.name || ""));

    return { tree: finalTree, facilities };
}


export function filterTree(nodes: any[], term: string): any[] {
    if (!nodes) return [];
    const lowerTerm = String(term).toLowerCase();

    return nodes.map(node => {
        if (!node) return null;
        
        const hasChildren = node.children && node.children.length > 0;
        const filteredChildren = hasChildren ? filterTree(node.children, term) : [];
        
        let searchableText = "";
        const name = node.name || "";
        const commonName = node.commonName || "";
        const designation = node.designation || "";
        const buildingDesignation = node.buildingDesignation || "";
        
        searchableText = `${name} ${commonName} ${designation} ${buildingDesignation}`.toLowerCase();

        const matchesSelf = searchableText.includes(lowerTerm);
        const hasMatchingChildren = filteredChildren.length > 0;

        if (matchesSelf || hasMatchingChildren) {
            return {
                ...node,
                children: filteredChildren,
                forceOpen: hasMatchingChildren && !!term, // Only force open if searching and children match
            };
        }
        return null;
    }).filter(Boolean);
}

    