import type { Question } from '../../types/curriculum';
import { createSeededRng, randInt, shuffleWithRng } from '../../engine/seededRandom';
import { registerQuestionPool } from '../../engine/questionEngine';

function opts(rng: () => number, correct: number, wrong: number[]) {
  const s = new Set<number>([correct]);
  for (const w of wrong) {
    if (w > 0 && w !== correct) s.add(w);
    if (s.size >= 4) break;
  }
  let d = 1;
  while (s.size < 4) {
    s.add(correct + d);
    d++;
  }
  return shuffleWithRng(rng, Array.from(s).map((v) => ({ label: String(v), value: String(v) })));
}

/** KP1: 求一个数是另一个数的几倍 — 100 题 */
export function generateMultKp1Questions(): Question[] {
  const rng = createSeededRng(30501);
  const qs: Question[] = [];
  for (let i = 1; i <= 100; i++) {
    const base = randInt(rng, 2, 9);
    const mult = randInt(rng, 2, 9);
    const total = base * mult;
    if (i <= 35) {
      qs.push({
        id: `u1-5-kp1-q${String(i).padStart(3, '0')}`,
        unitId: 'u1-5-multiples',
        kpId: 'u1-5-kp1-find-ratio',
        kind: 'choice',
        difficulty: 'basic',
        prompt: `${total} 是 ${base} 的（  ）倍`,
        options: opts(rng, mult, [total - base, mult + 1, base * total]),
        correctAnswer: String(mult),
        answerFormat: 'number',
        explanation: [`求 ${total} 里面有几个 ${base}，用除法：${total} ÷ ${base} = ${mult}。`],
        labPreset: { unitId: 'u1-5-multiples', baseCount: Math.min(8, base), multiplier: Math.min(7, mult) },
        meta: { primaryMisconception: 'multiple_mul_div_mix' },
      });
    } else if (i <= 60) {
      const right = i % 2 === 0;
      qs.push({
        id: `u1-5-kp1-q${String(i).padStart(3, '0')}`,
        unitId: 'u1-5-multiples',
        kpId: 'u1-5-kp1-find-ratio',
        kind: 'judge',
        difficulty: 'basic',
        prompt: right
          ? `判断：红花有 ${total} 朵，黄花有 ${base} 朵，求红花是黄花的几倍应该列式 ${total} ÷ ${base}。`
          : `判断：红花有 ${total} 朵，黄花有 ${base} 朵，求红花是黄花的几倍应该列式 ${total} × ${base}。`,
        options: [
          { label: '✓ 正确', value: '对' },
          { label: '✗ 错误', value: '错' },
        ],
        correctAnswer: right ? '对' : '错',
        answerFormat: 'text',
        explanation: [`求一个数是另一个数的几倍用除法：${total} ÷ ${base} = ${mult}！`],
        labPreset: { unitId: 'u1-5-multiples', baseCount: Math.min(8, base), multiplier: Math.min(7, mult) },
        meta: { primaryMisconception: 'multiple_mul_div_mix' },
      });
    } else {
      qs.push({
        id: `u1-5-kp1-q${String(i).padStart(3, '0')}`,
        unitId: 'u1-5-multiples',
        kpId: 'u1-5-kp1-find-ratio',
        kind: i <= 80 ? 'fill' : 'word',
        difficulty: i <= 80 ? 'intermediate' : 'challenge',
        prompt:
          i <= 80
            ? `池塘里有 ${total} 只鸭子和 ${base} 只鹅，鸭子的只数是鹅的（  ）倍。`
            : `今年乐乐 ${base} 岁，妈妈 ${total} 岁。妈妈今年的年龄是乐乐的几倍？`,
        correctAnswer: String(mult),
        answerFormat: 'number',
        explanation: [`把 ${base} 看作 1 份，${total} ÷ ${base} = ${mult}，所以是 ${mult} 倍。`],
        labPreset: { unitId: 'u1-5-multiples', baseCount: Math.min(8, base), multiplier: Math.min(7, mult) },
        meta: { primaryMisconception: 'multiple_mul_div_mix' },
      });
    }
  }
  return qs;
}

/** KP2: 求一个数的几倍是多少 — 100 题 */
export function generateMultKp2Questions(): Question[] {
  const rng = createSeededRng(30502);
  const qs: Question[] = [];
  for (let i = 1; i <= 100; i++) {
    const base = randInt(rng, 3, 9);
    const mult = randInt(rng, 2, 9);
    const ans = base * mult;
    if (i <= 35) {
      qs.push({
        id: `u1-5-kp2-q${String(i).padStart(3, '0')}`,
        unitId: 'u1-5-multiples',
        kpId: 'u1-5-kp2-find-amount',
        kind: 'choice',
        difficulty: 'basic',
        prompt: `${base} 的 ${mult} 倍是（  ）`,
        options: opts(rng, ans, [base + mult, ans + base, Math.max(2, ans - base)]),
        correctAnswer: String(ans),
        answerFormat: 'number',
        explanation: [`求 ${base} 的 ${mult} 倍，就是求 ${mult} 个 ${base} 是多少：${base} × ${mult} = ${ans}。`],
        labPreset: { unitId: 'u1-5-multiples', baseCount: Math.min(8, base), multiplier: Math.min(7, mult) },
        meta: { primaryMisconception: 'multiple_mul_div_mix' },
      });
    } else if (i <= 75) {
      qs.push({
        id: `u1-5-kp2-q${String(i).padStart(3, '0')}`,
        unitId: 'u1-5-multiples',
        kpId: 'u1-5-kp2-find-amount',
        kind: 'fill',
        difficulty: 'intermediate',
        prompt: `一本笔记本 ${base} 元，一个文具盒的价钱是笔记本的 ${mult} 倍，文具盒（  ）元。`,
        correctAnswer: String(ans),
        answerFormat: 'number',
        unitSuffix: '元',
        explanation: [`1 份是 ${base} 元，求它的 ${mult} 倍用乘法：${base} × ${mult} = ${ans} 元！`],
        labPreset: { unitId: 'u1-5-multiples', baseCount: Math.min(8, base), multiplier: Math.min(7, mult) },
        meta: { primaryMisconception: 'multiple_mul_div_mix' },
      });
    } else {
      // Challenge: two-step "A is base, B is mult times A, plus/minus extra"
      const extra = randInt(rng, 2, 9);
      const isMore = i % 2 === 0;
      const finalAns = isMore ? ans + extra : ans - extra;
      qs.push({
        id: `u1-5-kp2-q${String(i).padStart(3, '0')}`,
        unitId: 'u1-5-multiples',
        kpId: 'u1-5-kp2-find-amount',
        kind: 'word',
        difficulty: 'challenge',
        prompt: `红气球有 ${base} 个，蓝气球比红气球的 ${mult} 倍还${isMore ? '多' : '少'} ${extra} 个。蓝气球有多少个？`,
        correctAnswer: String(finalAns),
        answerFormat: 'number',
        unitSuffix: '个',
        explanation: [
          `先算 ${base} 的 ${mult} 倍：${base} × ${mult} = ${ans}（个）。`,
          `再${isMore ? '加' : '减'} ${extra}：${ans} ${isMore ? '+' : '-'} ${extra} = ${finalAns}（个）！`,
        ],
        labPreset: { unitId: 'u1-5-multiples', baseCount: Math.min(8, base), multiplier: Math.min(7, mult) },
        meta: { primaryMisconception: 'multiple_mul_div_mix' },
      });
    }
  }
  return qs;
}

export function registerUnit15QuestionPools() {
  registerQuestionPool('u1-5-kp1-find-ratio', generateMultKp1Questions);
  registerQuestionPool('u1-5-kp2-find-amount', generateMultKp2Questions);
}
