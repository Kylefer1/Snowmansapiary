// Verify that every module, worker, style and entry point owned by this game
// has the same cache key. Run with --write after changing the version below.
import {readFileSync,writeFileSync,readdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';

const version='1.23.1';
const stamp='?v='+version.replaceAll('.','-');
const root=new URL('../',import.meta.url);
const assets=new Set(readdirSync(root,{withFileTypes:true}).filter(d=>d.isFile()&&/\.(?:js|css|html)$/.test(d.name)).map(d=>d.name));
const changes=[],refs=new Set();
const write=process.argv[2]==='--write';
for(const file of assets){
  if(file.endsWith('.css'))continue;
  const path=new URL(file,root);
  const original=readFileSync(path,'utf8');
  const pattern=file.endsWith('.html')
    ?/((?:src|href)=")([a-z0-9-]+\.(?:js|css))(?:\?v=[\w.-]+)?(?=")/g
    :/(['"]\.\/)([a-z0-9-]+\.js)(?:\?v=[\w.-]+)?(?=['"])/g;
  const expected=original.replace(pattern,(_,prefix,asset)=>{
    if(!assets.has(asset))throw Error('Unknown local asset '+asset+' in '+file);
    refs.add(asset);return prefix+asset+stamp;
  }).replace(/<meta name="simulator-build" content="[\d.]+">/g,'<meta name="simulator-build" content="'+version+'">');
  if(expected===original)continue;
  changes.push(file);
  if(write)writeFileSync(fileURLToPath(path),expected);
}
const unused=Array.from(assets).filter(file=>!file.endsWith('.html')&&!refs.has(file));
if(unused.length)throw Error('No local reference to '+unused.join(', '));
if(changes.length&&!write)throw Error('Stale asset tags in '+changes.join(', '));
console.log('Release '+version+' • '+refs.size+' local assets verified. Updated '+changes.length+' files.');
