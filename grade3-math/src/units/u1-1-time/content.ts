import type { KnowledgePoint } from '../../types/curriculum';

export const U1_1_KNOWLEDGE_POINTS: KnowledgePoint[] = [
  {
    id: 'u1-1-kp1-seconds',
    unitId: 'u1-1-time',
    order: 1,
    title: '认识秒与 1 分 = 60 秒',
    subtitle: '秒针走 1 小格是 1 秒，走 1 圈（60 小格）时分针刚好走 1 小格',
    storyTitle: '百米短跑计时器',
    storyText:
      '学校运动会 50 米短跑比赛开始了！发令枪一响，飞飞像箭一样冲向终点，裁判老师按下秒表：9 秒！比“分钟”更短的时间单位“秒”藏在钟表的哪根针上呢？',
    storyQuestion: '秒针走 1 大格是多少秒？走完一整圈时，分针悄悄移动了多少？',
    keyTakeaways: [
      '钟面上最长、最细、走得最快的针是秒针。秒针走 1 小格是 1 秒，走 1 大格是 5 秒。',
      '秒针走 1 圈正好是 60 小格（60 秒），同时分针正好走 1 小格（1 分），所以 1 分 = 60 秒！',
      '计量很短的时间（眨眼、心跳、短跑、倒计时）常用“秒”作单位。',
    ],
    guidedTasks: [
      {
        id: 'time-task-1',
        title: '任务 1：看秒针走满 1 圈变 1 分',
        instruction: '点击「加速看秒针走 1 圈（60 秒）」按钮，亲眼观察秒针走 60 小格时分针往前跳 1 小格！',
        hint: '点击钟表下方的 60 秒演示按钮。',
        preset: { unitId: 'u1-1-time', mode: 'clock', startH: 8, startM: 10, note: '观察 1 分 = 60 秒' },
        completionTip: '亲眼看到了吧！秒针跑完 60 小格，分针刚好走 1 小格：1 分 = 60 秒！',
      },
      {
        id: 'time-task-2',
        title: '任务 2：拨动时间感受 1 大格',
        instruction: '点击「+5 秒（1 大格）」按钮至少 3 次，看看秒针走 3 大格是多少秒！',
        hint: '每走 1 大格增加 5 秒，走 3 大格是 15 秒。',
        preset: { unitId: 'u1-1-time', mode: 'clock', startH: 9, startM: 0, note: '认识 1 大格 = 5 秒' },
        completionTip: '太棒了！秒针走 1 大格是 5 秒，走 3 大格就是 3×5=15 秒！',
      },
    ],
    pitfalls: [
      {
        title: '小迷糊错题：把秒针走 1 大格当成 1 秒',
        wrongDemo: '秒针从数字 12 走到数字 3，错说走了 3 秒',
        whyWrong: '钟面上每相邻两个数字之间有 5 个小格，秒针走 1 大格是 5 秒！',
        correctDemo: '从 12 走到 3 走了 3 大格，3 × 5 = 15 秒。',
        misconceptionId: 'time_base100_trap',
      },
    ],
    questionCount: 100,
  },
  {
    id: 'u1-1-kp2-conversion',
    unitId: 'u1-1-time',
    order: 2,
    title: '时间单位换算与大小比较',
    subtitle: '牢记 60 进率：大化小乘 60，小化大想几个 60',
    storyTitle: '谁跑得更快？',
    storyText:
      '400 米长跑成绩出炉：小红用了 1 分 25 秒，小刚用了 95 秒。小刚觉得 95 比 125 小，自己赢了！他算对了吗？',
    storyQuestion: '1 分 25 秒换算成秒，到底是 125 秒还是 85 秒？',
    keyTakeaways: [
      '时间单位是 60 进率：1 时 = 60 分，1 分 = 60 秒！千万不能按 100 来换算！',
      '复名数化单名数：先把“几分”化成“几个 60 秒”，再加上零头秒（如 1 分 25 秒 = 60 + 25 = 85 秒）。',
      '比较时间长短时先统一单位；注意在赛跑中，用时越短跑得越快！',
    ],
    guidedTasks: [
      {
        id: 'time-conv-1',
        title: '任务 1：验证 1 分 25 秒 = 85 秒',
        instruction: '在时钟模式点击「+60 秒（1分）」再点 5 次「+5 秒」，看总秒数跳到 85 秒！',
        hint: '1 分是 60 秒，再加 25 秒就是 85 秒。',
        preset: { unitId: 'u1-1-time', mode: 'clock', startH: 10, startM: 0, note: '1分25秒=85秒' },
        completionTip: '破案了！小红用了 85 秒，小刚用了 95 秒，小红用时更短，小红更快！',
      },
    ],
    pitfalls: [
      {
        title: '小迷糊错题：1 分 30 秒 = 130 秒',
        wrongDemo: '直接把 1 和 30 拼在一起写成 130 秒',
        whyWrong: '把时间当成了 100 进率！1 分只有 60 秒，不是 100 秒。',
        correctDemo: '1 分 30 秒 = 60 秒 + 30 秒 = 90 秒。',
        misconceptionId: 'time_base100_trap',
      },
    ],
    questionCount: 100,
  },
  {
    id: 'u1-1-kp3-elapsed',
    unitId: 'u1-1-time',
    order: 3,
    title: '计算经过的时间与生活作息',
    subtitle: '用“数轴跳整点法”轻松攻克跨整点经过时间',
    storyTitle: '早上上学走了多久？',
    storyText:
      '乐乐每天早上 7:45 从家出发步行去学校，8:10 准时走进教室。乐乐从家到学校一共走了多少分钟？',
    storyQuestion: '从 7:45 到 8:10 跨过了 8:00 整点，怎么用时间数轴分段算最不容易错？',
    keyTakeaways: [
      '同小时内经过时间 = 结束分钟 - 开始分钟（如 8:15 到 8:50 经过 35 分钟）。',
      '跨整点经过时间用「分段跳整点法」：先算到整点差几分（7:45 → 8:00 是 15 分），再加上整点后的分钟（8:00 → 8:10 是 10 分），合起来 25 分！',
      '求结束时刻 = 开始时刻 + 经过时间（分钟满 60 向小时进 1）。',
    ],
    guidedTasks: [
      {
        id: 'time-elap-1',
        title: '任务 1：用时间数轴算 7:45 → 8:10',
        instruction: '在「经过时间数轴」中点击「演示分段跳整点」，观察 15 分 + 10 分 = 25 分！',
        hint: '点击时间数轴下方的演示按钮即可查看两段跳跃过程。',
        preset: { unitId: 'u1-1-time', mode: 'elapsed', startH: 7, startM: 45, endH: 8, endM: 10, note: '跨整点分段演示' },
        completionTip: '太清晰了！遇到跨整点，先凑整点再加零头，再也不会借位算错啦！',
      },
    ],
    pitfalls: [
      {
        title: '小迷糊错题：8:10 - 7:45 按十进制借位算成 65 分',
        wrongDemo: '竖式借 1 当 100，算出 110 - 45 = 65 分钟',
        whyWrong: '从小时借 1 只能当 60 分钟，不能当 100 分钟！',
        correctDemo: '7:45 → 8:00（15分）+ 8:00 → 8:10（10分）= 25 分钟。',
        misconceptionId: 'time_cross_hour_trap',
      },
    ],
    questionCount: 100,
  },
];
