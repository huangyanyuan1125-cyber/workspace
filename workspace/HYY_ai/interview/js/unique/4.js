// 先排序，再遍历， for一遍，，如果扫描到的和之前的元素相同，则跳过
function unique(arr) {
    if (!Array.isArray(arr)) {
        console.log('type error');
        return [];
    }
    // sort 排序 O（nlogn）
    // O(n^2) > O(nlogn) 
    arr = arr.sort();
    let res = [];
    for (let i = 1; i < arr.length; i++) {
        if (arr[i] !== arr[i - 1]) {      
        // i从1开始，因为i-1是0，0是第一个元素，i是第二个元素，
        // 比较第二个元素和第一个元素是否相同，相邻元素若相同，则跳过，若不相同，则加入到结果数组中
            res.push(arr[i]);
        }
    }
    return res;
}