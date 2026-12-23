function unique(arr) {
    if (!Array.isArray(arr)) {
        console.log('type error');
        return [];
    }
    // indexof
    const res = [];
    for (let i = 0; i < arr.length; i++) {
        // == -1 表示  res 没有这个元素
        if (res.indexOf(arr[i]) === -1) {
            res.push(arr[i]);
        }
    }
    return res;
}