import type { Question } from '../../types/curriculum';
import { createSeededRng, randInt, shuffleWithRng } from '../../engine/seededRandom';
import { registerQuestionPool } from '../../engine/questionEngine';

function numOpts(rng: () => number, correct: number, wrong: number[]) {
  const s = new Set<number>([correct]);
  for (const w of wrong) {
    if (w > 0 && w !== correct) s.add(w);
    if (s.size >= 4) break;
  }
  let d = 10;
  while (s.size < 4) {
    s.add(correct + d);
    d += 10;
  }
  return shuffleWithRng(rng, Array.from(s).map((v) => ({ label: String(v), value: String(v) })));
}

/** KP1: 口算除法 — 100 题 */
export function generateDivKp1Questions(): Question[] {
  const rng = createSeededRng(32201);
  const qs: Question[] = [];
  for (let i = 1; i <= 100; i++) {
    const divisor = randInt(rng, 2, 9);
    const qBase = randInt(rng, 2, 9);
    const mult = i % 3 === 0 ? 100 : 10;
    const quotient = qBase * mult;
    const dividend = quotient * divisor;
    const kind = i <= 40 ? 'choice' : i <= 80 ? 'fill' : 'word';
    qs.push({
      id: `u2-2-kp1-q${String(i).padStart(3, '0')}`,
      unitId: 'u2-2-division',
      kpId: 'u2-2-kp1-oral-div',
      kind,
      difficulty: i <= 40 ? 'basic' : i <= 80 ? 'intermediate' : 'challenge',
      prompt:
        kind === 'word'
          ? `学校把 ${dividend} 本练习本平均分给 ${divisor} 个年级，每个年级分到多少本？`
          : `口算：${dividend} ÷ ${divisor} = （  ）`,
      options: kind === 'choice' ? numOpts(rng, quotient, [quotient * 10, Math.max(1, quotient / 10), quotient + 10]) : undefined,
      correctAnswer: String(quotient),
      answerFormat: 'number',
      unitSuffix: kind === 'word' ? '本' : undefined,
      explanation: [
        `想乘法口诀：${qBase} × ${divisor} = ${qBase * divisor}，所以 ${dividend} ÷ ${divisor} = ${quotient}！`,
      ],
      labPreset: { unitId: 'u2-2-division', dividend: Math.min(999, dividend), divisor },
      meta: { primaryMisconception: 'div_zero_omitted' },
    });
  }
  return qs;
}

/** KP2: 笔算除法与余数验算 — 100 题 */
export function generateDivKp2Questions(): Question[] {
  const rng = createSeededRng(32202);
  const qs: Question[] = [];
  for (let i = 1; i <= 100; i++) {
    if (i <= 55) {
      // Exact division 2-digit or 3-digit
      const divisor = randInt(rng, 2, 8);
      const q = randInt(rng, 14, 124);
      const dividend = q * divisor;
      if (dividend > 999) {
        const safeQ = Math.floor(950 / divisor);
        const safeDiv = safeQ * divisor;
        qs.push({
          id: `u2-2-kp2-q${String(i).padStart(3, '0')}`,
          unitId: 'u2-2-division',
          kpId: 'u2-2-kp2-written-div',
          kind: 'fill',
          difficulty: 'intermediate',
          prompt: `笔算：${safeDiv} ÷ ${divisor} = （  ）`,
          correctAnswer: String(safeQ),
          answerFormat: 'number',
          explanation: [`从最高位除起，算出商是 ${safeQ}，验算 ${safeQ} × ${divisor} = ${safeDiv}。`],
          labPreset: { unitId: 'u2-2-division', dividend: safeDiv, divisor },
        });
      } else {
        qs.push({
          id: `u2-2-kp2-q${String(i).padStart(3, '0')}`,
          unitId: 'u2-2-division',
          kpId: 'u2-2-kp2-written-div',
          kind: i <= 30 ? 'choice' : 'fill',
          difficulty: i <= 30 ? 'basic' : 'intermediate',
          prompt: `笔算：${dividend} ÷ ${divisor} = （  ）`,
          options: i <= 30 ? numOpts(rng, q, [q + 10, Math.max(2, q - 10), q + 1]) : undefined,
          correctAnswer: String(q),
          answerFormat: 'number',
          explanation: [`从高位除起：${dividend} ÷ ${divisor} = ${q}，验算 ${q} × ${divisor} = ${dividend}！`],
          labPreset: { unitId: 'u2-2-division', dividend, divisor },
        });
      }
    } else if (i <= 80) {
      // Remainder rule: max remainder = divisor - 1, or verify dividend = q*d + r
      const divisor = randInt(rng, 3, 9);
      const q = randInt(rng, 12, 45);
      const r = randInt(rng, 1, divisor - 1);
      const dividend = q * divisor + r;
      if (i % 2 === 0) {
        qs.push({
          id: `u2-2-kp2-q${String(i).padStart(3, '0')}`,
          unitId: 'u2-2-division',
          kpId: 'u2-2-kp2-written-div',
          kind: 'fill',
          difficulty: 'intermediate',
          prompt: `在算式 □ ÷ ${divisor} = ${q} …… ${r} 中，被除数 □ 是（  ）`,
          correctAnswer: String(dividend),
          answerFormat: 'number',
          explanation: [`被除数 = 商 × 除数 + 余数 = ${q} × ${divisor} + ${r} = ${dividend}！`],
          labPreset: { unitId: 'u2-2-division', dividend, divisor },
          meta: { subtype: 'remainder', primaryMisconception: 'div_remainder_too_big' },
        });
      } else {
        qs.push({
          id: `u2-2-kp2-q${String(i).padStart(3, '0')}`,
          unitId: 'u2-2-division',
          kpId: 'u2-2-kp2-written-div',
          kind: 'choice',
          difficulty: 'intermediate',
          prompt: `一个数除以 ${divisor} 有余数，余数最大只能是（  ）`,
          options: numOpts(rng, divisor - 1, [divisor, divisor + 1, 1]),
          correctAnswer: String(divisor - 1),
          answerFormat: 'number',
          explanation: [`牢记铁律：余数一定要小于除数！比 ${divisor} 小的最大整数就是 ${divisor - 1}！`],
          labPreset: { unitId: 'u2-2-division', dividend, divisor },
          meta: { subtype: 'remainder', primaryMisconception: 'div_remainder_too_big' },
        });
      }
    } else {
      // Challenge word: boats/boxes needing +1 ("进一法")
      const cap = randInt(rng, 4, 8);
      const full = randInt(rng, 8, 22);
      const r = randInt(rng, 1, cap - 1);
      const people = full * cap + r;
      const boats = full + 1;
      qs.push({
        id: `u2-2-kp2-q${String(i).padStart(3, '0')}`,
        unitId: 'u2-2-division',
        kpId: 'u2-2-kp2-written-div',
        kind: 'word',
        difficulty: 'challenge',
        prompt: `${people} 名同学去划船，每条小船最多坐 ${cap} 人，至少需要租多少条小船？`,
        correctAnswer: String(boats),
        answerFormat: 'number',
        unitSuffix: '条',
        explanation: [
          `${people} ÷ ${cap} = ${full}（条）…… ${r}（人）。`,
          `剩下的 ${r} 人也要坐船，需要再租 1 条，所以至少要 ${full} + 1 = ${boats} 条船！`,
        ],
        labPreset: { unitId: 'u2-2-division', dividend: people, divisor: cap },
        meta: { subtype: 'remainder', primaryMisconception: 'div_remainder_too_big' },
      });
    }
  }
  return qs;
}

/** KP3: 商中间或末尾有 0 的除法 — 100 题 */
export function generateDivKp3Questions(): Question[] {
  const rng = createSeededRng(32203);
  const qs: Question[] = [];
  for (let i = 1; i <= 100; i++) {
    const midZero = i % 2 === 1;
    const divisor = randInt(rng, 2, 7);
    let q: number;
    if (midZero) {
      const h = randInt(rng, 1, Math.max(1, Math.floor(9 / divisor)));
      const o = randInt(rng, 1, 9);
      q = h * 100 + o;
    } else {
      const h = randInt(rng, 1, Math.max(1, Math.floor(9 / divisor)));
      const t = randInt(rng, 1, 9);
      q = h * 100 + t * 10;
    }
    const dividend = q * divisor;
    const wrongNoZero = midZero
      ? Math.floor(q / 100) * 10 + (q % 10)
      : Math.floor(q / 10);

    if (i <= 35) {
      qs.push({
        id: `u2-2-kp3-q${String(i).padStart(3, '0')}`,
        unitId: 'u2-2-division',
        kpId: 'u2-2-kp3-zero-quotient',
        kind: 'choice',
        difficulty: 'basic',
        prompt: `细心计算：${dividend} ÷ ${divisor} = （  ）`,
        options: numOpts(rng, q, [wrongNoZero, q + 10, q + 1]),
        correctAnswer: String(q),
        answerFormat: 'number',
        explanation: [
          `先估位数：百位 ${Math.floor(dividend / 100)} ≥ ${divisor}，商一定是三位数！`,
          `不够商 1 时写 0 占位，所以 ${dividend} ÷ ${divisor} = ${q}（不是 ${wrongNoZero} 哦）！`,
        ],
        labPreset: { unitId: 'u2-2-division', dividend, divisor },
        meta: { primaryMisconception: 'div_zero_omitted' },
      });
    } else if (i <= 55) {
      const right = i % 2 === 0;
      const shown = right ? q : wrongNoZero;
      qs.push({
        id: `u2-2-kp3-q${String(i).padStart(3, '0')}`,
        unitId: 'u2-2-division',
        kpId: 'u2-2-kp3-zero-quotient',
        kind: 'judge',
        difficulty: 'intermediate',
        prompt: `小迷糊算出 ${dividend} ÷ ${divisor} = ${shown}，他算对了吗？`,
        options: [
          { label: '✓ 算对了', value: '对' },
          { label: '✗ 算错了', value: '错' },
        ],
        correctAnswer: right ? '对' : '错',
        answerFormat: 'text',
        explanation: [`正确答案是 ${q}（验算：${q} × ${divisor} = ${dividend}），不够商 1 必须写 0 占位！`],
        labPreset: { unitId: 'u2-2-division', dividend, divisor },
        meta: { primaryMisconception: 'div_zero_omitted' },
      });
    } else {
      qs.push({
        id: `u2-2-kp3-q${String(i).padStart(3, '0')}`,
        unitId: 'u2-2-division',
        kpId: 'u2-2-kp3-zero-quotient',
        kind: i <= 80 ? 'fill' : 'word',
        difficulty: i <= 80 ? 'intermediate' : 'challenge',
        prompt:
          i <= 80
            ? `笔算含 0 的商：${dividend} ÷ ${divisor} = （  ）`
            : `图书馆买回 ${dividend} 本新书，平均放在 ${divisor} 个书架上，每个书架放多少本？`,
        correctAnswer: String(q),
        answerFormat: 'number',
        unitSuffix: i > 80 ? '本' : undefined,
        explanation: [`${dividend} ÷ ${divisor} = ${q}，牢记哪一位不够商 1 就写 0 占位！`],
        labPreset: { unitId: 'u2-2-division', dividend, divisor },
        meta: { primaryMisconception: 'div_zero_omitted' },
      });
    }
  }
  return qs;
}

export function registerUnit22QuestionPools() {
  registerQuestionPool('u2-2-kp1-oral-div', generateDivKp1Questions);
  registerQuestionPool('u2-2-kp2-written-div', generateDivKp2Questions);
  registerQuestionPool('u2-2-kp3-zero-quotient', generateDivKp3Questions);
}
