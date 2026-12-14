import type { Question } from '../../types/curriculum';
import { createSeededRng, randInt, shuffleWithRng } from '../../engine/seededRandom';
import { registerQuestionPool } from '../../engine/questionEngine';

function numOpts(rng: () => number, correct: number, wrong: number[]) {
  const s = new Set<number>([correct]);
  for (const w of wrong) {
    if (w > 0 && w !== correct) s.add(w);
    if (s.size >= 4) break;
  }
  let d = 2;
  while (s.size < 4) {
    s.add(correct + d);
    d += 2;
  }
  return shuffleWithRng(rng, Array.from(s).map((v) => ({ label: String(v), value: String(v) })));
}

/** KP1: 四边形特征与周长概念 — 100 题 */
export function generatePeriKp1Questions(): Question[] {
  const rng = createSeededRng(30701);
  const qs: Question[] = [];
  const facts: { p: string; a: '对' | '错'; e: string }[] = [
    { p: '封闭图形一周的长度，就是它的周长。', a: '对', e: '完全正确！这是周长的标准定义。' },
    { p: '只要有 4 条边的图形就一定是长方形。', a: '错', e: '不对！长方形还必须满足 4 个角都是直角且对边相等。' },
    { p: '正方形的 4 条边都相等，4 个角都是直角。', a: '对', e: '完全正确！正方形是特殊的长方形。' },
    { p: '一个没有封口、留着缺口的弯折线条也有周长。', a: '错', e: '只有封闭图形才有周长！' },
    { p: '把一根 20 厘米长的铁丝围成长方形或正方形，它们的周长都是 20 厘米。', a: '对', e: '对！铁丝总长不变，围成的封闭图形周长就相等。' },
  ];
  for (let i = 1; i <= 100; i++) {
    if (i <= 40) {
      const f = facts[(i - 1) % facts.length];
      qs.push({
        id: `u1-7-kp1-q${String(i).padStart(3, '0')}`,
        unitId: 'u1-7-perimeter',
        kpId: 'u1-7-kp1-concept',
        kind: 'judge',
        difficulty: 'basic',
        prompt: `概念判断：${f.p}`,
        options: [
          { label: '✓ 正确', value: '对' },
          { label: '✗ 错误', value: '错' },
        ],
        correctAnswer: f.a,
        answerFormat: 'text',
        explanation: [f.e],
        labPreset: { unitId: 'u1-7-perimeter', mode: 'rect', width: 6, height: 4 },
      });
    } else {
      // Triangle / Quadrilateral side sum perimeter
      const s1 = randInt(rng, 3, 12);
      const s2 = randInt(rng, 4, 12);
      const s3 = randInt(rng, 5, 14);
      const isQuad = i > 70;
      const s4 = randInt(rng, 3, 12);
      const ans = isQuad ? s1 + s2 + s3 + s4 : s1 + s2 + s3;
      qs.push({
        id: `u1-7-kp1-q${String(i).padStart(3, '0')}`,
        unitId: 'u1-7-perimeter',
        kpId: 'u1-7-kp1-concept',
        kind: i <= 70 ? 'choice' : 'fill',
        difficulty: i <= 70 ? 'intermediate' : 'challenge',
        prompt: isQuad
          ? `一个四边形的四条边分别是 ${s1} 厘米、${s2} 厘米、${s3} 厘米、${s4} 厘米，它的周长是（  ）厘米。`
          : `一个三角形的三条边分别是 ${s1} 厘米、${s2} 厘米、${s3} 厘米，它的周长是（  ）厘米。`,
        options: i <= 70 ? numOpts(rng, ans, [ans - 2, ans + 2, ans + 4]) : undefined,
        correctAnswer: String(ans),
        answerFormat: 'number',
        unitSuffix: '厘米',
        explanation: [`把封闭图形外圈所有边加起来：${isQuad ? `${s1}+${s2}+${s3}+${s4}` : `${s1}+${s2}+${s3}`} = ${ans} 厘米！`],
        labPreset: { unitId: 'u1-7-perimeter', mode: 'rect', width: 6, height: 4 },
      });
    }
  }
  return qs;
}

/** KP2: 长方形和正方形周长计算 — 100 题 */
export function generatePeriKp2Questions(): Question[] {
  const rng = createSeededRng(30702);
  const qs: Question[] = [];
  for (let i = 1; i <= 100; i++) {
    const isSquare = i % 3 === 0;
    if (isSquare) {
      const side = randInt(rng, 3, 25);
      const peri = side * 4;
      const reverse = i > 70;
      qs.push({
        id: `u1-7-kp2-q${String(i).padStart(3, '0')}`,
        unitId: 'u1-7-perimeter',
        kpId: 'u1-7-kp2-formula',
        kind: i <= 40 ? 'choice' : reverse ? 'word' : 'fill',
        difficulty: i <= 40 ? 'basic' : reverse ? 'challenge' : 'intermediate',
        prompt: reverse
          ? `一个正方形手帕的周长是 ${peri} 厘米，它的边长是多少厘米？`
          : `一个正方形边长是 ${side} 厘米，它的周长是（  ）厘米。`,
        visual: !reverse && side <= 8 ? { type: 'rect-grid', width: side, height: side, highlight: 'perimeter' } : undefined,
        options: i <= 40 ? numOpts(rng, peri, [side * 2, side * side, peri + 4]) : undefined,
        correctAnswer: String(reverse ? side : peri),
        answerFormat: 'number',
        unitSuffix: '厘米',
        explanation: reverse
          ? [`正方形 4 条边一样长，边长 = 周长 ÷ 4 = ${peri} ÷ 4 = ${side} 厘米！`]
          : [`正方形周长 = 边长 × 4 = ${side} × 4 = ${peri} 厘米！`],
        labPreset: { unitId: 'u1-7-perimeter', mode: 'rect', width: Math.min(6, side), height: Math.min(6, side) },
        meta: { primaryMisconception: 'perimeter_forgot_double' },
      });
    } else {
      const h = randInt(rng, 2, 12);
      const w = randInt(rng, h + 1, 20);
      const peri = (w + h) * 2;
      const reverse = i > 78;
      qs.push({
        id: `u1-7-kp2-q${String(i).padStart(3, '0')}`,
        unitId: 'u1-7-perimeter',
        kpId: 'u1-7-kp2-formula',
        kind: i <= 40 ? 'choice' : reverse ? 'word' : 'fill',
        difficulty: i <= 40 ? 'basic' : reverse ? 'challenge' : 'intermediate',
        prompt: reverse
          ? `一个长方形花坛周长是 ${peri} 米，长是 ${w} 米，宽是多少米？`
          : `一个长方形长 ${w} 厘米、宽 ${h} 厘米，它的周长是（  ）厘米。`,
        visual: !reverse && w <= 10 && h <= 6 ? { type: 'rect-grid', width: w, height: h, highlight: 'perimeter' } : undefined,
        options: i <= 40 ? numOpts(rng, peri, [w + h, w * h, peri + 2]) : undefined,
        correctAnswer: String(reverse ? h : peri),
        answerFormat: 'number',
        unitSuffix: reverse ? '米' : '厘米',
        explanation: reverse
          ? [`先算一条长加一条宽：${peri} ÷ 2 = ${w + h} 米，再减去长 ${w} 米，宽 = ${h} 米！`]
          : [`长方形周长 = (长 + 宽) × 2 = (${w} + ${h}) × 2 = ${peri} 厘米（千万别忘乘 2）！`],
        labPreset: { unitId: 'u1-7-perimeter', mode: 'rect', width: Math.min(9, w), height: Math.min(6, h) },
        meta: { primaryMisconception: 'perimeter_forgot_double' },
      });
    }
  }
  return qs;
}

/** KP3: 靠墙围篱笆与拼剪变化 — 100 题 */
export function generatePeriKp3Questions(): Question[] {
  const rng = createSeededRng(30703);
  const qs: Question[] = [];
  for (let i = 1; i <= 100; i++) {
    const mode = i % 3;
    if (mode === 0) {
      // Wall fencing minimum
      const h = randInt(rng, 3, 10);
      const w = randInt(rng, h + 2, 18);
      const minFence = w + h * 2;
      qs.push({
        id: `u1-7-kp3-q${String(i).padStart(3, '0')}`,
        unitId: 'u1-7-perimeter',
        kpId: 'u1-7-kp3-variant',
        kind: i <= 45 ? 'choice' : 'word',
        difficulty: i <= 45 ? 'intermediate' : 'challenge',
        prompt: `一面靠墙围一个长 ${w} 米、宽 ${h} 米的长方形菜园，至少需要多少米篱笆？`,
        options: i <= 45 ? numOpts(rng, minFence, [(w + h) * 2, w * 2 + h, w + h]) : undefined,
        correctAnswer: String(minFence),
        answerFormat: 'number',
        unitSuffix: '米',
        explanation: [`让长边 ${w} 米靠墙最省篱笆，只需围 1 条长和 2 条宽：${w} + ${h} × 2 = ${minFence} 米！`],
        labPreset: { unitId: 'u1-7-perimeter', mode: 'wall', width: Math.min(9, w), height: Math.min(6, h) },
        meta: { subtype: 'variant', primaryMisconception: 'perimeter_join_trap' },
      });
    } else if (mode === 1) {
      // Join two identical squares
      const s = randInt(rng, 2, 12);
      const ans = s * 6;
      qs.push({
        id: `u1-7-kp3-q${String(i).padStart(3, '0')}`,
        unitId: 'u1-7-perimeter',
        kpId: 'u1-7-kp3-variant',
        kind: i <= 50 ? 'choice' : 'fill',
        difficulty: 'intermediate',
        prompt: `把两个边长都是 ${s} 厘米的正方形拼成一个长方形，新长方形的周长是（  ）厘米。`,
        options: i <= 50 ? numOpts(rng, ans, [s * 8, s * 4, s * 6 + 2]) : undefined,
        correctAnswer: String(ans),
        answerFormat: 'number',
        unitSuffix: '厘米',
        explanation: [
          `拼成的新长方形长是 ${s * 2} 厘米、宽是 ${s} 厘米，周长 = (${s * 2} + ${s}) × 2 = ${ans} 厘米（中间 2 条重合边不算）。`,
        ],
        labPreset: { unitId: 'u1-7-perimeter', mode: 'join', width: Math.min(5, s), height: Math.min(5, s) },
        meta: { subtype: 'variant', primaryMisconception: 'perimeter_join_trap' },
      });
    } else {
      // Largest square cut from rectangle
      const h = randInt(rng, 3, 12);
      const w = randInt(rng, h + 2, 20);
      const sqPeri = h * 4;
      qs.push({
        id: `u1-7-kp3-q${String(i).padStart(3, '0')}`,
        unitId: 'u1-7-perimeter',
        kpId: 'u1-7-kp3-variant',
        kind: 'word',
        difficulty: 'challenge',
        prompt: `从一张长 ${w} 厘米、宽 ${h} 厘米的长方形彩纸上剪下一个最大的正方形，这个最大正方形的周长是多少厘米？`,
        correctAnswer: String(sqPeri),
        answerFormat: 'number',
        unitSuffix: '厘米',
        explanation: [`最大正方形的边长等于原长方形的宽（${h} 厘米），所以周长 = ${h} × 4 = ${sqPeri} 厘米！`],
        labPreset: { unitId: 'u1-7-perimeter', mode: 'rect', width: Math.min(9, w), height: Math.min(6, h) },
        meta: { subtype: 'variant', primaryMisconception: 'perimeter_join_trap' },
      });
    }
  }
  return qs;
}

export function registerUnit17QuestionPools() {
  registerQuestionPool('u1-7-kp1-concept', generatePeriKp1Questions);
  registerQuestionPool('u1-7-kp2-formula', generatePeriKp2Questions);
  registerQuestionPool('u1-7-kp3-variant', generatePeriKp3Questions);
}
