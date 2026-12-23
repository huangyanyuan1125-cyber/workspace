// Set 是 ES6 新增的一种数据结构，它类似于数组，但成员的值都是唯一的，没有重复的值。Set 的主要特点包括：
// Hashmap  0（1） 时间复杂度 key 查值
// Set 也是一种数据结构，底层是用 HashMap 实现的，Set 的成员都是唯一的，没有重复的值。
// Set 的主要特点包括：
// 1. 成员的值都是唯一的，没有重复的值。
// 2. 成员的值可以是任意类型。
// 3. Set 本身是一个构造函数，可以使用 new Set() 来创建一个新的 Set 实例。  
function unique(arr) {
    if (!Array.isArray(arr)) {
        console.log('type error');
        return [];
    }
    return [...new Set(arr)];  // 扩展运算符  ...  将 Set 转换为数组 
}