# 1. Two Sum —— 两数之和
#
# 题目：
# 在 nums 中找到两个数字，使它们的和等于 target。
# 返回这两个数字的下标，同一个位置不能用两次。
#
# 示例：
# nums = [2, 7, 11, 15]，target = 9
# 下标：   0  1   2   3
# 因为 nums[0] + nums[1] = 2 + 7 = 9，
# 所以返回 [0, 1]，不是返回 [2, 7]。
#
# 思路：
# 每看到一个数字，就计算“还缺哪个数字”。
# 用字典检查：之前是否见过这个需要的数字？


class Solution:
    def twoSum(self, nums, target):
        # 创建空字典，保存之前见过的数字及其下标。
        # 格式：{数字: 下标}
        # 例如 {2: 0}：数字 2 出现在下标 0。
        hashmap = {}

        # enumerate(nums) 同时提供下标和数字。
        # i 是下标，num 是当前数字。
        #
        # nums = [2, 7, 11, 15] 时：
        # 第一次 i = 0，num = 2。
        # 第二次 i = 1，num = 7。
        for i, num in enumerate(nums):

            # complement：还需要的另一个数字。
            # 例如 target = 9，num = 2，就还需要 7。
            complement = target - num

            # 对字典使用 in，检查的是“键”。
            # 字典的键存的是数字，所以这里是在问：
            # 之前是否见过 complement 这个数字？
            if complement in hashmap:

                # hashmap[complement] 是之前那个数字的下标。
                # i 是当前数字的下标。
                # return 返回这两个下标，并立即结束方法。
                return [hashmap[complement], i]

            # 没找到搭档，就保存当前数字及其下标。
            # 后面的数字可以来这里查找它。
            #
            # 注意：先查找，再保存当前数字，
            # 避免把同一个位置使用两次。
            hashmap[num] = i


# 本地测试代码，提交 LeetCode 时不需要复制这一部分。
# 直接运行这个文件时，会执行下面的代码。
if __name__ == "__main__":
    nums = [2, 7, 11, 15]
    target = 9

    # 创建对象。
    solution = Solution()

    # 调用方法，把返回的答案存进 result。
    result = solution.twoSum(nums, target)

    # 显示答案，预期输出 [0, 1]。
    print(result)


# ===== 手动走一遍 =====
#
# 开始：hashmap = {}
#
# ① 当前数字是 2，下标是 0：
#    还缺 9 - 2 = 7。
#    字典里没有 7，保存当前数字。
#    hashmap 变成 {2: 0}。
#
# ② 当前数字是 7，下标是 1：
#    还缺 9 - 7 = 2。
#    字典里有 2，它的下标是 0。
#    返回 [0, 1]，方法结束。
#
# ===== 复习重点 =====
#
# 1. 下标从 0 开始。
# 2. 字典保存的是“数字 → 下标”。
# 3. 先检查搭档，再保存当前数字。
# 4. 找到答案后，return 会立即结束方法。
#
# 平均时间复杂度：O(n)，最多遍历一次列表。
# 空间复杂度：O(n)，需要字典保存数字及其下标。