var width = 200;       // 全局作用域  global scope
// 局部作用域  local scope
function setwidth() {
    // 这里是一个局部作用域，局部作用于变量  local scope
    var width = 100;
    console.log(width); // 100 
    // 向外冒泡查找作用域
}

setwidth(); // 100
// console.log(width); // 报错 ReferenceError: width is not defined
var age = 100; // 全局作用域  global scope
if (age > 12) {
    // 块级作用域
    // es6 常量  不可以改变的
    const key = 'abc123';
    let dog = age * 7;  
    let x = 111;
    console.log(dog);
    dog++; // 这里是局部作用域，局部作用于变量  local scope
}
console.log(dog); // 报错 ReferenceError: dog is not defined
console.log(x); // 报错 ReferenceError: x is not defined