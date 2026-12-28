import fs from 'node:fs';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
import {strict as assert} from 'node:assert';
const read=path=>fs.readFileSync(new URL(path, import.meta.url),'utf8');
const md=read('../变量提升.md');
const codes=Array.from(md.matchAll(/```js\n([\s\S]*?)\n```/g),m=>m[1]);
const output=md.match(/```text\n([\s\S]*?)\n```/)[1];
const src='../../../workspace/HYY_ai/fe/js/es6/var_let_const/hoisting/1.js';
const bad=`showName();
console.log(myName);
var muName = '梦想'
function showNmae(){
  console.log('函数showName被执行了')
}`;
const fixedFn=bad.replace('showNmae','showName');
const fixedBoth=fixedFn.replace('muName','myName');
function check(label,code,expected){
  const a=[];
  try{vm.runInNewContext(code,{console:{log:(...m)=>a.push(m.map(String).join(' '))}},{timeout:1500})}
  catch(e){a.push(String(e))}
  console.log(label,a.join(' / '));
  assert.equal(a.join('\n'),expected);
}
assert.equal(codes.length,5);
check('原始 1.js',read(src),output);
check('正文首例',codes[0],output);
check('第 5 行直接改成调用',codes[0].replace('log(add)','log(add(1, 2))'),'函数showName被执行了\nundefined\nTypeError: add is not a function');
check('拆开赋值',codes[1],'undefined\n极客时间');
check('先调用',codes[2],'undefined\nTypeError: add is not a function');
check('后调用',codes[3],'undefined\n3');
check('1.html 截图复录',bad,'ReferenceError: showName is not defined');
check('只改函数名',fixedFn,'函数showName被执行了\nReferenceError: myName is not defined');
check('再改变量名',fixedBoth,'函数showName被执行了\nundefined');
check('2.html 截图复录',`var myName = undefined;
myName = '极客时间';
function foo(){console.log('foo');}
var bar = function(){console.log('bar')}`,'');
check('自测 var',codes[4],'undefined');
for(const kind of ['let','const'])check('自测 '+kind,codes[4].replace('var myName',kind+' myName'),"ReferenceError: Cannot access 'myName' before initialization");
check('自测 删除',codes[4].replace("var myName = '里面';",""),'外面');
console.log('通过全部 14 项检查');
