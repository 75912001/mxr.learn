import type { KnowledgePoint } from '../../types/curriculum';

export const U1_7_KNOWLEDGE_POINTS: KnowledgePoint[] = [
  {
    id: 'u1-7-kp1-concept',
    unitId: 'u1-7-perimeter',
    order: 1,
    title: '认识四边形与周长的含义',
    subtitle: '封闭图形一周的长度，就是它的周长',
    storyTitle: '小蚂蚁绕树叶爬一圈',
    storyText:
      '小蚂蚁决定绕着长方形花坛的边线跑一圈锻炼身体。它从角落出发，紧贴四条边正好跑回起点，跑过的总路程叫什么呢？',
    storyQuestion: '只有封闭图形才有周长吗？把四条边拉直展开，一共是多长？',
    keyTakeaways: [
      '长方形有 4 条直边（对边相等）和 4 个直角；正方形 4 条边都相等，也有 4 个直角。',
      '「封闭图形一周的长度」叫做它的周长！有缺口（不封闭）的图形没有周长。',
      '周长是长度，单位用厘米、分米、米等长度单位！',
    ],
    guidedTasks: [
      {
        id: 'peri-task-1',
        title: '任务 1：让小蚂蚁爬一圈展开周长彩带',
        instruction: '点击「让小蚂蚁绕边爬一圈！」按钮，观察 4 条边依次展开成一条总线段！',
        hint: '点击演示按钮看小蚂蚁走完 4 条边。',
        preset: { unitId: 'u1-7-perimeter', mode: 'rect', width: 6, height: 4 },
        completionTip: '原来周长就是把封闭图形外圈四条边首尾拉直的总长度！',
      },
    ],
    pitfalls: [
      {
        title: '小迷糊错题：把图形里面的线也算进周长',
        wrongDemo: '算拼接图形周长时把中间分隔线也加了进去',
        whyWrong: '周长只算图形最外面的“一周”，里面藏着的线不算！',
        correctDemo: '用笔沿着最外圈描一遍，只加描到的外边长度。',
        misconceptionId: 'perimeter_join_trap',
      },
    ],
    questionCount: 100,
  },
  {
    id: 'u1-7-kp2-formula',
    unitId: 'u1-7-perimeter',
    order: 2,
    title: '长方形和正方形周长计算',
    subtitle: '长方形周长 = (长 + 宽) × 2；正方形周长 = 边长 × 4',
    storyTitle: '给班集体照片做木相框',
    storyText:
      '班级合照长 7 分米、宽 5 分米，手工课要给它四周镶一圈彩带。小刚说只要 7+5=12 分米彩带，够吗？',
    storyQuestion: '7 + 5 只是几条边？要围满一圈为什么必须再乘 2？',
    keyTakeaways: [
      '长方形周长 = （长 + 宽）× 2（因为有 2 条长和 2 条宽，千万别忘乘 2！）。',
      '正方形周长 = 边长 × 4；已知正方形周长求边长：边长 = 周长 ÷ 4！',
      '已知长方形周长和长，求宽：宽 = 周长 ÷ 2 - 长！',
    ],
    guidedTasks: [
      {
        id: 'peri-task-2',
        title: '任务 1：拖动长和宽验证 (7+5)×2 = 24',
        instruction: '把长调到 7、宽调到 5，点击小蚂蚁爬一圈，验证长方形周长 = (7+5)×2 = 24！',
        hint: '调整长和宽滑块并点击爬一圈演示。',
        preset: { unitId: 'u1-7-perimeter', mode: 'rect', width: 7, height: 5 },
        completionTip: '两组（长+宽）合起来正好 24，再也不会忘记乘 2 啦！',
      },
    ],
    pitfalls: [
      {
        title: '小迷糊错题：长方形周长 = 长 + 宽',
        wrongDemo: '长 8 米宽 4 米，周长算成 8 + 4 = 12 米',
        whyWrong: '只算了两条边（半圈）！还有另外一条长和一条宽没算！',
        correctDemo: '(8 + 4) × 2 = 24 米。',
        misconceptionId: 'perimeter_forgot_double',
      },
    ],
    questionCount: 100,
  },
  {
    id: 'u1-7-kp3-variant',
    unitId: 'u1-7-perimeter',
    order: 3,
    title: '靠墙围篱笆与图形拼剪周长变化',
    subtitle: '靠墙少围 1 条边（长边靠墙最省篱笆）；两个图形相拼少掉 2 条重合边',
    storyTitle: '靠着院墙围菜园',
    storyText:
      '奶奶想用篱笆靠着一面院墙围一个长 8 米、宽 5 米的长方形菜园。怎样围用的篱笆最少？至少需要多少米篱笆？',
    storyQuestion: '长边靠墙还是短边靠墙更省篱笆？两个正方形拼在一起后周长变短了多少？',
    keyTakeaways: [
      '一面靠墙围长方形篱笆，只需要围 3 条边！让「长边靠墙」最省篱笆：最少 = 长 + 宽 × 2！',
      '两个完全一样的正方形拼成一个长方形，中间贴在一起的 2 条边藏到里面去了，所以新周长 = 原来周长和 - 2 × 重合边！',
      '在一个长方形里剪出最大的正方形：这个最大正方形的边长 = 原来长方形的「宽」！',
    ],
    guidedTasks: [
      {
        id: 'peri-task-3',
        title: '任务 1：体验“长边靠墙围篱笆”',
        instruction: '切换到「靠墙围篱笆」模式，观察墙那一面无需篱笆，算出长 8 宽 5 最少需要几米！',
        hint: '切换到靠墙模式查看 3 条亮色篱笆边。',
        preset: { unitId: 'u1-7-perimeter', mode: 'wall', width: 8, height: 5 },
        completionTip: '8 + 5 + 5 = 18 米！靠墙借用长边最省篱笆！',
      },
    ],
    pitfalls: [
      {
        title: '小迷糊错题：两个边长 4cm 正方形拼一起，周长写成 16+16=32cm',
        wrongDemo: '直接把两个正方形原来的周长相加',
        whyWrong: '拼在一起后，中间有 2 条 4cm 的边重合藏在里面，不再是外圈了！',
        correctDemo: '新长方形长 8cm 宽 4cm，周长 = (8+4)×2 = 24cm（正好少了 2×4=8cm）。',
        misconceptionId: 'perimeter_join_trap',
      },
    ],
    questionCount: 100,
  },
];
