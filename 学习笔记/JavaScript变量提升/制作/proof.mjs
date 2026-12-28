import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const dst=fileURLToPath(new URL('../',import.meta.url));
const origin='http://127.0.0.1:18453';
const frames=[
 ['0aa8d5b2-2acb-466c-b7e3-8bd687b679f9',30,158,778,555,'1.js · 先看三行输出'],
 ['77f0d079-e8f4-48fc-bd1d-919b7b2e3554',30,182,905,284,'readme.md · 课堂笔记'],
 ['540d5126-a340-4563-a6ee-7e9a5d134e3b',15,519,710,323,'2.html · 两种写法'],
 ['fa450ae4-922c-436f-946d-e0bf3b35d30e',32,437,953,322,'1.html · 拼写练习']
];
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const html=()=>`<!DOCTYPE html><html lang="zh-CN"><meta charset="utf-8"><title>变量提升 · 课堂笔记截取与校样</title>
<style>body{margin:0;padding:12px;background:#eef3f6;color:#234057;font:16px/1.4 'Microsoft YaHei',sans-serif}h2{font-size:18px;margin:0 0 8px}section{overflow:hidden;position:relative}img{position:absolute;max-width:none}
article{margin:0 0 16px;width:max-content}textarea{width:96%;height:260px}button{margin:.5em 0;padding:7px}output{margin-left:12px}</style>
${frames.map(([id,x,y,w,h,label],i)=>`<article><h2>${label}</h2><section style="width:${w}px;height:${h}px"><img src="/note${i+1}.png" alt="${label}" style="left:-${x}px;top:-${y}px"></section></article>`).join('')}
<h2>笔记配图本地保存</h2>
<label>粘贴本页各段的截图（按顺序自动编号）<input type="text" placeholder="粘贴 JPEG 截图" id="photo"></label><output id="done"></output>
<h2>掘金文稿</h2><textarea aria-label="掘金文稿" readonly>${esc(fs.readFileSync(path.join(dst,'变量提升.md'),'utf8'))}</textarea>
<script>
let cur=1;
const input=document.getElementById('photo'), out=document.getElementById('done');
input.onpaste=async e=>{
 e.preventDefault();
 const src=e.clipboardData.getData('text/plain');
 if(!src.startsWith('data:image/jpeg;base64,')||cur>4){out.textContent='请输入 JPEG 截图';return}
 const buf=Uint8Array.from(atob(src.split(',')[1]),c=>c.charCodeAt(0));
 const res=await fetch('/capture/0'+cur+'.jpg',{method:'POST',body:buf,headers:{'Content-Type':'image/jpeg'}});
 out.textContent=await res.text();if(res.ok)cur++;
};
</script></html>`;
fs.mkdirSync(path.join(dst,'images'),{recursive:true});
const server=http.createServer(async(req,res)=>{
 const send=(n,s,type='text/plain; charset=utf-8')=>{res.writeHead(n,{'Content-Type':type,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(s)};
 try{
 if(req.headers.host!==origin.slice(7))return send(403,'Host');
 if(req.url==='/'&&req.method==='GET')return send(200,html(),'text/html; charset=utf-8');
 if(req.url==='/review'&&req.method==='GET')return send(200,fs.readFileSync(path.join(dst,'变量提升复习.html')),'text/html; charset=utf-8');
 if(/^\/note[1-4]\.png$/.test(req.url)&&req.method==='GET')return send(200,fs.readFileSync(path.join(process.env.TEMP,'codex-clipboard-'+frames[Number(req.url[5])-1][0]+'.png')),'image/png');
 if(/^\/capture\/0[1-4]\.jpg$/.test(req.url)&&req.method==='POST'&&req.headers.origin===origin&&req.headers['content-type']==='image/jpeg'){
 const chunks=[];let n=0;for await(const c of req){n+=c.length;if(n>3500000)return send(413,'图片过大');chunks.push(c)}
 const f=Buffer.concat(chunks);if(f[0]!==255||f[1]!==216||f[2]!==255)return send(400,'格式不符');
 const file=path.basename(req.url);
 fs.writeFileSync(path.join(dst,'images',file),f,{flag:'wx'});
 return send(200,'已保存 '+file+'  ·  '+n+' 字节')
 }
 send(404,'未找到')
 }catch(e){send(409,e.code||'文件失败')}
});
server.listen(18453,'127.0.0.1',()=>console.log(origin)); 
setTimeout(()=>server.close(),1800000).unref();
