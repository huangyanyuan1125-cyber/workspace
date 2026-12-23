// 常量  一开始就要赋值 
const item = 'abc123';
let a; // undefined（未定义）
// 简单数据类型
const key = 'abc123';
let points = 50;
points = 51; // 可以改变
// let 不只是值可以改变，甚至连类型都能改变
// 但不要这么干
points = "52"; // 不好的
let winner = false;
winner = '戴';
//复杂数据类型 比如对象 
// 值可以改变，但是类型不能变
const person = {
    name: '李同学',
    age: 18
}
person.age++
console.log(person);
person = "111";