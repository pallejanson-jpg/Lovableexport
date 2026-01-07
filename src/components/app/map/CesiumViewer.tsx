'use client';
import React, { useRef, useMemo, useEffect } from 'react';
import { BoxSelect, Video } from 'lucide-react';
import { CESIUM_TOKEN } from '@/lib/constants';

const CesiumViewer = ({ facilities, onLocationPick, enablePicker = false, initialCoordinates, onSearchAndZoom, viewMode = 'map', activeFacility, onSelectFacility }: { facilities: any[], onLocationPick?: any, enablePicker?: boolean, initialCoordinates?: any, onSearchAndZoom?: any, viewMode?: string, activeFacility?: any, onSelectFacility?: any }) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const viewerRef = useRef<any>(null);
    const facilityEntitiesRef = useRef<any>({}); // To keep track of facility entities
    const safeFacilities = useMemo(() => Array.isArray(facilities) ? facilities : [], [facilities]);
    const pickerMarkerId = 'picker-marker';

    // Function to add or update a facility's billboard and label
    const addOrUpdateFacilityEntity = (viewer: any, facility: any) => {
        if (!viewer || !facility.coordinates?.lat || !facility.coordinates?.lng) return;

        const entityId = `facility-${facility.fmGuid}`;
        let entity = viewer.entities.getById(entityId);

        const position = (window as any).Cesium.Cartesian3.fromDegrees(facility.coordinates.lng, facility.coordinates.lat);
        const scale = window.innerWidth < 768 ? 0.3 : 0.5;
        const labelOffset = -1 * (64 * scale + 10);
        
        const billboardGraphics = {
            image: `data:image/svg+xml;charset=utf-8, ...`,
            verticalOrigin: (window as any).Cesium.VerticalOrigin.BOTTOM,
            heightReference: (window as any).Cesium.HeightReference.CLAMP_TO_GROUND, 
            scale: scale,
            disableDepthTestDistance: Number.POSITIVE_INFINITY
        };

        const labelGraphics = {
            text: String(facility.name || facility.buildingMetaDataName || 'Building'), 
            font: '12px sans-serif',
            style: (window as any).Cesium.LabelStyle.FILL_AND_OUTLINE, 
            outlineWidth: 2, 
            verticalOrigin: (window as any).Cesium.VerticalOrigin.BOTTOM, 
            pixelOffset: new (window as any).Cesium.Cartesian2(0, labelOffset),
            fillColor: (window as any).Cesium.Color.WHITE,
            outlineColor: (window as any).Cesium.Color.BLACK,
            heightReference: (window as any).Cesium.HeightReference.CLAMP_TO_GROUND, 
            disableDepthTestDistance: Number.POSITIVE_INFINITY
        };

        if (entity) {
            entity.position = position;
        } else {
            entity = viewer.entities.add({
                id: entityId,
                facilityId: facility.fmGuid, 
                position: position,
                billboard: billboardGraphics,
                label: labelGraphics
            });
        }
        facilityEntitiesRef.current[entityId] = entity;
    };


    useEffect(() => {
        let isMounted = true;

        const initCesium = async () => {
            if (viewerRef.current || !containerRef.current || !(window as any).Cesium) return;
            
            (window as any).Cesium.Ion.defaultAccessToken = CESIUM_TOKEN;
            
            try {
                const viewer = new (window as any).Cesium.Viewer(containerRef.current!, {
                    // ... (viewer options are unchanged)
                });
                viewerRef.current = viewer;

                 // ... (tileset loading is unchanged)

                // Click Handler
                const handler = new (window as any).Cesium.ScreenSpaceEventHandler(viewer.scene.canvas);
                handler.setInputAction((click: any) => {
                    // ... (picked object logic is unchanged)

                    if (enablePicker) {
                        const cartesian = viewer.camera.pickEllipsoid(click.position, viewer.scene.globe.ellipsoid);
                        if (cartesian) {
                            const cartographic = (window as any).Cesium.Cartographic.fromCartesian(cartesian);
                            const newCoords = { 
                                lat: (window as any).Cesium.Math.toDegrees(cartographic.latitude), 
                                lng: (window as any).Cesium.Math.toDegrees(cartographic.longitude) 
                            };
                            
                            if (onLocationPick) onLocationPick(newCoords);

                            // Instantly update the single facility's position on the map
                            if (safeFacilities.length === 1) {
                                const updatedFacility = { ...safeFacilities[0], coordinates: newCoords };
                                addOrUpdateFacilityEntity(viewer, updatedFacility);
                            }
                        }
                    }
                }, (window as any).Cesium.ScreenSpaceEventType.LEFT_CLICK);

                // Initial population of facilities
                safeFacilities.forEach(f => addOrUpdateFacilityEntity(viewer, f));

                // Set initial camera view
                if (initialCoordinates && initialCoordinates.lat && initialCoordinates.lng) {
                    viewer.camera.flyTo({
                        destination: (window as any).Cesium.Cartesian3.fromDegrees(initialCoordinates.lng, initialCoordinates.lat, 1500),
                        duration: 2
                    });
                } else if (safeFacilities.length === 0) {
                     viewer.camera.flyTo({ destination: (window as any).Cesium.Cartesian3.fromDegrees(16.5, 62.0, 1500000) });
                }

            } catch (error) { console.error("Cesium error", error); }
        }
        
        if (!(window as any).Cesium) {
             // ... (script loading logic is unchanged)
        } else { 
            initCesium(); 
        }

        return () => { 
            isMounted = false;
            if (viewerRef.current) { 
                viewerRef.current.destroy(); 
                viewerRef.current = null; 
            } 
        };
    }, [onSelectFacility]); // Simplified main dependency array

    // Effect to handle dynamic changes to facilities or coordinates
    useEffect(() => {
        const viewer = viewerRef.current;
        if (!viewer) return;

        // Update entities when facilities array changes
        Object.values(facilityEntitiesRef.current).forEach((entity: any) => viewer.entities.remove(entity));
        facilityEntitiesRef.current = {};
        safeFacilities.forEach(f => addOrUpdateFacilityEntity(viewer, f));

    }, [safeFacilities]);
    
    // Effect to handle picker state and initial coordinates marker
    useEffect(() => {
        const viewer = viewerRef.current;
        if (!viewer) return;

        const marker = viewer.entities.getById(pickerMarkerId);
        if (enablePicker && initialCoordinates) {
            if (marker) {
                marker.position = (window as any).Cesium.Cartesian3.fromDegrees(initialCoordinates.lng, initialCoordinates.lat);
            } else {
                viewer.entities.add({
                    id: pickerMarkerId,
                    position: (window as any).Cesium.Cartesian3.fromDegrees(initialCoordinates.lng, initialCoordinates.lat),
                    point: { pixelSize: 10, color: (window as any).Cesium.Color.LIME, outlineColor: (window as any).Cesium.Color.BLACK, outlineWidth: 1 }
                });
            }
        } else if(marker) {
            viewer.entities.remove(marker);
        }
    }, [enablePicker, initialCoordinates]);


    // ... (rest of the component is unchanged)
    return <div ref={containerRef} className="w-full h-full rounded-xl overflow-hidden shadow-2xl bg-zinc-900" />;
};

export default CesiumViewer;
