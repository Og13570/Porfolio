import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { Environment, Lightformer, Stars } from "@react-three/drei";
import { EffectComposer, Bloom, Noise, Vignette } from "@react-three/postprocessing";
import * as THREE from "three";
import Monolith from "./Monolith";
import Shards from "./Shards";
import Snow from "./Snow";
import Aurora from "./Aurora";
import Terrain from "./Terrain";
import CameraRig from "./CameraRig";
import { projects } from "../data/portfolio";
import { setState } from "../store";

export default function Scene({ narrow, reduced, onReady }) {
  const ringCenter = narrow ? [0, 0.55, -9] : [1.9, 0.55, -9];
  return (
    <Canvas
      className="scene"
      dpr={[1, narrow ? 1.5 : 1.75]}
      camera={{ fov: narrow ? 58 : 42, near: 0.1, far: 220, position: [0, 0.95, 7] }}
      gl={{ antialias: false, powerPreference: "high-performance", toneMapping: THREE.ACESFilmicToneMapping }}
      onCreated={() => onReady?.()}
      onPointerMissed={() => setState({ hoveredProject: null })}
    >
      <color attach="background" args={["#05070A"]} />
      <fog attach="fog" args={["#05070A", 10, 62]} />
      <ambientLight intensity={0.25} />
      <directionalLight position={[-6, 10, -20]} intensity={0.55} color="#8C6CFF" />
      <directionalLight position={[5, 6, 8]} intensity={0.6} color="#cfefff" />

      <Suspense fallback={null}>
        <Environment resolution={256} frames={1}>
          <Lightformer form="rect" intensity={3} color="#cfefff" position={[0, 6, -8]} scale={[12, 2, 1]} />
          <Lightformer form="rect" intensity={2} color="#4FE8FF" position={[-6, 1, 2]} rotation-y={Math.PI / 2} scale={[8, 1.2, 1]} />
          <Lightformer form="rect" intensity={2} color="#8C6CFF" position={[6, 2, -2]} rotation-y={-Math.PI / 2} scale={[8, 1.2, 1]} />
          <Lightformer form="ring" intensity={0.8} color="#ffffff" position={[0, 3, 6]} scale={3} />
        </Environment>

        <Aurora reduced={reduced} />
        <Stars radius={90} depth={40} count={narrow ? 1200 : 2500} factor={3} saturation={0} fade speed={reduced ? 0 : 0.4} />
        <Terrain />
        <Monolith />
        <Shards projects={projects} center={ringCenter} />
        <Snow count={narrow ? 1200 : 2600} reduced={reduced} />
      </Suspense>

      <CameraRig ringCenter={ringCenter} narrow={narrow} reduced={reduced} />

      <EffectComposer multisampling={0} disableNormalPass>
        <Bloom mipmapBlur intensity={0.9} luminanceThreshold={0.75} luminanceSmoothing={0.2} />
        <Noise opacity={0.035} premultiply />
        <Vignette offset={0.25} darkness={0.75} />
      </EffectComposer>
    </Canvas>
  );
}
