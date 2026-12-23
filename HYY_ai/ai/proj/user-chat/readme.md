# user chat

- 罗同学    

## AI 全栈开发
- 前后端模块化分离
     - fe 目录
          opc 前端专注
     - backend 后端
          opc 后端专注

##  前端
    三件套  
    html 负责结构  标签
    css  负责样式  头部引入
    css 库  twitter 框架
    html + css 早点结合 页面能更早的让用户看到， 爽
    js
    script 标签引入  common.js  

## 模块化 module  拆
- 设计思想
      代码，功能都放在一个文件，少数文件或目录
      - 不好维护 
      - 不好扩展
      - 不好优化
      每个文件夹都有职责划分
      每个文件只能做一件事  （可维护，优化，拓展）（一个类）

## html 结构
- box 盒子的概念
      - 先写盒子，再写内容
## css   业务
- container
      中间内容宽度固定 ，左右留白
      PC 时代不同尺寸设备的布局
- row 
      一行
- col 列  
行列布局      

## html
- 语义化标签  
  div 用来做盒子  但尽量不能一直用div
  

thead + tbody 非常重要，table语义 关键

## html  文档
- 都是文本类型
      text/plain 纯文本
      text/html  html标签  使用  http  超文本传输协议  用browser
      解析的document  
      <!DOCTYPE html>   ！  html 最新版本  html5  区别于html4
- dom编程
    DOM js 里的Document Node
    html 标签 js 对象
    document.querySelector()  //选择器
    document  对象  用选择器去查找
    从html 页面来到了JS内存中
    .innerHTML 动态修改DOM 的内容

## 大厂特别注重底层
    html 语义化标签
    js DOM 编程
    模块化  动态插入html
    js  前端  准备好了document 对象
    是树状结构  document.documentElement  根节点
    document.body  (看到的页面)
    document.querySelector travel 树  
    查看节点 ， 孩子节点  ，  兄弟节点  挂载节点

##  后端准备
js  通天  可前端 ，可后端，AI
node package management

- npm init -y
    之后会增加一个package.json **后端**项目描述文件
- npm i json-server
    把对象字面量 作为http server 来提供

- npm run dev