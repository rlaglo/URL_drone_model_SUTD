import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root=fileURLToPath(new URL('../',import.meta.url));
const assetsDir=path.join(root,'assets');
const generatedDir=path.join(assetsDir,'models');

function optimize(inputPath,outputPath){
 const b=fs.readFileSync(inputPath);
 const jl=b.readUInt32LE(12),g=JSON.parse(b.subarray(20,20+jl)),bin=b.subarray(jl+28),chunks=[],views=[],accessors=[];
 let offset=0;
 if(g.images?.length||g.textures?.length||g.animations?.length||g.skins?.length)throw Error('This converter requires a static, untextured model.');
 if(!g.materials?.length)throw Error('This converter requires at least one material.');
 function read(i){const a=g.accessors[i],v=g.bufferViews[a.bufferView],n=a.type==='VEC3'?3:1,spec=({5126:[4,'readFloatLE'],5125:[4,'readUInt32LE'],5123:[2,'readUInt16LE'],5121:[1,'readUInt8']})[a.componentType];if(!spec)throw Error(`Unsupported component type: ${a.componentType}`);const [size,fn]=spec,out=[];for(let k=0;k<a.count;k++)for(let d=0;d<n;d++)out.push(bin[fn]((v.byteOffset||0)+(a.byteOffset||0)+k*(v.byteStride||n*size)+d*size));return out;}
 function add(arr,type){const index=type==='SCALAR',a=index?new Uint32Array(arr):new Float32Array(arr),bytes=Buffer.from(a.buffer);views.push({buffer:0,byteOffset:offset,byteLength:bytes.length});chunks.push(bytes);offset+=bytes.length;const ac={bufferView:views.length-1,componentType:index?5125:5126,count:index?arr.length:arr.length/3,type};if(!index){ac.min=[Infinity,Infinity,Infinity];ac.max=[-Infinity,-Infinity,-Infinity];for(let i=0;i<arr.length;i++){const d=i%3;ac.min[d]=Math.min(ac.min[d],arr[i]);ac.max[d]=Math.max(ac.max[d],arr[i]);}}accessors.push(ac);return accessors.length-1;}
 let tris=0;
 const meshes=g.meshes.map(m=>{const groups=new Map();for(const pr of m.primitives){if(pr.mode!==undefined&&pr.mode!==4)throw Error('Non-triangle primitive');if(pr.attributes.NORMAL===undefined)throw Error(`Mesh ${m.name||'(unnamed)'} has no vertex normals.`);const material=pr.material??0;if(!groups.has(material))groups.set(material,{p:[],n:[],ix:[]});const group=groups.get(material),positions=read(pr.attributes.POSITION),normals=read(pr.attributes.NORMAL),indices=read(pr.indices),base=group.p.length/3;for(const value of positions)group.p.push(value);for(const value of normals)group.n.push(value);for(const index of indices)group.ix.push(base+index);}const primitives=[];for(const [material,group]of groups){tris+=group.ix.length/3;primitives.push({attributes:{POSITION:add(group.p,'VEC3'),NORMAL:add(group.n,'VEC3')},indices:add(group.ix,'SCALAR'),material});}return{name:m.name,primitives};});
 const output={asset:{version:'2.0',generator:'Model Explorer lossless primitive consolidation'},scene:g.scene||0,scenes:g.scenes,nodes:g.nodes,meshes,materials:g.materials,buffers:[{byteLength:offset}],bufferViews:views,accessors};
 let json=Buffer.from(JSON.stringify(output));json=Buffer.concat([json,Buffer.alloc((4-json.length%4)%4,32)]);const data=Buffer.concat(chunks),h=Buffer.alloc(20);h.write('glTF');h.writeUInt32LE(2,4);h.writeUInt32LE(28+json.length+data.length,8);h.writeUInt32LE(json.length,12);h.write('JSON',16);const bh=Buffer.alloc(8);bh.writeUInt32LE(data.length);bh.write('BIN\0',4);const result=Buffer.concat([h,json,bh,data]);fs.mkdirSync(path.dirname(outputPath),{recursive:true});fs.writeFileSync(outputPath,result);
 return{triangles:tris,meshes:meshes.length,materials:g.materials.length,bytes:result.length,version:crypto.createHash('sha256').update(result).digest('hex').slice(0,12)};
}

function slug(value,index){const id=value.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');return id||`model-${index+1}`;}
function displayName(value){return value.replace(/[_-]+/g,' ').replace(/\b\w/g,letter=>letter.toUpperCase());}
function readExistingCatalog(){try{return JSON.parse(fs.readFileSync(path.join(assetsDir,'models.json'),'utf8')).models||[];}catch{return[];}}

function optimizeAll(){
 const sources=fs.readdirSync(assetsDir,{withFileTypes:true}).filter(entry=>entry.isFile()&&path.extname(entry.name).toLowerCase()==='.glb'&&entry.name.toLowerCase()!=='viewer.glb').map(entry=>entry.name).sort((a,b)=>a.localeCompare(b,undefined,{numeric:true,sensitivity:'base'}));
 if(!sources.length)throw Error('No source GLB files found in assets/. Add files such as assets/A.glb and assets/B.glb.');
 const existing=readExistingCatalog(),used=new Set(),models=[];
 for(const [index,file]of sources.entries()){
  const base=path.basename(file,'.glb');
  let id=slug(base,index),suffix=2;
  while(used.has(id))id=`${slug(base,index)}-${suffix++}`;
  used.add(id);
  const source=`assets/${file}`,viewer=`assets/models/${id}.glb`,previous=existing.find(model=>model.source===source||model.id===id)||{},result=optimize(path.join(assetsDir,file),path.join(generatedDir,`${id}.glb`)),name=previous.name||displayName(base);
  models.push({...previous,id,name,viewer,source,version:result.version,eyebrow:previous.eyebrow||'3D MODEL',headline:previous.headline||name,tagline:previous.tagline||'Interactive full assembly.',description:previous.description||`${name} full-detail model.`});
  console.log({source,viewer,...result});
 }
 fs.writeFileSync(path.join(assetsDir,'models.json'),JSON.stringify({models},null,2)+'\n');
 console.log(`Generated ${models.length} model(s) and assets/models.json`);
}

const [, ,inputArg,outputArg]=process.argv;
if(inputArg){
 const inputPath=path.isAbsolute(inputArg)?inputArg:path.join(root,inputArg),outputPath=path.isAbsolute(outputArg||'')?outputArg:path.join(root,outputArg||'assets/viewer.glb');
 if(inputPath===outputPath)throw Error('Input and output paths must be different.');
 console.log({input:path.relative(root,inputPath),output:path.relative(root,outputPath),...optimize(inputPath,outputPath)});
}else optimizeAll();
