
'use client';
import React, { useRef, useMemo, useEffect } from 'react';
import { BoxSelect, Video } from 'lucide-react';
import { CESIUM_TOKEN } from '@/lib/constants';

const CesiumViewer = ({ facilities, onLocationPick, enablePicker = false, initialCoordinates, onSearchAndZoom, viewMode = 'map', activeFacility, onSelectFacility }: { facilities: any[], onLocationPick?: any, enablePicker?: boolean, initialCoordinates?: any, onSearchAndZoom?: any, viewMode?: string, activeFacility?: any, onSelectFacility?: any }) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const viewerRef = useRef<any>(null);
    const safeFacilities = useMemo(() => Array.isArray(facilities) ? facilities : [], [facilities]);

    useEffect(() => {
        if (viewerRef.current && onSearchAndZoom && onSearchAndZoom.lat) {
             try {
                viewerRef.current.camera.flyTo({
                    destination: (window as any).Cesium.Cartesian3.fromDegrees(onSearchAndZoom.lng, onSearchAndZoom.lat, 1500),
                    duration: 1.5
                });
             } catch (e) { console.error("FlyTo error", e); }
        }
    }, [onSearchAndZoom]);

    useEffect(() => {
        let isMounted = true;

        if (!(window as any).Cesium) {
            const script = document.createElement('script');
            script.src = 'https://cesium.com/downloads/cesiumjs/releases/1.108/Build/Cesium/Cesium.js';
            script.onload = () => { if(isMounted) initCesium() };
            document.head.appendChild(script);

            const link = document.createElement('link');
            link.rel = 'stylesheet'; 
            link.href = 'https://cesium.com/downloads/cesiumjs/releases/1.108/Build/Cesium/Widgets/widgets.css';
            document.head.appendChild(link);
        } else { 
            initCesium(); 
        }

        async function initCesium() {
            if (viewerRef.current || !containerRef.current || !(window as any).Cesium) return;
            
            (window as any).Cesium.Ion.defaultAccessToken = CESIUM_TOKEN;
            
            try {
                const viewer = new (window as any).Cesium.Viewer(containerRef.current!, {
                    animation: false, timeline: false, baseLayerPicker: false,
                    geocoder: false, homeButton: false, navigationHelpButton: false, 
                    sceneModePicker: false, infoBox: false, selectionIndicator: false,
                    terrain: (window as any).Cesium.Terrain.fromWorldTerrain(),
                });
                viewerRef.current = viewer;

                if (viewMode === '3d') {
                    viewer.scene.globe.show = false; // Hide globe for focused model view
                    try {
                        // Load a specific BIM model - replace 2627995 with your asset ID
                        const bimTileset = await (window as any).Cesium.Cesium3DTileset.fromIonAssetId(2627995);
                        viewer.scene.primitives.add(bimTileset);

                        // Fly camera to a preset view for the model
                        viewer.camera.flyTo({
                            destination: new (window as any).Cesium.Cartesian3(-1242409.832646903, -5334314.22502641, 3298944.342111295),
                            orientation: {
                                heading: 4.8601,
                                pitch: -0.8727,
                                roll: 0.0,
                            },
                            duration: 3
                        });

                    } catch (err) {
                        console.error("Failed to load 3D BIM model:", err);
                    }
                } else {
                     try {
                        const googleTileset = await (window as any).Cesium.Cesium3DTileset.fromIonAssetId(2275207);
                        viewer.scene.primitives.add(googleTileset);
                    } catch (err) { console.warn("Tileset load error", err); }

                    viewer.camera.flyTo({
                        destination: (window as any).Cesium.Cartesian3.fromDegrees(16.5, 62.0, 1500000), 
                        duration: 3
                    });

                    // Click Handler
                    const handler = new (window as any).Cesium.ScreenSpaceEventHandler(viewer.scene.canvas);
                    handler.setInputAction((click: any) => {
                        const pickedObject = viewer.scene.pick(click.position);
                        if ((window as any).Cesium.defined(pickedObject) && pickedObject.id && pickedObject.id.facilityId) {
                            const facilityId = pickedObject.id.facilityId;
                            const facility = safeFacilities.find(f => f.fmGuid === facilityId);
                            if (facility && onSelectFacility) {
                                onSelectFacility(facility);
                            }
                        } else if (enablePicker) {
                            const cartesian = viewer.camera.pickEllipsoid(click.position, viewer.scene.globe.ellipsoid);
                            if (cartesian) {
                                const cartographic = (window as any).Cesium.Cartographic.fromCartesian(cartesian);
                                const newCoords = { 
                                    lat: (window as any).Cesium.Math.toDegrees(cartographic.latitude), 
                                    lng: (window as any).Cesium.Math.toDegrees(cartographic.longitude) 
                                };
                                viewer.entities.removeAll();
                                viewer.entities.add({
                                    position: cartesian,
                                    point: { pixelSize: 15, color: (window as any).Cesium.Color.RED, outlineColor: (window as any).Cesium.Color.WHITE, outlineWidth: 2 }
                                });
                                if(onLocationPick) onLocationPick(newCoords);
                            }
                        }
                    }, (window as any).Cesium.ScreenSpaceEventType.LEFT_CLICK);

                    safeFacilities.forEach(f => {
                        if (f.coordinates?.lat && f.coordinates?.lng) {
                            const scale = window.innerWidth < 768 ? 0.3 : 0.5;
                            const labelOffset = -1 * (64 * scale + 10);

                            viewer.entities.add({
                                facilityId: f.fmGuid, 
                                position: (window as any).Cesium.Cartesian3.fromDegrees(f.coordinates.lng, f.coordinates.lat),
                                billboard: {
                                    image: `data:image/svg+xml;charset=utf-8,
                                        <svg width="64" height="64" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <rect x="12" y="20" width="40" height="40" rx="4" fill="%232563EB" stroke="white" stroke-width="3"/>
                                            <rect x="20" y="30" width="8" height="8" fill="white" fill-opacity="0.8"/>
                                            <rect x="36" y="30" width="8" height="8" fill="white" fill-opacity="0.8"/>
                                            <rect x="20" y="44" width="8" height="8" fill="white" fill-opacity="0.8"/>
                                            <rect x="36" y="44" width="8" height="8" fill="white" fill-opacity="0.8"/>
                                            <path d="M12 20L32 4L52 20H12Z" fill="%231E40AF" stroke="white" stroke-width="3"/>
                                        </svg>`,
                                    verticalOrigin: (window as any).Cesium.VerticalOrigin.BOTTOM,
                                    heightReference: (window as any).Cesium.HeightReference.CLAMP_TO_GROUND, 
                                    scale: scale,
                                    disableDepthTestDistance: Number.POSITIVE_INFINITY 
                                },
                                label: { 
                                    text: String(f.name || f.buildingMetaDataName || 'Building'), 
                                    font: '12px sans-serif',
                                    style: (window as any).Cesium.LabelStyle.FILL_AND_OUTLINE, 
                                    outlineWidth: 2, 
                                    verticalOrigin: (window as any).Cesium.VerticalOrigin.BOTTOM, 
                                    pixelOffset: new (window as any).Cesium.Cartesian2(0, labelOffset),
                                    fillColor: (window as any).Cesium.Color.WHITE,
                                    outlineColor: (window as any).Cesium.Color.BLACK,
                                    heightReference: (window as any).Cesium.HeightReference.CLAMP_TO_GROUND, 
                                    disableDepthTestDistance: Number.POSITIVE_INFINITY
                                }
                            });
                        }
                    });

                     if (initialCoordinates && initialCoordinates.lat && initialCoordinates.lng) {
                        viewer.camera.flyTo({
                            destination: (window as any).Cesium.Cartesian3.fromDegrees(initialCoordinates.lng, initialCoordinates.lat, 1500),
                            duration: 2
                        });
                    }
                }

            } catch (error) { console.error("Cesium error", error); }
        }
        return () => { 
            isMounted = false;
            if (viewerRef.current) { 
                viewerRef.current.destroy(); 
                viewerRef.current = null; 
            } 
        };
    }, [safeFacilities, enablePicker, initialCoordinates, onLocationPick, onSelectFacility, viewMode]);

    if (viewMode === '2d') return <div className="w-full h-full rounded-xl overflow-hidden bg-zinc-950 flex flex-col items-center justify-center text-zinc-500"><BoxSelect size={48} className="mb-4 opacity-50" /><h3 className="text-xl font-bold mb-2">View Under Development</h3></div>;
    if (viewMode === '360') return <div className="w-full h-full rounded-xl overflow-hidden bg-zinc-950 flex flex-col items-center justify-center text-zinc-500 relative"><div className="absolute inset-0 opacity-20 bg-[url('https://images.unsplash.com/photo-1557804506-669a67965ba0?q=80&w=2574&auto=format&fit=crop')] bg-cover bg-center" /><div className="z-10 text-center p-8 bg-black/50 backdrop-blur-md rounded-2xl max-w-lg"><Video size={48} className="mb-4 mx-auto text-blue-500" /><h3 className="text-xl font-bold mb-2 text-white">PC+ 360 Viewer: {activeFacility?.buildingMetaDataName || activeFacility?.name || 'Unknown'}</h3><p className="text-sm text-zinc-300 mb-6">Displaying panoramic data for facility.</p><div className="bg-zinc-900/80 p-4 rounded-lg border border-zinc-700 mb-6"><label className="text-[10px] uppercase font-bold text-zinc-500 block mb-1">Active Ivion Site ID</label><div className="font-mono text-lg text-green-400 font-bold tracking-wider">{activeFacility?.ivionSiteId || 'NOT_CONFIGURED'}</div></div></div></div>;

    return <div ref={containerRef} className="w-full h-full rounded-xl overflow-hidden shadow-2xl bg-zinc-900" />;
};

export default CesiumViewer;
