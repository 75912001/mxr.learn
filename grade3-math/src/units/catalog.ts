import type { UnitDefinition } from '../types/curriculum';
import { U1_1_KNOWLEDGE_POINTS } from './u1-1-time/content';
import { registerUnit11QuestionPools } from './u1-1-time/questions';
import { U1_2_KNOWLEDGE_POINTS } from './u1-2-add-sub-1/content';
import { registerUnit12QuestionPools } from './u1-2-add-sub-1/questions';
import { U1_3_KNOWLEDGE_POINTS } from './u1-3-measurement/content';
import { registerUnit13QuestionPools } from './u1-3-measurement/questions';
import { U1_4_KNOWLEDGE_POINTS } from './u1-4-add-sub/content';
import { registerUnit14QuestionPools } from './u1-4-add-sub/questions';
import { U1_5_KNOWLEDGE_POINTS } from './u1-5-multiples/content';
import { registerUnit15QuestionPools } from './u1-5-multiples/questions';
import { U1_6_KNOWLEDGE_POINTS } from './u1-6-multi-by-one/content';
import { registerUnit16QuestionPools } from './u1-6-multi-by-one/questions';
import { U1_7_KNOWLEDGE_POINTS } from './u1-7-perimeter/content';
import { registerUnit17QuestionPools } from './u1-7-perimeter/questions';
import { U1_8_KNOWLEDGE_POINTS } from './u1-8-fractions/content';
import { registerUnit18QuestionPools } from './u1-8-fractions/questions';

import { U2_1_KNOWLEDGE_POINTS } from './u2-1-directions/content';
import { registerUnit21QuestionPools } from './u2-1-directions/questions';
import { U2_2_KNOWLEDGE_POINTS } from './u2-2-division/content';
import { registerUnit22QuestionPools } from './u2-2-division/questions';
import { U2_3_KNOWLEDGE_POINTS } from './u2-3-tables/content';
import { registerUnit23QuestionPools } from './u2-3-tables/questions';
import { U2_4_KNOWLEDGE_POINTS } from './u2-4-two-digit-mult/content';
import { registerUnit24QuestionPools } from './u2-4-two-digit-mult/questions';
import { U2_5_KNOWLEDGE_POINTS } from './u2-5-area/content';
import { registerUnit25QuestionPools } from './u2-5-area/questions';
import { U2_6_KNOWLEDGE_POINTS } from './u2-6-calendar/content';
import { registerUnit26QuestionPools } from './u2-6-calendar/questions';
import { U2_7_KNOWLEDGE_POINTS } from './u2-7-decimals/content';
import { registerUnit27QuestionPools } from './u2-7-decimals/questions';
import { U2_8_KNOWLEDGE_POINTS } from './u2-8-combinatorics/content';
import { registerUnit28QuestionPools } from './u2-8-combinatorics/questions';

export function initAllQuestionPools() {
  registerUnit11QuestionPools();
  registerUnit12QuestionPools();
  registerUnit13QuestionPools();
  registerUnit14QuestionPools();
  registerUnit15QuestionPools();
  registerUnit16QuestionPools();
  registerUnit17QuestionPools();
  registerUnit18QuestionPools();

  registerUnit21QuestionPools();
  registerUnit22QuestionPools();
  registerUnit23QuestionPools();
  registerUnit24QuestionPools();
  registerUnit25QuestionPools();
  registerUnit26QuestionPools();
  registerUnit27QuestionPools();
  registerUnit28QuestionPools();
}

export const GRADE3_UNITS: UnitDefinition[] = [
  // ================= 三年级上册 (8 单元) =================
  {
    id: 'u1-1-time',
    term: 'grade3-up',
    order: 1,
    title: '时、分、秒',
    shortTitle: '时分秒',
    description: '互动三针钟表看懂 1分=60秒，时间数轴分段跳整点轻松算经过时间',
    color: 'from-sky-400 to-blue-500',
    icon: '⏱️',
    status: 'ready',
    previewTopics: ['秒分联动钟表', '1分=60秒换算', '跨整点时间数轴'],
    knowledgePoints: U1_1_KNOWLEDGE_POINTS,
  },
  {
    id: 'u1-2-add-sub-1',
    term: 'grade3-up',
    order: 2,
    title: '万以内的加法和减法（一）',
    shortTitle: '口算与估算',
    description: '两步拆数口算板、几百几十加减与估大估小天平判断“够不够”',
    color: 'from-emerald-400 to-teal-500',
    icon: '🧮',
    status: 'ready',
    previewTopics: ['拆数口算板', '几百几十加减', '估大估小策略'],
    knowledgePoints: U1_2_KNOWLEDGE_POINTS,
  },
  {
    id: 'u1-3-measurement',
    term: 'grade3-up',
    order: 3,
    title: '测量（毫米、分米、千米、吨）',
    shortTitle: '长度与质量',
    description: '放大镜互动断尺量毫米分米，1 吨地磅秤亲手凑满 1000 千克',
    color: 'from-violet-400 to-purple-500',
    icon: '📏',
    status: 'ready',
    previewTopics: ['断尺放大镜', '千米综合换算', '1吨地磅秤'],
    knowledgePoints: U1_3_KNOWLEDGE_POINTS,
  },
  {
    id: 'u1-4-add-sub',
    term: 'grade3-up',
    order: 4,
    title: '万以内的加法和减法（二）',
    shortTitle: '三位数进退位',
    description: '十进制积木与同步竖式彻底看懂“满十进一”与“隔位退位 0 变 9”',
    color: 'from-amber-400 to-orange-500',
    icon: '🧱',
    status: 'ready',
    previewTopics: ['连续进位加', '隔位退位 0 变 9', '验算与生活应用'],
    knowledgePoints: U1_4_KNOWLEDGE_POINTS,
  },
  {
    id: 'u1-5-multiples',
    term: 'grade3-up',
    order: 5,
    title: '倍的认识',
    shortTitle: '倍的认识',
    description: '按 1 份大小圈一圈建立“几个几”直觉，彻底分清求几倍与几倍是多少',
    color: 'from-pink-400 to-rose-500',
    icon: '🎈',
    status: 'ready',
    previewTopics: ['圈一圈数几倍', '求几倍(除)', '求几倍是多少(乘)'],
    knowledgePoints: U1_5_KNOWLEDGE_POINTS,
  },
  {
    id: 'u1-6-multi-by-one',
    term: 'grade3-up',
    order: 6,
    title: '多位数乘一位数',
    shortTitle: '多位数乘一位',
    description: '位值拆解算理图同步竖式乘法，攻克连续进位与因数中间/末尾有 0',
    color: 'from-cyan-400 to-sky-500',
    icon: '✖️',
    status: 'ready',
    previewTopics: ['整十整百口算', '先乘后加进位', '因数含 0 专题'],
    knowledgePoints: U1_6_KNOWLEDGE_POINTS,
  },
  {
    id: 'u1-7-perimeter',
    term: 'grade3-up',
    order: 7,
    title: '长方形和正方形（周长）',
    shortTitle: '图形与周长',
    description: '小蚂蚁沿边爬一圈展开周长彩带，互动对比靠墙围篱笆与图形拼剪',
    color: 'from-lime-500 to-emerald-600',
    icon: '📐',
    status: 'ready',
    previewTopics: ['蚂蚁爬边量周长', '(长+宽)×2公式', '靠墙与拼图周长'],
    knowledgePoints: U1_7_KNOWLEDGE_POINTS,
  },
  {
    id: 'u1-8-fractions',
    term: 'grade3-up',
    order: 8,
    title: '分数的初步认识',
    shortTitle: '分数初步',
    description: '亲手切分披萨与分数条，重叠破解 1/3 > 1/5 与同分母加减、1 减分数',
    color: 'from-rose-400 to-orange-500',
    icon: '🍕',
    status: 'ready',
    previewTopics: ['平均分与几分之几', '重叠直观比大小', '同分母加减与1减分数'],
    knowledgePoints: U1_8_KNOWLEDGE_POINTS,
  },

  // ================= 三年级下册 (8 单元) =================
  {
    id: 'u2-1-directions',
    term: 'grade3-down',
    order: 1,
    title: '位置与方向（一）',
    shortTitle: '八个方向',
    description: '互动校园九宫格罗盘，任意切换观测点破解“A 在 B 的什么方向”',
    color: 'from-indigo-400 to-blue-500',
    icon: '🧭',
    status: 'ready',
    previewTopics: ['校园互动罗盘', '八个方向辨认', '相对方向与路线'],
    knowledgePoints: U2_1_KNOWLEDGE_POINTS,
  },
  {
    id: 'u2-2-division',
    term: 'grade3-down',
    order: 2,
    title: '除数是一位数的除法',
    shortTitle: '一位数除法',
    description: '分步长除法同步算理板，红框高亮攻克“商中间/末尾不够商 1 写 0 占位”',
    color: 'from-amber-500 to-yellow-600',
    icon: '➗',
    status: 'ready',
    previewTopics: ['口算除法', '笔算与余数验算', '商中间/末尾有 0'],
    knowledgePoints: U2_2_KNOWLEDGE_POINTS,
  },
  {
    id: 'u2-3-tables',
    term: 'grade3-down',
    order: 3,
    title: '复式统计表',
    shortTitle: '复式统计表',
    description: '一键把两张单式表合并成复式统计表，十字交叉高亮读数与双向合计验算',
    color: 'from-teal-400 to-emerald-500',
    icon: '📊',
    status: 'ready',
    previewTopics: ['单表合一演示', '十字交叉读数', '行列合计分析'],
    knowledgePoints: U2_3_KNOWLEDGE_POINTS,
  },
  {
    id: 'u2-4-two-digit-mult',
    term: 'grade3-down',
    order: 4,
    title: '两位数乘两位数',
    shortTitle: '两位乘两位',
    description: '四色面积拆解模型联动两位数竖式，直观揭秘第二层左移隐藏的“0”',
    color: 'from-orange-400 to-red-500',
    icon: '🟦',
    status: 'ready',
    previewTopics: ['整十数口算0陷阱', '四色面积拆解', '连乘连除两步应用'],
    knowledgePoints: U2_4_KNOWLEDGE_POINTS,
  },
  {
    id: 'u2-5-area',
    term: 'grade3-down',
    order: 5,
    title: '面积（长方形与正方形面积）',
    shortTitle: '面积与换算',
    description: '铺满小方砖推公式、同周长面积大对比、百格图直观验证 1dm²=100cm²',
    color: 'from-emerald-500 to-green-600',
    icon: '🟩',
    status: 'ready',
    previewTopics: ['铺砖推面积公式', '周长 vs 面积辨析', '进率 100 与铺砖'],
    knowledgePoints: U2_5_KNOWLEDGE_POINTS,
  },
  {
    id: 'u2-6-calendar',
    term: 'grade3-down',
    order: 6,
    title: '年、月、日与 24 时计时法',
    shortTitle: '年月日与24时',
    description: '平闰年整百陷阱检测器（1900 vs 2000）与 24 小时昼夜太阳月亮时间轴',
    color: 'from-sky-500 to-indigo-600',
    icon: '📅',
    status: 'ready',
    previewTopics: ['12个月大小月', '平闰年整百陷阱', '24时昼夜滑块'],
    knowledgePoints: U2_6_KNOWLEDGE_POINTS,
  },
  {
    id: 'u2-7-decimals',
    term: 'grade3-down',
    order: 7,
    title: '小数的初步认识',
    shortTitle: '小数初步',
    description: '米尺与元角分双向映射小数、数轴破位数误区、红线小数点对齐竖式加减',
    color: 'from-fuchsia-400 to-pink-500',
    icon: '🪙',
    status: 'ready',
    previewTopics: ['米尺/元角分小数', '数轴比大小', '小数点对齐加减'],
    knowledgePoints: U2_7_KNOWLEDGE_POINTS,
  },
  {
    id: 'u2-8-combinatorics',
    term: 'grade3-down',
    order: 8,
    title: '数学广角——搭配（二）',
    shortTitle: '有序搭配',
    description: '衣橱乘法连线、含 0 数字卡片组两位数、圆桌不重复单循环连线图',
    color: 'from-purple-500 to-violet-600',
    icon: '👕',
    status: 'ready',
    previewTopics: ['衣橱有序搭配', '0 不能排首位', '握手/比赛不重复'],
    knowledgePoints: U2_8_KNOWLEDGE_POINTS,
  },
];

export function getUnitById(unitId: string): UnitDefinition | undefined {
  return GRADE3_UNITS.find((u) => u.id === unitId);
}

export function getKnowledgePointById(kpId: string) {
  for (const unit of GRADE3_UNITS) {
    const kp = unit.knowledgePoints.find((k) => k.id === kpId);
    if (kp) return { unit, kp };
  }
  return undefined;
}
