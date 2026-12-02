import React from "react";
import { createRoot } from "react-dom/client";
import "parallax-ui/styles.css";
import {
  Basket, Branches, Cabinet, Clearance, Cluster, DeployLiftoff, Dish, Drawer,
  Dropdown, Elevator, Exploded, Format, Funnel, Geneva, Histogram, Hopper, Hub,
  Keyboard, Laptop, Lockers, Loupe, Modal, Padlock, Patch, Phone, Phosphor,
  Pipeline, Plot, Plug, Query, Rail, Rebuild, Relay, Riffle, Router, Segmented,
  Settle, Sheet, Sidings, Sieve, Slow, Sparkline, Stack, Storm, Terminal,
  Terrain, TerrainV2, Turntable, Vault,
} from "parallax-ui/react";

function App() {
  return (
    <main>
      <Riffle id="riffle" intensity={0.8} />
      <Terrain id="terrain" play />
      <Exploded id="exploded" />
      <Phosphor id="phosphor" theme="dark" />
      <Slow id="slow" />
      <Turntable id="turntable" />
      <Keyboard id="keyboard" />
      <Elevator id="elevator" />
      <Phone id="phone" />
      <Laptop id="laptop" />
      <Terminal id="terminal" />
      <Cabinet id="cabinet" />
      <Branches id="branches" />
      <Vault id="vault" />
      <Lockers id="lockers" />
      <Padlock id="padlock" />
      <Patch id="patch" />
      <Dish id="dish" />
      <Router id="router" />
      <Loupe id="loupe" />
      <Sieve id="sieve" />
      <Rail id="rail" />
      <Plug id="plug" />
      <Query id="query" />
      <Drawer id="drawer" />
      <Basket id="basket" />
      <Plot id="plot" />
      <Hub id="hub" />
      <Relay id="relay" />
      <Settle id="settle" />
      <Format id="format" />
      <Rebuild id="rebuild" />
      <Stack id="stack" />
      <Modal id="modal" />
      <Dropdown id="dropdown" />
      <Segmented id="segmented" />
      <Sheet id="sheet" />
      <Histogram id="histogram" />
      <TerrainV2 id="terrainV2" />
      <Sparkline id="sparkline" />
      <Funnel id="funnel" />
      <Storm id="storm" />
      <Geneva id="geneva" />
      <Pipeline id="pipeline" />
      <Cluster id="cluster" />
      <Sidings id="sidings" />
      <DeployLiftoff id="deployLiftoff" />
      <Clearance id="clearance" />
      <Hopper id="hopper" />
    </main>
  );
}

createRoot(document.getElementById("root")).render(<App />);
