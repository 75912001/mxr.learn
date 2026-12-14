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

/** KP1: 整十整百乘一位数口算 — 100 题 */
export function generateM1Kp1Questions(): Question[] {
  const rng = createSeededRng(30601);
  const qs: Question[] = [];
  for (let i = 1; i <= 100; i++) {
    const isHundred = i % 2 === 0;
    const base = randInt(rng, 2, 9);
    const a = base * (isHundred ? 100 : 10);
    const b = randInt(rng, 2, 9);
    const ans = a * b;
    const kind = i <= 40 ? 'choice' : i <= 80 ? 'fill' : 'word';
    qs.push({
      id: `u1-6-kp1-q${String(i).padStart(3, '0')}`,
      unitId: 'u1-6-multi-by-one',
      kpId: 'u1-6-kp1-oral',
      kind,
      difficulty: i <= 40 ? 'basic' : i <= 80 ? 'intermediate' : 'challenge',
      prompt:
        kind === 'word'
          ? `一箱牛奶重 ${a} 克，买 ${b} 箱这样的牛奶一共重多少克？`
          : `口算：${a} × ${b} = （  ）`,
      options: kind === 'choice' ? numOpts(rng, ans, [ans / 10, ans * 10, ans + a]) : undefined,
      correctAnswer: String(ans),
      answerFormat: 'number',
      unitSuffix: kind === 'word' ? '克' : undefined,
      explanation: [
        `先算 ${base} × ${b} = ${base * b}，再在末尾添上 ${isHundred ? 2 : 1} 个 0，得到 ${ans}！`,
      ],
      labPreset: { unitId: 'u1-6-multi-by-one', a, b },
      meta: { hasZero: true, primaryMisconception: 'mult_zero_trap' },
    });
  }
  return qs;
}

/** KP2: 多位数乘一位数笔算 — 100 题 */
export function generateM1Kp2Questions(): Question[] {
  const rng = createSeededRng(30602);
  const qs: Question[] = [];
  for (let i = 1; i <= 100; i++) {
    const a = i <= 30 ? randInt(rng, 23, 98) : randInt(rng, 124, 489);
    const b = randInt(rng, 2, 8);
    const ans = a * b;
    const kind = i <= 35 ? 'choice' : i <= 55 ? 'judge' : i <= 80 ? 'fill' : 'word';
    if (kind === 'judge') {
      const right = i % 2 === 0;
      const shown = right ? ans : ans - 10;
      qs.push({
        id: `u1-6-kp2-q${String(i).padStart(3, '0')}`,
        unitId: 'u1-6-multi-by-one',
        kpId: 'u1-6-kp2-vertical',
        kind: 'judge',
        difficulty: 'intermediate',
        prompt: `判断竖式结果是否正确：${a} × ${b} = ${shown}`,
        visual: { type: 'vertical-calc', op: '×', a, b, showResult: true, givenWrongResult: shown },
        options: [
          { label: '✓ 算对了', value: '对' },
          { label: '✗ 算错了', value: '错' },
        ],
        correctAnswer: right ? '对' : '错',
        answerFormat: 'text',
        explanation: [`从个位乘起，先乘后加进位：${a} × ${b} = ${ans}。`],
        labPreset: { unitId: 'u1-6-multi-by-one', a, b },
        meta: { primaryMisconception: 'mult_carry_forgot' },
      });
    } else {
      qs.push({
        id: `u1-6-kp2-q${String(i).padStart(3, '0')}`,
        unitId: 'u1-6-multi-by-one',
        kpId: 'u1-6-kp2-vertical',
        kind,
        difficulty: i <= 35 ? 'basic' : i <= 80 ? 'intermediate' : 'challenge',
        prompt:
          kind === 'word'
            ? `每张游乐园套票 ${a} 元，买 ${b} 张套票一共需要多少钱？`
            : `笔算：${a} × ${b} = （  ）`,
        visual: kind !== 'word' ? { type: 'vertical-calc', op: '×', a, b } : undefined,
        options: kind === 'choice' ? numOpts(rng, ans, [ans - 10, ans + 10, ans - 100]) : undefined,
        correctAnswer: String(ans),
        answerFormat: 'number',
        unitSuffix: kind === 'word' ? '元' : undefined,
        explanation: [
          `拆位验算：${Math.floor(a / 100) * 100 * b} + ${Math.floor((a % 100) / 10) * 10 * b} + ${(a % 10) * b} = ${ans}！`,
        ],
        labPreset: { unitId: 'u1-6-multi-by-one', a, b },
        meta: { primaryMisconception: 'mult_carry_forgot' },
      });
    }
  }
  return qs;
}

/** KP3: 因数中间或末尾有 0 — 100 题 */
export function generateM1Kp3Questions(): Question[] {
  const rng = createSeededRng(30603);
  const qs: Question[] = [];
  for (let i = 1; i <= 100; i++) {
    const midZero = i % 2 === 1;
    const a = midZero
      ? randInt(rng, 1, 8) * 100 + randInt(rng, 2, 9)
      : (randInt(rng, 12, 68)) * 10;
    const b = randInt(rng, 2, 9);
    const ans = a * b;
    const kind = i <= 40 ? 'choice' : i <= 75 ? 'fill' : 'word';
    qs.push({
      id: `u1-6-kp3-q${String(i).padStart(3, '0')}`,
      unitId: 'u1-6-multi-by-one',
      kpId: 'u1-6-kp3-zeros',
      kind,
      difficulty: i <= 40 ? 'basic' : i <= 75 ? 'intermediate' : 'challenge',
      prompt:
        kind === 'word'
          ? `每个报告厅有 ${a} 个座位，${b} 个这样的报告厅一共有多少个座位？`
          : `计算含 0 乘法：${a} × ${b} = （  ）`,
      visual: kind !== 'word' ? { type: 'vertical-calc', op: '×', a, b } : undefined,
      options: kind === 'choice' ? numOpts(rng, ans, [ans / 10, ans + 10, ans + 100]) : undefined,
      correctAnswer: String(ans),
      answerFormat: 'number',
      unitSuffix: kind === 'word' ? '个' : undefined,
      explanation: midZero
        ? [`因数中间有 0：${Math.floor(a / 100) * 100}×${b} = ${Math.floor(a / 100) * 100 * b}，${a % 10}×${b} = ${(a % 10) * b}，合起来是 ${ans}！`]
        : [`因数末尾有 0：先算 ${a / 10} × ${b} = ${(a / 10) * b}，再在末尾添 1 个 0 得 ${ans}！`],
      labPreset: { unitId: 'u1-6-multi-by-one', a, b },
      meta: { hasZero: true, primaryMisconception: 'mult_zero_trap' },
    });
  }
  return qs;
}

export function registerUnit16QuestionPools() {
  registerQuestionPool('u1-6-kp1-oral', generateM1Kp1Questions);
  registerQuestionPool('u1-6-kp2-vertical', generateM1Kp2Questions);
  registerQuestionPool('u1-6-kp3-zeros', generateM1Kp3Questions);
}
