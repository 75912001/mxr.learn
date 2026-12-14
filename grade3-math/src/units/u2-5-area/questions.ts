import type { Question } from '../../types/curriculum';
import { createSeededRng, randInt, shuffleWithRng } from '../../engine/seededRandom';
import { registerQuestionPool } from '../../engine/questionEngine';

function numOpts(rng: () => number, correct: number, wrong: number[]) {
  const s = new Set<number>([correct]);
  for (const w of wrong) {
    if (w > 0 && w !== correct) s.add(w);
    if (s.size >= 4) break;
  }
  let d = 4;
  while (s.size < 4) {
    s.add(correct + d);
    d += 4;
  }
  return shuffleWithRng(rng, Array.from(s).map((v) => ({ label: String(v), value: String(v) })));
}

/** KP1: 面积概念与面积单位 — 100 题 */
export function generateAreaKp1Questions(): Question[] {
  const rng = createSeededRng(32501);
  const qs: Question[] = [];
  const unitScenes = [
    { text: '一枚邮票的面积大约是 6（  ）', ans: '平方厘米' },
    { text: '数学课本封面的面积大约是 5（  ）', ans: '平方分米' },
    { text: '一间教室地面的面积大约是 56（  ）', ans: '平方米' },
    { text: '一个大拇指指甲盖的面积大约是 1（  ）', ans: '平方厘米' },
    { text: '学校篮球场的面积大约是 420（  ）', ans: '平方米' },
    { text: '一块手帕的面积大约是 4（  ）', ans: '平方分米' },
    { text: '课桌桌面的面积大约是 24（  ）', ans: '平方分米' },
    { text: '电脑键盘上一个按键的面积大约是 2（  ）', ans: '平方厘米' },
  ];

  for (let i = 1; i <= 100; i++) {
    if (i <= 50) {
      const sc = unitScenes[(i - 1) % unitScenes.length];
      qs.push({
        id: `u2-5-kp1-q${String(i).padStart(3, '0')}`,
        unitId: 'u2-5-area',
        kpId: 'u2-5-kp1-concept-units',
        kind: 'choice',
        difficulty: 'basic',
        prompt: `选出最合适的面积单位：${sc.text}`,
        options: shuffleWithRng(rng, [
          { label: '平方厘米', value: '平方厘米' },
          { label: '平方分米', value: '平方分米' },
          { label: '平方米', value: '平方米' },
          { label: '米', value: '米' },
        ]),
        correctAnswer: sc.ans,
        answerFormat: 'text',
        explanation: [`面积必须用面积单位（带“平方”二字），结合物体大小应选「${sc.ans}」！`],
        labPreset: { unitId: 'u2-5-area', mode: 'tiles', width: 5, height: 3 },
        meta: { primaryMisconception: 'area_perimeter_confusion' },
      });
    } else {
      const isAreaScene = i % 2 === 0;
      const ask = isAreaScene
        ? ['给卧室铺满木地板', '给相框配一块玻璃', '给操场铺草坪', '粉刷一面墙壁'][(i / 2) % 4]
        : ['给菜园四周装一圈栅栏', '给手帕四周缝花边', '绕操场跑一圈的长度', '给黑板镶一圈铝框'][Math.floor(i / 2) % 4];
      qs.push({
        id: `u2-5-kp1-q${String(i).padStart(3, '0')}`,
        unitId: 'u2-5-area',
        kpId: 'u2-5-kp1-concept-units',
        kind: 'choice',
        difficulty: 'intermediate',
        prompt: `生活中「${ask}」，需要计算的是图形的（  ）`,
        options: [
          { label: '周长（外圈一圈线）', value: '周长' },
          { label: '面积（里面一大片）', value: '面积' },
        ],
        correctAnswer: isAreaScene ? '面积' : '周长',
        answerFormat: 'text',
        explanation: [`${ask}涉及的是${isAreaScene ? '整个面的大小，属于面积' : '外圈一圈的长度，属于周长'}！`],
        labPreset: { unitId: 'u2-5-area', mode: 'compare', width: 4, height: 4 },
        meta: { primaryMisconception: 'area_perimeter_confusion' },
      });
    }
  }
  return qs;
}

/** KP2: 长方形、正方形面积公式与周长辨析 — 100 题 */
export function generateAreaKp2Questions(): Question[] {
  const rng = createSeededRng(32502);
  const qs: Question[] = [];
  for (let i = 1; i <= 100; i++) {
    const isSquare = i % 3 === 0;
    if (isSquare) {
      const s = randInt(rng, 3, 18);
      const area = s * s;
      qs.push({
        id: `u2-5-kp2-q${String(i).padStart(3, '0')}`,
        unitId: 'u2-5-area',
        kpId: 'u2-5-kp2-rect-area',
        kind: i <= 40 ? 'choice' : i <= 75 ? 'fill' : 'word',
        difficulty: i <= 40 ? 'basic' : i <= 75 ? 'intermediate' : 'challenge',
        prompt:
          i > 75
            ? `一块正方形地砖的边长是 ${s} 分米，这块地砖的面积是多少平方分米？`
            : `一个正方形边长是 ${s} 厘米，它的面积是（  ）平方厘米。`,
        visual: s <= 6 ? { type: 'rect-grid', width: s, height: s, highlight: 'area' } : undefined,
        options: i <= 40 ? numOpts(rng, area, [s * 4, s * 2, area + s]) : undefined,
        correctAnswer: String(area),
        answerFormat: 'number',
        unitSuffix: i > 75 ? '平方分米' : '平方厘米',
        explanation: [`正方形面积 = 边长 × 边长 = ${s} × ${s} = ${area}（别和周长 边长×4 搞混哦）！`],
        labPreset: { unitId: 'u2-5-area', mode: 'tiles', width: Math.min(6, s), height: Math.min(6, s) },
        meta: { primaryMisconception: 'area_perimeter_confusion' },
      });
    } else {
      const h = randInt(rng, 2, 12);
      const w = randInt(rng, h + 1, 20);
      const area = w * h;
      const reverse = i > 80;
      qs.push({
        id: `u2-5-kp2-q${String(i).padStart(3, '0')}`,
        unitId: 'u2-5-area',
        kpId: 'u2-5-kp2-rect-area',
        kind: i <= 40 ? 'choice' : reverse ? 'word' : 'fill',
        difficulty: i <= 40 ? 'basic' : reverse ? 'challenge' : 'intermediate',
        prompt: reverse
          ? `一个长方形花坛面积是 ${area} 平方米，长是 ${w} 米，它的宽是多少米？`
          : `一个长方形长 ${w} 厘米、宽 ${h} 厘米，它的面积是（  ）平方厘米。`,
        visual: !reverse && w <= 9 && h <= 6 ? { type: 'rect-grid', width: w, height: h, highlight: 'area' } : undefined,
        options: i <= 40 ? numOpts(rng, area, [(w + h) * 2, w + h, area + w]) : undefined,
        correctAnswer: String(reverse ? h : area),
        answerFormat: 'number',
        unitSuffix: reverse ? '米' : '平方厘米',
        explanation: reverse
          ? [`已知面积和长，宽 = 面积 ÷ 长 = ${area} ÷ ${w} = ${h} 米！`]
          : [`长方形面积 = 长 × 宽 = ${w} × ${h} = ${area} 平方厘米！`],
        labPreset: { unitId: 'u2-5-area', mode: 'tiles', width: Math.min(9, w), height: Math.min(6, h) },
        meta: { primaryMisconception: 'area_perimeter_confusion' },
      });
    }
  }
  return qs;
}

/** KP3: 面积单位进率与铺砖问题 — 100 题 */
export function generateAreaKp3Questions(): Question[] {
  const rng = createSeededRng(32503);
  const qs: Question[] = [];
  for (let i = 1; i <= 100; i++) {
    if (i <= 55) {
      const val = randInt(rng, 2, 25);
      const bigToSmall = i % 2 === 1;
      const isMToDm = i % 4 < 2;
      const bigU = isMToDm ? '平方米' : '平方分米';
      const smallU = isMToDm ? '平方分米' : '平方厘米';
      const ans = bigToSmall ? val * 100 : val;
      qs.push({
        id: `u2-5-kp3-q${String(i).padStart(3, '0')}`,
        unitId: 'u2-5-area',
        kpId: 'u2-5-kp3-conversion',
        kind: i <= 30 ? 'choice' : 'fill',
        difficulty: i <= 30 ? 'basic' : 'intermediate',
        prompt: bigToSmall
          ? `${val} ${bigU} = （  ）${smallU}`
          : `${val * 100} ${smallU} = （  ）${bigU}`,
        options: i <= 30 ? numOpts(rng, ans, [bigToSmall ? val * 10 : val * 10, bigToSmall ? val * 1000 : val + 10, ans + 100]) : undefined,
        correctAnswer: String(ans),
        answerFormat: 'number',
        unitSuffix: bigToSmall ? smallU : bigU,
        explanation: [`相邻面积单位进率是 100（不是 10！）：1 ${bigU} = 100 ${smallU}，所以答案是 ${ans}！`],
        labPreset: { unitId: 'u2-5-area', mode: 'units', width: 10, height: 10 },
        meta: { subtype: 'conversion', primaryMisconception: 'area_unit_rate_10' },
      });
    } else {
      // Tiling word problem
      const roomW = randInt(rng, 4, 9);
      const roomH = randInt(rng, 3, 6);
      const tileSideDm = 2; // 2 dm -> 4 dm²
      const roomAreaDm2 = roomW * roomH * 100;
      const tiles = roomAreaDm2 / (tileSideDm * tileSideDm);
      qs.push({
        id: `u2-5-kp3-q${String(i).padStart(3, '0')}`,
        unitId: 'u2-5-area',
        kpId: 'u2-5-kp3-conversion',
        kind: 'word',
        difficulty: 'challenge',
        prompt: `一间客厅长 ${roomW} 米、宽 ${roomH} 米。用边长 ${tileSideDm} 分米的正方形地砖铺地，一共需要多少块地砖？`,
        correctAnswer: String(tiles),
        answerFormat: 'number',
        unitSuffix: '块',
        explanation: [
          `客厅面积 = ${roomW} × ${roomH} = ${roomW * roomH} 平方米 = ${roomAreaDm2} 平方分米。`,
          `每块地砖面积 = ${tileSideDm} × ${tileSideDm} = 4 平方分米，需要 ${roomAreaDm2} ÷ 4 = ${tiles} 块！`,
        ],
        labPreset: { unitId: 'u2-5-area', mode: 'units', width: 10, height: 10 },
        meta: { subtype: 'conversion', primaryMisconception: 'area_unit_rate_10' },
      });
    }
  }
  return qs;
}

export function registerUnit25QuestionPools() {
  registerQuestionPool('u2-5-kp1-concept-units', generateAreaKp1Questions);
  registerQuestionPool('u2-5-kp2-rect-area', generateAreaKp2Questions);
  registerQuestionPool('u2-5-kp3-conversion', generateAreaKp3Questions);
}
