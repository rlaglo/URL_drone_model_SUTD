# URL Drone Model

Interactive 3D assembly viewer, including internal components.

## Update the model

Replace `assets/1202prdct.glb` with the new GLB, keeping the filename. Commit and push to `main`. If the file size changes, update the displayed size in `index.html`.

## Edit the page

- `index.html`: title, text, appearance and viewer settings.
- `viewer.js`: preview loading, camera reset and rotation controls.

The viewer uses Google's model-viewer 4.0.0, loaded from Google's CDN. An internet connection is required. The published model is downloadable by visitors.

## GitHub Pages

In Settings → Pages, choose **Deploy from a branch**, then **main** and **/(root)**.

Expected URL: https://rlaglo.github.io/URL_drone_model_SUTD/

## Local preview

Serve this directory with a local HTTP server and open its URL. Opening the HTML directly through a file URL is not supported.
