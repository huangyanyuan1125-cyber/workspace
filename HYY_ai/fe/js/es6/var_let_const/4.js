// 代码的执行顺序，js可先访问后打印，从上到下执行
// 但js也可以从下到上执行代码
// 代码的编译阶段，需要去检测代码语法是否有问题
// 还会为代码执行准备好执行上下文（变量环境）
// 代码的执行阶段

//错误写法，用let显示initialization，var显示undefined
// console.log(pizza);
// let pizza = 'Deep Dish';

//正确做法
let pizza;
console.log(pizza);
pizza = 'Deep Dish'
console.log(pizza)