// O(n)  只能遍历一次
// 用空间换时间  
function unique(arr) {
    if (!Array.isArray(arr)) {
        console.log('type error');
        return [];
    }
    let res = [],
    //  js 是简单语言
    //  早期js就是用来做点事件， 交互的 没有hashMap
    //  HashMap 哈希表 是一种数据结构 
    obj = {};  //  对象字面量 
    for (let i = 0; i < arr.length; i ++) {
        if (!obj[arr[i]]) {
            // get 读操作 动态看待obj
            // arr[i] 作为当前项，也就是key  是一个变量
            // obj[variable] 变量作为key  动态的去获取obj的属性值
            // .name 常量 
            if (!obj[arr[i]]) {
                res.push(arr[i]);
                obj[arr[i]] = 1;   // 为1 的时候就为true
            } else{
                obj[arr[i]] ++;

            }
    }
            }
    return res;
}
