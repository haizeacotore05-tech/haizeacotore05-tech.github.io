// Valida las entregas de semanas/*.json y las junta en novedades.js. Uso: node construir.mjs
import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';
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
  for(const k in s)if(!C[k]&&!['fecha','titulo','texto','CORRECCIONES'].includes(k))e('clave desconocida '+k);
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
if(err.length){console.error('NO SE HA CONSTRUIDO:\n- '+err.join('\n- '));process.exit(1)}
fs.writeFileSync(path.join(D,'novedades.js'),'window.MIRADERO_NOVEDADES='+JSON.stringify(sem).replace(/</g,'\\u003c')+';\n');
if(process.argv[2]==='--lista')for(const n in C)console.log(n+': '+[...ids[n]].join(', '));
console.log(`OK: ${sem.length} entregas, ${Object.values(ids).reduce((a,b)=>a+b.size,0)} fichas en total`);
