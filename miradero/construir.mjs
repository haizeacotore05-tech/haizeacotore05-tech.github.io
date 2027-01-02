// Valida las entregas de semanas/*.json y las junta en novedades.js. Uso: node construir.mjs
import fs from 'fs';import crypto from 'crypto';import path from 'path';import {fileURLToPath} from 'url';
const D=path.dirname(fileURLToPath(import.meta.url));
const C={ENTRIES:'id term cat sub em short tech reg ex syn ant rel etim conf',BUILDINGS:'id name zone em location year architect style orig now history look terms',SPECIES:'id common sci eus cat em desc leaf bark flower fruit bloom habitat curio uses ecology similar',MYTHOLOGY:'id name group em desc domain lugar legend curio rel lugares',CULTURE:'id name group em desc quees donde como curio rel',EUSKERA:'id eu es group nota ejemplo',TOPONYMS:'id name significado teorias curio'};
const LISTA=new Set('ex syn ant rel conf look terms similar lugares'.split(' '));
const html=fs.readFileSync(path.join(D,'index.html'),'utf8');const L=html.split('\n');
const base={};for(const n in C){const i=L.findIndex(l=>l.startsWith('const '+n+' = ['));let j=i;while(!/^\];/.test(L[j]))j++;base[n]=new Function('return '+L.slice(i,j+1).join('\n').replace('const '+n+' = ','').replace(/;\s*$/,''))()}
const gr=n=>new Function('return '+html.match(new RegExp('const '+n+' = (\\[.*?\\]);'))[1])();
const G={MYTHOLOGY:gr('MYTH_GROUPS'),CULTURE:gr('CULTURE_GROUPS'),EUSKERA:gr('EUSKERA_GROUPS')};
const ids={};for(const n in C)ids[n]=new Set(base[n].map(x=>x.id));
const err=[],sem=[];
for(const f of fs.readdirSync(path.join(D,'semanas')).filter(f=>/^\d{4}-\d\d-\d\d\.json$/.test(f)).sort()){
  const s=JSON.parse(fs.readFileSync(path.join(D,'semanas',f),'utf8'));const e=m=>err.push(f+': '+m);
  if(s.fecha+'.json'!==f)e('la fecha no coincide con el archivo');if(!s.titulo||!s.texto)e('falta titulo o texto');
  for(const k in s)if(!C[k]&&!['fecha','titulo','texto','CORRECCIONES','FOTOS'].includes(k))e('clave desconocida '+k);
  for(const n in C)for(const x of s[n]||[]){
    if(ids[n].has(x.id))e(n+' id repetido '+x.id);ids[n].add(x.id);
    for(const c of C[n].split(' ')){const v=x[c];if(LISTA.has(c)?!Array.isArray(v):(typeof v!=='string'||!v.trim()))e(`${n}/${x.id}: campo ${c} mal`)}
    if(G[n]&&!G[n].includes(x.group))e(`${n}/${x.id}: grupo «${x.group}» no existe`);
    if(n==='ENTRIES'){if(!['arq','nat','vida'].includes(x.cat))e(x.id+': cat mal');if(x.cat==='vida'?!x.conv:typeof x.bilbao!=='string')e(x.id+': falta conv (vida) o bilbao (arq/nat)');for(const c of x.conf||[])if(!c.t||!c.n)e(x.id+': conf mal')}
  }
  for(const n in s.CORRECCIONES||{})for(const id in s.CORRECCIONES[n])if(!ids[n]?.has(id))e('corrección de algo que no existe: '+n+'/'+id);
  sem.push(s);
}
for(const s of sem){for(const n of ['MYTHOLOGY','CULTURE'])for(const x of s[n]||[])for(const r of x.rel)if(!ids[n].has(r))err.push(`${s.fecha}: ${x.id}.rel apunta a ${r}, que no existe`);for(const x of s.BUILDINGS||[])for(const t of x.terms)if(!ids.ENTRIES.has(t))err.push(`${s.fecha}: ${x.id}.terms apunta a ${t}, que no existe`)}
// fotos.json: id -> [{f: nombre exacto del archivo en Wikimedia Commons, p: pie opcional}]. Cada entrega puede traer FOTOS con el mismo formato.
const fotos=JSON.parse(fs.readFileSync(path.join(D,'fotos.json'),'utf8'));
const zonas=html.slice(html.indexOf('const ZONES = ['),html.indexOf('const SPECIES = [')).matchAll(/\{id:"([^"]+)"/g);
const extra=[...html.matchAll(/^(?:MYTHOLOGY|CULTURE)\.push\(([\s\S]*?)^\);/gm)].flatMap(m=>[...m[1].matchAll(/\{id:"([^"]+)"/g)].map(x=>x[1]));
const todos=new Set([...Object.values(ids).flatMap(s=>[...s]),...extra,...[...zonas].map(m=>m[1])]);
for(const s of sem)for(const id in s.FOTOS||{})fotos[id]=s.FOTOS[id];
for(const id in fotos){if(!todos.has(id))err.push('foto de algo que no existe: '+id);for(const x of fotos[id])if(!x.f||!/\.(jpe?g|png|svg|webp)$/i.test(x.f))err.push('foto mal escrita en '+id)}
if(err.length){console.error('NO SE HA CONSTRUIDO:\n- '+err.join('\n- '));process.exit(1)}
fs.writeFileSync(path.join(D,'novedades.js'),'window.MIRADERO_NOVEDADES='+JSON.stringify(sem).replace(/</g,'\\u003c')+';\n');
// h: carpeta del archivo en upload.wikimedia.org, que sale del md5 del nombre
for(const id in fotos)for(const x of fotos[id]){const m=crypto.createHash('md5').update(x.f.replace(/ /g,'_')).digest('hex');x.h=m[0]+'/'+m.slice(0,2)}
fs.writeFileSync(path.join(D,'fotos.js'),'window.MIRADERO_FOTOS='+JSON.stringify(fotos).replace(/</g,'\\u003c')+';\n');
if(process.argv[2]==='--lista')for(const n in C)console.log(n+': '+[...ids[n]].join(', '));
console.log(`OK: ${sem.length} entregas, ${Object.values(ids).reduce((a,b)=>a+b.size,0)} fichas en total`);

console.log(`Fotos: ${Object.keys(fotos).length} fichas. Sin foto: ${[...todos].filter(i=>!fotos[i]).join(', ')}`);
