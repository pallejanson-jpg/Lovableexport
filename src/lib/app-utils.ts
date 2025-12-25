import { BUILDING_IMAGES, NORDIC_CITIES } from './constants';

export const getRandomImage = (id: string | number) => {
    if (!id) return BUILDING_IMAGES[0];
    const index = String(id).charCodeAt(0) % BUILDING_IMAGES.length;
    return BUILDING_IMAGES[index];
};

export const getRandomizedCoordinates = () => {
    const city = NORDIC_CITIES[Math.floor(Math.random() * NORDIC_CITIES.length)];
    // Add a small random variation (approx 0.5 degrees, ~55km)
    const latOffset = (Math.random() - 0.5) * 1.0; 
    const lngOffset = (Math.random() - 0.5) * 1.0;
    return {
        lat: city.lat + latOffset,
        lng: city.lng + lngOffset
    };
};

export function buildTree(flatData: any[]) {
    const groupsByName: Record<string, any> = {}; 
    const levelsByName: Record<string, any> = {}; 
    const orphans: any[] = [];
    const processedIds = new Set();
  
    const getLevelKey = (buildingDesig: string, levelName: string) => {
        const b = buildingDesig || "UnknownBldg";
        const l = levelName ? levelName.trim().toLowerCase() : "unknownlevel";
        return `${b}::${l}`;
    };
  
    flatData.forEach(item => {
      if (item.objectType === 2) {
        if (item.fmGuid && processedIds.has(item.fmGuid)) return;
        if (item.fmGuid) processedIds.add(item.fmGuid);
  
        const groupName = item.buildingCommonName || item.buildingDesignation || "Övriga byggnader";
        
        if (!groupsByName[groupName]) {
          groupsByName[groupName] = {
            id: `group-${groupName}`,
            name: groupName,
            type: 'group',
            fmGuid: item.buildingFmGuid, 
            buildingFmGuid: item.buildingFmGuid,
            designation: item.buildingDesignation,
            children: []
          };
        } else if (!groupsByName[groupName].fmGuid && item.buildingFmGuid) {
            groupsByName[groupName].fmGuid = item.buildingFmGuid;
            groupsByName[groupName].buildingFmGuid = item.buildingFmGuid;
        }
  
        const levelName = item.commonName || item.designation;
        const levelKey = getLevelKey(item.buildingDesignation, levelName);
        
        const levelNode = {
          ...item,
          type: 'level',
          id: item.fmGuid || `lvl-${levelKey}-${Math.random()}`,
          children: [] 
        };
  
        levelsByName[levelKey] = levelNode;
        groupsByName[groupName].children.push(levelNode);
      }
    });
  
    flatData.forEach(item => {
      if (item.objectType === 3) {
        if (item.fmGuid && processedIds.has(item.fmGuid)) return;
        if (item.fmGuid) processedIds.add(item.fmGuid);
  
        const targetLevelName = item.levelCommonName || item.levelDesignation;
        const levelKey = getLevelKey(item.buildingDesignation, targetLevelName);
        const parentLevel = levelsByName[levelKey];
  
        const spaceNode = { 
            ...item, 
            type: 'space',
            id: item.fmGuid || `space-${Math.random()}`,
            children: [] 
        };
  
        if (parentLevel) {
          parentLevel.children.push(spaceNode);
        } else {
          orphans.push(spaceNode);
        }
      }
    });
  
    const tree = Object.values(groupsByName).sort((a, b) => a.name.localeCompare(b.name));
  
    tree.forEach(group => {
      group.children.sort((a: any, b: any) => {
         const nameA = a.commonName || a.designation || '';
         const nameB = b.commonName || b.designation || '';
         return nameA.localeCompare(nameB, undefined, { numeric: true });
      });
  
      group.children.forEach((level: any) => {
        level.children.sort((a: any, b: any) => (a.designation || '').localeCompare(b.designation || '', undefined, { numeric: true }));
      });
    });
  
    if (orphans.length > 0) {
      tree.push({
        id: 'orphans-group',
        name: 'Oplacerade rum',
        type: 'group-orphan',
        children: orphans.map(o => ({ ...o, type: 'space' }))
      });
    }
  
    return tree;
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
