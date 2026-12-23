# es6
js的一个版本
JavaScript 蹭了一波 java 的热度
是一门弱类动态语言，早期设计用来给网页添加交互
DOM 编程

JS 是以Escript 为语言标准的语言
ES6 是JS 的新版本，早期称作es5，2015年
企业级大型项目开发发展
JS 是一个KPI项目 一周就开发出来


## 申明变量并赋值
- var es5 不用了
- let (es6+) 来代替var


## 作用域  scope （容器）
## 作用域嵌套 
- 全局作用域 global  scope
- 函数局部作用域  local scope
        - 局部作用域
- 块级作用域 {  }
变量是归属于作用域的
变量声明，JS是弱类型的，类型由值决定
- 查找变量,变量查找的规则（比如查找width和height）
        - 先在当前作用域（local scope）查找
        找到了，ok
        - 如果没有找到，向外层作用域去查找（上一级去查找）
        （冒泡查找，由内向外）
        - 当在全局作用域都没有找到，就会停下来报错，显示undefined（未定义）
- 函数/代码块运行后，垃圾回收了
        - 从内存角度 ，理解变量的声明
        在内存中申请了一块区域
        之后需要销毁函数，回收函数占据的内存
        变量的生命周期

- Assignment to constant variable
- ReferenceError： XXX is not defined
- ReferenceError: Cannot access 'pizza' before initialization
## var let const
早期的js 使用var 声明变量，没有常量，用代码规范去约束
var PI = 3.1415926
var CHATMODEL = 'deepseek-chat'
var 不支持块级作用域


早期js设计的时候比较赶工  浏览器的副产品（世界首富）
JS 没有经过深思熟虑的，有一些瑕疵（没有常量）
es6中 let 负责变量， const负责 常量
同时支持块级作用域
const constant variable
不可变变量 类似于金箍棒
变量类型由值决定

## for + setTimeout
var 不支持块级作用域，只有对应一个i，let支持
同步i 10 ，setTimeout 打印10
let 支持块级作用域，同时嵌套着n个局部作用域

const 申明时就要赋值，let 申明和赋值可以分开
const variable 
简单数据类型不可以改变值
复杂数据类型值可以改变，但是类型不可以改变

## 4.js 变量的提升 - hoisting
- 代码先有编译阶段
      准备执行上下文
      先全局执行上下文（global）
      pizza undefined（把pizza变量申明提升到最前面 - 变量提升）

- 再有执行阶段
- 不好的东西
因为和代码执行顺序和我们通常直觉不符合
尽量去避免变量提升
怎么解决- 用let ，let不支持变量提升






