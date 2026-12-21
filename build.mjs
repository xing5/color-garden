// No runtime dependencies. Keep index.html portable, including its font and illustrations.
import {readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
const src = new URL('./src/',import.meta.url);
const read = file => readFileSync(new URL(file,src),'utf8').replaceAll('\r\n','\n');
const font = readFileSync(new URL('fonts/fredoka.woff2',src)).toString('base64');
const scripts = ['paint','pigments','art','pictures','photos','app','mixing','garden','studio','photo-ui','init'];
const js = scripts.map(file => '// '+file+'.js\n'+read(file+'.js')).join('\n');
const css = ['theme','mixer','world'].map(file=>read(file+'.css')).join('\n');
const runtime = "(()=>{\n'use strict';\n"+js+"\n})();";
new Function(runtime);
if(/<\/script/i.test(runtime)) throw new Error('Unsafe script boundary');
const html = read('shell.html')
  .replace('/*STYLES*/',()=>css).replace('__FONT__',font)
  .replace('__LICENSE__',()=>read('fonts/OFL.txt'))
  .replace('/*CODE*/',()=>runtime);
const target=fileURLToPath(new URL('index.html',import.meta.url));
if(process.argv.includes('--check')){
  if(readFileSync(target,'utf8').replaceAll('\r\n','\n')!==html)throw new Error('Run node build.mjs');
} else writeFileSync(target,html);
console.log('Color Garden · '+Math.round(Buffer.byteLength(html)/1024)+' KiB');
