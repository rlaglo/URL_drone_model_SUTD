const model = document.querySelector('#model');
const status = document.querySelector('#status');
const load = document.querySelector('#load');
const rotate = document.querySelector('#rotate');
const reset = document.querySelector('#reset');
let requested = false;
let ready = false;
load.addEventListener('click', async () => {
  requested = true;
  load.disabled = true;
  status.textContent = 'Loading 3D viewer…';
  try {
    await Promise.race([
      customElements.whenDefined('model-viewer'),
      new Promise((_, reject) => setTimeout(() => reject(new Error('Viewer unavailable')), 20000))
    ]);
    status.textContent = 'Loading model…';
    model.src = './assets/1202prdct.glb';
  } catch {
    status.textContent = 'The viewer could not load. Check your connection and reload this page.';
    load.disabled = false;
  }
});
model.addEventListener('progress', event => {
  if (!requested || ready) return;
  status.textContent = `Loading model… ${Math.round(event.detail.totalProgress * 100)}%`;
});
model.addEventListener('load', () => {
  ready = true;
  document.querySelector('#poster').hidden = true;
  document.querySelector('#poster').style.display = 'none';
  rotate.disabled = reset.disabled = false;
  status.textContent = 'Model ready. Drag to explore.';
});
model.addEventListener('error', () => {
  status.textContent = 'The model could not load. Please reload the page to try again.';
});
rotate.addEventListener('click', () => {
  model.autoRotate = !model.autoRotate;
  rotate.setAttribute('aria-pressed', String(model.autoRotate));
  rotate.textContent = `Auto-rotate: ${model.autoRotate ? 'on' : 'off'}`;
});
reset.addEventListener('click', () => {
  model.cameraOrbit = '35deg 65deg auto';
  model.cameraTarget = 'auto auto auto';
  model.fieldOfView = 'auto';
});
