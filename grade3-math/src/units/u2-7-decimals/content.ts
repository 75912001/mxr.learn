import type { KnowledgePoint } from '../../types/curriculum';

export const U2_7_KNOWLEDGE_POINTS: KnowledgePoint[] = [
  {
    id: 'u2-7-kp1-meaning',
    unitId: 'u2-7-decimals',
    order: 1,
    title: '认识小数与元角分 / 米分米换算',
    subtitle: '小数点左边是整数（元/米），小数点右边第一位是十分位（角/分米）',
    storyTitle: '超市价签上的小圆点',
    storyText:
      '超市里一支中性笔标价「3.5 元」，乐乐的身高是「1.3 米」。数字中间这个圆圆的小点叫什么？它左边和右边分别代表什么意思？',
    storyQuestion: '3.5 元是几元几角？0.7 米和 7 分米、7/10 米之间是什么关系？',
    keyTakeaways: [
      '像 3.5、0.7、1.25 这样的数叫做「小数」，中间的小圆点叫「小数点」。',
      '读小数规则：小数点左边按整数读，小数点读作“点”，小数点右边要【像读电话号码一样一位一位读】（如 12.45 读作“十二点四五”，不读十二点四十五！）。',
      '换算金桥梁：1 角 = 1/10 元 = 0.1 元；1 分米 = 1/10 米 = 0.1 米！',
    ],
    guidedTasks: [
      {
        id: 'dec-task-1',
        title: '任务 1：拖动小数米尺认识 0.7 米 = 7 分米',
        instruction: '在小数米尺实验室中把滑块拖到 0.7 米（7 分米），观察小数、分数与元角分三合一对照！',
        hint: '把滑块滑到 0.7。',
        preset: { unitId: 'u2-7-decimals', mode: 'ruler', valA: 0.7 },
        completionTip: '7 分米 = 7/10 米 = 0.7 米！小数和分数其实是好兄弟！',
      },
    ],
    pitfalls: [
      {
        title: '小迷糊错题：把 12.35 读作“十二点三十五”',
        wrongDemo: '小数点后面的部分也按几十几来读',
        whyWrong: '小数部分必须一位一位依次读出数字！',
        correctDemo: '12.35 读作：十二点三五。',
        misconceptionId: 'decimal_length_trap',
      },
    ],
    questionCount: 100,
  },
  {
    id: 'u2-7-kp2-compare',
    unitId: 'u2-7-decimals',
    order: 2,
    title: '一位、两位小数的大小比较',
    subtitle: '从高位往低位逐位比：先比整数，再比十分位（角），绝不是位数越多越大！',
    storyTitle: '跳远比赛谁跳得最远？',
    storyText:
      '立定跳远比赛：小明跳了 1.6 米，小刚跳了 1.45 米。小刚看着数字说：“45 比 6 大，所以我比小明跳得远！”对吗？',
    storyQuestion: '把 1.6 和 1.45 放到同一条数轴上（或看成 1 元 6 角 vs 1 元 4 角 5 分），谁更大？',
    keyTakeaways: [
      '比较小数大小要【从左往右一位一位比】：先比整数部分；整数相同再比小数点后第一位（十分位）；还相同再比第二位！',
      '防错绝招：「小数位数多不一定大」！例如 0.6（6角） > 0.45（4角5分）！',
    ],
    guidedTasks: [
      {
        id: 'dec-cmp-1',
        title: '任务 1：在数轴上破解 1.6 vs 1.45 谁更大',
        instruction: '切换到「数轴比大小」，点击「经典陷阱：1.6 vs 1.45」，亲眼看 1.6 在 1.45 右边！',
        hint: '切换到比大小模式查看数轴位置和元角分对照。',
        preset: { unitId: 'u2-7-decimals', mode: 'compare', valA: 1.6, valB: 1.45 },
        completionTip: '1 元 6 角当然大于 1 元 4 角 5 分！以后比小数再也不会被位数骗啦！',
      },
    ],
    pitfalls: [
      {
        title: '小迷糊错题：看到 45 > 6 就写 0.45 > 0.6',
        wrongDemo: '直接拿小数部分当整数比大小',
        whyWrong: '0.6 的十分位是 6（相当于 0.60），0.45 的十分位只有 4！',
        correctDemo: '0.6 > 0.45（6 角 > 4 角 5 分）。',
        misconceptionId: 'decimal_length_trap',
      },
    ],
    questionCount: 100,
  },
  {
    id: 'u2-7-kp3-add-sub',
    unitId: 'u2-7-decimals',
    order: 3,
    title: '小数点对齐的简单小数加减法',
    subtitle: '列竖式先把小数点对齐（元对元、角对角）；整数减小数先补“.0”！',
    storyTitle: '买文具找零钱',
    storyText:
      '乐乐带了 5 元钱，买了一块 2.3 元的卡通橡皮，还剩多少元？如果把 5 和 3 对齐相减，闹出什么大笑话？',
    storyQuestion: '5 - 2.3 怎么把整数 5 变身成 5.0 再对齐小数点来算？',
    keyTakeaways: [
      '小数加减法第一铁律：【先把小数点上下对齐】，这样就能保证元对元、角对角（相同数位对齐）！',
      '遇到整数加减小数（如 5 - 2.3），先给整数末尾添上小数点和 0 变成 5.0，再按退位减法算：5.0 - 2.3 = 2.7！',
      '算完别忘给得数点上小数点！',
    ],
    guidedTasks: [
      {
        id: 'dec-calc-1',
        title: '任务 1：用红线对齐小数点算 5 - 2.3',
        instruction: '切换到「小数点对齐竖式」，点击「演示补 .0 并计算」，观察 5.0 - 2.3 = 2.7！',
        hint: '点击演示按钮看红色小数点对齐线和退位过程。',
        preset: { unitId: 'u2-7-decimals', mode: 'calc', valA: 5, valB: 2.3, op: '-' },
        completionTip: '5 元变 5.0 元，50 角 - 23 角 = 27 角 = 2.7 元！清晰又准确！',
      },
    ],
    pitfalls: [
      {
        title: '小迷糊错题：5 + 1.4 = 1.9',
        wrongDemo: '末位对齐把整数 5 写在了十分位 4 的下面，算成 1.9',
        whyWrong: '5 是 5 元（个位），1.4 的 4 是 4 角（十分位），不能把元和角加在一起！',
        correctDemo: '小数点对齐：5.0 + 1.4 = 6.4！',
        misconceptionId: 'decimal_dot_misalign',
      },
    ],
    questionCount: 100,
  },
];
