import type { KnowledgePoint } from '../../types/curriculum';

export const U2_4_KNOWLEDGE_POINTS: KnowledgePoint[] = [
  {
    id: 'u2-4-kp1-oral',
    unitId: 'u2-4-two-digit-mult',
    order: 1,
    title: '整十数口算乘法（末尾补 0 规律）',
    subtitle: '先算 0 前面的数相乘，再添上两个因数末尾一共的 0；小心 5×2/5×4 自己也会多出 0！',
    storyTitle: '订购校园牛奶箱',
    storyText:
      '学校订购了 40 箱酸奶，每箱 50 瓶。食堂阿姨问：一共订了多少瓶？怎么一秒口算并且不错数末尾的 0？',
    storyQuestion: '50 × 40 两个因数末尾一共有 2 个 0，为什么积 2000 末尾却有 3 个 0？',
    keyTakeaways: [
      '口算整十数乘整十数：先算十位数字相乘，再把两个因数末尾的 0 全部添到积的末尾！',
      '超级避坑提醒：像 50×40、20×50，先算 5×4=20 自己就已经多出 1 个 0，再添 2 个 0 就是 2000（共 3 个 0）！',
    ],
    guidedTasks: [
      {
        id: 'm2-oral-1',
        title: '任务 1：用面积块看懂 20 × 30 = 600',
        instruction: '点击步进按钮演示 20 × 30，看看 2 个十 × 3 个十 = 6 个百 = 600！',
        hint: '依次点击下方步进按钮完成演示。',
        preset: { unitId: 'u2-4-two-digit-mult', a: 20, b: 30 },
        completionTip: '20 × 30 = 600！整十数乘整十数就是“几个百”！',
      },
    ],
    pitfalls: [
      {
        title: '小迷糊错题：50 × 40 = 200',
        wrongDemo: '以为两个因数共有两个 0，结果末尾就只写两个 0',
        whyWrong: '5 × 4 = 20 本身就有 1 个 0，再添 2 个 0 一共是 3 个 0！',
        correctDemo: '50 × 40 = 2000。',
        misconceptionId: 'oral_mult_zero_count',
      },
    ],
    questionCount: 100,
  },
  {
    id: 'u2-4-kp2-written',
    unitId: 'u2-4-two-digit-mult',
    order: 2,
    title: '两位数乘两位数笔算（四色面积拆解）',
    subtitle: '先用个位乘、再用十位乘（第二层末尾对准十位，因为乘的是“几十”！），最后相加',
    storyTitle: '套书一共有多少本？',
    storyText:
      '每套百科全书有 14 本，学校图书馆买了 12 套，一共有多少本？列竖式时，第二层算出来的“14”为什么不能写在个位下面，要向左移一位写？',
    storyQuestion: '把 14 × 12 画成四色面积块，一眼看懂竖式第二层隐藏的那个“0”！',
    keyTakeaways: [
      '把 14 × 12 拆成 14 × 2 = 28（第一层）和 14 × 10 = 140（第二层），最后 28 + 140 = 168！',
      '【核心算理】：竖式第二层是用十位上的数字去乘，乘出来的是“多少个十”，所以末尾必须对准十位写（个位藏着隐形 0）！',
      '四色面积图（长×宽拆位）让任意两位数乘法一目了然：整十×整十 + 整十×个位 + 个位×整十 + 个位×个位！',
    ],
    guidedTasks: [
      {
        id: 'm2-vert-1',
        title: '任务 1：用四色面积图揭秘 14 × 12 竖式错位！',
        instruction: '一步步点击演示 14 × 12，观察绿色层（14×2=28）和蓝色层（14×10=140，末尾隐形 0）如何合起来等于 168！',
        hint: '依次点击 3 步按钮完成整道竖式。',
        preset: { unitId: 'u2-4-two-digit-mult', a: 14, b: 12 },
        completionTip: '彻底懂啦！第二层写 14 其实是 140（14 个十），所以必须对准十位！',
      },
      {
        id: 'm2-vert-2',
        title: '任务 2：挑战进位乘法（26 × 34）',
        instruction: '动手演示带进位的 26 × 34，看清四块面积与竖式两层如何精准对应！',
        hint: '点击步进按钮完成 26×4=104 和 26×30=780 相加得 884。',
        preset: { unitId: 'u2-4-two-digit-mult', a: 26, b: 34 },
        completionTip: '26 × 34 = 884！进位两位数乘法也完全拿捏！',
      },
    ],
    pitfalls: [
      {
        title: '小迷糊错题：14 × 12 第二层没左移，算成 28 + 14 = 42',
        wrongDemo: '把 14 × 1 = 14 直接对齐到个位，结果算出 42',
        whyWrong: '十位上的 1 代表 10，14 × 10 = 140，4 必须写在十位下面！',
        correctDemo: '28 + 140 = 168。',
        misconceptionId: 'two_digit_shift_error',
      },
    ],
    questionCount: 100,
  },
  {
    id: 'u2-4-kp3-word',
    unitId: 'u2-4-two-digit-mult',
    order: 3,
    title: '连乘、连除两步实际问题',
    subtitle: '找准中间问题（先算每箱/每天/每组多少），一步步理清数量关系',
    storyTitle: '超市卖保温杯',
    storyText:
      '超市一周卖出 5 箱保温杯，每箱装 12 个，每个卖 35 元。一共卖了多少钱？',
    storyQuestion: '既可以先算“一共卖了几个”，也可以先算“每箱卖多少钱”，两种方法算出来一样吗？',
    keyTakeaways: [
      '两步连乘问题可以有两种思路：① 先算总个数，再算总价；② 先算每箱总价，再算几箱总价！',
      '连除问题（如把总数先平均分成几队，每队再分成几组）既可以连除，也可以先乘总组数再除！',
    ],
    guidedTasks: [
      {
        id: 'm2-word-1',
        title: '任务 1：拆解 35 × 12 算每箱多少钱',
        instruction: '在四色面积教具里演示 35 × 12，算出每箱 12 个保温杯值多少钱！',
        hint: '步进完成 35 × 12 = 420。',
        preset: { unitId: 'u2-4-two-digit-mult', a: 35, b: 12 },
        completionTip: '每箱 420 元，5 箱就是 420 × 5 = 2100 元！',
      },
    ],
    pitfalls: [
      {
        title: '小迷糊错题：两步应用题漏算第二步',
        wrongDemo: '只算了 5 × 12 = 60 就直接作答，忘了乘单价 35 元',
        whyWrong: '60 是保温杯的“个数”，题目问的是“一共卖了多少元”！',
        correctDemo: '60 × 35 = 2100（元）。',
        misconceptionId: 'two_digit_shift_error',
      },
    ],
    questionCount: 100,
  },
];
