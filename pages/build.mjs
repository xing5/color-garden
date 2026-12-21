// One Pages deployment includes the complete catalog. Only listed games ship.
import {readFileSync,writeFileSync,mkdirSync,existsSync,readdirSync,lstatSync,realpathSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join,sep} from 'node:path';

const root=realpathSync(fileURLToPath(new URL('../',import.meta.url)));
const out=join(root,'dist');
const files=new Map();
function read(name){
  const source=realpathSync(join(root,name));
  if(!source.startsWith(root+sep))throw new Error('Expected a file inside this project: '+name);
  return readFileSync(source);
}
const catalog=JSON.parse(read('pages/games.json'));
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const cards=catalog.map(({slug,title,entry,cover,background})=>{
  if(!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)||['index','404'].includes(slug)||files.has(slug+'.html'))throw new Error('Invalid or repeated game name: '+slug);
  if(!title||!entry.endsWith('.html')||!cover.endsWith('.svg')||!/^#[0-9a-f]{6}$/i.test(background))throw new Error('Check the game listing for '+slug);
  // Cloudflare Pages serves <slug>.html at the clean URL /<slug>.
  files.set(slug+'.html',read(entry));
  files.set(slug+'.svg',read('pages/'+cover));
  return `<a class="game" href="/${slug}" style="--paper:${background}">
    <img src="/${slug}.svg" alt="" width="452" height="363">
    <span>${escape(title)}<i aria-hidden="true"></i></span>
  </a>`;
});
const template=read('pages/site.html').toString('utf8');
function page(title,body){
  return template.replaceAll('{{title}}',title).replace('{{body}}',()=>body);
}
files.set('index.html',page('Pick a game!',cards.join('\n')));
files.set('404.html',page('Let’s head back!', '<a class="back" href="/">Pick a game</a>'));
files.set('fredoka.woff2',read('src/fonts/fredoka.woff2'));
files.set('font-license.txt',read('src/fonts/OFL.txt'));
files.set('_headers',read('pages/_headers'));
files.set('_redirects',catalog.map(({slug})=>`/${slug}/ /${slug} 301`).join('\n')+'\n');
if(!existsSync(out))mkdirSync(out);
if(lstatSync(out).isSymbolicLink()||realpathSync(out)!==out)throw new Error('Expected a local dist directory.');
for(const file of readdirSync(out,{withFileTypes:true})){
  if(!file.isFile()||!files.has(file.name))throw new Error('Unexpected file in the publication folder: '+file.name);
}
for(const [name,content] of files)writeFileSync(join(out,name),content);
console.log('Ready for Pages at '+catalog.map(g=>'/'+g.slug).join(', '));
