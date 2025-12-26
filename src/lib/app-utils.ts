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
    const buildings: Record<string, any> = {};
    const levels: Record<string, any> = {};
    const spaces: any[] = [];
  
    // 1. First pass: Identify all buildings (objectType: 2) and create nodes for them
    flatData.forEach(item => {
      if (item.objectType === 2 && item.buildingFmGuid) {
        if (!buildings[item.buildingFmGuid]) {
            const usedCoords = new Set<string>();
            let coords = (item.coordinates && item.coordinates.lat && item.coordinates.lng) ? item.coordinates : null;
            if (!coords) {
                for (let i = 0; i < 10; i++) {
                    coords = getRandomizedCoordinates();
                    const coordKey = `${coords.lat.toFixed(4)},${coords.lng.toFixed(4)}`;
                    if (!usedCoords.has(coordKey)) {
                        usedCoords.add(coordKey);
                        break;
                    }
                }
            }

          buildings[item.buildingFmGuid] = {
            id: item.buildingFmGuid,
            fmGuid: item.buildingFmGuid,
            buildingFmGuid: item.buildingFmGuid,
            name: item.buildingCommonName || item.buildingDesignation || 'Unnamed Building',
            type: 'group',
            children: [],
            coordinates: coords,
            image: getRandomImage(item.buildingFmGuid),
            address: 'Multiple Addresses',
            buildingMetaDataName: item.buildingCommonName || item.buildingDesignation,
            buildingBimObjectId: item.buildingFmGuid,
            ...item
          };
        }
      }
    });

    // Calculate total area per building from spaces
    const buildingAreas: Record<string, number> = {};
    flatData.forEach(item => {
        if (item.objectType === 3 && item.buildingFmGuid) {
            const area = parseFloat(item.NTA) || parseFloat(item.area) || 0;
            if (!buildingAreas[item.buildingFmGuid]) {
                buildingAreas[item.buildingFmGuid] = 0;
            }
            buildingAreas[item.buildingFmGuid] += area;
        }
    });

    // Add calculated area to building objects
    Object.keys(buildings).forEach(buildingId => {
        if (buildingAreas[buildingId]) {
             buildings[buildingId].area = `${buildingAreas[buildingId].toFixed(0)} m²`;
        }
    });
  
    // 2. Second pass: Identify levels (objectType: 2) and place them under correct building
    flatData.forEach(item => {
      if (item.objectType === 2 && item.buildingFmGuid && buildings[item.buildingFmGuid]) {
        // Use fmGuid of the level itself as the unique key
        if (!levels[item.fmGuid]) {
          const levelNode = {
            ...item,
            id: item.fmGuid,
            name: item.commonName || item.designation || 'Unnamed Level',
            type: 'level',
            children: []
          };
          levels[item.fmGuid] = levelNode;
          buildings[item.buildingFmGuid].children.push(levelNode);
        }
      }
    });
  
    // 3. Third pass: Identify spaces (objectType: 3) and place them under correct level
    flatData.forEach(item => {
      if (item.objectType === 3 && item.levelFmGuid && levels[item.levelFmGuid]) {
        const spaceNode = {
          ...item,
          id: item.fmGuid,
          name: item.commonName || item.designation || 'Unnamed Space',
          type: 'space',
          children: []
        };
        levels[item.levelFmGuid].children.push(spaceNode);
      } else if (item.objectType === 3) {
          spaces.push(item); // Keep track of orphaned spaces
      }
    });
  
    // Sort children
    Object.values(buildings).forEach(building => {
      building.children.sort((a: any, b: any) => (a.name || '').localeCompare(b.name || '', undefined, { numeric: true }));
      building.children.forEach((level: any) => {
        level.children.sort((a: any, b: any) => (a.name || '').localeCompare(b.name || '', undefined, { numeric: true }));
      });
    });

    const facilityList = Object.values(buildings).sort((a,b) => a.name.localeCompare(b.name));
  
    return { tree: facilityList, facilities: facilityList };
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

    