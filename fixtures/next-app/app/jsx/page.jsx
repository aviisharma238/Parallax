"use client";

import "parallax-ui/styles.css";
import { Exploded, Geneva, Hopper, Modal, TerrainV2 } from "parallax-ui/react";

export default function JsxPage() {
  return (
    <main style={{ display: "grid", gap: 24, width: 400, margin: "40px auto" }}>
      <Exploded id="jsx-exploded" intensity={0.7} />
      <TerrainV2 id="jsx-terrainV2" play />
      <Geneva id="jsx-geneva" play />
      <Modal id="jsx-modal" />
      <Hopper id="jsx-hopper" />
    </main>
  );
}
