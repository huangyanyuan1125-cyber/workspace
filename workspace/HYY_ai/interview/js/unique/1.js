/**
 * @func 数组去重
 * @param {Array} arr 数组
 * @return {Array} 去重后的数组
 * @author HYY
 * @date 2025-05-25
 * 
 */
function unique(arr) {
    // 参数校验
    // JS 没有类，只有对象
    // 数组的静态方法  没有示例化
        if (!Array.isArray(arr)) {
            console.log('type error');
            return [];
        }
        let res = [arr[0]];
        for (let i = 1; i <arr.length; i++) {
            let flag = true;   //是否重复
            for (let j = 0; j< res.length; j++) {
                /// ===表示恒等 ，除了值相等以外，类型也完全相等
                ///  ==表示相等，值相等就行，类型不一定相等
                ///  1 === '1'  弱类型 
                if (arr[i] === res[j]) {
                    flag = false;
                    break;

                }
            }
            if (flag) {
                res.push(arr[i]);
            }
        }
        return res;
    }

    console.log(unique([1,2,3,2,5]));