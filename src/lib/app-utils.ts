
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

    // 1. Process all items and create a map.
    flatData.forEach(item => {
        // Use a consistent ID source, fmGuid is most reliable.
        const id = item.fmGuid;
        if (!id) return; // Skip items without a valid ID

        // If an item with this ID doesn't exist or the new one is more complete, add/update it.
        if (!itemMap[id] || Object.keys(item).length > Object.keys(itemMap[id]).length) {
            itemMap[id] = { 
                ...item,
                id: id,
                children: itemMap[id]?.children || [] // Preserve children if item is being updated
            };
        }
    });
    
    const rootItems: any[] = [];
    const facilities: any[] = [];
    const processedBuildings = new Set<string>();

    // 2. Link children to parents and identify root buildings.
    Object.values(itemMap).forEach(item => {
        let parentId: string | null = null;
        
        // This logic determines the parent based on the object's type and its GUID references.
        if (item.objectType === 4 && item.spaceFmGuid) { // Asset -> Space
            parentId = item.spaceFmGuid;
        } else if (item.objectType === 3 && item.levelFmGuid) { // Space -> Level
            parentId = item.levelFmGuid;
        } else if (item.objectType === 2 && item.buildingFmGuid && item.fmGuid !== item.buildingFmGuid) { // Level -> Building
            parentId = item.buildingFmGuid;
        }

        if (parentId && itemMap[parentId]) {
            // Ensure child isn't already added to prevent duplicates from complex data structures.
            if (!itemMap[parentId].children.some((child:any) => child.id === item.id)) {
                itemMap[parentId].children.push(item);
            }
        } else if (item.objectType === 2 && item.fmGuid === item.buildingFmGuid) {
            // This is a root building. Add it to the list of roots if not already there.
            if (!processedBuildings.has(item.id)) {
                 rootItems.push(item);
                 processedBuildings.add(item.id);
            }
        }
    });
    
    // 3. Final assembly of the tree and facilities list
    const tree = rootItems.map(building => {
        building.name = building.buildingCommonName || building.buildingDesignation || building.name || 'Unnamed Building';
        building.type = 'group'; // This represents a building in the navigator
        building.image = getRandomImage(building.id);
        if (!building.coordinates?.lat) {
            building.coordinates = getRandomizedCoordinates();
        }
        
        const area = flatData
            .filter(d => d.buildingFmGuid === building.id && d.objectType === 3 && (d.NTA || d.area))
            .reduce((sum, space) => sum + (parseFloat(space.NTA) || parseFloat(space.area) || 0), 0);
        building.area = area > 0 ? `${area.toFixed(0)} m²` : 'N/A';
        
        // Add to facilities list for the portfolio view
        facilities.push({ ...building });

        // Sort levels by designation
        building.children.sort((a: any, b: any) => (a.levelDesignation || a.designation || '').localeCompare(b.levelDesignation || b.designation || '', undefined, { numeric: true }));

        building.children.forEach((level: any) => {
             level.name = level.commonName || level.levelDesignation || level.designation;
             level.type = 'level';
             // Sort spaces by designation
             level.children.sort((a: any, b: any) => (a.designation || '').localeCompare(b.designation || '', undefined, { numeric: true }));
             
             level.children.forEach((space:any) => {
                space.name = space.commonName || space.designation;
                space.type = 'space';
                // Sort assets by designation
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
    facilities.sort((a,b) => a.name.localeCompare(b.name));
    tree.sort((a,b) => a.name.localeCompare(b.name));

    return { tree, facilities };
}


export function filterTree(nodes: any[], term: string): any[] {
    if (!nodes) return [];
    const lowerTerm = String(term).toLowerCase();
    return nodes.map(node => {
        if (!node) return null;
        const filteredChildren = filterTree(node.children || [], term);
        const matchesSelf = String(node.name || '').toLowerCase().includes(lowerTerm);
        if (matchesSelf || filteredChildren.length > 0) return { ...node, children: filteredChildren, forceOpen: filteredChildren.length > 0 || !term };
        return null;
    }).filter(Boolean);
}
