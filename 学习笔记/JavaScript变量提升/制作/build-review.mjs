import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { marked } from 'file:///C:/Users/mi/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/marked/lib/marked.esm.js';

const dir = new URL('../', import.meta.url);
const output = new URL('变量提升复习.html', dir);
const md = (await readFile(new URL('变量提升.md', dir), 'utf8')).replace(/^\uFEFF/, '');
const heading = /^# +(.+?)\s*$/u.exec(md.split(/\r?\n/, 1)[0]);
if (!heading) throw new Error('变量提升.md 的首行应为一级标题');

const escapeHTML = str => str.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const photos = new Map();
for (const n of ['01', '02', '03', '04']) {
  const path = 'images/' + n + '.jpg';
  const image = await readFile(new URL(path, dir));
  if (image.length < 4 || image[0] !== 0xff || image[1] !== 0xd8) {
    throw new Error('图片不是有效的 JPEG 文件 ' + path);
  }
  photos.set(path, image.toString('base64'));
}

const used = new Set();
const renderer = new marked.Renderer();
renderer.image = ({ href, text }) => {
  const path = href.replace(/^\.\//, '');
  if (!photos.has(path)) throw new Error('没有找到对应的本地图片 ' + href);
  used.add(path);
  return `<img src="data:image/jpeg;base64,${photos.get(path)}" alt="${escapeHTML(text)}">`;
};
const markdown = md.slice(md.indexOf('\n') + 1).trim();
const tokens = marked.lexer(markdown);
const question = tokens.findIndex(t => t.type === 'heading' && t.text.includes('外面的值能读到吗'));
const answer = tokens.findIndex((t, i) => i > question && t.type === 'table');
const end = tokens.findLastIndex(t => t.type === 'paragraph');
if (question < 0 || answer < 0 || end <= answer || tokens[answer].rows.length !== 4) {
  throw new Error('未找到完整的自测题及四行答案，请检查末节');
}
const render = list => marked.parser(list, { renderer, gfm: true })
  .replaceAll('<table>', '<div class="scroll"><table>')
  .replaceAll('</table>', '</table></div>');
const body = render(tokens.slice(0, question));
if (used.size !== 4) throw new Error('正文未引用全部四张笔记图，已保留原有复习页');

const quiz = `
<section id="quiz">
  ${render([tokens[question]])}
  <fieldset hidden>
    <legend>切换函数里的声明</legend>
    ${['var', 'let', 'const', '删掉整行'].map((label, i) =>
      `<label><input type="radio" name="variant" value="${i}" ${i ? '' : 'checked'}><span>${label}</span></label>`
    ).join('')}
  </fieldset>
  ${render(tokens.slice(question + 1, answer))}
  <details>
    <summary>查看四种结果和原因</summary>
    ${render(tokens.slice(answer, end))}
  </details>
</section>
${render(tokens.slice(end))}
<script>
  const quiz = document.querySelector('#quiz');
  const choices = quiz.querySelector('fieldset');
  const code = quiz.querySelector('pre code');
  const rows = Array.from(quiz.querySelectorAll('tbody tr'));
  const original = code.textContent;
  const local = /^ +var myName = '里面';\\n/m;
  function update() {
    const n = Number(choices.querySelector(':checked').value);
    const prefix = ['var', 'let', 'const'][n];
    const parts = original.split(local);
    const line = document.createElement('mark');
    line.textContent = prefix ? "  " + prefix + " myName = '里面';" : '';
    code.replaceChildren(parts[0], ...(prefix ? [line, '\\n'] : []), parts[1]);
    quiz.querySelector('details').open = false;
    rows.forEach((row, i) => row.classList.toggle('active', i === n));
  }
  if (local.test(original)) {
    code.setAttribute('aria-live', 'polite');
    choices.hidden = false;
    choices.addEventListener('change', update);
    update();
  }
</script>`;

const html = `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHTML(heading[1].replaceAll('`', ''))}</title>
<style>
:root{color-scheme:light;--ink:#182933;--teal:#09685e;--line:#dbe4e4;--mono:Consolas,"SFMono-Regular",monospace}
*{box-sizing:border-box}
body{margin:0;background:#fdfdfb;color:#273b46;font:17px/1.9 system-ui,"PingFang SC","Microsoft YaHei",sans-serif}
main{max-width:822px;margin:auto;padding:0 28px 60px;overflow-wrap:anywhere}
header,footer{display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:14px;font-weight:600}
header{padding:28px 0 21px;border-bottom:1px solid var(--line)}
header span{display:flex;align-items:center;gap:12px;color:var(--ink)}
header b{display:inline-block;background:#f6d947;color:#182020;font:bold 19px/1.1 var(--mono);padding:11px 4px 3px 8px;border-radius:4px}
a{color:var(--teal);text-underline-offset:.25em;text-decoration-thickness:1px}
header a,footer a{text-decoration:none}
a:hover{text-decoration:underline}
h1,h2,h3,h4,strong,summary{color:var(--ink)}
h1{font-size:clamp(1.7rem,4.8vw,2.4rem);margin:1em 0 .6em;line-height:1.42;letter-spacing:-.025em;text-wrap:pretty}
h2{font-size:clamp(1.28rem,3.6vw,1.55rem);line-height:1.48;margin:1.85em 0 .6em}
h3{font-size:1.12em;margin:1.4em 0 .6em}
p,ol,ul{margin:.9em 0}
ol,ul{padding-left:1.55em}
li::marker{color:var(--teal);font-weight:600}
li+li{margin-top:.3em}
code{font: .91em/1.6 var(--mono);color:var(--teal);padding:2px 5px;background:#eaf3f1;border-radius:4px}
h1 code,h2 code,h3 code{color:inherit;background:none;padding:0;font-weight:bold}
pre{overflow:auto;padding:18px 21px;border-radius:10px;background:#142532;color:#ecf4f7;line-height:1.55;tab-size:2}
pre code{color:inherit;background:none;padding:0;font-size:.89em}
mark{background:#254748;color:#ffea9c;box-shadow:0 0 0 3px #254748;border-radius:2px}
fieldset{border:0;padding:0;margin:1.3em 0 .7em}
fieldset:not([hidden]){display:flex;gap:6px;flex-wrap:wrap}
legend{padding:0 0 .4em;font-size:14px;font-weight:600}
label{cursor:pointer;position:relative}
label input{position:absolute;opacity:0}
label span{display:block;border:1px solid #b7d3cd;background:white;border-radius:6px;font:600 15px/1.6 var(--mono);padding:6px 12px}
input:checked+span{background:var(--teal);color:white;border-color:var(--teal)}
input:focus-visible+span{outline:3px solid #dea720;outline-offset:2px}
tr.active{background:#fff2c6;box-shadow:inset 3px 0 #d39e10}
tr.active code{background:none;color:#60460a}
blockquote{background:#edf6f3;margin:1.3em 0;padding:.1em 1.15em;border-left:4px solid var(--teal);border-radius:0 6px 6px 0}
img{display:block;max-width:100%;height:auto;margin:1.45em auto;border-radius:9px}
hr{border:0;border-top:1px solid var(--line);margin:2em 0}
.scroll{overflow:auto}
table{width:100%;border-collapse:collapse;font-size:.94em;line-height:1.65}
td,th{padding:.7em .85em;text-align:left;border:1px solid var(--line)}
th{background:#ecf3f2;color:var(--ink)}
td{min-width:7em}
#quiz{margin:3em 0 1.5em;border:1px solid #c8dfd9;background:#f1f8f5;border-radius:15px;padding:clamp(16px,4vw,28px);scroll-margin-top:20px}
#quiz h2{margin-top:0}
details{border-top:1px solid #c8dfd9}
details p{margin:0 0 .9em}
summary{cursor:pointer;padding:.68em 0;font-weight:600}
summary::marker{color:var(--teal)}
footer{color:#587078}
@media(max-width:560px){main{padding:0 18px 36px}body{font-size:16px}header{padding:18px 0 14px}pre{padding:14px;font-size:.94em}label span{padding:7px 9px;font-size:14px}#quiz{margin-inline:-6px}}
@media print{header,footer{display:none}body{font-size:11pt}main{max-width:none;padding:0}img,pre,table,details{break-inside:avoid}pre{white-space:pre-wrap}h2,h3{break-after:avoid}}
</style>
</head>
<body>
<main id="top">
<header><span><b>JS</b>前端学习笔记</span><a href="#quiz">跳到自测 ↓</a></header>
<article>
<h1>${marked.parseInline(heading[1])}</h1>
${body}
</article>
${quiz}
<footer><span>JavaScript · 变量提升</span><a href="#top">回到顶部 ↑</a></footer>
</main>
</body>
</html>`;
await writeFile(output, html, 'utf8');
console.log(fileURLToPath(output));
