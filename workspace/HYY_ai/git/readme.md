# Git 开发必备技能

- hyy_ai 目录是说明？
项目开发目录
缺点？ 
-  比如说不支持多人协作
   单机版本 不好协作
   解决： 中央仓库（remote）  GitHub/gitee/gitlab
   团队（分布在每个人的机器上 local）  可共享仓库的代码   
   （操作系统中的分布式  distribute）
-  光有文件不够  （有可能硬盘会坏）、找到之前的修改
   版本的概念：一个文件，也有不同的版本（快照）
-  不够工程化（只是一个文件）

## git init  （初始化）
- 初始化
- 本地的代码项目目录升级为带有版本控制能力的代码仓库。
- 当前目录下多了个.git 文件夹（隐藏的）
  - 不能乱改  
      得按照git的要求来执行
  - windows 和 linux shell 脚本不一样
  - 项目目录下 git bash  拿到linux最简版本
![alt text](image.png)
- ls -all（当前目录的所有文件信息）
## git add 文件名
- 将readme.md 添加进暂存区
2  insertions  2行新增  (严谨)  有时候中途休息，离场，

## git commit -m "desc"
-m 说明 不能乱写  leader 主要看这个
最终添加到仓库中

## 为什么要用两条命令把文件添加到仓库中？
    - 完成某项功能，  index.html, common.css  common.js
    stage  （暂存区），暂存区可多次添加，，不会带来仓库版本的改变  
    先去git add index.html
        git add common.css
        git add common.js
        可以提前后悔一下
        git commit -m '首页页面功能'


## git status
任何你需要清楚当前仓库的状态的时候
任何关键时候先git status（清醒一下状态）
##  文件状态
- untracted（未跟踪的状态）
- to be commit 待提交状态     
- add多次，  commit 一次  （开发任务）
要保证仓库的干净

- add a repo   远程仓库
