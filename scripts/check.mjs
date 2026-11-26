import {readFile,access} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const ctx=vm.createContext({});
for(const file of ['publications.js','content.js'])vm.runInContext(await readFile(path.join(root,'assets/js',file),'utf8'),ctx);
let links=0;
for(const lang of ['en','ko'])for(const page of ctx.PRISM.pages){
  const html=ctx.PRISM.render(page,lang);
  assert.equal((html.match(/<h1[ >]/g)||[]).length,1,`${page}/${lang}: one primary heading`);
  assert(html.includes('aria-current="page"'),`${page}/${lang}: current navigation`);
  assert(html.includes('data-lang="ko"'),`${page}/${lang}: Korean switch`);
  for(const m of html.matchAll(/(?:href|src)="([^"]+)"/g)){
    const url=m[1].replace(/&amp;/g,'&');
    if(/^(https?:|mailto:|tel:|#)/.test(url))continue;
    const file=url.split(/[?#]/)[0];await access(path.join(root,file));links++;
  }
  if(lang==='ko')assert(!html.includes('>Explore our research<'),`${page}: English UI not translated`);
  if(page==='home'){
    assert(html.includes('hero-prism.webp')&&!html.includes('id="pointcloud"'),'Home uses generated prism artwork');
    assert(html.includes('class="feature-photo professor-event"') && !html.includes('class="hero-facts"'),'Home uses a professor event photo and omits hero counters');
    const spotlightPhoto = html.match(/class="feature-photo professor-event"><img src="([^"]+)"/)?.[1];
    assert(spotlightPhoto && html.split(`src="${spotlightPhoto}"`).length === 2, 'The professor spotlight photo appears once on Home');
  }
  if(page==='contact')assert(!html.includes('mailto:sankalpa')&&!html.includes('mailto:thathsara'),'Contact page is professor only');
  if(page==='members'){
    for(const card of html.matchAll(/<article class="member-card">([\s\S]*?)<\/article>/g))assert(!card[1].includes('tel:'),'Member cards contain no telephone numbers');
    assert(html.includes('sankalpa.webp')&&html.includes('thathsara.webp'),'Members use supplied portraits');
  }
  assert(html.includes('class="university-lockup"'),'Footer includes linked university logo');
}
for(const p of ctx.PUBLICATIONS){assert(p.title&&p.titleKo&&p.year&&p.url&&p.authors,`Publication metadata: ${p.title}`);assert(new URL(p.url).protocol==='https:');assert(p.source&&p.affiliationEvidence);}
assert(new Set(ctx.PUBLICATIONS.map(p=>p.title.toLowerCase())).size===ctx.PUBLICATIONS.length,'No duplicate publication titles');
assert(ctx.PUBLICATIONS[0].year===2026&&ctx.PUBLICATIONS[0].doi==='10.1109/ACCESS.2026.3749736','2026 IEEE paper integrated with verified citation');
assert(ctx.PRISM.render('publications','en').includes('Addressing Over-Segmentation and Occlusion'),'2026 paper title is rendered');
assert(!ctx.PRISM.render('publications','en').includes('publication-feature'),'No separate 2026 exception block');
const descending=ctx.PUBLICATIONS.map(p=>p.year);assert(descending.every((year,i)=>!i||year<=descending[i-1]),'Bibliography sorted newest first');
for(const file of ctx.PRISM.filenames){await access(path.join(root,'dist',file));const html=await readFile(path.join(root,file),'utf8');assert(html.startsWith('<!doctype html>'));}
await access(path.join(root,'dist/assets/css/styles.css'));
console.log(`PASS: 7 pages × 2 languages, ${links} local asset/link references, ${ctx.PUBLICATIONS.length} publication records, static deployment files.`);
