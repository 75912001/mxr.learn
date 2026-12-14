import type { KnowledgePoint } from '../../types/curriculum';

export const U1_6_KNOWLEDGE_POINTS: KnowledgePoint[] = [
  {
    id: 'u1-6-kp1-oral',
    unitId: 'u1-6-multi-by-one',
    order: 1,
    title: '整十、整百数乘一位数口算',
    subtitle: '先用 0 前面的数乘一位数，再看因数末尾有几个 0 就在积末尾添几个 0',
    storyTitle: '游乐园过山车门票',
    storyText:
      '过山车每人票价 20 元，三年级 4 位好朋友一起去坐，一共要花多少钱？如果是 300 元的套票买 3 张呢？',
    storyQuestion: '20 × 4 为什么可以先算 2 × 4 = 8，再添一个 0 变成 80？',
    keyTakeaways: [
      '20 是 2 个十，2 个十 × 4 = 8 个十 = 80；300 是 3 个百，3 个百 × 3 = 9 个百 = 900！',
      '口算秘诀：先用乘法口诀算 0 前面的数，再在末尾添上相应个数的 0。',
      '特别提醒：像 50 × 4 = 200，因为 5×4=20 本身多出一个 0，所以结果末尾共有 2 个 0！',
    ],
    guidedTasks: [
      {
        id: 'm1-oral-1',
        title: '任务 1：拆解 200 × 4 理解末尾添 0',
        instruction: '在教具里点击「下一步」完成 200 × 4，观察百位 2×4=8 是如何变成 800 的！',
        hint: '依次点击下方步进演示按钮直到完成。',
        preset: { unitId: 'u1-6-multi-by-one', a: 200, b: 4, note: '整百数乘一位数' },
        completionTip: '2 个百乘 4 得 8 个百，就是 800！',
      },
    ],
    pitfalls: [
      {
        title: '小迷糊错题：50 × 6 = 30',
        wrongDemo: '算完 5 × 6 = 30，看到末尾有 0 就忘了把 50 自己的 0 再补上去',
        whyWrong: '5 × 6 = 30 是乘法口诀自带的 0，还要添上 50 末尾的 1 个 0！',
        correctDemo: '50 × 6 = 300。',
        misconceptionId: 'mult_zero_trap',
      },
    ],
    questionCount: 100,
  },
  {
    id: 'u1-6-kp2-vertical',
    unitId: 'u1-6-multi-by-one',
    order: 2,
    title: '多位数乘一位数笔算（进位与连续进位）',
    subtitle: '从个位乘起，用一位数依次去乘每一位；先乘、再加进位！',
    storyTitle: '运动会订购班服',
    storyText:
      '每套班服 148 元，给接力队的 4 名队员每人买一套，一共需要多少元？',
    storyQuestion: '列竖式算 148 × 4 时，每一步乘出来的进位应该怎么处理才不会乱？',
    keyTakeaways: [
      '从个位乘起，用一位数分别乘个位、十位、百位……哪一位满几十就向前一位进几！',
      '超级易错顺序提醒：【先乘，再加进位】！绝对不能先把进位加到因数上再去乘！',
      '本质理解：148 × 4 = 100×4 + 40×4 + 8×4 = 400 + 160 + 32 = 592！',
    ],
    guidedTasks: [
      {
        id: 'm1-vert-1',
        title: '任务 1：分步体验连续进位（148 × 4）',
        instruction: '点击步进按钮完成 148 × 4，同时看左侧拆位面积块和右侧竖式红字进位！',
        hint: '个位 8×4=32 进 3，十位 4×4+3=19 进 1，百位 1×4+1=5。',
        preset: { unitId: 'u1-6-multi-by-one', a: 148, b: 4, note: '连续进位笔算' },
        completionTip: '太稳了！左侧拆位相加 400+160+32=592，右侧竖式也是 592，完全吻合！',
      },
    ],
    pitfalls: [
      {
        title: '小迷糊错题：先加进位再去乘',
        wrongDemo: '算 16 × 3 时，个位进 1，十位误算成 (1+1) × 3 = 6，得出 68',
        whyWrong: '进位的 1 是 1 个十，不是 3 个十，不能拿去乘 3！',
        correctDemo: '先乘后加：1 × 3 + 1 = 4，结果是 48。',
        misconceptionId: 'mult_carry_forgot',
      },
    ],
    questionCount: 100,
  },
  {
    id: 'u1-6-kp3-zeros',
    unitId: 'u1-6-multi-by-one',
    order: 3,
    title: '因数中间或末尾有 0 的乘法',
    subtitle: '0 和任何数相乘都得 0；中间有 0 没进位写 0 占位，有进位写进位',
    storyTitle: '体育场看台有多少座位？',
    storyText:
      '体育场每个看台有 304 个座位，5 个这样的看台一共有多少个座位？如果每个看台有 280 个座位，3 个看台又有多少个？',
    storyQuestion: '304 × 5 中间有 0，十位该写 0 还是写进位 2？来教具里看一眼就懂！',
    keyTakeaways: [
      '0 和任何数相乘都得 0（0 × 5 = 0，0 × 999 = 0）！',
      '因数中间有 0：十位 0 乘一位数得 0，如果个位没有进位，十位必须写 0 占位（如 203×3=609）；如果个位有进位，十位就直接写进位（如 304×5=1520）！',
      '因数末尾有 0：可以先把 0 前面的数对齐相乘，再把末尾的 0 落下来！',
    ],
    guidedTasks: [
      {
        id: 'm1-zero-1',
        title: '任务 1：攻克中间有 0（304 × 5）',
        instruction: '一步步演示 304 × 5，观察十位 0×5 + 进位 2 = 2！',
        hint: '个位 4×5=20 写 0 进 2，十位 0×5+2=2，百位 3×5=15，得 1520。',
        preset: { unitId: 'u1-6-multi-by-one', a: 304, b: 5, note: '因数中间有 0' },
        completionTip: '300×5=1500，4×5=20，合起来正好 1520，再也不怕中间有 0 啦！',
      },
    ],
    pitfalls: [
      {
        title: '小迷糊错题：304 × 5 = 15020 或 170',
        wrongDemo: '把 0×5=0 和 4×5=20 直接拼着写成了 15020',
        whyWrong: '个位进上来的 2 个十要加到十位的 0 上（0+2=2），不能把两位拆开挤进竖式！',
        correctDemo: '304 × 5 = 1520。',
        misconceptionId: 'mult_zero_trap',
      },
    ],
    questionCount: 100,
  },
];
