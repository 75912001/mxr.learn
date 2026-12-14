import type { Question } from '../../types/curriculum';
import { createSeededRng, randInt, shuffleWithRng } from '../../engine/seededRandom';
import { registerQuestionPool } from '../../engine/questionEngine';

function makeOpts(rng: () => number, correct: number, wrong: number[]) {
  const s = new Set<number>([correct]);
  for (const w of wrong) {
    if (w > 0 && w !== correct) s.add(w);
    if (s.size >= 4) break;
  }
  let d = 10;
  while (s.size < 4) {
    s.add(correct + d);
    d = d > 0 ? -d : -d + 10;
  }
  return shuffleWithRng(rng, Array.from(s).map((n) => ({ label: String(n), value: String(n) })));
}

/** KP1: 两位数加减两位数口算 — 100 题 */
export function generateMentalKp1Questions(): Question[] {
  const rng = createSeededRng(30201);
  const qs: Question[] = [];
  for (let i = 1; i <= 100; i++) {
    const isAdd = i % 2 === 1;
    const a = isAdd ? randInt(rng, 24, 68) : randInt(rng, 52, 95);
    const b = isAdd ? randInt(rng, 16, 49) : randInt(rng, 17, a - 15);
    const ans = isAdd ? a + b : a - b;
    const tens = Math.floor(b / 10) * 10;
    const ones = b % 10;
    const mid = isAdd ? a + tens : a - tens;
    const kind = i <= 35 ? 'choice' : i <= 55 ? 'judge' : i <= 80 ? 'fill' : 'word';

    if (kind === 'judge') {
      const right = i % 4 === 0;
      const shown = right ? ans : isAdd ? ans - 10 : ans + 10;
      qs.push({
        id: `u1-2-kp1-q${String(i).padStart(3, '0')}`,
        unitId: 'u1-2-add-sub-1',
        kpId: 'u1-2-kp1-two-digit',
        kind: 'judge',
        difficulty: 'basic',
        prompt: `口算判断：${a} ${isAdd ? '+' : '-'} ${b} = ${shown}，算对了吗？`,
        options: [
          { label: '✓ 算对了', value: '对' },
          { label: '✗ 算错了', value: '错' },
        ],
        correctAnswer: right ? '对' : '错',
        answerFormat: 'text',
        explanation: [`把 ${b} 拆成 ${tens} 和 ${ones}：${a} ${isAdd ? '+' : '-'} ${tens} = ${mid}，${mid} ${isAdd ? '+' : '-'} ${ones} = ${ans}。`],
        labPreset: { unitId: 'u1-2-add-sub-1', mode: 'mental', op: isAdd ? '+' : '-', a, b },
        meta: { primaryMisconception: 'mental_carry_drop' },
      });
    } else if (kind === 'word') {
      qs.push({
        id: `u1-2-kp1-q${String(i).padStart(3, '0')}`,
        unitId: 'u1-2-add-sub-1',
        kpId: 'u1-2-kp1-two-digit',
        kind: 'word',
        difficulty: 'challenge',
        prompt: isAdd
          ? `手工课上男生折了 ${a} 只纸鹤，女生折了 ${b} 只纸鹤，一共折了多少只？`
          : `筐里原来有 ${a} 个橘子，分给同学们 ${b} 个，还剩多少个？`,
        correctAnswer: String(ans),
        answerFormat: 'number',
        unitSuffix: isAdd ? '只' : '个',
        explanation: [`${a} ${isAdd ? '+' : '-'} ${b}：先算 ${a} ${isAdd ? '+' : '-'} ${tens} = ${mid}，再算 ${mid} ${isAdd ? '+' : '-'} ${ones} = ${ans}。`],
        labPreset: { unitId: 'u1-2-add-sub-1', mode: 'mental', op: isAdd ? '+' : '-', a, b },
        meta: { primaryMisconception: 'mental_carry_drop' },
      });
    } else {
      qs.push({
        id: `u1-2-kp1-q${String(i).padStart(3, '0')}`,
        unitId: 'u1-2-add-sub-1',
        kpId: 'u1-2-kp1-two-digit',
        kind,
        difficulty: kind === 'choice' ? 'basic' : 'intermediate',
        prompt: `口算：${a} ${isAdd ? '+' : '-'} ${b} = （  ）`,
        options: kind === 'choice' ? makeOpts(rng, ans, [ans - 10, ans + 10, ans + 1]) : undefined,
        correctAnswer: String(ans),
        answerFormat: 'number',
        explanation: [`拆数口算：${a} ${isAdd ? '+' : '-'} ${tens} = ${mid}，${mid} ${isAdd ? '+' : '-'} ${ones} = ${ans}。`],
        labPreset: { unitId: 'u1-2-add-sub-1', mode: 'mental', op: isAdd ? '+' : '-', a, b },
        meta: { primaryMisconception: 'mental_carry_drop' },
      });
    }
  }
  return qs;
}

/** KP2: 几百几十加减几百几十 — 100 题 */
export function generateMentalKp2Questions(): Question[] {
  const rng = createSeededRng(30202);
  const qs: Question[] = [];
  for (let i = 1; i <= 100; i++) {
    const isAdd = i % 2 === 1;
    const a = (isAdd ? randInt(rng, 16, 58) : randInt(rng, 45, 92)) * 10;
    const b = (isAdd ? randInt(rng, 15, 39) : randInt(rng, 16, a / 10 - 12)) * 10;
    const ans = isAdd ? a + b : a - b;
    const kind = i <= 40 ? 'choice' : i <= 80 ? 'fill' : 'word';
    qs.push({
      id: `u1-2-kp2-q${String(i).padStart(3, '0')}`,
      unitId: 'u1-2-add-sub-1',
      kpId: 'u1-2-kp2-hundreds-tens',
      kind,
      difficulty: i <= 40 ? 'basic' : i <= 80 ? 'intermediate' : 'challenge',
      prompt:
        kind === 'word'
          ? isAdd
            ? `植物园上午卖出门票 ${a} 张，下午卖出 ${b} 张，全天一共卖出多少张？`
            : `仓库有 ${a} 千克大米，运走了 ${b} 千克，还剩多少千克？`
          : `计算：${a} ${isAdd ? '+' : '-'} ${b} = （  ）`,
      options: kind === 'choice' ? makeOpts(rng, ans, [ans - 100, ans + 100, ans - 10]) : undefined,
      correctAnswer: String(ans),
      answerFormat: 'number',
      unitSuffix: kind === 'word' ? (isAdd ? '张' : '千克') : undefined,
      explanation: [
        `把 ${a} 看成 ${a / 10} 个十，${b} 看成 ${b / 10} 个十：${a / 10} ${isAdd ? '+' : '-'} ${b / 10} = ${ans / 10} 个十，也就是 ${ans}！`,
      ],
      labPreset: { unitId: 'u1-2-add-sub-1', mode: 'mental', op: isAdd ? '+' : '-', a, b },
      meta: { primaryMisconception: 'mental_carry_drop' },
    });
  }
  return qs;
}

/** KP3: 估算解决够不够 — 100 题 */
export function generateMentalKp3Questions(): Question[] {
  const rng = createSeededRng(30203);
  const qs: Question[] = [];
  for (let i = 1; i <= 100; i++) {
    const enoughCase = i % 2 === 0;
    const budget = randInt(rng, 4, 8) * 100;
    let a: number, b: number;
    if (enoughCase) {
      a = randInt(rng, 121, Math.floor(budget / 2) - 25);
      b = randInt(rng, 121, budget - a - 25);
    } else {
      a = randInt(rng, Math.floor(budget / 2) + 12, Math.floor(budget / 2) + 95);
      b = randInt(rng, Math.floor(budget / 2) + 12, Math.floor(budget / 2) + 95);
    }
    const exact = a + b;
    const actuallyEnough = exact <= budget;

    if (i <= 50) {
      qs.push({
        id: `u1-2-kp3-q${String(i).padStart(3, '0')}`,
        unitId: 'u1-2-add-sub-1',
        kpId: 'u1-2-kp3-estimate',
        kind: 'judge',
        difficulty: i <= 25 ? 'basic' : 'intermediate',
        prompt: `妈妈带了 ${budget} 元去买两样家电，分别标价 ${a} 元和 ${b} 元，妈妈带的钱够吗？`,
        options: [
          { label: '✓ 够买', value: '够' },
          { label: '✗ 不够', value: '不够' },
        ],
        correctAnswer: actuallyEnough ? '够' : '不够',
        answerFormat: 'text',
        explanation: actuallyEnough
          ? [
              `都往大估：${Math.ceil(a / 10) * 10} + ${Math.ceil(b / 10) * 10} = ${
                Math.ceil(a / 10) * 10 + Math.ceil(b / 10) * 10
              } ≤ ${budget}，往大估都够，所以实际肯定够！`,
            ]
          : [
              `都往小估：${Math.floor(a / 10) * 10} + ${Math.floor(b / 10) * 10} = ${
                Math.floor(a / 10) * 10 + Math.floor(b / 10) * 10
              } > ${budget}，往小估都不够，所以实际肯定不够！`,
            ],
        labPreset: { unitId: 'u1-2-add-sub-1', mode: 'estimate', op: '+', a, b, budget },
        meta: { subtype: 'estimate', primaryMisconception: 'estimate_direction_error' },
      });
    } else {
      // Closest round-ten / round-hundred estimation choice
      const rounded = Math.round(a / 10) * 10 + Math.round(b / 10) * 10;
      qs.push({
        id: `u1-2-kp3-q${String(i).padStart(3, '0')}`,
        unitId: 'u1-2-add-sub-1',
        kpId: 'u1-2-kp3-estimate',
        kind: 'choice',
        difficulty: i <= 80 ? 'intermediate' : 'challenge',
        prompt: `估算 ${a} + ${b}，把两个数分别估成最接近的几百几十，结果大约是（  ）`,
        options: makeOpts(rng, rounded, [rounded + 100, rounded - 100, rounded + 20]),
        correctAnswer: String(rounded),
        answerFormat: 'number',
        explanation: [
          `${a} 接近 ${Math.round(a / 10) * 10}，${b} 接近 ${Math.round(b / 10) * 10}，相加约等于 ${rounded}。`,
        ],
        labPreset: { unitId: 'u1-2-add-sub-1', mode: 'estimate', op: '+', a, b, budget },
        meta: { subtype: 'estimate', primaryMisconception: 'estimate_direction_error' },
      });
    }
  }
  return qs;
}

export function registerUnit12QuestionPools() {
  registerQuestionPool('u1-2-kp1-two-digit', generateMentalKp1Questions);
  registerQuestionPool('u1-2-kp2-hundreds-tens', generateMentalKp2Questions);
  registerQuestionPool('u1-2-kp3-estimate', generateMentalKp3Questions);
}
