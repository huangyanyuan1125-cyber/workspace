// js 不太严格
//单引号 双引号 分号  类型申明  不强求
// js不需要怎么学习，直接用
//console.log('想去字节');
//常量 数组 弱类型的语言
// [] 数组
// 数据
// 对象  Object  属性和方法 {}
// 数据从后端接口拿: http://localhost:3000/users
let user = [];   // 用 let 声明，因为下面要重新赋值（const 不能改）

// dom 期待动态的填入  编程
// dom 节点对象
// oBody o 表示类型
// 挂载点
const oBody = document.querySelector('.table tbody');

// 从后端拿数据（json-server），拿到之后再渲染
fetch('http://localhost:3000/users')
    .then(res => res.json())        // json化
    .then(data => {
        console.log(data);
        user = data;                // 接口返回的数据赋给 user

        // 打印整个数组，控制台可展开查看
        console.log(user);

        // 计数循环 快， cpu 计算规则
        // 可读性会有点差  太机械化
        // for (let i =0; i < user.length; i++) {
        //     const u = user[i];
        //     console.log(u);
        // }
        // js es6 (比较简约)新的for  循环  不需要计数
        let i = 1;
        for (let u of user) {
            console.log(u);
            oBody.innerHTML += `
                <tr>
                    <td>${i}</td>
                    <td>${u.name}</td>
                    <td>${u.nickname}</td>
                    <td>${u.hometown}</td>
                </tr>
            `;
            i++;
        }
    });
