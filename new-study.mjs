// One-time scaffolding. The generated pages remain ordinary, editable HTML.
import {readFileSync, writeFileSync, existsSync} from 'node:fs';

const read = file => readFileSync(file, 'utf8');
if (process.argv[2] === '--blank') {
  const screen = {file:'', caption:''};
  console.log(JSON.stringify({
    slug:'', name:'', summary:'', headline:'', role:'', problem:'', work:'',
    steps:['','',''], result:'', source:'', screens:[screen,screen,screen]
  }, null, 2));
  process.exit();
}
const data = JSON.parse(read(process.argv[2]));
const {slug, steps, screens} = data;
const file = slug + '.html';
if (typeof slug !== 'string' || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) || existsSync(file))
  throw Error('Choose an unused lowercase slug with hyphens.');
function escape(value) {
  if (typeof value !== 'string' || !value.trim()) throw Error('Complete every field before generating a study.');
  return value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
}
const [name, summary, headline, role, problem, work, result, source] =
  ['name','summary','headline','role','problem','work','result','source'].map(key => escape(data[key]));
if (new URL(data.source).protocol !== 'https:') throw Error('Provide an HTTPS source.');
if (!Array.isArray(steps) || !steps.length || !Array.isArray(screens) || screens.length !== 3)
  throw Error('Provide the steps and three approved screenshots.');
for (const image of screens) {
  if (!/^assets\/screens\/[\w-]+\.(jpg|jpeg|png|webp|avif)$/.test(image.file) || !existsSync(image.file))
    throw Error('Each image must exist under assets/screens/.');
}
const url = 'https://bayocotjc.vercel.app/' + file;
const article = {
  '@context':'https://schema.org', '@type':'Article', '@id':url+'#case-study',
  headline:data.headline, description:data.summary, mainEntityOfPage:url,
  author:{'@type':'Person', name:'Juan Carlos Bayocot','@id':'https://bayocotjc.vercel.app/#juan-carlos-bayocot'},
  citation:data.source
};
const page = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${name} Case Study | Juan Carlos Bayocot</title>
<link rel="canonical" href="${url}">
<meta name="description" content="${summary}">
<meta property="og:title" content="${name} | Juan Carlos Bayocot">
<meta property="og:url" content="${url}">
<meta property="og:type" content="article">
<meta property="og:description" content="${summary}">
<meta property="og:image" content="https://bayocotjc.vercel.app/${screens[0].file}">
<script type="application/ld+json">${JSON.stringify(article).replaceAll('<','\\u003c')}</script>
<link rel="icon" href="favicon.png">
<link rel="stylesheet" href="showcase.css">
<script defer src="screens.js"></script>
</head>
<body class="study study-${slug}">
<a class="skip" href="#main">Skip to content</a>
<header><a href="./">JC Bayocot</a><nav><a href="./#work">← Selected work</a><a href="./#contact">Contact</a></nav></header>
<main id="main">
<article aria-labelledby="case-study">
  <div class="hero">
    <div>
      <div class="wordmark">${name}</div>
      <h1 id="case-study">${headline}</h1>
      <p><b>The problem</b>${problem}</p>
      <small>Juan Carlos Bayocot · ${role}</small>
    </div>
    <figure>
      <div class="screens" role="region" tabindex="0" aria-label="Product screenshots">
${screens.map(({file,caption})=>`        <a href="${file}" target="_blank" rel="noopener" aria-label="Enlarge ${escape(caption)} (new tab)"><img src="${file}" alt="${escape(caption)}"></a>`).join('\n')}
      </div>
      <figcaption><a href="${source}">View source ↗</a></figcaption>
    </figure>
  </div>
  <div class="story">
    <section><h2>What I built</h2><p>${work}</p>
      <ol>${steps.map(step=>`<li>${escape(step)}</li>`).join('')}</ol>
    </section>
    <section><h2>Results</h2><p class="outcome">${result}</p></section>
  </div>
</article>
<nav class="case-page-links" aria-label="Continue reading"><a href="./#work">Selected work</a><a class="project-cta" href="services.html#inquiry">Discuss a project</a></nav>
</main>
<footer>© Juan Carlos Bayocot <a href="cv.html">Engineering CV</a></footer>
</body>
</html>
`;
const row = `  <div class="project">
    <label class="play"><input type="checkbox" aria-label="Preview ${name} screenshots"><span>Preview</span><span>Close</span></label>
    <a class="entry study-${slug}" href="${file}">
      <h3><span class="plain">${name}</span><span class="identity" aria-hidden="true">${name}</span></h3>
      <div>${summary}</div><span aria-hidden="true" class="outbound">→</span>
      <span class="product" aria-hidden="true">
${screens.map(image=>`        <img src="${image.file}" alt="" loading="lazy">`).join('\n')}
      </span>
    </a>
  </div>`;
const home = read('index.html');
const map = read('sitemap.xml');
const end = '\n</section>\n<section class="chapter" id="verification">';
const parts = '"hasPart": [';
if (!home.includes(end) || !home.includes(parts) || !map.includes('</urlset>') ||
    home.includes('href="'+file+'"') || map.includes('<loc>'+url+'</loc>'))
  throw Error('Check the homepage and sitemap before adding this study.');
const updated = home.replace(end,()=>row+'\n'+end)
  .replace(parts,parts+'\n    {"@id":"'+url+'#case-study"},');
writeFileSync(file,page,{flag:'wx'});
writeFileSync('index.html',updated);
writeFileSync('sitemap.xml',map.replace('</urlset>',`  <url><loc>${url}</loc></url>\n</urlset>`));
