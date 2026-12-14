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

/** KP1: 整十数口算乘法 — 100 题 */
export function generateM2Kp1Questions(): Question[] {
  const rng = createSeededRng(32401);
  const qs: Question[] = [];
  for (let i = 1; i <= 100; i++) {
    const a = randInt(rng, 2, 9) * 10;
    const b = i % 3 === 0 ? randInt(rng, 11, 25) : randInt(rng, 2, 9) * 10;
    const ans = a * b;
    const kind = i <= 40 ? 'choice' : i <= 80 ? 'fill' : 'word';
    qs.push({
      id: `u2-4-kp1-q${String(i).padStart(3, '0')}`,
      unitId: 'u2-4-two-digit-mult',
      kpId: 'u2-4-kp1-oral',
      kind,
      difficulty: i <= 40 ? 'basic' : i <= 80 ? 'intermediate' : 'challenge',
      prompt:
        kind === 'word'
          ? `剧场每排有 ${a} 个座位，一共有 ${b} 排，剧场一共有多少个座位？`
          : `口算：${a} × ${b} = （  ）`,
      options: kind === 'choice' ? numOpts(rng, ans, [ans / 10, ans * 10, ans + 100]) : undefined,
      correctAnswer: String(ans),
      answerFormat: 'number',
      unitSuffix: kind === 'word' ? '个' : undefined,
      explanation: [
        `先把 0 前面的数相乘，再把两个因数末尾所有的 0 补上去，结果是 ${ans}（注意像 5×4=20 自己也会多出 1 个 0）！`,
      ],
      labPreset: { unitId: 'u2-4-two-digit-mult', a, b },
      meta: { subtype: 'oral', primaryMisconception: 'oral_mult_zero_count' },
    });
  }
  return qs;
}

/** KP2: 两位数乘两位数笔算 — 100 题 */
export function generateM2Kp2Questions(): Question[] {
  const rng = createSeededRng(32402);
  const qs: Question[] = [];
  for (let i = 1; i <= 100; i++) {
    const a = i <= 35 ? randInt(rng, 11, 32) : randInt(rng, 24, 78);
    const b = i <= 35 ? randInt(rng, 11, 23) : randInt(rng, 14, 68);
    const ans = a * b;
    const wrongUnshifted = a * (b % 10) + a * Math.floor(b / 10);
    const kind = i <= 35 ? 'choice' : i <= 55 ? 'judge' : i <= 80 ? 'fill' : 'word';

    if (kind === 'judge') {
      const right = i % 2 === 0;
      const shown = right ? ans : wrongUnshifted;
      qs.push({
        id: `u2-4-kp2-q${String(i).padStart(3, '0')}`,
        unitId: 'u2-4-two-digit-mult',
        kpId: 'u2-4-kp2-written',
        kind: 'judge',
        difficulty: 'intermediate',
        prompt: `小迷糊笔算 ${a} × ${b} = ${shown}，他算对了吗？`,
        visual: { type: 'vertical-calc', op: '×', a, b, showResult: true, givenWrongResult: shown },
        options: [
          { label: '✓ 算对了', value: '对' },
          { label: '✗ 算错了', value: '错' },
        ],
        correctAnswer: right ? '对' : '错',
        answerFormat: 'text',
        explanation: [
          `第一层 ${a}×${b % 10}=${a * (b % 10)}，第二层 ${a}×${Math.floor(b / 10) * 10}=${a * Math.floor(b / 10) * 10}（左移对准十位），合起来是 ${ans}！`,
        ],
        labPreset: { unitId: 'u2-4-two-digit-mult', a, b },
        meta: { primaryMisconception: 'two_digit_shift_error' },
      });
    } else {
      qs.push({
        id: `u2-4-kp2-q${String(i).padStart(3, '0')}`,
        unitId: 'u2-4-two-digit-mult',
        kpId: 'u2-4-kp2-written',
        kind,
        difficulty: i <= 35 ? 'basic' : i <= 80 ? 'intermediate' : 'challenge',
        prompt:
          kind === 'word'
            ? `一套绘本有 ${a} 本，学校图书馆买了 ${b} 套，一共买了多少本？`
            : `笔算：${a} × ${b} = （  ）`,
        visual: kind !== 'word' ? { type: 'vertical-calc', op: '×', a, b } : undefined,
        options: kind === 'choice' ? numOpts(rng, ans, [wrongUnshifted, ans + 10, ans - 10]) : undefined,
        correctAnswer: String(ans),
        answerFormat: 'number',
        unitSuffix: kind === 'word' ? '本' : undefined,
        explanation: [
          `${a} × ${b % 10} = ${a * (b % 10)}，${a} × ${Math.floor(b / 10) * 10} = ${a * Math.floor(b / 10) * 10}，相加得 ${ans}！`,
        ],
        labPreset: { unitId: 'u2-4-two-digit-mult', a, b },
        meta: { primaryMisconception: 'two_digit_shift_error' },
      });
    }
  }
  return qs;
}

/** KP3: 连乘连除两步实际问题 — 100 题 */
export function generateM2Kp3Questions(): Question[] {
  const rng = createSeededRng(32403);
  const qs: Question[] = [];
  for (let i = 1; i <= 100; i++) {
    if (i % 2 === 1) {
      // Two-step multiplication
      const boxes = randInt(rng, 3, 8);
      const perBox = randInt(rng, 12, 24);
      const price = randInt(rng, 12, 35);
      const total = boxes * perBox * price;
      qs.push({
        id: `u2-4-kp3-q${String(i).padStart(3, '0')}`,
        unitId: 'u2-4-two-digit-mult',
        kpId: 'u2-4-kp3-word',
        kind: i <= 40 ? 'choice' : 'word',
        difficulty: i <= 40 ? 'intermediate' : 'challenge',
        prompt: `文具店卖出 ${boxes} 盒钢笔，每盒有 ${perBox} 支，每支卖 ${price} 元，一共卖了多少元？`,
        options: i <= 40 ? numOpts(rng, total, [boxes * perBox, perBox * price, total + 100]) : undefined,
        correctAnswer: String(total),
        answerFormat: 'number',
        unitSuffix: '元',
        explanation: [
          `第一步算总支数：${boxes} × ${perBox} = ${boxes * perBox}（支）。`,
          `第二步算总价：${boxes * perBox} × ${price} = ${total}（元）！`,
        ],
        labPreset: { unitId: 'u2-4-two-digit-mult', a: perBox, b: price },
        meta: { primaryMisconception: 'two_digit_shift_error' },
      });
    } else {
      // Two-step division
      const teams = randInt(rng, 2, 5);
      const groups = randInt(rng, 3, 6);
      const perGroup = randInt(rng, 8, 18);
      const total = teams * groups * perGroup;
      qs.push({
        id: `u2-4-kp3-q${String(i).padStart(3, '0')}`,
        unitId: 'u2-4-two-digit-mult',
        kpId: 'u2-4-kp3-word',
        kind: i <= 40 ? 'choice' : 'word',
        difficulty: i <= 40 ? 'intermediate' : 'challenge',
        prompt: `体操表演有 ${total} 名同学，平均分成 ${teams} 个大队，每个大队又平均分成 ${groups} 个小组，每个小组有多少人？`,
        options: i <= 40 ? numOpts(rng, perGroup, [total / teams, total / groups, perGroup + 2]) : undefined,
        correctAnswer: String(perGroup),
        answerFormat: 'number',
        unitSuffix: '人',
        explanation: [
          `先算总小组数：${teams} × ${groups} = ${teams * groups}（组），再算每组人数：${total} ÷ ${teams * groups} = ${perGroup}（人）！`,
        ],
        labPreset: { unitId: 'u2-4-two-digit-mult', a: teams * 10, b: groups * 10 },
        meta: { primaryMisconception: 'two_digit_shift_error' },
      });
    }
  }
  return qs;
}

export function registerUnit24QuestionPools() {
  registerQuestionPool('u2-4-kp1-oral', generateM2Kp1Questions);
  registerQuestionPool('u2-4-kp2-written', generateM2Kp2Questions);
  registerQuestionPool('u2-4-kp3-word', generateM2Kp3Questions);
}
