import type { KnowledgePoint } from '../../types/curriculum';

export const U2_1_KNOWLEDGE_POINTS: KnowledgePoint[] = [
  {
    id: 'u2-1-kp1-eight-dirs',
    unitId: 'u2-1-directions',
    order: 1,
    title: '认识东、南、西、北与八个方向',
    subtitle: '地图通常按“上北下南、左西右东”绘制，东西相对、南北相对',
    storyTitle: '校园小导游辨方向',
    storyText:
      '新同学朵朵来到校园中央的大操场，想找东北角的科技楼和西南角的美术室。看着地图上的八个方向，怎么一眼认准不迷路呢？',
    storyQuestion: '面向太阳升起的东方，你的后面、左面和右面分别是什么方向？',
    keyTakeaways: [
      '地图方向规则：「上北、下南、左西、右东」。',
      '四个基本方向按顺时针排：东 → 南 → 西 → 北。',
      '四个斜方向夹在中间：东与北之间是东北，东与南之间是东南，西与北之间是西北，西与南之间是西南。',
      '相对方向两两成对：东↔西、南↔北、东北↔西南、东南↔西北！',
    ],
    guidedTasks: [
      {
        id: 'dir-task-1',
        title: '任务 1：站在操场找东北角的科技楼',
        instruction: '在校园地图中保持罗盘在「操场」，点击「科技楼」查看方向箭头和相对方向！',
        hint: '直接点击右上角的科技楼卡片。',
        preset: { unitId: 'u2-1-directions', centerId: 'playground', targetId: 'tech' },
        completionTip: '太棒了！科技楼在操场的东北方向（既偏东又偏北）！',
      },
    ],
    pitfalls: [
      {
        title: '小迷糊错题：把东北的对面说成西北',
        wrongDemo: '以为东北的相反方向是西北',
        whyWrong: '东的反面是西、北的反面是南，两个字都要反过来！',
        correctDemo: '东北 ↔ 西南；东南 ↔ 西北！',
        misconceptionId: 'direction_reference_swap',
      },
    ],
    questionCount: 100,
  },
  {
    id: 'u2-1-kp2-relative-route',
    unitId: 'u2-1-directions',
    order: 2,
    title: '找准观测点（A 在 B 的哪面）与路线图',
    subtitle: '问“A 在 B 的什么方向”，就把罗盘放到 B 身上往 A 看！',
    storyTitle: '为什么两人说得刚好相反？',
    storyText:
      '操场西面是图书馆。乐乐说：“图书馆在操场的西面！”朵朵却说：“操场在图书馆的东面！”为什么两人都对呢？',
    storyQuestion: '当观测点（站在哪儿）从操场换到图书馆，方向会发生什么神奇变化？',
    keyTakeaways: [
      '超级防错金句：「在谁的什么方向，就把十字罗盘放到谁的身上！」',
      '位置具有相对性：A 在 B 的东面，反过来 B 就在 A 的西面；A 在 B 的西北面，B 就在 A 的东南面！',
      '描述行走路线要说清两要素：「向什么方向」走，走到「哪个地点」。',
    ],
    guidedTasks: [
      {
        id: 'dir-task-2',
        title: '任务 1：把罗盘移到图书馆再看操场！',
        instruction: '先点击「把罗盘移到这里」将观测中心切换到「图书馆」，再点「操场」，见证方向反转！',
        hint: '把观测中心换成图书馆，再点目标操场。',
        preset: { unitId: 'u2-1-directions', centerId: 'library', targetId: 'playground' },
        completionTip: '看清了吧！站在图书馆看，操场变成了它的东面！找准观测点就永不出错！',
      },
    ],
    pitfalls: [
      {
        title: '小迷糊错题：问“食堂在教学楼的哪面”却站在食堂看',
        wrongDemo: '把观测中心放在了句首的“食堂”上，方向刚好答反',
        whyWrong: '“在教学楼的哪面”说明观测点是“教学楼”，应该把十字坐标画在教学楼上！',
        correctDemo: '站在教学楼往食堂看，食堂在教学楼的东南方向。',
        misconceptionId: 'direction_reference_swap',
      },
    ],
    questionCount: 100,
  },
];
