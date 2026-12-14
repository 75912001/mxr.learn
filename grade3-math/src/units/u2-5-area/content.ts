import type { KnowledgePoint } from '../../types/curriculum';

export const U2_5_KNOWLEDGE_POINTS: KnowledgePoint[] = [
  {
    id: 'u2-5-kp1-concept-units',
    unitId: 'u2-5-area',
    order: 1,
    title: '面积的含义与面积单位（cm² / dm² / m²）',
    subtitle: '物体表面或封闭图形的大小就是面积；区别于周长的一圈线，面积是一大片！',
    storyTitle: '擦黑板比赛公平吗？',
    storyText:
      '小刚擦黑板，乐乐擦课桌面，乐乐一眨眼就擦完了。大家都说黑板“面”比课桌“面”大得多！数学上怎么准确测量一个“面”有多大？',
    storyQuestion: '指甲盖、手掌心、教室地板砖，分别用哪个面积单位来量最合适？',
    keyTakeaways: [
      '物体表面或封闭图形的「大小」，就是它们的面积（周长是外圈线条，面积是里面一片！）。',
      '三大常用面积单位：边长 1 厘米的正方形面积是 1 平方厘米（约指甲盖大）；边长 1 分米是 1 平方分米（约手掌大）；边长 1 米是 1 平方米（约 4 张课桌拼一起大）。',
    ],
    guidedTasks: [
      {
        id: 'area-task-1',
        title: '任务 1：用 1 平方厘米小方砖铺满图形',
        instruction: '点击「铺满 1 平方厘米小方砖！」按钮，数一数每行铺几块、一共铺了几行！',
        hint: '点击铺砖按钮看一行一行填满。',
        preset: { unitId: 'u2-5-area', mode: 'tiles', width: 5, height: 3 },
        completionTip: '每行铺 5 块、铺了 3 行，一共 5 × 3 = 15 平方厘米！',
      },
    ],
    pitfalls: [
      {
        title: '小迷糊错题：教室面积是 50 平方厘米',
        wrongDemo: '选面积单位时不联系生活参照物，把平方米选成平方厘米',
        whyWrong: '50 平方厘米才大约一个手掌大，教室地面要用平方米！',
        correctDemo: '教室面积约 50 平方米；数学书封面约 5 平方分米；邮票约 6 平方厘米。',
        misconceptionId: 'area_perimeter_confusion',
      },
    ],
    questionCount: 100,
  },
  {
    id: 'u2-5-kp2-rect-area',
    unitId: 'u2-5-area',
    order: 2,
    title: '长方形、正方形面积公式与周长辨析',
    subtitle: '长方形面积 = 长 × 宽；正方形面积 = 边长 × 边长；周长相等面积不一定相等！',
    storyTitle: '同样 16 米篱笆，谁围的菜地更大？',
    storyText:
      '乐乐和朵朵各有 16 米长的篱笆。乐乐围了一个长 7 米宽 1 米的长方形，朵朵围了一个边长 4 米的正方形。两人周长都是 16 米，菜地面积一样大吗？',
    storyQuestion: '周长都是 16 米，为什么 4×4 的面积比 7×1 大出一倍还多？',
    keyTakeaways: [
      '长方形面积 = 长 × 宽；正方形面积 = 边长 × 边长！',
      '【周长 vs 面积核心辨析】：周长相等的两个长方形，面积不一定相等！形状越接近正方形，面积越大！',
      '读题看清问周长还是面积：围篱笆/镶金边求周长，铺地砖/种草坪/配玻璃求面积！',
    ],
    guidedTasks: [
      {
        id: 'area-task-2',
        title: '任务 1：验证周长都是 16 米，面积差多大！',
        instruction: '切换到「周长 vs 面积大对比」，点击对比不同长宽，观察周长都是 16 米时面积的变化！',
        hint: '切换到周长对比模式并点击一个对比形状。',
        preset: { unitId: 'u2-5-area', mode: 'compare', width: 4, height: 4 },
        completionTip: '7×1 只有 7 平方米，4×4 却有 16 平方米！周长相同，越方面积越大！',
      },
    ],
    pitfalls: [
      {
        title: '小迷糊错题：把边长 4 米正方形的周长和面积说成“一样大”',
        wrongDemo: '认为 4×4=16 米和 4×4=16 平方米相等',
        whyWrong: '一个是长度单位“米”，一个是面积单位“平方米”，不同类单位无法比较大小！',
        correctDemo: '周长是 16 米，面积是 16 平方米，只是数字相同，表示的意义完全不同！',
        misconceptionId: 'area_perimeter_confusion',
      },
    ],
    questionCount: 100,
  },
  {
    id: 'u2-5-kp3-conversion',
    unitId: 'u2-5-area',
    order: 3,
    title: '面积单位进率（100）与铺砖问题',
    subtitle: '1 平方米 = 100 平方分米，1 平方分米 = 100 平方厘米！',
    storyTitle: '为什么 1 平方分米不是 10 平方厘米？',
    storyText:
      '小刚觉得 1 分米 = 10 厘米，所以 1 平方分米肯定等于 10 平方厘米！真的是这样吗？来百格方砖图里亲手数一数！',
    storyQuestion: '边长 1 分米（10 厘米）的大正方形里，一共能摆下多少块 1 平方厘米小方砖？',
    keyTakeaways: [
      '边长 1 分米 = 10 厘米，所以每行能摆 10 块 1cm² 小砖，一共摆 10 行：10 × 10 = 100 平方厘米！',
      '记住面积单位进率是 100：1 平方米 = 100 平方分米，1 平方分米 = 100 平方厘米！',
      '铺地砖块数公式：「客厅总面积 ÷ 每块地砖面积 = 需要块数」（别忘了先统一单位！）。',
    ],
    guidedTasks: [
      {
        id: 'area-task-3',
        title: '任务 1：在百格图里数出 1 dm² = 100 cm²',
        instruction: '切换到「1平方分米=100平方厘米百格图」，观察 10 行 × 10 列 = 100 块小方砖！',
        hint: '切换到百格进率图点击验证。',
        preset: { unitId: 'u2-5-area', mode: 'units', width: 10, height: 10 },
        completionTip: '10 行 × 10 列 = 100 格！相邻面积单位进率 100 牢牢记住啦！',
      },
    ],
    pitfalls: [
      {
        title: '小迷糊错题：3 平方米 = 30 平方分米',
        wrongDemo: '套用长度进率 10，少写了一个 0',
        whyWrong: '相邻面积单位的进率是 100（10×10），大化小要添 2 个 0！',
        correctDemo: '3 平方米 = 300 平方分米。',
        misconceptionId: 'area_unit_rate_10',
      },
    ],
    questionCount: 100,
  },
];
