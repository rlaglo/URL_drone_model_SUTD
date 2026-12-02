import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
const $=s=>document.querySelector(s), canvas=$('#canvas'),stage=$('#stage'),status=$('#status');
let renderer;
try { renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'default'}); }
catch(error){$('#load-label').textContent='3D rendering is unavailable. Reopen this page or try another browser.';$('#retry').hidden=false;$('#retry').onclick=()=>location.reload();$('.spinner').hidden=true;throw error;}
canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();$('#loading').hidden=false;$('#load-label').textContent='3D rendering was interrupted. Reload to restore the viewer.';$('#retry').hidden=false;$('.spinner').hidden=true;});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.95;
const scene=new THREE.Scene();scene.background=new THREE.Color('#eaf0f4');
const camera=new THREE.PerspectiveCamera(35,1,.001,1000);
let dirty=true;const controls=new OrbitControls(camera,canvas);controls.addEventListener('change',()=>dirty=true);document.addEventListener('change',()=>dirty=true);document.addEventListener('input',()=>dirty=true);document.addEventListener('click',()=>dirty=true);controls.enableDamping=true;controls.dampingFactor=.08;controls.autoRotateSpeed=.7;controls.enablePan=true;
const pmrem=new THREE.PMREMGenerator(renderer), room=new RoomEnvironment();scene.environment=pmrem.fromScene(room,.04).texture;scene.environmentIntensity=.65;room.dispose();pmrem.dispose();
scene.add(new THREE.HemisphereLight(0xe7f3ff,0x5c6b78,.6));const key=new THREE.DirectionalLight(0xffffff,2);key.position.set(2,4,3);scene.add(key);const rim=new THREE.DirectionalLight(0xb7e6ff,.8);rim.position.set(-3,2,-2);scene.add(rim);
let meshes=[],selected=null,center=new THREE.Vector3(),radius=1,ready=false,transition=null,root,explosionGroups=[],explosion=0;
const groups={frame:{label:'Frame & supports',color:'#55616e',items:[]},sensors:{label:'Sensors',color:'#408aa9',items:[]},electronics:{label:'Electronics',color:'#237d68',items:[]},motors:{label:'Motors',color:'#353b47',items:[]},rotors:{label:'Rotor discs',color:'#8ab4c7',items:[]}};
function category(name){if(/^prop/i.test(name))return 'rotors';if(/motor/i.test(name))return 'motors';if(/MID-360|D435|Livox/i.test(name))return 'sensors';if(/main_350|cage_plate|support|mount/i.test(name))return 'frame';return 'electronics';}
function applyMaterial(m){const original=$('#palette').value==='original',cat=m.userData.category;const material=m.material;material.color.set(original?m.userData.original:groups[cat].color);material.metalness=original?.1:cat==='motors'?.6:cat==='frame'?.35:.15;material.roughness=original?.7:cat==='motors'?.32:.5;material.transparent=cat==='rotors'&&!$('#solid-props').checked;material.opacity=material.transparent?.18:1;material.depthWrite=!material.transparent;material.wireframe=$('#wire').checked;material.emissive.set(m===selected?'#125b79':'#000000');material.emissiveIntensity=.5;material.needsUpdate=true;}
function view(name='perspective',box=null){if(!ready)return;if(!box&&explosion>0)box=new THREE.Box3().setFromObject(root);const target=box?box.getCenter(new THREE.Vector3()):center.clone(),r=box?Math.max(box.getSize(new THREE.Vector3()).length()/2,radius*.025):radius;const directions={perspective:[1,.8,1.25],top:[0,1,.0001],front:[0,.05,1],side:[1,.05,0]};const dir=new THREE.Vector3(...directions[name]);const fov=THREE.MathUtils.degToRad(camera.fov);const angle=Math.min(fov,2*Math.atan(Math.tan(fov/2)*camera.aspect));const distance=r/Math.sin(angle/2)*.92;transition={from:camera.position.clone(),to:target.clone().add(dir.normalize().multiplyScalar(distance)),fromTarget:controls.target.clone(),target,start:performance.now()};document.querySelectorAll('[data-view]').forEach(b=>b.classList.toggle('active',b.dataset.view===name));}
function choose(m){selected=m;for(const x of meshes)applyMaterial(x);$('#part-name').textContent=m?m.name:'No part selected';$('#parts').value=m?String(meshes.indexOf(m)):'';$('#focus').disabled=$('#hide').disabled=!m;}
function resize(){const w=stage.clientWidth,h=stage.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();dirty=true;}new ResizeObserver(resize).observe(stage);
const ray=new THREE.Raycaster(),pointer=new THREE.Vector2();let down;
canvas.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY];transition=null;});
canvas.addEventListener('pointerup',e=>{if(!ready||!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>5)return;const rect=canvas.getBoundingClientRect();pointer.set((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1);ray.setFromCamera(pointer,camera);const hits=ray.intersectObjects(meshes.filter(m=>m.visible),false);choose(hits.find(h=>h.object.userData.category!=='rotors')?.object||hits[0]?.object||null);});
canvas.addEventListener('keydown',e=>{if(!ready)return;const moves={ArrowLeft:-.12,ArrowRight:.12};if(e.key in moves){e.preventDefault();const offset=camera.position.clone().sub(controls.target).applyAxisAngle(new THREE.Vector3(0,1,0),moves[e.key]);camera.position.copy(controls.target).add(offset);}if(e.key==='Escape')choose(null);});
const loader=new GLTFLoader();loader.load('./assets/viewer.glb',gltf=>{root=gltf.scene;root.updateMatrixWorld(true);root.traverse(o=>{if(o.isMesh){meshes.push(o);const name=o.name||o.parent?.name||'Component';o.name=name;o.userData.original=o.material.color.clone();o.userData.category=category(name);o.material=new THREE.MeshStandardMaterial({side:THREE.DoubleSide});groups[o.userData.category].items.push(o);applyMaterial(o);}});scene.add(root);const box=new THREE.Box3().setFromObject(root);box.getCenter(center);radius=box.getSize(new THREE.Vector3()).length()/2;camera.near=radius/1000;camera.far=radius*100;camera.updateProjectionMatrix();controls.minDistance=radius*.03;controls.maxDistance=radius*15;controls.target.copy(center);camera.position.copy(center).add(new THREE.Vector3(radius*2,radius*2,radius*2));
for(const [id,group]of Object.entries(groups)){const label=document.createElement('label');label.className='check';const input=document.createElement('input');input.type='checkbox';input.checked=true;input.addEventListener('change',()=>{group.items.forEach(m=>m.visible=input.checked);if(selected&&!selected.visible)choose(null);});const dot=document.createElement('span');dot.className='swatch';dot.style.background=group.color;const count=document.createElement('span');count.className='count';count.textContent=group.items.length;label.append(input,dot,document.createTextNode(group.label),count);$('#groups').append(label);}
meshes.forEach((m,i)=>{const o=document.createElement('option');o.value=i;o.textContent=m.name;$('#parts').append(o);});setupExplosion();ready=true;view();$('#loading').hidden=true;status.textContent=`${meshes.length} parts · 379,381 triangles · Full geometry`;},e=>{if(e.total)$('#progress').value=e.loaded/e.total*100;},error=>{console.error(error);$('#load-label').textContent='Unable to load the model. Please retry.';$('#retry').hidden=false;$('.spinner').hidden=true;status.textContent='Model loading failed';});
$('#retry').onclick=()=>location.reload();
for(const id of ['palette','solid-props','wire'])$('#'+id).addEventListener('change',()=>meshes.forEach(applyMaterial));
$('#background').onchange=()=>{const dark=$('#background').value==='dark';scene.background.set(dark?'#17242f':'#eaf0f4');document.body.classList.toggle('dark',dark);};
$('#rotate').onclick=()=>{controls.autoRotate=!controls.autoRotate;$('#rotate').setAttribute('aria-pressed',String(controls.autoRotate));};
$('#fit').onclick=()=>view();document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>view(b.dataset.view));
$('#parts').onchange=()=>choose($('#parts').value===''?null:meshes[Number($('#parts').value)]);
$('#focus').onclick=()=>{if(selected){selected.visible=true;view('perspective',new THREE.Box3().setFromObject(selected));}};
$('#hide').onclick=()=>{if(selected){selected.visible=false;choose(null);}};
$('#clear').onclick=()=>choose(null);
$('#show-all').onclick=()=>{meshes.forEach(m=>m.visible=true);$('#groups').querySelectorAll('input').forEach(i=>i.checked=true);};
$('#fullscreen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await stage.requestFullscreen();}catch{status.textContent='Fullscreen is unavailable in this browser.';}};
renderer.setAnimationLoop(()=>{if(transition){const t=Math.min(1,(performance.now()-transition.start)/650),ease=t*t*(3-2*t);camera.position.lerpVectors(transition.from,transition.to,ease);controls.target.lerpVectors(transition.fromTarget,transition.target,ease);if(t===1)transition=null;}controls.update();if(dirty||transition||controls.autoRotate){renderer.render(scene,camera);dirty=false;}});

function setupExplosion(){
 const assemblies=root.children.length===1?root.children[0].children:root.children;
 root.updateMatrixWorld(true);
 explosionGroups=assemblies.map((object,i)=>{
  const c=new THREE.Box3().setFromObject(object).getCenter(new THREE.Vector3()),d=c.clone().sub(center);
  const name=object.name;
  if(name==='main_350_url')d.set(0,0,0);
  else if(/MID-360|Livox/i.test(name))d.set(d.x*.3,radius*(/Livox/i.test(name)?1.3:.95),d.z*.3);
  else if(/cage_plate/i.test(name))d.set(0,radius*.55,0);
  else if(/seeed|NX_fan/i.test(name))d.set(0,radius*(/fan/i.test(name)?.45:.25),0);
  else if(/F55A/i.test(name))d.set(0,-radius*.3,0);
  else if(/EasyEDA/i.test(name))d.set(0,-radius*.65,0);
  else {if(d.length()<radius*.1)d.set(.15,.1,.1);d.normalize().multiplyScalar(radius*.65);if(/^prop/i.test(name))d.y+=radius*.35;}
  const origin=object.getWorldPosition(new THREE.Vector3());
  const localOffset=object.parent.worldToLocal(origin.clone().add(d)).sub(object.parent.worldToLocal(origin.clone()));
  return {object,base:object.position.clone(),offset:localOffset};
 });
}
function setExplosion(value,fit=false){
 explosion=Number(value)/100;$('#explode').value=String(value);$('#explode-value').textContent=`${value}%`;
 dirty=true;for(const item of explosionGroups)item.object.position.copy(item.base).addScaledVector(item.offset,explosion);
 root?.updateMatrixWorld(true);if(fit)view();
}
$('#explode').addEventListener('input',e=>setExplosion(e.target.value));
$('#explode').addEventListener('change',()=>view());
$('#assemble').onclick=()=>setExplosion(0,true);
$('#explode-full').onclick=()=>setExplosion(100,true);