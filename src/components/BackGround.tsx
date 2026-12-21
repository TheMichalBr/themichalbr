import React, { useEffect, useRef, useMemo } from "react";

const VERT = `
attribute vec2 a_position;
varying vec2 vUv;
void main() {
    vUv = a_position * 0.5 + 0.5;
    gl_Position = vec4(a_position, 0.0, 1.0);
}`;

const FRAG = `
precision highp float;
varying vec2 vUv;
uniform float uTime, uSpeed;
uniform vec2 uResolution;
uniform vec3 uColor1, uColor2, uColor3;

float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
        mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
        mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
        u.y
    );
}

float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 5; i++) {
        v += a * noise(p);
        p = rot * p * 2.0;
        a *= 0.5;
    }
    return v;
}

void main() {
    // Zachování poměru stran, aby se vzor nedeformoval
    vec2 uv = (vUv - 0.5) * vec2(uResolution.x / max(uResolution.y, 1.0), 1.0) + 0.5;
    float t = uTime * uSpeed;

    vec2 q = vec2(
        fbm(uv + t * 0.12),
        fbm(uv + vec2(1.7, 9.2) + t * 0.10)
    );
    vec2 r = vec2(
        fbm(uv + 2.0 * q + vec2(0.8, 2.3) + t * 0.07),
        fbm(uv + 2.0 * q + vec2(5.2, 1.3) + t * 0.06)
    );

    float f = fbm(uv + 2.8 * r);
    float m1 = smoothstep(0.15, 0.75, f * f * 2.5);
    float m2 = smoothstep(0.25, 0.95, f);

    vec3 col = mix(uColor1, uColor2, m1);
    col = mix(col, uColor3, m2);

    float shine = pow(clamp(1.0 - length(r), 0.0, 1.0), 3.0) * 0.22;
    col += shine * vec3(0.35, 0.55, 1.0);

    float vign = 1.0 - smoothstep(0.45, 1.05, length(vUv - 0.5) * 1.45);
    col *= mix(0.5, 1.0, vign);

    // Symetrický dithering proti bandingu v tmavých tónech
    float grain = (hash(gl_FragCoord.xy + fract(uTime) * 100.0) - 0.5) * 0.02;
    gl_FragColor = vec4(clamp(col + grain, 0.0, 1.0), 1.0);
}`;

const hexToVec3 = (hex: string): [number, number, number] => {
    const clean = hex.replace("#", "");
    return [
        parseInt(clean.slice(0, 2), 16) / 255,
        parseInt(clean.slice(2, 4), 16) / 255,
        parseInt(clean.slice(4, 6), 16) / 255,
    ];
};

const buildProgram = (gl: WebGLRenderingContext): WebGLProgram => {
    const compile = (type: number, src: string): WebGLShader => {
        const s = gl.createShader(type);
        if (!s) throw new Error("Failed to create shader");
        gl.shaderSource(s, src);
        gl.compileShader(s);
        return s;
    };
    const vs = compile(gl.VERTEX_SHADER, VERT);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG);
    const prog = gl.createProgram();
    if (!prog) throw new Error("Failed to create program");
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    return prog;
};

interface LiquidBackgroundProps {
    color1?: string;
    color2?: string;
    color3?: string;
    speed?: number;
    style?: React.CSSProperties;
}

export default function LiquidBackground({
    color1 = "#00032e",
    color2 = "#000000",
    color3 = "#001b4d",
    speed = 1.5,
    style = {},
}: LiquidBackgroundProps): React.ReactElement {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    const colorVecs = useMemo(
        () => ({
            c1: hexToVec3(color1),
            c2: hexToVec3(color2),
            c3: hexToVec3(color3),
        }),
        [color1, color2, color3],
    );

    const uniformsRef = useRef({
        c1: colorVecs.c1,
        c2: colorVecs.c2,
        c3: colorVecs.c3,
        speed,
    });

    // Živý update barev a rychlosti bez restartu WebGL
    useEffect(() => {
        uniformsRef.current = {
            c1: colorVecs.c1,
            c2: colorVecs.c2,
            c3: colorVecs.c3,
            speed,
        };
    }, [colorVecs, speed]);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const gl = canvas.getContext("webgl", {
            alpha: false,
            antialias: false,
            powerPreference: "high-performance",
            preserveDrawingBuffer: false,
        });
        if (!gl) return;

        const prog = buildProgram(gl);
        gl.useProgram(prog);

        const buf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(
            gl.ARRAY_BUFFER,
            new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
            gl.STATIC_DRAW,
        );

        const posLoc = gl.getAttribLocation(prog, "a_position");
        gl.enableVertexAttribArray(posLoc);
        gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

        const locs = {
            uTime: gl.getUniformLocation(prog, "uTime"),
            uSpeed: gl.getUniformLocation(prog, "uSpeed"),
            uResolution: gl.getUniformLocation(prog, "uResolution"),
            uColor1: gl.getUniformLocation(prog, "uColor1"),
            uColor2: gl.getUniformLocation(prog, "uColor2"),
            uColor3: gl.getUniformLocation(prog, "uColor3"),
        };

        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        let width = Math.max(1, (canvas.clientWidth * dpr) | 0);
        let height = Math.max(1, (canvas.clientHeight * dpr) | 0);
        let pendingResize = false;

        canvas.width = width;
        canvas.height = height;
        gl.viewport(0, 0, width, height);

        const ro = new ResizeObserver(([entry]) => {
            width = Math.max(1, (entry.contentRect.width * dpr) | 0);
            height = Math.max(1, (entry.contentRect.height * dpr) | 0);
            pendingResize = true;
        });
        ro.observe(canvas);

        let time = 0;
        let last = performance.now();
        let raf: number;

        const loop = (now: number): void => {
            raf = requestAnimationFrame(loop);

            if (pendingResize) {
                canvas.width = width;
                canvas.height = height;
                gl.viewport(0, 0, width, height);
                pendingResize = false;
            }

            // Omezení dt zabrání skoku animace po návratu na neaktivní záložku
            const dt = Math.min((now - last) / 1000, 0.1);
            last = now;
            time += dt * 0.1;

            const u = uniformsRef.current;
            gl.uniform1f(locs.uTime, time);
            gl.uniform1f(locs.uSpeed, u.speed);
            gl.uniform2f(locs.uResolution, width, height);
            gl.uniform3fv(locs.uColor1, u.c1);
            gl.uniform3fv(locs.uColor2, u.c2);
            gl.uniform3fv(locs.uColor3, u.c3);
            gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        };
        raf = requestAnimationFrame(loop);

        return () => {
            cancelAnimationFrame(raf);
            ro.disconnect();
            gl.deleteBuffer(buf);
            gl.deleteProgram(prog);
        };
    }, []);

    return (
        <canvas
            ref={canvasRef}
            style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                display: "block",
                zIndex: 0,
                pointerEvents: "none",
                ...style,
            }}
        />
    );
}