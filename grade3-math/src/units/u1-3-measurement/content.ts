import type { KnowledgePoint } from '../../types/curriculum';

export const U1_3_KNOWLEDGE_POINTS: KnowledgePoint[] = [
  {
    id: 'u1-3-kp1-mm-dm',
    unitId: 'u1-3-measurement',
    order: 1,
    title: '认识毫米、分米与非 0 刻度测量',
    subtitle: '1 厘米 = 10 毫米，1 分米 = 10 厘米；断尺测量牢记“终点减起点”',
    storyTitle: '断了头的直尺怎么量铅笔？',
    storyText:
      '乐乐的直尺不小心摔断了，0 刻度不见了！他把一枚回形针的左端对齐 2 厘米刻度，右端指在 5 厘米 4 毫米处。这枚回形针到底有多长？',
    storyQuestion: '比 1 厘米还小的刻度叫什么？从 2 厘米量到 5 厘米 4 毫米，真实长度是多少？',
    keyTakeaways: [
      '直尺上 1 厘米中间有 10 个小格，每 1 小格是 1 毫米（mm），所以 1 厘米 = 10 毫米。',
      '10 厘米合起来是 1 分米（dm），10 分米合起来是 1 米（m）：相邻长度单位进率都是 10！',
      '非 0 刻度测量公式：物体实际长度 = 终点刻度 - 起点刻度！',
    ],
    guidedTasks: [
      {
        id: 'meas-ruler-1',
        title: '任务 1：用断尺量铅笔（从 2 cm 起量）',
        instruction: '在直尺实验室中拖动「起点刻度」到 2 厘米，点击「查看终点减起点公式」，验证真实长度！',
        hint: '把起点滑块调到 2 cm，再点击验证按钮。',
        preset: { unitId: 'u1-3-measurement', mode: 'ruler', startCm: 2, lengthMm: 34, note: '非 0 刻度测量' },
        completionTip: '看清了吧！5 厘米 4 毫米 - 2 厘米 = 3 厘米 4 毫米 = 34 毫米！',
      },
    ],
    pitfalls: [
      {
        title: '小迷糊错题：从 2 厘米量到 6 厘米写成 6 厘米',
        wrongDemo: '直接读右端对齐的数字 6 厘米',
        whyWrong: '左端不是从 0 开始的，多算了前面空着的 2 厘米！',
        correctDemo: '6 厘米 - 2 厘米 = 4 厘米 = 40 毫米。',
        misconceptionId: 'ruler_nonzero_start',
      },
    ],
    questionCount: 100,
  },
  {
    id: 'u1-3-kp2-km',
    unitId: 'u1-3-measurement',
    order: 2,
    title: '认识千米与长度单位综合换算',
    subtitle: '1 千米（公里）= 1000 米，400 米标准跑道跑 2 圈半就是 1 千米',
    storyTitle: '去外婆家有多远？',
    storyText:
      '周末爸爸开车带全家去外婆家，导航显示全程 15 千米。测量城市之间或很长的路程时，为什么不用“米”而用“千米”呢？',
    storyQuestion: '1 千米等于多少米？如果操场一圈是 200 米，跑几圈正好是 1 千米？',
    keyTakeaways: [
      '计量较长路程通常用「千米（km）」（也叫公里）作单位：1 千米 = 1000 米。',
      '换算口诀：千米化米末尾添 3 个 0，米化千米末尾去 3 个 0！',
      '记住长度单位大家族：1 千米 = 1000 米，1 米 = 10 分米 = 100 厘米 = 1000 毫米。',
    ],
    guidedTasks: [
      {
        id: 'meas-km-1',
        title: '任务 1：拖动直尺体验厘米与毫米换算',
        instruction: '把物体长度调到正好 50 毫米（5 厘米），观察 1 厘米 = 10 毫米的刻度对齐！',
        hint: '滑动长度滑块到 50 毫米。',
        preset: { unitId: 'u1-3-measurement', mode: 'ruler', startCm: 0, lengthMm: 50, note: '50 毫米 = 5 厘米' },
        completionTip: '5 厘米正好是 50 毫米！长度单位楼梯你已经记牢啦！',
      },
    ],
    pitfalls: [
      {
        title: '小迷糊错题：3 千米 50 米 = 350 米',
        wrongDemo: '把 3 千米当成 300 米，算出 350 米',
        whyWrong: '1 千米 = 1000 米，所以 3 千米是 3000 米！',
        correctDemo: '3 千米 50 米 = 3000 米 + 50 米 = 3050 米。',
        misconceptionId: 'unit_rate_confusion',
      },
    ],
    questionCount: 100,
  },
  {
    id: 'u1-3-kp3-ton',
    unitId: 'u1-3-measurement',
    order: 3,
    title: '认识吨（1 吨 = 1000 千克）与合理配载',
    subtitle: '计量大宗或很重的物品用“吨”作单位，1 吨 = 1000 千克',
    storyTitle: '小货车能一次运完吗？',
    storyText:
      '农场丰收啦！一头小牛重 250 千克，一袋大米重 100 千克。一辆载重 1 吨的小货车，最多能装下多少千克货物？',
    storyQuestion: '1 吨到底有多重？往地磅秤上搬运货物凑满 1 吨试试看！',
    keyTakeaways: [
      '计量较重或大宗物品（大象、卡车载重、粮食）通常用「吨（t）」作单位。',
      '1 吨 = 1000 千克（kg），1 千克 = 1000 克（g）。',
      '解决“派车方案”问题时，按大车从多到少有序列表，找刚好装满不超载的最佳方案！',
    ],
    guidedTasks: [
      {
        id: 'meas-ton-1',
        title: '任务 1：往地磅秤上凑出整整 1 吨（1000 kg）',
        instruction: '切换到「1 吨地磅秤」，点击添加大米、小牛或摩托车，让总重量刚好达到 1000 千克（1 吨）！',
        hint: '例如点 4 头 250kg 小牛，或 2 头小牛 + 5 袋 100kg 大米 = 1000kg！',
        preset: { unitId: 'u1-3-measurement', mode: 'scale', targetKg: 1000, note: '凑满 1 吨' },
        completionTip: '正好 1000 千克 = 1 吨！现在你对“1 吨有多重”有真实手感啦！',
      },
    ],
    pitfalls: [
      {
        title: '小迷糊错题：2 吨 60 千克 = 260 千克',
        wrongDemo: '误以为 1 吨 = 100 千克，算出 260 千克',
        whyWrong: '1 吨 = 1000 千克，2 吨是 2000 千克！',
        correctDemo: '2 吨 60 千克 = 2000 + 60 = 2060 千克。',
        misconceptionId: 'unit_rate_confusion',
      },
    ],
    questionCount: 100,
  },
];
