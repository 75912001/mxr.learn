import type { KnowledgePoint } from '../../types/curriculum';

export const U2_3_KNOWLEDGE_POINTS: KnowledgePoint[] = [
  {
    id: 'u2-3-kp1-read',
    unitId: 'u2-3-tables',
    order: 1,
    title: '认识复式统计表与精准读数',
    subtitle: '把两张有相同项目的单式表合并，用“行列十字交叉法”快速读数',
    storyTitle: '两张表格怎么合二为一？',
    storyText:
      '班长分别统计了「男生最喜欢的兴趣班」和「女生最喜欢的兴趣班」，写了整整两张纸，对比起来特别麻烦！怎么把它们合并成一张更清楚的表格？',
    storyQuestion: '合并后的复式统计表左上角表头有几栏？怎样一秒找到“女生喜欢画画的人数”？',
    keyTakeaways: [
      '把两个或多个项目相同的单式统计表合并在一起，就成了「复式统计表」，更方便横向、纵向对比数据！',
      '复式统计表左上角表头通常分三栏：行名称（如性别）、列名称（如活动项目）和数据单位（如人数）。',
      '读数秘诀：「行列十字交叉法」——先找行、再找列，交叉的那个格子就是准确数据！',
    ],
    guidedTasks: [
      {
        id: 'tbl-task-1',
        title: '任务 1：把两张单式表一键合成复式统计表',
        instruction: '点击「一键合并成复式统计表！」，再点表内任意一个格子体验行列十字交叉高亮！',
        hint: '先点击合并按钮，再点任意数字格。',
        preset: { unitId: 'u2-3-tables', dataset: 'clubs', merged: false },
        completionTip: '看！合在一起后，男生女生每个项目的对比一目了然！',
      },
    ],
    pitfalls: [
      {
        title: '小迷糊错题：看错行或串列读数',
        wrongDemo: '题目问女生喜欢编程人数，却误读了男生那一行的数据',
        whyWrong: '没有先定位行名称和列名称，眼睛看串行了。',
        correctDemo: '左手按住“女生”行，右手按住“编程”列，交叉处绝不错！',
        misconceptionId: 'table_row_col_misread',
      },
    ],
    questionCount: 100,
  },
  {
    id: 'u2-3-kp2-analyze',
    unitId: 'u2-3-tables',
    order: 2,
    title: '复式统计表合计计算与对比分析',
    subtitle: '横向求总人数、纵向求单项合计，并能提出合理建议',
    storyTitle: '帮老师决定多开哪个社团',
    storyText:
      '合并好社团统计表后，教导主任想看看全班参加哪个项目总人数最多、男生比女生多几人，好决定下学期采购多少器材！',
    storyQuestion: '怎么通过行合计和列合计快速回答“总计多少人”“相差多少人”？',
    keyTakeaways: [
      '列合计 = 同一个项目里男生 + 女生人数；行合计 = 同一个群体参加所有项目的总人数。',
      '复式统计表的右下角「总计」，既等于所有行合计之和，也等于所有列合计之和（可用来双向验算！）。',
      '读懂数据不仅会算多少，还能根据最大/最小值给出合理采购或活动建议！',
    ],
    guidedTasks: [
      {
        id: 'tbl-task-2',
        title: '任务 1：调整人数看行合计与列合计联动',
        instruction: '在复式表中点击某个项目的「+」号增加 1 人，观察这一行合计、这一列合计和总计同步变化！',
        hint: '确保已合并成复式表，再点击任意数据旁的 + 按钮。',
        preset: { unitId: 'u2-3-tables', dataset: 'clubs', merged: true },
        completionTip: '行合计、列合计和右下角总计同步增加！你已经掌握双向验算秘密啦！',
      },
    ],
    pitfalls: [
      {
        title: '小迷糊错题：问“全班最喜欢哪项”只看了男生人数',
        wrongDemo: '看到男生喜欢足球最多，直接回答全班最喜欢足球',
        whyWrong: '求全班最喜欢哪项，必须把男生和女生人数加起来看「列合计」！',
        correctDemo: '先算每列合计（男+女），再找合计最大的那一项。',
        misconceptionId: 'table_row_col_misread',
      },
    ],
    questionCount: 100,
  },
];
