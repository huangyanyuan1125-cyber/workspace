# Python List
## 类似于美国的Transformer
## python涉及机器学习 做数据计算之类的

## 阿里的Modelscope
- model 模型
- scope 大模型汇聚的地方（空间）
开源的模型一般发布在这个社区modelscope
- modelscope 里的数据集 模型库
模型库：含有开源模型models  提供数据集 datasets
包括 NLP 实验

## notebook 文件
- md markdown 文件
- notebook 
Python 的 notebook 一般是 **.ipynb** 文件（Jupyter Notebook）
写代码边记录，适合数据分析、学习、写报告。
- .ipynb后缀

## 列表（数组）
- python 里面比较灵活的是list， array很少用
- list和js 中的array有点像
不用提前指定容量，值的类型不受约束一定一样
- js借鉴了python的很多特性
- js 不适合做计算
  js只有一个Number类型
  无浮点数，高精度类型（不适合计算的原因）
  但JS 适合做页面展示和交互
- python 适合机器学习，还有爬虫，数据分析

## Slice 切片
L[0:3] 
即输出前三位同学的名字,还有
L[0:3]  L[:3]  L[1:3]  L[-2:]都可以输出名字
- L = list(range(100))
- L
输出0到99的列表

可大大简化了取元素的操作

## LLM 接口
- LLM的厂商
  Openai 基于Google 开源的**transformer**架构 ，深层次的人工智能
引领了22年底的生成式人工智能的浪潮，已成为业内标准
  国内的deepseek 兼容openai 
  gemini（Google），Claude（Anthropic）有些区别

## Completion 接口（模块）

## Prompt 设计规则
- 清晰且详细的表达目标
   包括多次提到了Amazon（商品出海）  细化在哪个平台卖
- 分步骤
1，2，3
第一步第二步第三步怎么描述给大模型去执行
- 约束一下llm 返回内容的格式 
（例如json格式）
有利于接下来的操作
包括字段名字清晰指定

- 基于电商应用做一些变化







