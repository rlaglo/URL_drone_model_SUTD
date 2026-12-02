# URL Drone Model

<p align="center">
  <a href="https://rlaglo.github.io/URL_drone_model_SUTD/?v=20261202-2">
    <img src="https://img.shields.io/badge/Project_Page-URL_Drone-76B900?style=flat-square" alt="Project Page — URL Drone interactive 3D viewer" height="30">
  </a>
</p>

Drag the preview below to rotate the model. Scroll to zoom.

**[Open the full-detail interactive model](https://rlaglo.github.io/URL_drone_model_SUTD/?v=20261202-2)** — includes internal components, auto-rotate and camera reset.

This lightweight GitHub preview is simplified; small components and fine details are omitted. The full GLB remains unchanged.

## Full-detail Model Explorer

[Open Model Explorer](https://rlaglo.github.io/URL_drone_model_SUTD/?v=20261202-2)

- Full geometry: 300 parts, 379,381 triangles, including internal components.
- Orbit, zoom, pan, camera presets, fullscreen and auto-rotation.
- Click or select a part to highlight, focus or hide it.
- Show/hide component categories, inspect wireframe, change background and palette.
- Exploded view separates 26 original assembly groups with a slider. Internal relationships within each group are retained. It is an illustrative structural view, not a real disassembly sequence.
- Studio colors are illustrative. Original CAD color can be selected. Rotor discs are the original CAD geometry and can be transparent, opaque or hidden.

## Updating the model

1. Replace `assets/1202prdct.glb` with a new GLB.
2. Run `node scripts/optimize-model.mjs` to regenerate `assets/viewer.glb`.
3. Commit both files and push to `main`; GitHub Pages deploys automatically.

The optimizer consolidates triangle primitives within each mesh while preserving vertex positions, normals, indices and the scene hierarchy. It is designed for this model's untextured, single-material GLB; other formats or multi-material models need an updated converter. The README's simplified STL preview needs separate regeneration when geometry changes. Assembly grouping and counts in the UI should also be reviewed for replacement models.

## Files

- `index.html`, `style.css`, `viewer.js`: Three.js viewer and interface.
- `assets/1202prdct.glb`: unchanged original model.
- `assets/viewer.glb`: optimized full-detail rendering asset.
- `assets/preview.stl`: simplified README preview only.
- `scripts/optimize-model.mjs`: reproducible primitive consolidation.

Three.js 0.172.0 is loaded from jsDelivr. An internet connection is required. Published models can be downloaded by visitors.
