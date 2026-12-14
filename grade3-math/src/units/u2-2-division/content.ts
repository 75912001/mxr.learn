import type { KnowledgePoint } from '../../types/curriculum';

export const U2_2_KNOWLEDGE_POINTS: KnowledgePoint[] = [
  {
    id: 'u2-2-kp1-oral-div',
    unitId: 'u2-2-division',
    order: 1,
    title: '口算除法（整十、整百、几百几十除以一位数）',
    subtitle: '把整十/整百看成“几个十、几个百”平均分，用表内除法秒算',
    storyTitle: '手工课分彩纸',
    storyText:
      '美术老师拿来 600 张彩纸（6 沓，每沓 100 张），要平均分给 3 个班；又拿来 120 张贴纸平均分给 3 个小组。每班分到多少张？',
    storyQuestion: '600 ÷ 3 和 120 ÷ 3 怎么用乘法口诀一秒口算？',
    keyTakeaways: [
      '把 600 看成 6 个百，6 个百 ÷ 3 = 2 个百 = 200！',
      '把 120 看成 12 个十，12 个十 ÷ 3 = 4 个十 = 40！',
      '注意 200 ÷ 5：把 200 看成 20 个十，20 个十 ÷ 5 = 4 个十 = 40（不是 400 哦）！',
    ],
    guidedTasks: [
      {
        id: 'div-oral-1',
        title: '任务 1：平均分演示 600 ÷ 3',
        instruction: '在长除法教具里点击分步按钮完成 600 ÷ 3，看百位 6÷3=2 后面直接落 0！',
        hint: '点击步进按钮完成百位、十位、个位分配。',
        preset: { unitId: 'u2-2-division', dividend: 600, divisor: 3 },
        completionTip: '6 个百平均分给 3 份，每份 2 个百，就是 200！',
      },
    ],
    pitfalls: [
      {
        title: '小迷糊错题：200 ÷ 5 = 400',
        wrongDemo: '用 20 ÷ 5 = 4 后，又把 200 末尾的 2 个 0 全部添了上去',
        whyWrong: '借用了一个 0 凑成 20 来除以 5，所以后面只剩 1 个 0！',
        correctDemo: '200 ÷ 5 = 40（验算：40 × 5 = 200）。',
        misconceptionId: 'div_zero_omitted',
      },
    ],
    questionCount: 100,
  },
  {
    id: 'u2-2-kp2-written-div',
    unitId: 'u2-2-division',
    order: 2,
    title: '笔算两、三位数除以一位数与余数验算',
    subtitle: '从最高位除起；余下的数拆成下一位继续分；牢记余数 < 除数',
    storyTitle: '分装果园小橘子',
    storyText:
      '果园摘了 256 个橘子，要平均装进 4 个礼盒里，每个礼盒装几个？如果一共 75 个橘子装 4 盒，还剩几个？',
    storyQuestion: '百位 2 除以 4 不够商 1 时怎么办？有余数怎么验算？',
    keyTakeaways: [
      '笔算除法从最高位除起：如果最高位比除数小（如 256÷4），就看前两位（25 个十 ÷ 4），商写在十位上！',
      '每一步除完后的余数，必须严格比除数小（余数 < 除数）！',
      '除法验算黄金公式：无余数用「商 × 除数 = 被除数」；有余数用「商 × 除数 + 余数 = 被除数」！',
    ],
    guidedTasks: [
      {
        id: 'div-vert-1',
        title: '任务 1：看懂首位不够除（256 ÷ 4）',
        instruction: '一步步演示 256 ÷ 4，观察百位 2 不够分时如何与十位合起来成 25 个十！',
        hint: '点击逐步演示直到得出商 64 并自动验算。',
        preset: { unitId: 'u2-2-division', dividend: 256, divisor: 4 },
        completionTip: '256 ÷ 4 = 64！商是两位数，因为百位 2 < 4！',
      },
    ],
    pitfalls: [
      {
        title: '小迷糊错题：有余数除法验算忘加余数',
        wrongDemo: '验算 75 ÷ 4 = 18 …… 3 时，只算 18 × 4 = 72',
        whyWrong: '还剩下 3 个没分完的余数必须加回来，才能回到原来的总数 75！',
        correctDemo: '18 × 4 + 3 = 75，正确！',
        misconceptionId: 'div_remainder_too_big',
      },
    ],
    questionCount: 100,
  },
  {
    id: 'u2-2-kp3-zero-quotient',
    unitId: 'u2-2-division',
    order: 3,
    title: '商中间或末尾有 0 的除法专题',
    subtitle: '哪一位不够商 1，就在那一位上写 0 占位！',
    storyTitle: '为什么不能少写那个“0”？',
    storyText:
      '书店进了 618 本绘本，平均摆在 3 个书架上。小迷糊算成每架 26 本！家长一眼就说不对：3 个书架怎么可能才 78 本？',
    storyQuestion: '618 ÷ 3 十位上的 1 除以 3 不够商 1，不写 0 占位会发生什么？',
    keyTakeaways: [
      '0 除以任何不是 0 的数都得 0（注意：0 不能作除数！）。',
      '【商中间有 0 铁律】：求出百位商后，十位落下来不够商 1 时，必须立刻在十位写「0」占位，再把个位落下来合着除！',
      '防漏 0 神技：先估商的位数！618÷3 百位 6≥3，商一定是三位数，如果算成两位数 26 就立刻发现漏 0 了！',
    ],
    guidedTasks: [
      {
        id: 'div-zero-1',
        title: '任务 1：攻克商中间有 0（618 ÷ 3）',
        instruction: '在长除法教具里步进演示 618 ÷ 3，亲眼看到十位红框弹出「不够商 1，写 0 占位」！',
        hint: '依次点击步进按钮完成 618 ÷ 3 = 206。',
        preset: { unitId: 'u2-2-division', dividend: 618, divisor: 3 },
        completionTip: '太醒目了！十位 1 < 3 不够分，先写 0 占位再落 8 得 18÷3=6，商是 206！',
      },
    ],
    pitfalls: [
      {
        title: '小迷糊错题：618 ÷ 3 = 26',
        wrongDemo: '十位 1 不够除 3，直接把 8 落下来算 18÷3=6，忘了在十位写 0',
        whyWrong: '漏写了十位占位 0，导致百位 200 缩水成了十位 20！',
        correctDemo: '618 ÷ 3 = 206（验算：206 × 3 = 618）。',
        misconceptionId: 'div_zero_omitted',
      },
    ],
    questionCount: 100,
  },
];
