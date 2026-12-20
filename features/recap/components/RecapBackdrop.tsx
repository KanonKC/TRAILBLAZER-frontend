"use client"

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RecapSlideId } from "../types";
import { RECAP_FRAME_HEIGHT, RECAP_FRAME_WIDTH } from "../hooks/useRecapStory";
import { SCENES } from "../backdrop/scenes";

/** Time (s) used when motion is reduced: a settled frame with the entrance finished. */
const REDUCED_MOTION_TIME = 3;

function disposeScene(scene: THREE.Scene) {
    scene.traverse((object) => {
        const mesh = object as THREE.Mesh;
        mesh.geometry?.dispose();
        const materials = Array.isArray(mesh.material) ? mesh.material : mesh.material ? [mesh.material] : [];
        materials.forEach((material) => {
            (material as THREE.MeshBasicMaterial).map?.dispose();
            material.dispose();
        });
    });
}

/**
 * WebGL background behind a slide's content. Mount it inside the keyed slide
 * wrapper so its clock restarts together with the slide's entrance. It renders
 * nothing when the slide has no scene, WebGL is unavailable, or setup fails,
 * and the plain CSS background shows instead.
 */
export function RecapBackdrop({ slideId, accent }: { slideId: RecapSlideId; accent: string }) {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        const factory = SCENES[slideId];
        if (!canvas || !factory) return;

        let renderer: THREE.WebGLRenderer;
        try {
            // preserveDrawingBuffer keeps the picture readable for "save as image".
            renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, preserveDrawingBuffer: true });
        } catch {
            return;
        }
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(RECAP_FRAME_WIDTH, RECAP_FRAME_HEIGHT, false);
        renderer.setClearColor(0x000000, 0);

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(50, RECAP_FRAME_WIDTH / RECAP_FRAME_HEIGHT, 0.1, 100);
        camera.position.set(0, 0, 10);
        const update = factory({ scene, camera, accent: new THREE.Color(accent) });

        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        let frameId = 0;
        const start = performance.now();
        const draw = (t: number) => {
            update(t);
            renderer.render(scene, camera);
        };
        const loop = () => {
            draw((performance.now() - start) / 1000);
            frameId = requestAnimationFrame(loop);
        };
        if (reducedMotion) draw(REDUCED_MOTION_TIME);
        else loop();

        return () => {
            cancelAnimationFrame(frameId);
            disposeScene(scene);
            renderer.dispose();
        };
    }, [slideId, accent]);

    if (!SCENES[slideId]) return null;
    return (
        <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="rc-bg pointer-events-none absolute inset-0 size-full"
            style={{ width: RECAP_FRAME_WIDTH, height: RECAP_FRAME_HEIGHT }}
        />
    );
}
