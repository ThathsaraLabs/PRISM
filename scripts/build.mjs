import {readFile,writeFile,mkdir,copyFile,cp,rm} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import vm from 'node:vm';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const redesignPath = 'assets/css/redesign.css';
const contentPath = 'assets/js/content.js';
async function assetVersion(relativePath) {
  const source = await readFile(path.join(root, relativePath), 'utf8');
  return createHash('sha256').update(source.replace(/\r\n/g, '\n')).digest('hex').slice(0, 12);
}
const [redesignVersion, contentVersion] = await Promise.all([assetVersion(redesignPath), assetVersion(contentPath)]);
const ctx=vm.createContext({});
for(const script of ['publications.js','content.js'])vm.runInContext(await readFile(path.join(root,'assets/js',script),'utf8'),ctx);
const descriptions={home:'PRISM Lab at Kyungpook National University. Research in LiDAR, computer vision, machine learning, deep learning, and spatial data systems.',about:'Meet Professor Hyung-Ju Cho and learn about PRISM Lab, Department of Software, Kyungpook National University.',research:'Explore PRISM research in LiDAR and 3D perception, computer vision, machine learning, and spatial data systems.',publications:'Browse and search Professor Hyung-Ju Cho’s research publications by year, author, and research topic.',members:'Meet Professor Hyung-Ju Cho and the postgraduate researchers and undergraduate students at PRISM Lab.',gallery:'Lectures, educational outreach, and research community events at PRISM Lab, KNU Sangju Campus.',contact:'Contact PRISM Lab at Room 312, Building 5, Kyungpook National University Sangju Campus, Republic of Korea.'};
for(const [i,page] of ctx.PRISM.pages.entries()){
const html=`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="color-scheme" content="light"><meta name="theme-color" content="#fafaf7"><title>${ctx.PRISM.names.en[i]} | PRISM Lab · Kyungpook National University</title><meta name="description" content="${descriptions[page]}"><meta property="og:title" content="${ctx.PRISM.names.en[i]} | PRISM Lab"><meta property="og:description" content="${descriptions[page]}"><meta property="og:type" content="website"><meta property="og:locale" content="en_US"><meta property="og:locale:alternate" content="ko_KR"><link rel="icon" href="assets/images/favicon.svg" type="image/svg+xml"><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Noto+Sans+KR:wght@400;500;600;700&display=swap" rel="stylesheet"><link rel="stylesheet" href="assets/css/styles.css"><link rel="stylesheet" href="${redesignPath}${page === 'members' ? '?v=' + redesignVersion : ''}"><script src="assets/js/publications.js" defer></script><script src="${contentPath}${page === 'home' ? '?v=' + contentVersion : ''}" defer></script><script src="assets/js/app.js" defer></script></head><body data-page="${page}"><div id="site">${ctx.PRISM.render(page,'en')}</div><noscript><p style="padding:20px;text-align:center">English content and navigation work without JavaScript. Enable JavaScript for 한국어, search, and the photo viewer.</p></noscript></body></html>`;
await writeFile(path.join(root,ctx.PRISM.filenames[i]),html);
}
await writeFile(path.join(root,'assets/images/favicon.svg'),'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="#b92338"/><path d="m32 10 20 12v22L32 56 12 44V22L32 10Zm0 0v46M12 22l20 12 20-12M12 44l20-10 20 10" fill="none" stroke="#fff" stroke-width="2"/></svg>');
const out=path.join(root,'dist');await mkdir(out,{recursive:true});
// Only copy deployable public files; private source cards and working references stay outside the site.
for(const name of ctx.PRISM.filenames)await copyFile(path.join(root,name),path.join(out,name));
await cp(path.join(root,'assets'),path.join(out,'assets'),{recursive:true});await copyFile(path.join(root,'.nojekyll'),path.join(out,'.nojekyll'));
console.log('Built 7 static pages and local assets in dist/.');
