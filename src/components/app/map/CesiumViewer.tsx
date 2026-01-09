'use client';
import React, { useRef, useMemo, useEffect, useState } from 'react';
import { BoxSelect, Video, Loader2, AlertTriangle, Building2 } from 'lucide-react';
import { CESIUM_TOKEN } from '@/lib/constants';
import MapControlPanel from './MapControlPanel';

const CesiumViewer = ({ facilities, onLocationPick, enablePicker = false, initialCoordinates, onSearchAndZoom, viewMode = 'map', activeFacility, onSelectFacility }: { facilities: any[], onLocationPick?: any, enablePicker?: boolean, initialCoordinates?: any, onSearchAndZoom?: any, viewMode?: string, activeFacility?: any, onSelectFacility?: any }) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const viewerRef = useRef<any>(null);
    const facilityEntitiesRef = useRef<any>({});
    const labelsLayerRef = useRef<any>(null);
    const tilesetRef = useRef<any>(null);
    
    const safeFacilities = useMemo(() => Array.isArray(facilities) ? facilities : [], [facilities]);
    const pickerMarkerId = 'picker-marker';
    const [isCesiumReady, setIsCesiumReady] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [showLabels, setShowLabels] = useState(true);
    const [showTiles, setShowTiles] = useState(true);

    // Function to add or update a facility's billboard and label
    const addOrUpdateFacilityEntity = (viewer: any, facility: any) => {
        if (!viewer || !facility.coordinates?.lat || !facility.coordinates?.lng) return;

        const entityId = `facility-${facility.fmGuid}`;
        let entity = viewer.entities.getById(entityId);

        const position = (window as any).Cesium.Cartesian3.fromDegrees(facility.coordinates.lng, facility.coordinates.lat);
        const scale = window.innerWidth < 768 ? 0.3 : 0.5;
        
        const svgIcon = `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="rgb(59, 130, 246)" stroke="white" stroke-width="1" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-building-2"><path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"/><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"/><path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"/><path d="M10 6h4"/><path d="M10 10h4"/><path d="M10 14h4"/><path d="M10 18h4"/></svg>`;

        const billboardGraphics = {
            image: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgIcon)}`,
            verticalOrigin: (window as any).Cesium.VerticalOrigin.BOTTOM,
            heightReference: (window as any).Cesium.HeightReference.CLAMP_TO_GROUND, 
            scale: scale,
            disableDepthTestDistance: Number.POSITIVE_INFINITY
        };

        const labelGraphics = {
            text: String(facility.name || facility.buildingMetaDataName || 'Building'), 
            font: 'bold 12px sans-serif',
            style: (window as any).Cesium.LabelStyle.FILL_AND_OUTLINE, 
            outlineWidth: 3, 
            outlineColor: (window as any).Cesium.Color.BLACK,
            verticalOrigin: (window as any).Cesium.VerticalOrigin.BOTTOM, 
            pixelOffset: new (window as any).Cesium.Cartesian2(0, -50 * scale), // Adjust offset
            fillColor: (window as any).Cesium.Color.WHITE,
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
        let viewer: any = null;

        const initCesium = async () => {
            if (!containerRef.current) return;

            (window as any).Cesium.Ion.defaultAccessToken = CESIUM_TOKEN;
            
            try {
                viewer = new (window as any).Cesium.Viewer(containerRef.current!, {
                     animation: false,
                    baseLayerPicker: false,
                    fullscreenButton: false,
                    geocoder: false,
                    homeButton: false,
                    infoBox: false,
                    sceneModePicker: false,
                    selectionIndicator: false,
                    timeline: false,
                    navigationHelpButton: false,
                    scene3DOnly: true,
                    terrainProvider: await (window as any).Cesium.createWorldTerrainAsync(),
                });
                viewerRef.current = viewer;

                // Create and store the OSM buildings tileset
                const tileset = await (window as any).Cesium.createOsmBuildingsAsync();
                viewer.scene.primitives.add(tileset);
                tilesetRef.current = tileset;
                
                // Create and store the labels imagery layer
                const labelProvider = new (window as any).Cesium.UrlTemplateImageryProvider({
                    url: "https://tiles.stadiamaps.com/tiles/stamen_toner_labels/{z}/{x}/{y}.png",
                    credit: '&copy; <a href="https://www.stadiamaps.com/" target="_blank">Stadia Maps</a> &copy; <a href="https://www.stamen.com/" target="_blank">Stamen Design</a> &copy; <a href="https://openmaptiles.org/" target="_blank">OpenMapTiles</a> &copy; <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap</a>',
                    minimumLevel: 4,
                    maximumLevel: 18,
                });
                const labelsLayer = viewer.imageryLayers.addImageryProvider(labelProvider);
                labelsLayerRef.current = labelsLayer;

                // Click Handler
                const handler = new (window as any).Cesium.ScreenSpaceEventHandler(viewer.scene.canvas);
                handler.setInputAction((click: any) => {
                     const pickedObject = viewer.scene.pick(click.position);
                    if ((window as any).Cesium.defined(pickedObject) && pickedObject.id?.facilityId && onSelectFacility) {
                        const facility = safeFacilities.find(f => f.fmGuid === pickedObject.id.facilityId);
                        if (facility) onSelectFacility(facility);
                        return; // Stop further processing if an icon was clicked
                    }

                    if (enablePicker) {
                        const cartesian = viewer.camera.pickEllipsoid(click.position, viewer.scene.globe.ellipsoid);
                        if (cartesian) {
                            const cartographic = (window as any).Cesium.Cartographic.fromCartesian(cartesian);
                            const newCoords = { 
                                lat: (window as any).Cesium.Math.toDegrees(cartographic.latitude), 
                                lng: (window as any).Cesium.Math.toDegrees(cartographic.longitude) 
                            };
                            
                            if (onLocationPick) onLocationPick(newCoords);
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
                } else if (safeFacilities.length > 0) {
                     viewer.flyTo(Object.values(facilityEntitiesRef.current));
                } else {
                     viewer.camera.flyTo({ destination: (window as any).Cesium.Cartesian3.fromDegrees(16.5, 62.0, 1500000) });
                }

            } catch (error: any) { 
                console.error("Cesium error", error);
                setError(error.message || "An unknown error occurred while initializing the map.");
            }
        }
        
        // Wait for Cesium to be ready
        if (isCesiumReady) {
            initCesium();
        }

        return () => { 
            isMounted = false;
            if (viewerRef.current) { 
                viewerRef.current.destroy(); 
                viewerRef.current = null; 
            } 
        };
    }, [isCesiumReady, onSelectFacility, enablePicker, onLocationPick]);

    useEffect(() => {
        // Poll for the Cesium object on the window
        if (typeof window !== 'undefined') {
            const interval = setInterval(() => {
                if ((window as any).Cesium) {
                    setIsCesiumReady(true);
                    clearInterval(interval);
                }
            }, 100); // Check every 100ms
            return () => clearInterval(interval);
        }
    }, []);

    // Effect to handle dynamic changes to facilities or coordinates
    useEffect(() => {
        const viewer = viewerRef.current;
        if (!viewer || !isCesiumReady) return;

        Object.values(facilityEntitiesRef.current).forEach((entity: any) => viewer.entities.remove(entity));
        facilityEntitiesRef.current = {};
        safeFacilities.forEach(f => addOrUpdateFacilityEntity(viewer, f));

    }, [safeFacilities, isCesiumReady]);
    
    // Effect to handle picker state and initial coordinates marker
    useEffect(() => {
        const viewer = viewerRef.current;
        if (!viewer || !isCesiumReady) return;

        const marker = viewer.entities.getById(pickerMarkerId);
        
        if (enablePicker && initialCoordinates && initialCoordinates.lng && initialCoordinates.lat) {
            const newPosition = (window as any).Cesium.Cartesian3.fromDegrees(initialCoordinates.lng, initialCoordinates.lat);
            if (marker) {
                marker.position = newPosition;
            } else {
                viewer.entities.add({
                    id: pickerMarkerId,
                    position: newPosition,
                    point: { 
                        pixelSize: 12, 
                        color: (window as any).Cesium.Color.LIME, 
                        outlineColor: (window as any).Cesium.Color.BLACK, 
                        outlineWidth: 2,
                        disableDepthTestDistance: Number.POSITIVE_INFINITY,
                        heightReference: (window as any).Cesium.HeightReference.CLAMP_TO_GROUND
                    }
                });
            }
        } else if(marker) {
            viewer.entities.remove(marker);
        }
    }, [enablePicker, initialCoordinates, isCesiumReady]);

     useEffect(() => {
        if (onSearchAndZoom && viewerRef.current && isCesiumReady) {
            viewerRef.current.camera.flyTo({
                destination: (window as any).Cesium.Cartesian3.fromDegrees(onSearchAndZoom.lng, onSearchAndZoom.lat, 1500),
                duration: 2
            });
        }
    }, [onSearchAndZoom, isCesiumReady]);

    useEffect(() => {
        if (viewMode === '360' && activeFacility && activeFacility.coordinates) {
             const viewer = viewerRef.current;
             if(viewer && isCesiumReady) {
                 viewer.camera.flyTo({
                    destination: (window as any).Cesium.Cartesian3.fromDegrees(activeFacility.coordinates.lng, activeFacility.coordinates.lat, 500),
                    orientation: {
                        heading: (window as any).Cesium.Math.toRadians(0),
                        pitch: (window as any).Cesium.Math.toRadians(-30),
                    },
                    duration: 2
                });
             }
        } else if (viewMode === '2d' && activeFacility && activeFacility.coordinates) {
             const viewer = viewerRef.current;
             if(viewer && isCesiumReady) {
                 viewer.camera.flyTo({
                    destination: (window as any).Cesium.Cartesian3.fromDegrees(activeFacility.coordinates.lng, activeFacility.coordinates.lat, 1000),
                    orientation: {
                        heading: (window as any).Cesium.Math.toRadians(0),
                        pitch: (window as any).Cesium.Math.toRadians(-90),
                    },
                    duration: 2
                });
             }
        }
    }, [viewMode, activeFacility, isCesiumReady]);

    // Effects to toggle layer visibility
    useEffect(() => {
        if (labelsLayerRef.current) {
            labelsLayerRef.current.show = showLabels;
        }
    }, [showLabels]);

    useEffect(() => {
        if (tilesetRef.current) {
            tilesetRef.current.show = showTiles;
        }
    }, [showTiles]);


    return (
        <div ref={containerRef} className="w-full h-full rounded-xl overflow-hidden shadow-2xl bg-zinc-900 relative">
            {!isCesiumReady && !error && (
                <div className="absolute inset-0 flex items-center justify-center bg-zinc-900/80 z-20 text-white gap-3">
                    <Loader2 className="animate-spin" />
                    Laddar kartmotor...
                </div>
            )}
            {error && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-red-900/80 z-20 text-white gap-3 p-4">
                    <AlertTriangle size={32} />
                    <p className="font-bold">Kartfel</p>
                    <p className="text-xs text-center text-red-200">{error}</p>
                </div>
            )}
            {isCesiumReady && (
                <MapControlPanel
                    labelsVisible={showLabels}
                    tilesVisible={showTiles}
                    onToggleLabels={setShowLabels}
                    onToggleTiles={setShowTiles}
                />
            )}
        </div>
    );
};

export default CesiumViewer;
