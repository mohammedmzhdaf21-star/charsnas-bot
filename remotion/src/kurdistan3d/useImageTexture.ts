import { useEffect, useState } from "react";
import { continueRender, delayRender, staticFile } from "remotion";
import * as THREE from "three";

/**
 * Loads a public/ image as a Three.js texture, blocked on Remotion's delayRender.
 */
export function useImageTexture(src: string): THREE.Texture | null {
  const [texture, setTexture] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    const handle = delayRender(`texture:${src}`);
    const loader = new THREE.TextureLoader();
    let cancelled = false;

    loader.load(
      staticFile(src),
      (tex) => {
        if (cancelled) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 8;
        tex.needsUpdate = true;
        setTexture(tex);
        continueRender(handle);
      },
      undefined,
      (err) => {
        console.error("Failed to load texture", src, err);
        continueRender(handle);
      },
    );

    return () => {
      cancelled = true;
    };
  }, [src]);

  return texture;
}
