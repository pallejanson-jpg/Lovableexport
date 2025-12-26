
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

    const allItems: { [key: string]: any } = {};
    const rootItems: any[] = [];
    const facilities: any[] = [];

    // First pass: create nodes for all items and index them by their own fmGuid
    flatData.forEach(item => {
        const id = item.fmGuid;
        if (id) {
            allItems[id] = { 
                ...item, 
                id: id,
                children: [] 
            };
        }
    });

    // Second pass: link children to parents
    Object.values(allItems).forEach(item => {
        let parentId;
        
        // This logic correctly identifies parent-child relationships
        if (item.objectType === 3) { // A space's parent is a level
            parentId = item.levelFmGuid;
        } else if (item.objectType === 4) { // An asset's parent is a space
             parentId = item.spaceFmGuid;
        } else if (item.levelFmGuid && item.buildingFmGuid && item.levelFmGuid !== item.buildingFmGuid) { // A level's parent is a building
            parentId = item.buildingFmGuid;
        } else if (item.buildingFmGuid && item.fmGuid === item.buildingFmGuid) {
            // This is a building, it's a root item
            rootItems.push(item);
        }

        if (parentId && allItems[parentId]) {
            if (!allItems[parentId].children.some((child:any) => child.id === item.id)) {
                allItems[parentId].children.push(item);
            }
        } else if (item.objectType === 2 && item.fmGuid === item.buildingFmGuid) {
            // It's a building (root item), handled above
        } else if (!rootItems.some(r => r.id === item.id)) {
            // If it has no parent and isn't a root building, it might be a top-level item itself
            // but for this structure, we focus on buildings as roots.
        }
    });
    
    // Final assembly: process root items into the final tree
    const tree = rootItems.map(building => {
        building.type = 'group'; // or 'building'
        building.name = building.buildingCommonName || building.buildingDesignation || 'Unnamed Building';
        building.image = getRandomImage(building.id);
        if (!building.coordinates?.lat) {
            building.coordinates = getRandomizedCoordinates();
        }

        const area = flatData
            .filter(d => d.buildingFmGuid === building.id && d.objectType === 3 && (d.NTA || d.area))
            .reduce((sum, space) => sum + (parseFloat(space.NTA) || parseFloat(space.area) || 0), 0);
        building.area = area > 0 ? `${area.toFixed(0)} m²` : 'N/A';
        
        facilities.push(building);

        // Populate levels from the allItems map
        building.children = flatData
            .filter(item => item.buildingFmGuid === building.id && item.levelFmGuid && item.levelFmGuid !== building.id)
            .map(levelItem => allItems[levelItem.fmGuid])
            .filter(Boolean) // Remove undefined
            .reduce((acc: any[], current: any) => { // Remove duplicates
                if (!acc.find((item: any) => item.id === current.id)) {
                    acc.push(current);
                }
                return acc;
            }, []);


        building.children.sort((a: any, b: any) => (a.designation || '').localeCompare(b.designation || '', undefined, { numeric: true }));

        building.children.forEach((level: any) => {
             level.type = 'level';
             level.name = level.commonName || level.designation;
             level.children.sort((a: any, b: any) => (a.designation || '').localeCompare(b.designation || '', undefined, { numeric: true }));
             level.children.forEach((space:any) => {
                space.type = 'space';
                space.name = space.commonName || space.designation;
                space.children.sort((a: any, b: any) => (a.designation || '').localeCompare(b.designation || '', undefined, { numeric: true }));
                space.children.forEach((asset: any) => {
                    asset.type = 'asset';
                    asset.name = asset.commonName || asset.designation;
                });
             });
        });

        return building;
    });

    facilities.sort((a,b) => a.name.localeCompare(b.name));
    tree.sort((a,b) => a.name.localeCompare(b.name));

    return { tree, facilities };
}


export function filterTree(nodes: any[], term: string): any[] {
    if (!nodes) return [];
    const lowerTerm = String(term).toLowerCase();
    return nodes.map(node => {
        const filteredChildren = filterTree(node.children || [], term);
        const matchesSelf = String(node.name || '').toLowerCase().includes(lowerTerm);
        if (matchesSelf || filteredChildren.length > 0) return { ...node, children: filteredChildren, forceOpen: filteredChildren.length > 0 || matchesSelf };
        return null;
    }).filter(Boolean);
}

    