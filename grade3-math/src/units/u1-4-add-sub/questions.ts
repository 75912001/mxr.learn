import type { Question } from '../../types/curriculum';
import { createSeededRng, pickOne, randInt, shuffleWithRng } from '../../engine/seededRandom';
import { registerQuestionPool } from '../../engine/questionEngine';

function makeUniqueOptions(
  rng: () => number,
  correct: number,
  distractors: number[]
): { label: string; value: string }[] {
  const set = new Set<number>([correct]);
  for (const d of distractors) {
    if (d > 0 && d !== correct) set.add(d);
    if (set.size >= 4) break;
  }
  let offset = 10;
  while (set.size < 4) {
    const candidate = correct + offset;
    if (candidate > 0) set.add(candidate);
    offset = offset > 0 ? -offset : -offset + 10;
  }
  return shuffleWithRng(
    rng,
    Array.from(set).map((n) => ({ label: String(n), value: String(n) }))
  );
}

/** KP1: 三位数进位与连续进位加法 — strictly 100 unique questions */
export function generateKp1AdditionQuestions(): Question[] {
  const rng = createSeededRng(30401);
  const questions: Question[] = [];
  const usedPairs = new Set<string>();

  const pickPair = (
    requireOnesCarry: boolean,
    requireTensCarry: boolean,
    allowTwoDigitB = false
  ): [number, number] => {
    for (let guard = 0; guard < 500; guard++) {
      const a = randInt(rng, 124, 789);
      const b = allowTwoDigitB ? randInt(rng, 25, 98) : randInt(rng, 115, 689);
      const a0 = a % 10;
      const b0 = b % 10;
      const a1 = Math.floor((a % 100) / 10);
      const b1 = Math.floor((b % 100) / 10);
      const c1 = a0 + b0 >= 10;
      const c2 = a1 + b1 + (c1 ? 1 : 0) >= 10;
      if (requireOnesCarry && !c1) continue;
      if (!requireOnesCarry && c1) continue;
      if (requireTensCarry && !c2) continue;
      if (!requireTensCarry && c2) continue;
      const key = `${a}+${b}`;
      if (!usedPairs.has(key)) {
        usedPairs.add(key);
        return [a, b];
      }
    }
    return [368, 275];
  };

  // 1-20: Basic choice (single carry or no carry)
  for (let i = 1; i <= 20; i++) {
    const needCarry = i > 5;
    const [a, b] = pickPair(needCarry, false, i % 5 === 0);
    const ans = a + b;
    questions.push({
      id: `u1-4-kp1-q${String(i).padStart(3, '0')}`,
      unitId: 'u1-4-add-sub',
      kpId: 'u1-4-kp1-addition',
      kind: 'choice',
      difficulty: 'basic',
      prompt: `计算 ${a} + ${b} = （  ）`,
      visual: { type: 'vertical-calc', op: '+', a, b },
      options: makeUniqueOptions(rng, ans, [
        ans - 10,
        ans + 10,
        b < 100 ? a + b * 10 : ans - 100,
      ]),
      correctAnswer: String(ans),
      answerFormat: 'number',
      explanation: [
        `相同数位对齐，从个位算起：${a % 10} + ${b % 10} = ${(a % 10) + (b % 10)}${needCarry ? '（满十向十位进 1）' : ''}。`,
        `十位相加${needCarry ? '并加上进位 1' : ''}，百位相加，得到正确结果 ${ans}。`,
      ],
      labPreset: { unitId: 'u1-4-add-sub', op: '+', a, b, note: '错题竖式重演' },
      meta: { op: '+', a, b },
    });
  }

  // 21-40: Basic judge (spot common carry or alignment mistakes)
  for (let i = 21; i <= 40; i++) {
    const isCorrectStmt = i % 2 === 0;
    const [a, b] = pickPair(true, i > 30, i % 4 === 1);
    const trueAns = a + b;
    const wrongAns = b < 100 && i % 4 === 1 ? a + b * 10 : trueAns - 10;
    const shown = isCorrectStmt ? trueAns : wrongAns;
    const primaryMis =
      !isCorrectStmt && b < 100 && i % 4 === 1 ? 'digit_alignment_error' : 'carry_forgot_add';

    questions.push({
      id: `u1-4-kp1-q${String(i).padStart(3, '0')}`,
      unitId: 'u1-4-add-sub',
      kpId: 'u1-4-kp1-addition',
      kind: 'judge',
      difficulty: 'basic',
      prompt: `小迷糊算出的竖式结果是：${a} + ${b} = ${shown}。请你当小老师判断：他算对了吗？`,
      visual: { type: 'vertical-calc', op: '+', a, b, showResult: true, givenWrongResult: shown },
      options: [
        { label: '✓ 算对了', value: '对' },
        { label: '✗ 算错了', value: '错' },
      ],
      correctAnswer: isCorrectStmt ? '对' : '错',
      answerFormat: 'text',
      explanation: isCorrectStmt
        ? [`经过逐位相加并加上进位，${a} + ${b} = ${trueAns}，完全正确！`]
        : [
            `小迷糊算错了！正确结果应该是 ${trueAns}，而不是 ${shown}。`,
            primaryMis === 'digit_alignment_error'
              ? `错误原因：三位数加两位数时相同数位没有右端对齐！`
              : `错误原因：满十进位后，前一位忘记加上进上来的 1！`,
          ],
      labPreset: { unitId: 'u1-4-add-sub', op: '+', a, b, note: '验证竖式对错' },
      meta: { op: '+', a, b, primaryMisconception: primaryMis },
    });
  }

  // 41-65: Intermediate interactive vertical-fill (continuous carry)
  for (let i = 41; i <= 65; i++) {
    const [a, b] = pickPair(true, true, false);
    const ans = a + b;
    questions.push({
      id: `u1-4-kp1-q${String(i).padStart(3, '0')}`,
      unitId: 'u1-4-add-sub',
      kpId: 'u1-4-kp1-addition',
      kind: 'interactive',
      difficulty: 'intermediate',
      prompt: `请在下面的竖式框里，从个位开始依次填出 ${a} + ${b} 的结果：`,
      interactive: { kind: 'vertical-fill', op: '+', a, b },
      correctAnswer: String(ans),
      answerFormat: 'number',
      explanation: [
        `个位：${a % 10} + ${b % 10} = ${(a % 10) + (b % 10)}，写 ${ans % 10} 向十位进 1。`,
        `十位：${Math.floor((a % 100) / 10)} + ${Math.floor((b % 100) / 10)} + 1 = ${
          Math.floor((a % 100) / 10) + Math.floor((b % 100) / 10) + 1
        }，写 ${Math.floor((ans % 100) / 10)} 向百位进 1。`,
        `百位：${Math.floor(a / 100)} + ${Math.floor(b / 100)} + 1 = ${Math.floor(ans / 100)}，所以结果是 ${ans}。`,
      ],
      labPreset: { unitId: 'u1-4-add-sub', op: '+', a, b, note: '连续进位竖式演练' },
      meta: { op: '+', a, b },
    });
  }

  // 66-80: Intermediate direct fill (mixed carry & 3-digit + 2-digit)
  for (let i = 66; i <= 80; i++) {
    const twoDigit = i % 3 === 0;
    const [a, b] = pickPair(true, !twoDigit, twoDigit);
    const ans = a + b;
    questions.push({
      id: `u1-4-kp1-q${String(i).padStart(3, '0')}`,
      unitId: 'u1-4-add-sub',
      kpId: 'u1-4-kp1-addition',
      kind: 'fill',
      difficulty: 'intermediate',
      prompt: `直接写出得数：${a} + ${b} = （  ）`,
      visual: { type: 'vertical-calc', op: '+', a, b },
      correctAnswer: String(ans),
      answerFormat: 'number',
      explanation: [
        `列竖式右端对齐：${a} + ${b} = ${ans}。`,
        `别忘记检查每一位满十进上来的小“1”有没有加上！`,
      ],
      labPreset: { unitId: 'u1-4-add-sub', op: '+', a, b },
      meta: { op: '+', a, b },
    });
  }

  // 81-100: Challenge word problems (continuous carry & real-life stories)
  const wordTemplates = [
    (a: number, b: number) =>
      `阳光小学图书馆有绘本 ${a} 本，科技书有 ${b} 本，两种书一共有多少本？`,
    (a: number, b: number) =>
      `果园上午摘了 ${a} 千克苹果，下午又摘了 ${b} 千克，这一天一共摘了多少千克苹果？`,
    (a: number, b: number) =>
      `乐乐买一辆自行车花了 ${a} 元，买一个头盔和护具花了 ${b} 元，一共花了多少元？`,
    (a: number, b: number) =>
      `自然博物馆上午来了 ${a} 位游客，下午来了 ${b} 位游客，全天一共接待了多少位游客？`,
    (a: number, b: number) =>
      `植树节三年级种了 ${a} 棵树苗，四年级种了 ${b} 棵树苗，两个年级一共种了多少棵？`,
  ];
  const unitSuffixes = ['本', '千克', '元', '位', '棵'];

  for (let i = 81; i <= 100; i++) {
    const [a, b] = pickPair(true, true, false);
    const ans = a + b;
    const tplIdx = (i - 81) % wordTemplates.length;
    questions.push({
      id: `u1-4-kp1-q${String(i).padStart(3, '0')}`,
      unitId: 'u1-4-add-sub',
      kpId: 'u1-4-kp1-addition',
      kind: 'word',
      difficulty: 'challenge',
      prompt: wordTemplates[tplIdx](a, b),
      correctAnswer: String(ans),
      answerFormat: 'number',
      unitSuffix: unitSuffixes[tplIdx],
      explanation: [
        `求“一共有多少”用加法：${a} + ${b}。`,
        `个位满十进 1，十位满十再进 1，算出总数是 ${ans}${unitSuffixes[tplIdx]}。`,
      ],
      labPreset: { unitId: 'u1-4-add-sub', op: '+', a, b, note: '应用题算式演示' },
      meta: { op: '+', a, b },
    });
  }

  return questions;
}

/** KP2: 三位数退位与隔位退位减法 — strictly 100 unique questions */
export function generateKp2SubtractionQuestions(): Question[] {
  const rng = createSeededRng(30402);
  const questions: Question[] = [];
  const usedPairs = new Set<string>();

  const pickSubPair = (
    mode: 'single-borrow' | 'double-borrow' | 'zero-middle' | 'hundreds-zero'
  ): [number, number] => {
    for (let guard = 0; guard < 600; guard++) {
      let a: number;
      let b: number;
      if (mode === 'zero-middle') {
        const h = randInt(rng, 3, 9);
        const o = randInt(rng, 1, 7);
        a = h * 100 + o;
        const bh = randInt(rng, 1, h - 1);
        const bt = randInt(rng, 1, 8);
        const bo = randInt(rng, o + 1, 9);
        b = bh * 100 + bt * 10 + bo;
      } else if (mode === 'hundreds-zero') {
        const h = randInt(rng, 3, 9);
        a = h * 100;
        const bh = randInt(rng, 1, h - 1);
        const bt = randInt(rng, 1, 8);
        const bo = randInt(rng, 1, 9);
        b = bh * 100 + bt * 10 + bo;
      } else if (mode === 'double-borrow') {
        const h = randInt(rng, 4, 9);
        const t = randInt(rng, 1, 6);
        const o = randInt(rng, 0, 7);
        a = h * 100 + t * 10 + o;
        const bh = randInt(rng, 1, h - 2);
        const bt = randInt(rng, t, 8);
        const bo = randInt(rng, o + 1, 9);
        b = bh * 100 + bt * 10 + bo;
      } else {
        const h = randInt(rng, 3, 9);
        const t = randInt(rng, 4, 9);
        const o = randInt(rng, 0, 6);
        a = h * 100 + t * 10 + o;
        const bh = randInt(rng, 1, h - 1);
        const bt = randInt(rng, 1, t - 2);
        const bo = randInt(rng, o + 1, 9);
        b = bh * 100 + bt * 10 + bo;
      }
      if (a <= b) continue;
      const key = `${a}-${b}`;
      if (!usedPairs.has(key)) {
        usedPairs.add(key);
        return [a, b];
      }
    }
    return [304, 168];
  };

  // 1-20: Basic choice (single borrow)
  for (let i = 1; i <= 20; i++) {
    const [a, b] = pickSubPair('single-borrow');
    const ans = a - b;
    questions.push({
      id: `u1-4-kp2-q${String(i).padStart(3, '0')}`,
      unitId: 'u1-4-add-sub',
      kpId: 'u1-4-kp2-subtraction',
      kind: 'choice',
      difficulty: 'basic',
      prompt: `计算 ${a} - ${b} = （  ）`,
      visual: { type: 'vertical-calc', op: '-', a, b },
      options: makeUniqueOptions(rng, ans, [ans + 10, ans - 10, ans + 100]),
      correctAnswer: String(ans),
      answerFormat: 'number',
      explanation: [
        `个位 ${a % 10} 减 ${b % 10} 不够减，向十位借 1 当 10，用 ${(a % 10) + 10} - ${b % 10} = ${ans % 10}。`,
        `十位借走 1 后别忘先减 1！最后算出 ${a} - ${b} = ${ans}。`,
      ],
      labPreset: { unitId: 'u1-4-add-sub', op: '-', a, b, note: '退位减法重演' },
      meta: { op: '-', a, b },
    });
  }

  // 21-40: Basic judge (spot borrow_zero_trap / borrow_forgot_minus_one / reverse_subtraction)
  for (let i = 21; i <= 40; i++) {
    const isRight = i % 2 === 0;
    const isZero = i > 28;
    const [a, b] = pickSubPair(isZero ? 'zero-middle' : 'double-borrow');
    const ans = a - b;
    const wrongAns = isZero ? ans + 10 : ans + 110;
    const shown = isRight ? ans : wrongAns;
    const primaryMis = isZero ? 'borrow_zero_trap' : 'borrow_forgot_minus_one';
    questions.push({
      id: `u1-4-kp2-q${String(i).padStart(3, '0')}`,
      unitId: 'u1-4-add-sub',
      kpId: 'u1-4-kp2-subtraction',
      kind: 'judge',
      difficulty: 'basic',
      prompt: `判断下面这道退位减法算得对不对：${a} - ${b} = ${shown}`,
      visual: { type: 'vertical-calc', op: '-', a, b, showResult: true, givenWrongResult: shown },
      options: [
        { label: '✓ 算对了', value: '对' },
        { label: '✗ 算错了', value: '错' },
      ],
      correctAnswer: isRight ? '对' : '错',
      answerFormat: 'text',
      explanation: isRight
        ? [`验算：${ans} + ${b} = ${a}，完全正确！`]
        : [
            `算错了！正确结果应该是 ${ans}（可以验算：${ans} + ${b} = ${a}）。`,
            isZero
              ? `十位 0 上有退位点要看作 9，9 - ${Math.floor((b % 100) / 10)} = ${Math.floor((ans % 100) / 10)}。`
              : `被借位的前一位必须先减 1 再相减！`,
          ],
      labPreset: { unitId: 'u1-4-add-sub', op: '-', a, b, note: '核对退位过程' },
      meta: { op: '-', a, b, primaryMisconception: primaryMis },
    });
  }

  // 41-65: Intermediate interactive vertical-fill (double borrow + zero-middle)
  for (let i = 41; i <= 65; i++) {
    const mode = i % 2 === 0 ? 'zero-middle' : 'double-borrow';
    const [a, b] = pickSubPair(mode);
    const ans = a - b;
    questions.push({
      id: `u1-4-kp2-q${String(i).padStart(3, '0')}`,
      unitId: 'u1-4-add-sub',
      kpId: 'u1-4-kp2-subtraction',
      kind: 'interactive',
      difficulty: 'intermediate',
      prompt: `在竖式框中从个位起填入 ${a} - ${b} 的正确结果：`,
      interactive: { kind: 'vertical-fill', op: '-', a, b },
      correctAnswer: String(ans),
      answerFormat: 'number',
      explanation: [
        mode === 'zero-middle'
          ? `个位不够减，十位是 0，先向百位借 1 变 10，再借 1 给个位，十位剩 9！`
          : `个位、十位连续退位，记得在被借位的头顶打退位点！`,
        `算出结果：${a} - ${b} = ${ans}。`,
      ],
      labPreset: { unitId: 'u1-4-add-sub', op: '-', a, b, note: '退位竖式演示' },
      meta: { op: '-', a, b },
    });
  }

  // 66-80: Intermediate fill (整百数与中间有0专练)
  for (let i = 66; i <= 80; i++) {
    const mode = i % 2 === 0 ? 'hundreds-zero' : 'zero-middle';
    const [a, b] = pickSubPair(mode);
    const ans = a - b;
    questions.push({
      id: `u1-4-kp2-q${String(i).padStart(3, '0')}`,
      unitId: 'u1-4-add-sub',
      kpId: 'u1-4-kp2-subtraction',
      kind: 'fill',
      difficulty: 'intermediate',
      prompt: `挑战隔位退位：${a} - ${b} = （  ）`,
      visual: { type: 'vertical-calc', op: '-', a, b },
      correctAnswer: String(ans),
      answerFormat: 'number',
      explanation: [
        `记住口诀“0 上有点看作 9”：个位借 10 减 ${b % 10} 得 ${ans % 10}，十位 9 减 ${Math.floor((b % 100) / 10)} 得 ${Math.floor((ans % 100) / 10)}，百位少 1 后减 ${Math.floor(b / 100)} 得 ${Math.floor(ans / 100)}。`,
        `最终答案是 ${ans}。`,
      ],
      labPreset: { unitId: 'u1-4-add-sub', op: '-', a, b, note: '隔位退位 0 变 9' },
      meta: { op: '-', a, b },
    });
  }

  // 81-100: Challenge word problems (across zero & hundreds)
  const subTemplates = [
    (a: number, b: number) => `学校买来 ${a} 盒彩色粉笔，用掉了 ${b} 盒，还剩多少盒？`,
    (a: number, b: number) => `爸爸带了 ${a} 元去超市，买了一台电风扇花了 ${b} 元，还剩多少元？`,
    (a: number, b: number) => `一条长 ${a} 米的小路，已经修了 ${b} 米，还有多少米没修？`,
    (a: number, b: number) => `书店一共有 ${a} 本童话书，周末卖出 ${b} 本，现在书架上还剩多少本？`,
  ];
  const suffixes = ['盒', '元', '米', '本'];

  for (let i = 81; i <= 100; i++) {
    const [a, b] = pickSubPair(i % 3 === 0 ? 'hundreds-zero' : 'zero-middle');
    const ans = a - b;
    const idx = (i - 81) % subTemplates.length;
    questions.push({
      id: `u1-4-kp2-q${String(i).padStart(3, '0')}`,
      unitId: 'u1-4-add-sub',
      kpId: 'u1-4-kp2-subtraction',
      kind: 'word',
      difficulty: 'challenge',
      prompt: subTemplates[idx](a, b),
      correctAnswer: String(ans),
      answerFormat: 'number',
      unitSuffix: suffixes[idx],
      explanation: [
        `求“还剩多少”用减法：${a} - ${b}。`,
        `注意隔位退位时十位 0 上有点看作 9，算出还剩 ${ans}${suffixes[idx]}。`,
      ],
      labPreset: { unitId: 'u1-4-add-sub', op: '-', a, b, note: '应用题退位演示' },
      meta: { op: '-', a, b },
    });
  }

  return questions;
}

/** KP3: 加减法验算与生活解决问题 — strictly 100 unique questions */
export function generateKp3CheckAppsQuestions(): Question[] {
  const rng = createSeededRng(30403);
  const questions: Question[] = [];

  // 1-25: Basic choice — choose the right verification equation
  for (let i = 1; i <= 25; i++) {
    const isSub = i % 2 === 1;
    const a = randInt(rng, 250, 780);
    const b = randInt(rng, 115, isSub ? a - 80 : 210);
    const res = isSub ? a - b : a + b;
    if (isSub) {
      const correctOpt = `${res} + ${b} = ${a}`;
      const opts = shuffleWithRng(rng, [
        { label: correctOpt, value: correctOpt },
        { label: `${a} + ${res} = ${a + res}`, value: 'w1' },
        { label: `${a} + ${b} = ${a + b}`, value: 'w2' },
        { label: `${b} - ${res}`, value: 'w3' },
      ]);
      questions.push({
        id: `u1-4-kp3-q${String(i).padStart(3, '0')}`,
        unitId: 'u1-4-add-sub',
        kpId: 'u1-4-kp3-check-apps',
        kind: 'choice',
        difficulty: 'basic',
        prompt: `要验算减法「${a} - ${b} = ${res}」算得对不对，下面哪种方法正确？`,
        options: opts,
        correctAnswer: correctOpt,
        answerFormat: 'text',
        explanation: [
          `减法最常用的验算方法是「差 + 减数 = 被减数」。`,
          `这里把差 ${res} 和减数 ${b} 相加，看是否等于被减数 ${a}：${res} + ${b} = ${a}！`,
        ],
        labPreset: { unitId: 'u1-4-add-sub', op: '+', a: res, b, note: '用加法验算减法' },
        meta: { subtype: 'check', primaryMisconception: 'check_formula_confusion' },
      });
    } else {
      const correctOpt = `${res} - ${b} = ${a}`;
      const opts = shuffleWithRng(rng, [
        { label: correctOpt, value: correctOpt },
        { label: `${res} + ${a} = ${res + a}`, value: 'w1' },
        { label: `${a} - ${b}`, value: 'w2' },
        { label: `${res} + ${b} = ${res + b}`, value: 'w3' },
      ]);
      questions.push({
        id: `u1-4-kp3-q${String(i).padStart(3, '0')}`,
        unitId: 'u1-4-add-sub',
        kpId: 'u1-4-kp3-check-apps',
        kind: 'choice',
        difficulty: 'basic',
        prompt: `要验算加法「${a} + ${b} = ${res}」算得对不对，下面哪种减法验算正确？`,
        options: opts,
        correctAnswer: correctOpt,
        answerFormat: 'text',
        explanation: [
          `加法可以用「和 - 一个加数 = 另一个加数」来验算。`,
          `即用和 ${res} 减去加数 ${b}，看看是不是等于 ${a}。`,
        ],
        labPreset: { unitId: 'u1-4-add-sub', op: '-', a: res, b, note: '用减法验算加法' },
        meta: { subtype: 'check', primaryMisconception: 'check_formula_confusion' },
      });
    }
  }

  // 26-45: Basic judge — verification rule concepts
  const conceptJudges: { prompt: string; ans: '对' | '错'; exp: string }[] = [
    {
      prompt: '验算减法时，可以用「差 + 减数」看是否等于「被减数」。',
      ans: '对',
      exp: '完全正确！被减数是总数，差和减数是两部分，合起来等于被减数。',
    },
    {
      prompt: '验算 503 - 246 = 257 时，可以把 503 + 257 加起来验算。',
      ans: '错',
      exp: '不对哦！503 是总数（被减数），应该用差 257 + 减数 246，看等不等于 503。',
    },
    {
      prompt: '验算加法时，把两个加数交换位置再加一遍，如果和一样，说明通常算对了。',
      ans: '对',
      exp: '对！交换加数位置和不变，这是非常好用的加法验算方法。',
    },
    {
      prompt: '减法算式中，被减数一定比减数小。',
      ans: '错',
      exp: '错啦！在小学阶段减法中，被减数是被拿走的那一堆总数，大于或等于减数。',
    },
    {
      prompt: '已知 □ - 156 = 244，那么 □ 里的数应该用 244 + 156 来求。',
      ans: '对',
      exp: '完全正确！求被减数 = 差 + 减数 = 244 + 156 = 400。',
    },
  ];
  for (let i = 26; i <= 45; i++) {
    if (i <= 30) {
      const item = conceptJudges[i - 26];
      questions.push({
        id: `u1-4-kp3-q${String(i).padStart(3, '0')}`,
        unitId: 'u1-4-add-sub',
        kpId: 'u1-4-kp3-check-apps',
        kind: 'judge',
        difficulty: 'basic',
        prompt: item.prompt,
        options: [
          { label: '✓ 正确', value: '对' },
          { label: '✗ 错误', value: '错' },
        ],
        correctAnswer: item.ans,
        answerFormat: 'text',
        explanation: [item.exp],
        meta: { subtype: 'check', primaryMisconception: 'check_formula_confusion' },
      });
    } else {
      // Dynamic "is budget enough?" judgment
      const p1 = randInt(rng, 165, 389);
      const p2 = randInt(rng, 145, 365);
      const sum = p1 + p2;
      const budget = sum + (i % 2 === 0 ? randInt(rng, 15, 80) : -randInt(rng, 15, 75));
      const enough = budget >= sum;
      questions.push({
        id: `u1-4-kp3-q${String(i).padStart(3, '0')}`,
        unitId: 'u1-4-add-sub',
        kpId: 'u1-4-kp3-check-apps',
        kind: 'judge',
        difficulty: 'basic',
        prompt: `一件外套 ${p1} 元，一双运动鞋 ${p2} 元。妈妈带了 ${budget} 元，买这两样东西够吗？`,
        options: [
          { label: '✓ 够买', value: '够' },
          { label: '✗ 不够', value: '不够' },
        ],
        correctAnswer: enough ? '够' : '不够',
        answerFormat: 'text',
        explanation: [
          `先算总价：${p1} + ${p2} = ${sum} 元。`,
          `拿带的钱 ${budget} 元和总价 ${sum} 元比：${budget} ${enough ? '≥' : '<'} ${sum}，所以${enough ? '够买' : '不够买'}！`,
        ],
        labPreset: { unitId: 'u1-4-add-sub', op: '+', a: p1, b: p2, note: '计算总价判断是否够买' },
        meta: { op: '+', a: p1, b: p2 },
      });
    }
  }

  // 46-80: Intermediate fill — find missing number in equation (逆运算填空)
  for (let i = 46; i <= 80; i++) {
    const pattern = i % 3;
    if (pattern === 0) {
      // □ + b = sum
      const x = randInt(rng, 138, 485);
      const b = randInt(rng, 127, 395);
      const sum = x + b;
      questions.push({
        id: `u1-4-kp3-q${String(i).padStart(3, '0')}`,
        unitId: 'u1-4-add-sub',
        kpId: 'u1-4-kp3-check-apps',
        kind: 'fill',
        difficulty: 'intermediate',
        prompt: `想一想，括号里应该填几？（  ） + ${b} = ${sum}`,
        correctAnswer: String(x),
        answerFormat: 'number',
        explanation: [
          `已知和与一个加数，求另一个加数用减法：${sum} - ${b} = ${x}。`,
          `验算：${x} + ${b} = ${sum}。`,
        ],
        labPreset: { unitId: 'u1-4-add-sub', op: '-', a: sum, b, note: '逆运算求加数' },
        meta: { op: '-', a: sum, b, subtype: 'check' },
      });
    } else if (pattern === 1) {
      // □ - b = diff
      const b = randInt(rng, 135, 388);
      const diff = randInt(rng, 128, 425);
      const x = b + diff;
      questions.push({
        id: `u1-4-kp3-q${String(i).padStart(3, '0')}`,
        unitId: 'u1-4-add-sub',
        kpId: 'u1-4-kp3-check-apps',
        kind: 'fill',
        difficulty: 'intermediate',
        prompt: `想一想，被减数是多少？（  ） - ${b} = ${diff}`,
        correctAnswer: String(x),
        answerFormat: 'number',
        explanation: [
          `求被减数（总数），用「差 + 减数」：${diff} + ${b} = ${x}。`,
          `验算：${x} - ${b} = ${diff}。`,
        ],
        labPreset: { unitId: 'u1-4-add-sub', op: '+', a: diff, b, note: '差 + 减数 = 被减数' },
        meta: { op: '+', a: diff, b, subtype: 'check' },
      });
    } else {
      // a - □ = diff
      const a = randInt(rng, 405, 860);
      const diff = randInt(rng, 126, a - 120);
      const x = a - diff;
      questions.push({
        id: `u1-4-kp3-q${String(i).padStart(3, '0')}`,
        unitId: 'u1-4-add-sub',
        kpId: 'u1-4-kp3-check-apps',
        kind: 'fill',
        difficulty: 'intermediate',
        prompt: `想一想，减数是多少？${a} - （  ） = ${diff}`,
        correctAnswer: String(x),
        answerFormat: 'number',
        explanation: [
          `求减数，用「被减数 - 差」：${a} - ${diff} = ${x}。`,
          `验算：${a} - ${x} = ${diff}。`,
        ],
        labPreset: { unitId: 'u1-4-add-sub', op: '-', a, b: diff, note: '被减数 - 差 = 减数' },
        meta: { op: '-', a, b: diff, subtype: 'check' },
      });
    }
  }

  // 81-100: Challenge two-step / comparison word problems
  const names = ['小明', '小红', '乐乐', '朵朵', '浩浩'];
  for (let i = 81; i <= 100; i++) {
    const child = pickOne(rng, names);
    if (i % 2 === 0) {
      // Pay with round hundreds, buy two items -> change
      const p1 = randInt(rng, 138, 286);
      const p2 = randInt(rng, 125, 248);
      const total = p1 + p2;
      const paid = Math.ceil((total + 40) / 100) * 100;
      const change = paid - total;
      questions.push({
        id: `u1-4-kp3-q${String(i).padStart(3, '0')}`,
        unitId: 'u1-4-add-sub',
        kpId: 'u1-4-kp3-check-apps',
        kind: 'word',
        difficulty: 'challenge',
        prompt: `${child}买了一个 ${p1} 元的护眼台灯和一套 ${p2} 元的积木，付给收银员 ${paid} 元，应找回多少元？`,
        correctAnswer: String(change),
        answerFormat: 'number',
        unitSuffix: '元',
        explanation: [
          `第一步先算一共花了多少钱：${p1} + ${p2} = ${total}（元）。`,
          `第二步算找回多少钱：${paid} - ${total} = ${change}（元）。`,
        ],
        labPreset: { unitId: 'u1-4-add-sub', op: '-', a: paid, b: total, note: '算找零（整百退位）' },
        meta: { op: '-', a: paid, b: total },
      });
    } else {
      // "A has X, B has Y more/less than A, how many together or what is B?"
      const a = randInt(rng, 215, 486);
      const diff = randInt(rng, 68, 175);
      const b = a - diff;
      questions.push({
        id: `u1-4-kp3-q${String(i).padStart(3, '0')}`,
        unitId: 'u1-4-add-sub',
        kpId: 'u1-4-kp3-check-apps',
        kind: 'word',
        difficulty: 'challenge',
        prompt: `三年级收集了 ${a} 个矿泉水瓶，二年级比三年级少收集了 ${diff} 个。二年级收集了多少个？`,
        correctAnswer: String(b),
        answerFormat: 'number',
        unitSuffix: '个',
        explanation: [
          `二年级比三年级少，用减法：${a} - ${diff} = ${b}（个）。`,
          `顺手验算：${b} + ${diff} = ${a}，完全正确！`,
        ],
        labPreset: { unitId: 'u1-4-add-sub', op: '-', a, b: diff, note: '比多少减法演示' },
        meta: { op: '-', a, b: diff },
      });
    }
  }

  return questions;
}

export function registerUnit14QuestionPools() {
  registerQuestionPool('u1-4-kp1-addition', generateKp1AdditionQuestions);
  registerQuestionPool('u1-4-kp2-subtraction', generateKp2SubtractionQuestions);
  registerQuestionPool('u1-4-kp3-check-apps', generateKp3CheckAppsQuestions);
}
