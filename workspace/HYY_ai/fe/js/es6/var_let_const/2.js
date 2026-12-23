//全局作用域
{
// 代码块（块级作用域）
// 申明了变量，属于当前块级作用域
  const name = '张三'
  console.log(name);
}
// console.log(name)
for(let i = 0; i< 10; i++){
    // 同步代码  尽快执行完，可以做别的事情
    // 异步代码 i已经变成10，连续打印10次，
    //let替换var
    console.log(i);
    setTimeout(function(){
        console.log(`This number is ${i}`);
    }, 1000);
}

//第八行和第十二行区别：第八行的 `i` 是全局变量，第十二行的 `i` 是闭包中的局部变量