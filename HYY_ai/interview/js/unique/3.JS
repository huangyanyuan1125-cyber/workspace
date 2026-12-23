function unique(arr) {
    if (!Array.isArray(arr)) {
        console.log('type error');
        return [];
    }
    // filter  方法 过滤  
    // 
    return arr.filter(function (item, index) {
        console.log(item, index);
        // boolean  true 保留   ，   false 过滤
        return arr.indexOf(item) === index;  // 返回当前元素在数组中第一次出现的位置
    })
    return Array.prototype.filter.call(arr, function (item, index ){
        console.log(item, index);
        // boolean  true 保留   ，   false 过滤
        return arr.indexOf(item) === index;  // 返回当前元素在数组中第一次出现的位置
        
    })
}
console.log(unique([1,2,3,2,5]));