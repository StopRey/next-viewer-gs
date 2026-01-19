'use client';

import { useEffect, useRef, useState } from 'react';
import { Observer } from '@playcanvas/observer';
import {
    basisInitialize,
    createGraphicsDevice,
    WasmModule,
} from 'playcanvas';

import { ObserverData } from '@/lib/types';
import { initMaterials } from '@/lib/material';
import Viewer from '@/lib/viewer';

const skyboxes = [
    { label: 'Abandoned Tank Farm', url: '/static/skybox/abandoned_tank_farm_01_2k.hdr' },
    { label: 'Adam\'s Place Bridge', url: '/static/skybox/adams_place_bridge_2k.hdr' },
    { label: 'Artist Workshop', url: '/static/skybox/artist_workshop_2k.hdr' },
    { label: 'Ballroom', url: '/static/skybox/ballroom_2k.hdr' },
    { label: 'Circus Arena', url: '/static/skybox/circus_arena_2k.hdr' },
    { label: 'Colorful Studio', url: '/static/skybox/colorful_studio.hdr' },
    { label: 'Golf Course Sunrise', url: '/static/skybox/golf_course_sunrise_2k.hdr' },
    { label: 'Helipad', url: '/static/skybox/Helipad_equi.png' },
    { label: 'Kloppenheim', url: '/static/skybox/kloppenheim_02_2k.hdr' },
    { label: 'Lebombo', url: '/static/skybox/lebombo_2k.hdr' },
    { label: 'Outdoor Umbrellas', url: '/static/skybox/outdoor_umbrellas_2k.hdr' },
    { label: 'Paul Lobe Haus', url: '/static/skybox/paul_lobe_haus_2k.hdr' },
    { label: 'Reinforced Concrete', url: '/static/skybox/reinforced_concrete_01_2k.hdr' },
    { label: 'Rural Asphalt Road', url: '/static/skybox/rural_asphalt_road_2k.hdr' },
    { label: 'Spruit Sunrise', url: '/static/skybox/spruit_sunrise_2k.hdr' },
    { label: 'Studio Small', url: '/static/skybox/studio_small_03_2k.hdr' },
    { label: 'Venice Sunset', url: '/static/skybox/venice_sunset_1k.hdr' },
    { label: 'Vignaioli Night', url: '/static/skybox/vignaioli_night_2k.hdr' },
    { label: 'Wooden Motel', url: '/static/skybox/wooden_motel_2k.hdr' }
];

const observerData: ObserverData = {
    ui: {
        fullscreen: false,
        active: null,
        spinner: false,
        error: null
    },
    camera: {
        fov: 40,
        tonemapping: 'Linear',
        pixelScale: 1,
        multisampleSupported: true,
        multisample: true,
        hq: true,
        mode: 'orbit'
    },
    skybox: {
        value: 'Paul Lobe Haus',
        options: JSON.stringify(['None'].concat(skyboxes.map(s => s.label)).map(l => ({ v: l, t: l }))),
        exposure: 0,
        rotation: 0,
        background: 'Infinite Sphere',
        backgroundColor: { r: 0.4, g: 0.45, b: 0.5 },
        blur: 1,
        domeProjection: {
            domeRadius: 20,
            tripodOffset: 0.1
        }
    },
    light: {
        enabled: false,
        color: { r: 1, g: 1, b: 1 },
        intensity: 1,
        follow: false,
        shadow: false
    },
    shadowCatcher: {
        enabled: false,
        intensity: 0.4
    },
    debug: {
        renderMode: 'default',
        stats: false,
        wireframe: false,
        wireframeColor: { r: 0, g: 0, b: 0 },
        bounds: false,
        skeleton: false,
        axes: false,
        grid: false,
        normals: 0
    },
    animation: {
        playing: false,
        speed: 1.0,
        transition: 0.1,
        loops: 1,
        list: '[]',
        progress: 0,
        selectedTrack: 'ALL_TRACKS'
    },
    scene: {
        urls: [],
        filenames: [],
        nodes: '[]',
        selectedNode: {
            path: '',
            name: null,
            position: {
                0: 0,
                1: 0,
                2: 0
            },
            rotation: {
                0: 0,
                1: 0,
                2: 0,
                3: 0
            },
            scale: {
                0: 0,
                1: 0,
                2: 0
            }
        },
        meshCount: null,
        materialCount: null,
        textureCount: null,
        vertexCount: null,
        primitiveCount: null,
        textureVRAM: null,
        meshVRAM: null,
        bounds: null,
        variant: {
            selected: 0
        },
        variants: {
            list: '[]'
        },
        loadTime: null
    },
    runtime: {
        activeDeviceType: '',
        viewportWidth: 0,
        viewportHeight: 0,
        xrSupported: false,
        xrActive: false
    },
    morphs: null,
    enableWebGPU: false,
    centerScene: false
};

interface ModelViewerProps {
    modelUrl?: string;
    className?: string;
    style?: React.CSSProperties;
}

export default function ModelViewer({ modelUrl, className, style }: ModelViewerProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const viewerRef = useRef<Viewer | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [hasModel, setHasModel] = useState(false);

    useEffect(() => {
        if (!canvasRef.current) return;

        const canvas = canvasRef.current;
        let observer: Observer;
        let viewer: Viewer;

        const initViewer = async () => {
            try {
                // Initialize materials
                initMaterials();

                // Initialize basis
                basisInitialize({
                    glueUrl: '/static/lib/basis/basis.wasm.js',
                    wasmUrl: '/static/lib/basis/basis.wasm.wasm',
                    fallbackUrl: '/static/lib/basis/basis.js',
                    lazyInit: true
                });

                // Initialize Draco
                WasmModule.setConfig('DracoDecoderModule', {
                    glueUrl: '/static/lib/draco/draco.wasm.js',
                    wasmUrl: '/static/lib/draco/draco.wasm.wasm',
                    fallbackUrl: '/static/lib/draco/draco.js'
                });

                const skyboxUrls = new Map(skyboxes.map(s => [s.label, s.url]));

                // Create observer
                observer = new Observer(observerData);

                // Create graphics device
                const device = await createGraphicsDevice(canvas, {
                    deviceTypes: [],
                    antialias: false,
                    depth: false,
                    stencil: false,
                    xrCompatible: true,
                    powerPreference: 'high-performance'
                });

                observer.set('runtime.activeDeviceType', device.deviceType);

                // Create viewer
                viewer = new Viewer(canvas, device, observer, skyboxUrls);
                viewerRef.current = viewer;

                // Load model if URL provided
                if (modelUrl) {
                    // Витягуємо ім'я файлу з URL (обробляємо як проксі, так і прямі URL)
                    let filename = 'model.glb';
                    if (modelUrl.includes('/api/proxy?url=')) {
                        // Якщо це проксі URL, витягуємо оригінальний URL з параметра
                        const urlParam = new URLSearchParams(modelUrl.split('?')[1] || '').get('url');
                        if (urlParam) {
                            filename = urlParam.split('/').pop() || 'model.glb';
                            // Видаляємо query параметри з імені файлу
                            filename = filename.split('?')[0];
                        }
                    } else {
                        filename = modelUrl.split('/').pop() || 'model.glb';
                        filename = filename.split('?')[0];
                    }
                    viewer.loadFiles([{ url: modelUrl, filename }]);
                    setHasModel(true);
                }

                setIsLoading(false);
            } catch (error) {
                console.error('Failed to initialize viewer:', error);
                setIsLoading(false);
            }
        };

        initViewer();

        return () => {
            // Cleanup
            if (viewerRef.current) {
                viewerRef.current.destroy?.();
                viewerRef.current = null;
            }
        };
    }, []);

    // Load model when modelUrl changes
    useEffect(() => {
        if (modelUrl && viewerRef.current) {
            // Витягуємо ім'я файлу з URL (обробляємо як проксі, так і прямі URL)
            let filename = 'model.glb';
            if (modelUrl.includes('/api/proxy?url=')) {
                // Якщо це проксі URL, витягуємо оригінальний URL з параметра
                const urlParam = new URLSearchParams(modelUrl.split('?')[1] || '').get('url');
                if (urlParam) {
                    filename = urlParam.split('/').pop() || 'model.glb';
                    // Видаляємо query параметри з імені файлу
                    filename = filename.split('?')[0];
                }
            } else {
                filename = modelUrl.split('/').pop() || 'model.glb';
                filename = filename.split('?')[0];
            }
            viewerRef.current.loadFiles([{ url: modelUrl, filename }]);
            setHasModel(true);
        }
    }, [modelUrl]);

    // Listen for model loaded events to hide welcome message
    useEffect(() => {
        if (!canvasRef.current || isLoading) return;

        const handleModelLoaded = () => {
            setHasModel(true);
        };

        const canvas = canvasRef.current;
        canvas.addEventListener('modelLoaded', handleModelLoaded);

        return () => {
            canvas.removeEventListener('modelLoaded', handleModelLoaded);
        };
    }, [isLoading]);

    return (
        <div className={`relative w-full h-full ${className || ''}`} style={style}>
            <canvas
                ref={canvasRef}
                id="application-canvas"
                className="w-full h-full"
                style={{ display: 'block' }}
            />
            {isLoading && (
                <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50">
                    <div className="text-white">Loading viewer...</div>
                </div>
            )}
            {!isLoading && !hasModel && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="bg-black bg-opacity-60 backdrop-blur-sm border-2 border-dashed border-white/30 rounded-lg p-8 max-w-md mx-4 text-center">
                        <div className="text-white text-2xl font-semibold mb-4">
                            Перетягніть файл сюди
                        </div>
                        <div className="text-white/80 text-base mb-2">
                            Підтримуються формати:
                        </div>
                        <div className="text-white/60 text-sm mb-4">
                            .glb, .gltf, .ply, .sog
                        </div>
                        <div className="text-white/40 text-xs">
                            Або використайте URL моделі через props
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
