import { lazy, Suspense, useCallback, useState } from "react";
import { useScrollStage } from "./hooks/useScrollStage";
import { useMedia, NARROW, REDUCED } from "./hooks/useMedia";
import { setState, useStore } from "./store";
import Loader from "./components/Loader";
import Hud from "./components/Hud";
import Cursor from "./components/Cursor";
import ProjectPanel from "./components/ProjectPanel";
import Terminal from "./components/Terminal";
import { Hero, Work, About, Contact } from "./components/Sections";

const Scene = lazy(() => import("./three/Scene"));

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}
const WEBGL = typeof document !== "undefined" && hasWebGL();

export default function App() {
  const narrow = useMedia(NARROW);
  const reduced = useMedia(REDUCED);
  const [sceneReady, setSceneReady] = useState(!WEBGL);

  const ready = useStore((s) => s.ready);
  useScrollStage();

  const onSceneReady = useCallback(() => {
    const fonts = document.fonts?.ready ?? Promise.resolve();
    Promise.race([fonts, new Promise((r) => setTimeout(r, 2500))]).then(() => setTimeout(() => setSceneReady(true), 150));
  }, []);
  const onLoaderDone = useCallback(() => setState({ ready: true }), []);

  return (
    <>
      {WEBGL ? (
        <Suspense fallback={null}>
          <Scene narrow={narrow} reduced={reduced} onReady={onSceneReady} />
        </Suspense>
      ) : (
        <div className="scene scene--fallback" aria-hidden="true" />
      )}
      <div className="scrim" aria-hidden="true" />
      <Loader sceneReady={sceneReady} reduced={reduced} onDone={onLoaderDone} />
      <Hud />
      <main className="content">
        <Hero ready={ready} />
        <Work />
        <About />
        <Contact />
      </main>
      <ProjectPanel />
      <Terminal />
      <Cursor />
    </>
  );
}
