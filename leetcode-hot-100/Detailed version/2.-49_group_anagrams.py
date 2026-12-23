# 49. Group Anagrams —— 字母异位词分组
#
# 题目：
# 把字母种类相同、每种字母数量也相同的单词放在一组。
# 字母排列顺序可以不同。
#
# 例如：
# "eat"、"tea"、"ate" 都由一个 a、一个 e、一个 t 组成，
# 所以属于同一组。
#
# 思路：
# 把每个单词的字母排序，生成分组标记 key。
# key 相同的单词，放进同一个列表。
#
# "eat" → "aet"
# "tea" → "aet"
# "ate" → "aet"


class Solution:
    def groupAnagrams(self, strs):
        # 第一步：创建空字典，保存各个分组。
        #
        # 键：排序后的字符串，作为分组标记。
        # 值：这一组的原始单词列表。
        #
        # 例如：
        # {"aet": ["eat", "tea"]}
        groups = {}

        # 第二步：逐个取出单词。
        # strs 是整个列表，word 是当前取出的单词。
        for word in strs:

            # 第三步：生成分组标记 key。
            #
            # 从里面往外看：
            #
            # sorted("eat")
            # 得到字母排序后的列表：["a", "e", "t"]。
            #
            # "".join(["a", "e", "t"])
            # 用空字符串连接这些字母，得到 "aet"。
            #
            # 所以 word 为 "eat" 时，key 为 "aet"。
            key = "".join(sorted(word))

            # 第四步：检查这个分组是否存在。
            # key not in groups 表示字典里还没有这个键。
            if key not in groups:

                # 第一次遇到这个分组，先创建空列表。
                groups[key] = []

            # 第五步：把当前的原始单词加入对应分组。
            #
            # groups[key]：取出这一组的列表。
            # append(word)：把 word 添加到列表末尾。
            #
            # 注意：
            # 这一行和 if 对齐，放在 if 外面。
            # 无论分组是刚创建的，还是之前已经存在的，
            # 当前单词都要加入进去。
            groups[key].append(word)

        # 第六步：全部单词处理完后，返回所有分组。
        #
        # groups.values() 取出字典的所有值，也就是各组列表。
        # list(...) 把这些分组整理成一个列表。
        #
        # 例如：
        # {"aet": ["eat", "tea"], "abt": ["bat"]}
        # 变为：
        # [["eat", "tea"], ["bat"]]
        #
        # return 和 for 对齐，表示在循环结束后返回。
        return list(groups.values())


# 本地测试代码，提交 LeetCode 时不需要复制这一部分。
if __name__ == "__main__":
    strs = ["eat", "tea", "tan", "ate", "nat", "bat"]

    # 创建对象。
    solution = Solution()

    # 调用方法，得到分组结果。
    result = solution.groupAnagrams(strs)

    # 显示结果。
    print(result)

    # 本例输出：
    # [['eat', 'tea', 'ate'], ['tan', 'nat'], ['bat']]
    #
    # 题目允许分组及组内单词以任意顺序返回。


# ===== 手动走一遍 =====
#
# 开始：groups = {}
#
# ① 处理 "eat"：
#    排序得到 key = "aet"。
#    字典里没有这个分组，创建空列表，再加入 "eat"。
#    groups = {"aet": ["eat"]}
#
# ② 处理 "tea"：
#    排序得到 key = "aet"。
#    这个分组已经存在，直接加入 "tea"。
#    groups = {"aet": ["eat", "tea"]}
#
# ③ 处理 "tan"：
#    排序得到 key = "ant"。
#    这是新分组，创建空列表，再加入 "tan"。
#    groups = {
#        "aet": ["eat", "tea"],
#        "ant": ["tan"]
#    }
#
# 后面的单词按同样的规则处理。
#
# ===== 复习重点 =====
#
# 1. {} 是空字典，[] 是空列表。
# 2. sorted(word) 返回列表，不是字符串。
# 3. "".join(...) 把字母列表连接成字符串。
# 4. key 用于判断分组，word 才是放入分组的原始单词。
# 5. append 放在 if 外面、for 里面。
# 6. return 放在 for 外面，等所有单词处理完再返回。
#
# 复杂度：
# 设单词数量为 n，最长单词的长度为 k。
# 主要时间花在给每个单词排序上。
# 时间复杂度通常记作 O(n * k * log k)。
# 分组及分组标记占用的空间为 O(n * k)。