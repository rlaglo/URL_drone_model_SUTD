# URL Drone Model Collection

<p align="center">
  <a href="https://rlaglo.github.io/URL_drone_model_SUTD/">
    <img src="https://img.shields.io/badge/Project_Page-3D_Model_Explorer-76B900?style=flat-square" alt="Project Page — interactive 3D model explorer" height="30">
  </a>
</p>

**[Open the interactive model collection](https://rlaglo.github.io/URL_drone_model_SUTD/)**

The GitHub Pages viewer supports multiple GLB models. Choose a model in the page UI, then orbit, zoom, inspect parts, hide component groups or use the illustrative exploded view.

## Add or replace models

1. Put every original GLB directly in `assets/`:

   ```text
   assets/
   ├── A.glb
   ├── B.glb
   └── C.glb
   ```

2. Run one command from the repository root:

   ```bat
   node scripts\optimize-model.mjs
   ```

3. The script automatically creates:

   ```text
   assets/
   ├── models/
   │   ├── a.glb
   │   ├── b.glb
   │   └── c.glb
   └── models.json
   ```

4. Commit and push:

   ```bat
   git add assets index.html style.css viewer.js scripts README.md
   git commit -m "Update model collection"
   git push origin main
   ```

The file name becomes the model name shown in the selector. Generated output hashes are written to `models.json`, so replacing a GLB automatically changes its cache version. Custom text previously added to a matching model entry is preserved. Generated files no longer referenced by the catalog are left in `assets/models/` and may be removed manually after checking.

The first source filename alphabetically is the default model. A model can also be opened directly with `?model=a`.

## Files

- `assets/*.glb`: original downloadable source models.
- `assets/models/*.glb`: automatically optimized web rendering assets.
- `assets/models.json`: automatically generated model catalog and cache versions.
- `index.html`, `style.css`, `viewer.js`: Three.js viewer and model-selection interface.
- `scripts/optimize-model.mjs`: batch GLB optimizer and catalog generator.

The optimizer preserves mesh hierarchy, vertex positions, normals, indices and multiple materials. Textures, animation and skins are not currently supported. Three.js 0.172.0 is loaded from jsDelivr, so an internet connection is required. Published model files can be downloaded by visitors.
