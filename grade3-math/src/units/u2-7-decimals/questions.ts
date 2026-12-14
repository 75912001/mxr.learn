import type { Question } from '../../types/curriculum';
import { createSeededRng, randInt, shuffleWithRng } from '../../engine/seededRandom';
import { registerQuestionPool } from '../../engine/questionEngine';

/** KP1: 认识小数与换算 — 100 题 */
export function generateDecKp1Questions(): Question[] {
  const rng = createSeededRng(32701);
  const qs: Question[] = [];
  for (let i = 1; i <= 100; i++) {
    if (i <= 40) {
      const dm = randInt(rng, 1, 9);
      const isMoney = i % 2 === 0;
      const ans = `0.${dm}`;
      qs.push({
        id: `u2-7-kp1-q${String(i).padStart(3, '0')}`,
        unitId: 'u2-7-decimals',
        kpId: 'u2-7-kp1-meaning',
        kind: i <= 20 ? 'choice' : 'fill',
        difficulty: 'basic',
        prompt: isMoney
          ? `${dm} 角用小数表示是（  ）元`
          : `${dm} 分米用小数表示是（  ）米`,
        options:
          i <= 20
            ? shuffleWithRng(rng, [
                { label: ans, value: ans },
                { label: `${dm}.0`, value: `${dm}.0` },
                { label: `0.0${dm}`, value: `0.0${dm}` },
                { label: `1.${dm}`, value: `1.${dm}` },
              ])
            : undefined,
        correctAnswer: ans,
        answerFormat: 'number',
        unitSuffix: isMoney ? '元' : '米',
        explanation: [
          isMoney
            ? `1 角 = 0.1 元，所以 ${dm} 角 = ${ans} 元！`
            : `1 分米 = 0.1 米，所以 ${dm} 分米 = ${ans} 米！`,
        ],
        labPreset: { unitId: 'u2-7-decimals', mode: 'ruler', valA: dm / 10 },
      });
    } else if (i <= 70) {
      const yuan = randInt(rng, 1, 9);
      const jiao = randInt(rng, 1, 9);
      const ans = `${yuan}.${jiao}`;
      qs.push({
        id: `u2-7-kp1-q${String(i).padStart(3, '0')}`,
        unitId: 'u2-7-decimals',
        kpId: 'u2-7-kp1-meaning',
        kind: 'fill',
        difficulty: 'intermediate',
        prompt: `${yuan} 元 ${jiao} 角写成小数是（  ）元。`,
        correctAnswer: ans,
        answerFormat: 'number',
        unitSuffix: '元',
        explanation: [`元写在小数点左边，角写在十分位（小数点右边第一位），写作 ${ans} 元！`],
        labPreset: { unitId: 'u2-7-decimals', mode: 'ruler', valA: Math.min(2, Number(ans)) },
      });
    } else {
      // Reading decimal judge
      const a = randInt(rng, 1, 9);
      const b = randInt(rng, 1, 9);
      const c = randInt(rng, 1, 9);
      const cn = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
      const rightRead = `${cn[a]}点${cn[b]}${cn[c]}`;
      const wrongRead = `${cn[a]}点${cn[b]}十${cn[c]}`;
      const isRight = i % 2 === 0;
      qs.push({
        id: `u2-7-kp1-q${String(i).padStart(3, '0')}`,
        unitId: 'u2-7-decimals',
        kpId: 'u2-7-kp1-meaning',
        kind: 'judge',
        difficulty: 'challenge',
        prompt: `小数 ${a}.${b}${c} 读作「${isRight ? rightRead : wrongRead}」，这样读对吗？`,
        options: [
          { label: '✓ 正确', value: '对' },
          { label: '✗ 错误', value: '错' },
        ],
        correctAnswer: isRight ? '对' : '错',
        answerFormat: 'text',
        explanation: [`小数部分要一位一位依次读出数字，所以 ${a}.${b}${c} 正确读作「${rightRead}」！`],
        labPreset: { unitId: 'u2-7-decimals', mode: 'ruler', valA: 0.7 },
        meta: { subtype: 'compare', primaryMisconception: 'decimal_length_trap' },
      });
    }
  }
  return qs;
}

/** KP2: 小数大小比较 — 100 题 */
export function generateDecKp2Questions(): Question[] {
  const rng = createSeededRng(32702);
  const qs: Question[] = [];
  for (let i = 1; i <= 100; i++) {
    const trapMode = i % 2 === 0;
    let a: number, b: number;
    if (trapMode) {
      // Classic trap: e.g. 1.6 vs 1.45 (1 decimal place larger than 2 decimal places!)
      const whole = randInt(rng, 0, 5);
      const t1 = randInt(rng, 4, 9);
      const t2 = randInt(rng, 1, t1 - 1);
      const h2 = randInt(rng, 2, 9);
      const swap = i % 4 === 0;
      a = swap ? Number(`${whole}.${t2}${h2}`) : Number(`${whole}.${t1}`);
      b = swap ? Number(`${whole}.${t1}`) : Number(`${whole}.${t2}${h2}`);
    } else {
      a = randInt(rng, 5, 95) / 10;
      b = randInt(rng, 5, 95) / 10;
      if (a === b) b = Number((b + 0.3).toFixed(1));
    }
    const sym = a > b ? '>' : '<';
    qs.push({
      id: `u2-7-kp2-q${String(i).padStart(3, '0')}`,
      unitId: 'u2-7-decimals',
      kpId: 'u2-7-kp2-compare',
      kind: 'choice',
      difficulty: trapMode ? 'intermediate' : 'basic',
      prompt: `比较小数大小：${a} （  ） ${b}`,
      options: [
        { label: '＞（大于）', value: '>' },
        { label: '＜（小于）', value: '<' },
        { label: '＝（等于）', value: '=' },
      ],
      correctAnswer: sym,
      answerFormat: 'symbol',
      explanation: [
        `先比整数部分，再比小数点后第一位（十分位）：${a} ${sym} ${b}（记住：小数位数多不一定大）！`,
      ],
      labPreset: { unitId: 'u2-7-decimals', mode: 'compare', valA: Math.min(2, a), valB: Math.min(2, b) },
      meta: { subtype: 'compare', primaryMisconception: 'decimal_length_trap' },
    });
  }
  return qs;
}

/** KP3: 小数点对齐加减法 — 100 题 */
export function generateDecKp3Questions(): Question[] {
  const rng = createSeededRng(32703);
  const qs: Question[] = [];
  for (let i = 1; i <= 100; i++) {
    const isAdd = i % 2 === 1;
    const isWholeMinusDec = !isAdd && i % 4 === 0;
    let a10: number, b10: number;
    if (isWholeMinusDec) {
      a10 = randInt(rng, 3, 9) * 10;
      b10 = randInt(rng, 11, a10 - 5);
    } else if (isAdd) {
      a10 = randInt(rng, 12, 88);
      b10 = randInt(rng, 12, 88);
    } else {
      a10 = randInt(rng, 35, 95);
      b10 = randInt(rng, 11, a10 - 6);
    }
    const res10 = isAdd ? a10 + b10 : a10 - b10;
    const aStr = isWholeMinusDec ? String(a10 / 10) : (a10 / 10).toFixed(1);
    const bStr = (b10 / 10).toFixed(1);
    const ansStr = res10 % 10 === 0 ? String(res10 / 10) : (res10 / 10).toFixed(1);
    const kind = i <= 35 ? 'choice' : i <= 75 ? 'fill' : 'word';

    const wrongOpts = shuffleWithRng(
      rng,
      Array.from(
        new Set([
          ansStr,
          ((res10 + 10) / 10).toFixed(1),
          (Math.max(1, res10 - 10) / 10).toFixed(1),
          ((res10 + 1) / 10).toFixed(1),
        ])
      )
    );

    qs.push({
      id: `u2-7-kp3-q${String(i).padStart(3, '0')}`,
      unitId: 'u2-7-decimals',
      kpId: 'u2-7-kp3-add-sub',
      kind,
      difficulty: isWholeMinusDec ? 'challenge' : i <= 35 ? 'basic' : 'intermediate',
      prompt:
        kind === 'word'
          ? isAdd
            ? `买一本笔记本花 ${aStr} 元，买一支彩笔花 ${bStr} 元，一共花多少元？`
            : `带了 ${aStr} 元去买文具，用掉 ${bStr} 元，还剩多少元？`
          : `小数点对齐计算：${aStr} ${isAdd ? '+' : '-'} ${bStr} = （  ）`,
      options: kind === 'choice' ? wrongOpts.map((v) => ({ label: v, value: v })) : undefined,
      correctAnswer: ansStr,
      answerFormat: 'number',
      unitSuffix: kind === 'word' ? '元' : undefined,
      explanation: [
        isWholeMinusDec
          ? `先把整数 ${aStr} 写成 ${aStr}.0，小数点对齐再相减：${aStr}.0 - ${bStr} = ${ansStr}！`
          : `先把小数点上下对齐，再从十分位算起：${aStr} ${isAdd ? '+' : '-'} ${bStr} = ${ansStr}！`,
      ],
      labPreset: { unitId: 'u2-7-decimals', mode: 'calc', valA: a10 / 10, valB: b10 / 10, op: isAdd ? '+' : '-' },
      meta: { primaryMisconception: 'decimal_dot_misalign' },
    });
  }
  return qs;
}

export function registerUnit27QuestionPools() {
  registerQuestionPool('u2-7-kp1-meaning', generateDecKp1Questions);
  registerQuestionPool('u2-7-kp2-compare', generateDecKp2Questions);
  registerQuestionPool('u2-7-kp3-add-sub', generateDecKp3Questions);
}
