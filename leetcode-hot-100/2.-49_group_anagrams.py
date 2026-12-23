class Solution:
    def groupAnagrams(self, strs):
        # 第一步：创建字典
        groups = {}

        # 第二步：遍历每个单词
        for word in strs:
            # 第三步：生成排序后的 key
            key = ''.join(sorted(word))

            # 第四步：判断分组是否存在
            if key not in groups:
                groups[key] = []

            # 第五步：把单词放进对应列表
            groups[key].append(word)

        # 第六步：返回分组结果
        return list(groups.values())
