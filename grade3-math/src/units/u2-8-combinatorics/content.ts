import type { KnowledgePoint } from '../../types/curriculum';

export const U2_8_KNOWLEDGE_POINTS: KnowledgePoint[] = [
  {
    id: 'u2-8-kp1-arrange',
    unitId: 'u2-8-combinatorics',
    order: 1,
    title: '有序搭配（衣橱连线与含 0 数字组数）',
    subtitle: '固定一个、依次连线，做到不重复、不遗漏；数字组两位数牢记“0 不能排十位”！',
    storyTitle: '出游穿衣与密码锁难题',
    storyText:
      '衣柜里有 3 件上衣和 4 条裤子，一共有多少种不同的穿法？还有一道数字密码：用 0、2、5、8 四张卡片能组成几个没有重复数字的两位数？',
    storyQuestion: '怎样有序枚举才能既不漏掉也不写重？为什么 0 不能放在十位？',
    keyTakeaways: [
      '两类物品各选 1 件搭配（如上衣配裤子、饮料配点心）：总搭配数 = 第一类件数 × 第二类件数！',
      '【含 0 组两位数防错】：0 不能排在最高位（十位）！先固定十位（跳过 0），再依次选个位（此时可以用 0）！',
      '有序思维核心：「固定首位、从小到大」，就能保证不重复、不遗漏！',
    ],
    guidedTasks: [
      {
        id: 'cmb-task-1',
        title: '任务 1：用连线图看懂 3 件上衣 × 4 条裤子',
        instruction: '在「衣橱连线」模式点击「展开全部有序连线」，数一数 3 × 4 = 12 种穿法！',
        hint: '确保是 3 件上衣、4 条裤子并点击展示搭配。',
        preset: { unitId: 'u2-8-combinatorics', mode: 'outfits', topCount: 3, bottomCount: 4 },
        completionTip: '每件上衣都可以配 4 条裤子，3 × 4 = 12 种，不重不漏！',
      },
      {
        id: 'cmb-task-2',
        title: '任务 2：破解含 0 数字卡片组两位数',
        instruction: '切换到「数字卡片组数」，勾选包含 0 的卡片，观察 0 被从十位划掉后共组成 9 个两位数！',
        hint: '切换到数字组数标签查看有序排列树。',
        preset: { unitId: 'u2-8-combinatorics', mode: 'digits', digits: [0, 2, 5, 8] },
        completionTip: '十位有 3 种选法（2/5/8），个位剩 3 种选法（含 0），3 × 3 = 9 个！',
      },
    ],
    pitfalls: [
      {
        title: '小迷糊错题：用 0、2、5、8 组两位数算成 4×3=12 个',
        wrongDemo: '把 02、05、08 也算成了两位数',
        whyWrong: '02 其实就是一位数 2！0 绝对不能排在最高位（十位）！',
        correctDemo: '十位只能选 2、5、8（3 种），每种配剩下 3 张，共 3×3=9 个！',
        misconceptionId: 'combo_zero_leading',
      },
    ],
    questionCount: 100,
  },
  {
    id: 'u2-8-kp2-combine',
    unitId: 'u2-8-combinatorics',
    order: 2,
    title: '两两握手 / 球队比赛（不重复组合）',
    subtitle: '甲和乙握手等于乙和甲握手，只算一次！按顺序只和后面的人连线：3 + 2 + 1！',
    storyTitle: '班级足球单循环赛要踢几场？',
    storyText:
      '三年级 4 支足球队进行单循环比赛（每两支球队之间都要踢 1 场），一共要安排多少场比赛？',
    storyQuestion: '4 支队每队踢 3 场，为什么总数不是 4 × 3 = 12 场，而是 6 场？',
    keyTakeaways: [
      '握手、单循环比赛、通电话都不分先后顺序：A 和 B 是一次，B 和 A 还是同一次，不能算两遍！',
      '有序连线法（n 个人）：第 1 人连后面 (n-1) 人，第 2 人连后面 (n-2) 人……直到最后 1 人：总次数 = (n-1) + (n-2) + … + 1！',
      '记住高频结果：3 人 → 2+1=3 场；4 人 → 3+2+1=6 场；5 人 → 4+3+2+1=10 场；6 人 → 5+4+3+2+1=15 场！',
    ],
    guidedTasks: [
      {
        id: 'cmb-match-1',
        title: '任务 1：用圆桌连线图看 4 队单循环赛共 6 场',
        instruction: '切换到「握手/比赛圆桌连线」，把队数设为 4，数一数不重复连线一共有 3 + 2 + 1 = 6 条！',
        hint: '切换到圆桌连线模式查看 6 条对阵连线。',
        preset: { unitId: 'u2-8-combinatorics', mode: 'matches', teamCount: 4 },
        completionTip: '3 + 2 + 1 = 6 场！圆桌连线一眼杜绝重复计数！',
      },
    ],
    pitfalls: [
      {
        title: '小迷糊错题：4 个小朋友每两人握一次手，算成 4 × 3 = 12 次',
        wrongDemo: '把“甲握乙”和“乙握甲”当成两次重复算了',
        whyWrong: '两人握一次手是相互的，4 × 3 把每次握手都多算了一遍（要除以 2）！',
        correctDemo: '3 + 2 + 1 = 6 次！',
        misconceptionId: 'combo_double_count',
      },
    ],
    questionCount: 100,
  },
];
