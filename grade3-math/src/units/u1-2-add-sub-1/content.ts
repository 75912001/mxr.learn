import type { KnowledgePoint } from '../../types/curriculum';

export const U1_2_KNOWLEDGE_POINTS: KnowledgePoint[] = [
  {
    id: 'u1-2-kp1-two-digit',
    unitId: 'u1-2-add-sub-1',
    order: 1,
    title: '两位数加减两位数拆数口算',
    subtitle: '把第二个数拆成“整十 + 个位”，两步轻松口算不出错',
    storyTitle: '去海洋馆买门票',
    storyText:
      '三年级一班有 35 人，二班有 48 人，大家一起坐大巴去海洋馆。导游阿姨问：两个班一共有多少名同学？不用列竖式，怎么口算最快？',
    storyQuestion: '口算 35 + 48 时，把 48 拆成 40 和 8，先加整十再加个位有多轻松？',
    keyTakeaways: [
      '两位数加两位数口算秘诀：把第二个加数拆成“整十 + 个位”（35 + 48 → 35 + 40 = 75，75 + 8 = 83）。',
      '两位数减两位数口算秘诀：同样先减整十，再减个位（72 - 38 → 72 - 30 = 42，42 - 8 = 34）。',
      '分步口算既不用记复杂的竖式，又能避免进位、退位漏算！',
    ],
    guidedTasks: [
      {
        id: 'mental-task-1',
        title: '任务 1：拆数口算 35 + 48',
        instruction: '点击「演示两步拆数口算」，观察 48 如何拆成 40 和 8 依次加到 35 上！',
        hint: '先加 40 得 75，再加 8 得 83。',
        preset: { unitId: 'u1-2-add-sub-1', mode: 'mental', op: '+', a: 35, b: 48, note: '拆数口算加法' },
        completionTip: '35 + 40 = 75，75 + 8 = 83，两步口算又快又稳！',
      },
      {
        id: 'mental-task-2',
        title: '任务 2：拆数退位口算 72 - 38',
        instruction: '体验两位数退位减法：先减 30 得 42，再减 8 得 34！',
        hint: '点击演示按钮看两步退位拆数。',
        preset: { unitId: 'u1-2-add-sub-1', mode: 'mental', op: '-', a: 72, b: 38, note: '拆数口算减法' },
        completionTip: '太顺畅了！先减整十再减个位，口算退位再也不怕！',
      },
    ],
    pitfalls: [
      {
        title: '小迷糊错题：口算 38 + 46 = 74',
        wrongDemo: '算 30+40=70，8+6=14，却把进位的 10 漏掉了写成 74',
        whyWrong: '个位相加满十产生 1 个十，必须加到十位 70 上变成 84。',
        correctDemo: '用拆数法：38 + 40 = 78，78 + 6 = 84。',
        misconceptionId: 'mental_carry_drop',
      },
    ],
    questionCount: 100,
  },
  {
    id: 'u1-2-kp2-hundreds-tens',
    unitId: 'u1-2-add-sub-1',
    order: 2,
    title: '几百几十加减几百几十',
    subtitle: '把几百几十看成“几十几个十”，转化成两位数加减再添 0',
    storyTitle: '文具店上午和下午的销量',
    storyText:
      '学校门口文具店上午卖出 380 支铅笔，下午卖出 250 支铅笔。全天一共卖出多少支？下午比上午少卖多少支？',
    storyQuestion: '380 + 250 其实和 38 + 25 有什么神奇联系？',
    keyTakeaways: [
      '380 就是 38 个十，250 就是 25 个十！算 380 + 250 只要算 38 + 25 = 63，末尾添一个 0 就是 630！',
      '算 380 - 250 只要算 38 - 25 = 13，末尾添 0 得 130！',
      '别忘了十位满十要向百位进 1，十位不够减要向百位借 1 当 10！',
    ],
    guidedTasks: [
      {
        id: 'mental-ht-1',
        title: '任务 1：用“几个十”算 380 + 250',
        instruction: '点击演示按钮，看 380 + 250 如何转化成 38 个十 + 25 个十！',
        hint: '38 + 25 = 63，63 个十就是 630。',
        preset: { unitId: 'u1-2-add-sub-1', mode: 'mental', op: '+', a: 380, b: 250, note: '几百几十相加' },
        completionTip: '原来几百几十加减法就是两位数加减末尾加个 0！',
      },
    ],
    pitfalls: [
      {
        title: '小迷糊错题：380 + 250 = 530',
        wrongDemo: '十位 8+5=13 写 3，却忘记向百位进 1',
        whyWrong: '38 + 25 = 63，所以百位应该是 3+2+1=6。',
        correctDemo: '380 + 250 = 630。',
        misconceptionId: 'mental_carry_drop',
      },
    ],
    questionCount: 100,
  },
  {
    id: 'u1-2-kp3-estimate',
    unitId: 'u1-2-add-sub-1',
    order: 3,
    title: '用估算解决“够不够”问题',
    subtitle: '往大估都够 → 一定够；往小估都不够 → 一定不够',
    storyTitle: '看巨幕电影座位够不够？',
    storyText:
      '巨幕影院有 441 个座位。一年级来了 223 人，二年级来了 234 人。不用精算，你能立刻判断座位够不够吗？',
    storyQuestion: '为什么这里把 223 估小成 220、234 估小成 230，就能一秒断定座位不够？',
    keyTakeaways: [
      '判断「够不够」的黄金法则：把两个数都往大估，如果估大后的和都不超过预算，那实际肯定够！',
      '把两个数都往小估，如果估小后的和都已经超过预算，那实际肯定不够！',
      '估算时可以估成整百数或几百几十，哪种最接近、最容易判断就用哪种！',
    ],
    guidedTasks: [
      {
        id: 'est-task-1',
        title: '任务 1：估小判断座位不够（223+234 vs 441）',
        instruction: '在「估算数轴」中点击「切换往小估」，亲眼看看连估小后都超过 441！',
        hint: '220 + 230 = 450 > 441，实际人数比 450 还要多，肯定不够！',
        preset: { unitId: 'u1-2-add-sub-1', mode: 'estimate', op: '+', a: 223, b: 234, budget: 441, note: '估小判定不够' },
        completionTip: '太妙了！都往小估都超了，实际只会更大，所以肯定坐不下！',
      },
    ],
    pitfalls: [
      {
        title: '小迷糊错题：判断“够买”却把价格往小估',
        wrongDemo: '带 500 元买 248 元和 263 元商品，估成 240+260=500 就说够买',
        whyWrong: '价格往小估刚好 500，实际价格比估小后更贵（511 元），其实是买不起的！',
        correctDemo: '判断是否够买要往大估；或者都往小估：240+260=500，实际>500，所以不够买！',
        misconceptionId: 'estimate_direction_error',
      },
    ],
    questionCount: 100,
  },
];
