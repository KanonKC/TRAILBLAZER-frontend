import * as THREE from "three";
import { RecapSlideId } from "../types";

/**
 * Per-slide 3D backgrounds for the Recap story. Each scene is a factory that
 * fills a THREE.Scene and returns an update(t) callback, where t is seconds
 * since the slide mounted. Scenes are deterministic (seeded) so a saved
 * screenshot looks the same as what was on screen.
 *
 * World units: the camera sits at z=10 with a 50deg fov, so the visible area at
 * z=0 is about 4.3 wide by 9.3 tall (the 390x844 phone artboard).
 */

export interface SceneContext {
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    accent: THREE.Color;
}
export type SceneUpdate = (t: number) => void;
export type SceneFactory = (ctx: SceneContext) => SceneUpdate;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const easeOutCubic = (v: number) => 1 - Math.pow(1 - clamp01(v), 3);
const mix = (a: number, b: number, k: number) => a + (b - a) * k;

function rng(seed: number) {
    let s = seed >>> 0;
    return () => {
        s = (s + 0x6d2b79f5) >>> 0;
        let x = Math.imul(s ^ (s >>> 15), 1 | s);
        x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
        return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
    };
}

function dotTexture(): THREE.CanvasTexture {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 64;
    const g = canvas.getContext("2d")!;
    const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, "rgba(255,255,255,1)");
    grad.addColorStop(0.35, "rgba(255,255,255,.55)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(canvas);
}

function pointsMaterial(color: THREE.Color, size: number, opacity: number, additive = false) {
    return new THREE.PointsMaterial({
        color, size, opacity, map: dotTexture(), transparent: true, depthWrite: false,
        sizeAttenuation: true, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    });
}

function roundedRect(w: number, h: number, r: number): THREE.Shape {
    const s = new THREE.Shape();
    const x = -w / 2, y = -h / 2;
    s.moveTo(x + r, y);
    s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
    return s;
}

function outline(shape: THREE.Shape, color: THREE.Color, opacity: number) {
    const geometry = new THREE.BufferGeometry().setFromPoints(shape.getPoints(8).map((p) => new THREE.Vector3(p.x, p.y, 0)));
    return new THREE.LineLoop(geometry, new THREE.LineBasicMaterial({ color, transparent: true, opacity }));
}

/* 01 Opening: warp tunnel of rings rushing at the camera, then drifting dust. */
const opening: SceneFactory = ({ scene, accent }) => {
    const rand = rng(1);
    const ringCount = 16, depth = 34;
    const circle = new THREE.BufferGeometry().setFromPoints(
        Array.from({ length: 65 }, (_, i) => new THREE.Vector3(Math.cos((i / 64) * Math.PI * 2), Math.sin((i / 64) * Math.PI * 2), 0)),
    );
    const rings = Array.from({ length: ringCount }, (_, i) => {
        const line = new THREE.Line(circle, new THREE.LineBasicMaterial({ color: accent, transparent: true, opacity: 0 }));
        line.scale.setScalar(2.6 + (i % 3) * 0.5);
        line.userData.z = -(i / ringCount) * depth;
        scene.add(line);
        return line;
    });
    const dust = new THREE.Points(new THREE.BufferGeometry(), pointsMaterial(accent, 0.09, 0.5));
    const pos = new Float32Array(140 * 3);
    for (let i = 0; i < 140; i++) {
        pos[i * 3] = (rand() - 0.5) * 7; pos[i * 3 + 1] = (rand() - 0.5) * 12; pos[i * 3 + 2] = -rand() * 14;
    }
    dust.geometry.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    scene.add(dust);
    let last = 0;
    return (t) => {
        const dt = t - last; last = t;
        const speed = 1.2 + 16 * Math.exp(-t * 2.2);
        rings.forEach((ring) => {
            ring.userData.z += speed * dt;
            if (ring.userData.z > 8) ring.userData.z -= depth;
            ring.position.set(0, -0.3, ring.userData.z);
            const z = ring.userData.z;
            const fade = clamp01(1 + z / 6) * clamp01((8 - z) / 4);
            (ring.material as THREE.LineBasicMaterial).opacity = 0.5 * fade * easeOutCubic(t / 0.6);
        });
        dust.rotation.z = t * 0.03;
        dust.position.z = (t * 0.25) % 2;
    };
};

/* 02A Greeting: translucent chat bubbles floating up through layered depth. */
const greeting: SceneFactory = ({ scene, accent }) => {
    const rand = rng(2);
    const bubbles = Array.from({ length: 14 }, (_, i) => {
        const w = 1.1 + rand() * 1.1, h = 0.45 + rand() * 0.3;
        const shape = roundedRect(w, h, h * 0.45);
        const group = new THREE.Group();
        group.add(new THREE.Mesh(new THREE.ShapeGeometry(shape), new THREE.MeshBasicMaterial({ color: accent, transparent: true, opacity: 0.08, depthWrite: false })));
        group.add(outline(shape, accent, 0.28));
        const z = -rand() * 9;
        group.userData = { x: (rand() - 0.5) * 5, z, speed: 0.25 + rand() * 0.35, y0: rand() * 12, mirror: i % 2 ? 1 : -1 };
        group.scale.x = group.userData.mirror;
        scene.add(group);
        return group;
    });
    return (t) => {
        const rise = easeOutCubic(t / 1.4);
        bubbles.forEach((b) => {
            const d = b.userData;
            const range = 12 + Math.abs(d.z) * 0.9;
            const y = ((d.y0 + t * d.speed * (1 + 2 * (1 - rise))) % range) - range / 2;
            b.position.set(d.x * (1 + Math.abs(d.z) * 0.12), y - 0.5 * (1 - rise), d.z);
            b.rotation.z = Math.sin(t * 0.4 + d.y0) * 0.06;
        });
    };
};

/* 02B Greeting ranking: a skyline of bars rippling like a bar race, seen at an angle. */
const greetingRank: SceneFactory = ({ scene, camera, accent }) => {
    const cols = 9, rows = 16;
    const mesh = new THREE.InstancedMesh(
        new THREE.BoxGeometry(0.46, 1, 0.46),
        new THREE.MeshBasicMaterial({ color: accent, transparent: true, opacity: 0.1, depthWrite: false }),
        cols * rows,
    );
    const edges = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(0.46, 1, 0.46)),
        new THREE.LineBasicMaterial({ color: accent, transparent: true, opacity: 0.3 }),
    );
    const dummy = new THREE.Object3D();
    const lines: THREE.LineSegments[] = [];
    for (let i = 0; i < cols * rows; i++) {
        const l = edges.clone();
        lines.push(l); scene.add(l);
    }
    scene.add(mesh);
    camera.position.set(0, 4.5, 10);
    camera.lookAt(0, 0.5, -3);
    return (t) => {
        const grow = easeOutCubic(t / 1.5);
        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                const i = r * cols + c;
                const h = (0.5 + 1.6 * (0.5 + 0.5 * Math.sin(c * 0.9 - t * 1.1 + r * 0.55))) * grow * (1 - r * 0.03);
                const x = (c - (cols - 1) / 2) * 0.66, z = -r * 0.8 + 3;
                dummy.position.set(x, h / 2 - 1, z);
                dummy.scale.set(1, Math.max(h, 0.001), 1);
                dummy.updateMatrix();
                mesh.setMatrixAt(i, dummy.matrix);
                lines[i].position.copy(dummy.position);
                lines[i].scale.copy(dummy.scale);
                (lines[i].material as THREE.LineBasicMaterial).opacity = 0.26 * clamp01(1 - r / rows);
            }
        }
        mesh.instanceMatrix.needsUpdate = true;
    };
};

/* 03A Clip shoutout: glass panels tumbling and flipping in space. */
const clip: SceneFactory = ({ scene, accent }) => {
    const rand = rng(3);
    const panels = Array.from({ length: 6 }, (_, i) => {
        const w = 1.5 + rand() * 0.9, h = w * 0.62;
        const shape = roundedRect(w, h, 0.1);
        const group = new THREE.Group();
        group.add(new THREE.Mesh(new THREE.ShapeGeometry(shape), new THREE.MeshBasicMaterial({ color: accent, transparent: true, opacity: 0.07, side: THREE.DoubleSide, depthWrite: false })));
        group.add(outline(shape, accent, 0.4));
        group.userData = { x: (i % 2 ? 1 : -1) * (0.7 + rand() * 1.4), y: 3.6 - i * 1.5, z: -rand() * 5, phase: rand() * 6, tilt: (rand() - 0.5) * 0.5 };
        scene.add(group);
        return group;
    });
    return (t) => {
        const flip = 1 - easeOutCubic(t / 1.6);
        panels.forEach((p, i) => {
            const d = p.userData;
            p.position.set(d.x, d.y + Math.sin(t * 0.5 + d.phase) * 0.15, d.z);
            p.rotation.y = -Math.PI * 1.1 * flip * (i % 2 ? -1 : 1) + Math.sin(t * 0.45 + d.phase) * 0.5;
            p.rotation.z = d.tilt + Math.sin(t * 0.3 + d.phase) * 0.05;
        });
    };
};

/* 03B Clip ranking: little planets circling a core, arriving from far away. */
const clipRank: SceneFactory = ({ scene, camera, accent }) => {
    const rand = rng(4);
    camera.position.set(0, 2.2, 10);
    camera.lookAt(0, 0, 0);
    const root = new THREE.Group();
    root.position.set(0, 0.3, -1);
    root.rotation.x = 0.35;
    root.scale.setScalar(1.25);
    scene.add(root);
    const core = new THREE.Points(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3()]), pointsMaterial(accent, 2.4, 0.5));
    root.add(core);
    const radii = [1.3, 2.0, 2.8, 3.6];
    radii.forEach((r) => {
        const pts = Array.from({ length: 97 }, (_, i) => new THREE.Vector3(Math.cos((i / 96) * Math.PI * 2) * r, 0, Math.sin((i / 96) * Math.PI * 2) * r));
        root.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: accent, transparent: true, opacity: 0.2 })));
    });
    const planets = Array.from({ length: 7 }, (_, i) => {
        const mesh = new THREE.Mesh(new THREE.SphereGeometry(0.1 + rand() * 0.14, 16, 12), new THREE.MeshBasicMaterial({ color: accent, transparent: true, opacity: 0.5 }));
        mesh.userData = { r: radii[i % radii.length], a0: rand() * 6.28, speed: (0.5 - (i % 4) * 0.08) * (i % 2 ? 1 : -1), delay: i * 0.1 };
        root.add(mesh);
        return mesh;
    });
    return (t) => {
        planets.forEach((p) => {
            const d = p.userData;
            const arrive = easeOutCubic((t - d.delay) / 1.5);
            const r = mix(d.r * 3.2, d.r, arrive);
            const a = d.a0 + t * d.speed + (1 - arrive) * 2.5;
            p.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
            p.scale.setScalar(0.3 + 0.7 * arrive);
        });
        root.rotation.y = t * 0.05;
    };
};

/* 04 Drop image: tiles fall, bounce on a glowing floor and send out ripples. */
const drop: SceneFactory = ({ scene, camera, accent }) => {
    const rand = rng(5);
    camera.position.set(0, 1.5, 10);
    camera.lookAt(0, -0.5, 0);
    const floorY = -3.4;
    scene.add(new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-5, floorY, 0), new THREE.Vector3(5, floorY, 0)]),
        new THREE.LineBasicMaterial({ color: accent, transparent: true, opacity: 0.55 }),
    ));
    const tiles = Array.from({ length: 12 }, (_, i) => {
        const size = 0.35 + rand() * 0.45;
        const shape = roundedRect(size, size, 0.05);
        const group = new THREE.Group();
        group.add(new THREE.Mesh(new THREE.ShapeGeometry(shape), new THREE.MeshBasicMaterial({ color: accent, transparent: true, opacity: 0.12, side: THREE.DoubleSide, depthWrite: false })));
        group.add(outline(shape, accent, 0.45));
        const ringGeo = new THREE.RingGeometry(0.97, 1, 48);
        const ring = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: accent, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }));
        ring.rotation.x = -Math.PI / 2;
        scene.add(group, ring);
        return { group, ring, size, x: (rand() - 0.5) * 3.8, delay: 0.1 + i * 0.09 + rand() * 0.1, rot: (rand() - 0.5) * 2, hit: -1 };
    });
    return (t) => {
        tiles.forEach((tile) => {
            const tt = t - tile.delay;
            const rest = floorY + tile.size / 2;
            let y = rest;
            if (tt <= 0) y = 7;
            else {
                const g = 16, fall = Math.sqrt((2 * (7 - rest)) / g);
                if (tt < fall) y = 7 - 0.5 * g * tt * tt;
                else {
                    if (tile.hit < 0) tile.hit = tile.delay + fall;
                    const s = tt - fall, b1 = 0.28, b2 = 0.14;
                    const arc = (from: number, dur: number, height: number) => height * 4 * ((s - from) / dur) * (1 - (s - from) / dur);
                    if (s < b1) y += arc(0, b1, 0.9);
                    else if (s < b1 + b2) y += arc(b1, b2, 0.35);
                }
            }
            tile.group.position.set(tile.x, y, 0);
            tile.group.rotation.z = tile.rot * (tt < 0 ? 0 : Math.min(tt, 1.2)) * 0.5;
            const age = tile.hit < 0 ? -1 : t - tile.hit;
            const mat = tile.ring.material as THREE.MeshBasicMaterial;
            if (age >= 0 && age < 1.1) {
                tile.ring.position.set(tile.x, floorY, 0);
                tile.ring.scale.setScalar(0.2 + easeOutCubic(age / 1.1) * 2.2);
                mat.opacity = 0.5 * (1 - age / 1.1);
            } else mat.opacity = 0;
        });
    };
};

/* 05 Auto-export: data streams rising in three lanes over a floor grid sliding toward you. */
const exportScene: SceneFactory = ({ scene, camera, accent }) => {
    const rand = rng(6);
    camera.position.set(0, 1.2, 10);
    camera.lookAt(0, 0.4, 0);
    const lanes = [-1.5, 0, 1.5];
    const perLane = 44;
    const pos = new Float32Array(lanes.length * perLane * 3);
    const meta = Array.from({ length: lanes.length * perLane }, (_, i) => ({ lane: Math.floor(i / perLane), y0: rand() * 10, speed: 0.8 + rand() * 1.4, jitter: (rand() - 0.5) * 0.32 }));
    const points = new THREE.Points(new THREE.BufferGeometry(), pointsMaterial(accent, 0.1, 0.75));
    points.geometry.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    scene.add(points);
    const gridPts: THREE.Vector3[] = [];
    for (let x = -6; x <= 6; x++) gridPts.push(new THREE.Vector3(x, 0, -24), new THREE.Vector3(x, 0, 6));
    const grid = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(gridPts), new THREE.LineBasicMaterial({ color: accent, transparent: true, opacity: 0.16 }));
    grid.position.y = -3.8;
    const cross: THREE.Line[] = Array.from({ length: 14 }, () => {
        const l = new THREE.Line(
            new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-6, 0, 0), new THREE.Vector3(6, 0, 0)]),
            new THREE.LineBasicMaterial({ color: accent, transparent: true, opacity: 0.16 }),
        );
        scene.add(l); return l;
    });
    scene.add(grid);
    return (t) => {
        const power = 0.35 + 0.65 * easeOutCubic(t / 1.4);
        meta.forEach((m, i) => {
            const y = ((m.y0 + t * m.speed * power) % 10) - 5;
            pos[i * 3] = lanes[m.lane] + m.jitter; pos[i * 3 + 1] = y; pos[i * 3 + 2] = 0;
        });
        points.geometry.attributes.position.needsUpdate = true;
        (points.material as THREE.PointsMaterial).opacity = 0.75 * power;
        cross.forEach((l, i) => {
            const z = ((i * 2 + t * 2.2) % 28) - 22;
            l.position.set(0, -3.8, z);
            (l.material as THREE.LineBasicMaterial).opacity = 0.2 * clamp01(1 + z / 14);
        });
    };
};

/* 06 Dead by Daylight: slow volumetric fog, a scanning light and rising embers on black. */
const dbd: SceneFactory = ({ scene, accent }) => {
    const rand = rng(7);
    const fog = Array.from({ length: 22 }, () => {
        const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTexture(), color: accent, transparent: true, opacity: 0.06, depthWrite: false, blending: THREE.AdditiveBlending }));
        sprite.userData = { x: (rand() - 0.5) * 5, y: (rand() - 0.5) * 10, z: -rand() * 4, s: 4 + rand() * 4, sp: 0.05 + rand() * 0.08, ph: rand() * 6 };
        scene.add(sprite);
        return sprite;
    });
    const embers = new THREE.Points(new THREE.BufferGeometry(), pointsMaterial(new THREE.Color("#ff3d5a"), 0.07, 0.8, true));
    const pos = new Float32Array(50 * 3);
    const em = Array.from({ length: 50 }, () => ({ x: (rand() - 0.5) * 4.2, y0: rand() * 11, sp: 0.2 + rand() * 0.35, ph: rand() * 6 }));
    embers.geometry.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    scene.add(embers);
    const bandCanvas = document.createElement("canvas");
    bandCanvas.width = 4; bandCanvas.height = 64;
    const g = bandCanvas.getContext("2d")!;
    const grad = g.createLinearGradient(0, 0, 0, 64);
    grad.addColorStop(0, "rgba(255,255,255,0)"); grad.addColorStop(0.5, "rgba(255,255,255,1)"); grad.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grad; g.fillRect(0, 0, 4, 64);
    const band = new THREE.Mesh(new THREE.PlaneGeometry(6, 2.4), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(bandCanvas), color: "#ff2a4a", transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
    band.position.z = -1;
    scene.add(band);
    return (t) => {
        fog.forEach((f) => {
            const d = f.userData;
            f.position.set(d.x + Math.sin(t * d.sp + d.ph) * 0.9, d.y + Math.cos(t * d.sp * 0.8 + d.ph) * 0.6, d.z);
            f.scale.setScalar(d.s);
            (f.material as THREE.SpriteMaterial).opacity = 0.045 + 0.025 * Math.sin(t * 0.4 + d.ph);
        });
        em.forEach((e, i) => {
            pos[i * 3] = e.x + Math.sin(t * 0.6 + e.ph) * 0.2; pos[i * 3 + 1] = ((e.y0 + t * e.sp) % 11) - 5.5; pos[i * 3 + 2] = 0;
        });
        embers.geometry.attributes.position.needsUpdate = true;
        // Matches the scan line on the slide: starts at ~0.35s, sweeps top to bottom by ~2.7s.
        const k = clamp01((t - 0.35) / 2.35);
        band.position.y = mix(5.2, -5.2, k);
        (band.material as THREE.MeshBasicMaterial).opacity = k > 0 && k < 1 ? 0.22 * Math.sin(k * Math.PI) : 0;
    };
};

/* 06B Your channel: uploaded files as cubes spiralling up a helix, over a sound wave. */
const profile: SceneFactory = ({ scene, camera, accent }) => {
    const rand = rng(9);
    camera.position.set(0, 1.5, 11);
    camera.lookAt(0, 0, 0);
    const count = 26;
    const edgeGeometry = new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1));
    const cubes = Array.from({ length: count }, (_, i) => {
        const group = new THREE.Group();
        group.add(new THREE.LineSegments(edgeGeometry, new THREE.LineBasicMaterial({ color: accent, transparent: true, opacity: 0.4 })));
        group.add(new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: accent, transparent: true, opacity: 0.06, depthWrite: false })));
        group.userData = { i, size: 0.28 + rand() * 0.34, spin: (rand() - 0.5) * 0.8, phase: rand() * 6 };
        scene.add(group);
        return group;
    });
    const wavePoints = 90;
    const wavePositions = new Float32Array(wavePoints * 3);
    const wave = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: accent, transparent: true, opacity: 0.35 }));
    wave.geometry.setAttribute("position", new THREE.BufferAttribute(wavePositions, 3));
    scene.add(wave);
    return (t) => {
        const build = easeOutCubic(t / 1.8);
        cubes.forEach((cube) => {
            const d = cube.userData;
            const k = d.i / count;
            const angle = k * Math.PI * 5 + t * 0.35;
            const radius = 1.5 + 0.8 * Math.sin(k * 6 + d.phase);
            const rise = mix(-6, -4.4 + k * 8.4, build);
            cube.position.set(Math.cos(angle) * radius * 1.4, rise, Math.sin(angle) * radius - 1);
            cube.scale.setScalar(d.size * build);
            cube.rotation.set(t * d.spin, t * d.spin * 0.7 + d.phase, 0);
        });
        for (let i = 0; i < wavePoints; i++) {
            const x = (i / (wavePoints - 1) - 0.5) * 9;
            const envelope = Math.sin((i / (wavePoints - 1)) * Math.PI);
            wavePositions[i * 3] = x;
            wavePositions[i * 3 + 1] = -3.9 + Math.sin(x * 2.2 - t * 3) * 0.35 * envelope * (0.5 + 0.5 * Math.sin(t * 1.3 + x));
            wavePositions[i * 3 + 2] = -1;
        }
        wave.geometry.attributes.position.needsUpdate = true;
    };
};

/* 07 Closing: shards from every slide converge into a golden constellation. */
const closing: SceneFactory = ({ scene, camera, accent }) => {
    const rand = rng(8);
    camera.position.set(0, 0, 11);
    const count = 150;
    const from = new Float32Array(count * 3), to = new Float32Array(count * 3), pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
        const a = rand() * Math.PI * 2, b = Math.acos(2 * rand() - 1), r = 3.4 + rand() * 1.2;
        to[i * 3] = Math.sin(b) * Math.cos(a) * r * 0.75; to[i * 3 + 1] = Math.cos(b) * r * 1.5; to[i * 3 + 2] = Math.sin(b) * Math.sin(a) * r * 0.75 - 2;
        const fa = rand() * Math.PI * 2, fr = 9 + rand() * 8;
        from[i * 3] = Math.cos(fa) * fr; from[i * 3 + 1] = Math.sin(fa) * fr * 1.6; from[i * 3 + 2] = (rand() - 0.5) * 10;
    }
    const gold = accent.clone().lerp(new THREE.Color("#fbbf24"), 0.6);
    const stars = new THREE.Points(new THREE.BufferGeometry(), pointsMaterial(gold, 0.16, 0.85));
    stars.geometry.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const wire = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(4.2, 1)),
        new THREE.LineBasicMaterial({ color: gold, transparent: true, opacity: 0.14 }),
    );
    wire.scale.set(0.85, 1.6, 0.85);
    wire.position.z = -3;
    scene.add(stars, wire);
    return (t) => {
        const k = easeOutCubic(t / 1.8);
        for (let i = 0; i < count * 3; i++) pos[i] = mix(from[i], to[i], k);
        stars.geometry.attributes.position.needsUpdate = true;
        stars.rotation.y = t * 0.08;
        (stars.material as THREE.PointsMaterial).opacity = 0.65 + 0.2 * Math.sin(t * 1.6);
        wire.rotation.y = t * 0.05;
        wire.rotation.x = Math.sin(t * 0.2) * 0.1;
        (wire.material as THREE.LineBasicMaterial).opacity = 0.14 * k;
    };
};

export const SCENES: Partial<Record<RecapSlideId, SceneFactory>> = {
    opening,
    greeting,
    "greeting-rank": greetingRank,
    clip,
    "clip-rank": clipRank,
    drop,
    export: exportScene,
    dbd,
    profile,
    closing,
};
