import type { KnowledgePoint } from '../../types/curriculum';

export const U1_5_KNOWLEDGE_POINTS: KnowledgePoint[] = [
  {
    id: 'u1-5-kp1-find-ratio',
    unitId: 'u1-5-multiples',
    order: 1,
    title: '理解“倍”与求一个数是另一个数的几倍',
    subtitle: '把较小数看作“1 份”，数一数较大数里包含几个这样的 1 份（用除法）',
    storyTitle: '小兔拔萝卜',
    storyText:
      '菜园里有 3 根胡萝卜和 12 根白萝卜。兔妈妈问小兔：白萝卜的根数是胡萝卜的几倍？',
    storyQuestion: '把 3 根胡萝卜看成 1 份，12 根白萝卜能圈出几个“3 根”呢？',
    keyTakeaways: [
      '“倍”表示两个数量之间的关系：一个数里面包含几个另一个数，就是它的几倍。',
      '求“大数是小数的几倍”用除法：较大数 ÷ 较小数 = 倍数（如 12 ÷ 3 = 4）。',
      '注意：“倍”表示关系，不是单位名称，算式得数后面不要写“倍”字！',
    ],
    guidedTasks: [
      {
        id: 'mul-task-1',
        title: '任务 1：圈一圈看 12 是 3 的几倍',
        instruction: '点击「按 1 份大小圈一圈」按钮，观察 12 个圆片被分成了几个 3！',
        hint: '12 里面有 4 个 3，所以 12 是 3 的 4 倍。',
        preset: { unitId: 'u1-5-multiples', baseCount: 3, multiplier: 4, mode: 'ratio' },
        completionTip: '一目了然！圈出 4 组，12 ÷ 3 = 4，所以白萝卜是胡萝卜的 4 倍！',
      },
    ],
    pitfalls: [
      {
        title: '小迷糊错题：问“12 是 3 的几倍”错用乘法 12×3',
        wrongDemo: '一看到“倍”字就列成 12 × 3 = 36',
        whyWrong: '求 12 里面有几个 3，是在分份数，必须用除法！',
        correctDemo: '12 ÷ 3 = 4，12 是 3 的 4 倍。',
        misconceptionId: 'multiple_mul_div_mix',
      },
    ],
    questionCount: 100,
  },
  {
    id: 'u1-5-kp2-find-amount',
    unitId: 'u1-5-multiples',
    order: 2,
    title: '求一个数的几倍是多少与变式应用',
    subtitle: '已知 1 份是多少和倍数，求“几个几是多少”用乘法',
    storyTitle: '买文具算价钱',
    storyText:
      '一支钢笔 8 元，一个书包的价钱是钢笔的 6 倍。一个书包要多少钱？',
    storyQuestion: '钢笔 8 元是 1 份，书包是它的 6 倍，也就是几个 8 元？',
    keyTakeaways: [
      '已知 1 份量（标准量）和倍数，求另一个数就是求“几个几是多少”，用乘法：1 份量 × 倍数！',
      '区分绝招：找“的”字前面的数当 1 份！1 份已知求几倍是多少 → 乘；两数都已知求几倍 → 除！',
    ],
    guidedTasks: [
      {
        id: 'mul-task-2',
        title: '任务 1：摆出 6 份 5 元（5 的 6 倍）',
        instruction: '调节 1 份为 5、倍数为 6，点击「按 1 份大小圈一圈」验证 5 × 6 = 30！',
        hint: '把第一排调到 5，倍数调到 6 再点击圈一圈。',
        preset: { unitId: 'u1-5-multiples', baseCount: 5, multiplier: 6, mode: 'amount' },
        completionTip: '6 个 5 合起来是 30！求一个数的几倍是多少就用乘法！',
      },
    ],
    pitfalls: [
      {
        title: '小迷糊错题：把“多几”和“几倍”混为一谈',
        wrongDemo: '说 8 的 6 倍是 8 + 6 = 14',
        whyWrong: '“8 的 6 倍”表示 6 个 8 相加，不是 8 加 6！',
        correctDemo: '8 × 6 = 48。',
        misconceptionId: 'multiple_mul_div_mix',
      },
    ],
    questionCount: 100,
  },
];
