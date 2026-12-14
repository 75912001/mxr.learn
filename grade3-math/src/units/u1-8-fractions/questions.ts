import type { Question } from '../../types/curriculum';
import { createSeededRng, pickOne, randInt, shuffleWithRng } from '../../engine/seededRandom';
import { registerQuestionPool } from '../../engine/questionEngine';

const CN_NUM = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
function fracCn(n: number, d: number): string {
  return `${CN_NUM[d] ?? d}分之${CN_NUM[n] ?? n}`;
}

/** KP1: 认识几分之一与几分之几 — strictly 100 unique questions */
export function generateFractionKp1Questions(): Question[] {
  const rng = createSeededRng(30801);
  const questions: Question[] = [];

  // 1-25: Basic choice — identify fraction from shaded circle or bar
  for (let i = 1; i <= 25; i++) {
    const den = randInt(rng, 3, 9);
    const num = randInt(rng, 1, den - 1);
    const useBar = i % 2 === 0;
    const correct = `${num}/${den}`;
    const distractors = new Set<string>([correct]);
    distractors.add(`${den}/${num}`); // numerator/denominator swap trap
    distractors.add(`${den - num}/${den}`); // unshaded trap
    distractors.add(`${num}/${den + 1}`);
    if (distractors.size < 4) distractors.add(`${Math.max(1, num - 1)}/${den}`);
    if (distractors.size < 4) distractors.add(`${Math.min(den, num + 1)}/${den}`);

    questions.push({
      id: `u1-8-kp1-q${String(i).padStart(3, '0')}`,
      unitId: 'u1-8-fractions',
      kpId: 'u1-8-kp1-meaning',
      kind: 'choice',
      difficulty: 'basic',
      prompt: `下面这个图形被平均分成了 ${den} 份，涂色部分用分数表示是（  ）`,
      visual: {
        type: useBar ? 'fraction-bar' : 'fraction-circle',
        denominator: den,
        shaded: num,
      },
      options: shuffleWithRng(
        rng,
        Array.from(distractors)
          .slice(0, 4)
          .map((f) => ({ label: f, value: f }))
      ),
      correctAnswer: correct,
      answerFormat: 'fraction',
      explanation: [
        `先数一共平均分成了 ${den} 份，写在分数线下面（分母 = ${den}）。`,
        `再数涂了颜色的有 ${num} 份，写在分数线上面（分子 = ${num}），所以是 ${correct}（读作${fracCn(num, den)}）。`,
      ],
      labPreset: {
        unitId: 'u1-8-fractions',
        mode: 'explore',
        shape: useBar ? 'bar' : 'pizza',
        leftNum: num,
        leftDen: den,
        note: `查看 ${correct} 图示`,
      },
      meta: { subtype: 'identify', num, den },
    });
  }

  // 26-45: Basic judge — equal vs unequal parts & reading/writing rules
  for (let i = 26; i <= 45; i++) {
    const isUnequalTrap = i % 2 === 0;
    const den = randInt(rng, 3, 6);
    const num = isUnequalTrap ? 1 : randInt(rng, 1, den - 1);
    const useBar = i % 3 === 0;
    if (isUnequalTrap) {
      questions.push({
        id: `u1-8-kp1-q${String(i).padStart(3, '0')}`,
        unitId: 'u1-8-fractions',
        kpId: 'u1-8-kp1-meaning',
        kind: 'judge',
        difficulty: 'basic',
        prompt: `看图判断：下图的涂色部分可以直接用 1/${den} 来表示吗？`,
        visual: {
          type: useBar ? 'fraction-bar' : 'fraction-circle',
          denominator: den,
          shaded: 1,
          unequalParts: true,
        },
        options: [
          { label: '✓ 可以', value: '对' },
          { label: '✗ 不可以', value: '错' },
        ],
        correctAnswer: '错',
        answerFormat: 'text',
        explanation: [
          `不可以！仔细看图，这 ${den} 块切得一大一小，没有“平均分”！`,
          `只有把整体平均分成 ${den} 份，其中的 1 份才能写成 1/${den}。`,
        ],
        labPreset: {
          unitId: 'u1-8-fractions',
          mode: 'explore',
          shape: useBar ? 'bar' : 'pizza',
          leftNum: 1,
          leftDen: den,
          unequalDemo: true,
          note: '非平均分陷阱演示',
        },
        meta: { subtype: 'unequal', primaryMisconception: 'unequal_parts_trap' },
      });
    } else {
      const rightStatement = i % 4 === 1;
      const shownStr = rightStatement ? `${num}/${den}` : `${den}/${num}`;
      questions.push({
        id: `u1-8-kp1-q${String(i).padStart(3, '0')}`,
        unitId: 'u1-8-fractions',
        kpId: 'u1-8-kp1-meaning',
        kind: 'judge',
        difficulty: 'basic',
        prompt: `看图判断：下图的涂色部分用分数表示是 ${shownStr}，对吗？`,
        visual: {
          type: useBar ? 'fraction-bar' : 'fraction-circle',
          denominator: den,
          shaded: num,
        },
        options: [
          { label: '✓ 对', value: '对' },
          { label: '✗ 错', value: '错' },
        ],
        correctAnswer: rightStatement ? '对' : '错',
        answerFormat: 'text',
        explanation: rightStatement
          ? [`正确！图形平均分成 ${den} 份，涂了 ${num} 份，正好是 ${num}/${den}。`]
          : [
              `不对哦！分子和分母写反啦！总份数 ${den} 在下面当分母，涂色份数 ${num} 在上面当分子，应该是 ${num}/${den}。`,
            ],
        labPreset: {
          unitId: 'u1-8-fractions',
          mode: 'explore',
          shape: useBar ? 'bar' : 'pizza',
          leftNum: num,
          leftDen: den,
        },
        meta: { subtype: 'identify', num, den, primaryMisconception: 'numerator_denom_swap' },
      });
    }
  }

  // 46-70: Intermediate interactive — click slices/bars to shade the target fraction!
  for (let i = 46; i <= 70; i++) {
    const den = randInt(rng, 3, 8);
    const num = randInt(rng, 1, den - 1);
    const shape = i % 2 === 0 ? 'bar' : 'pizza';
    questions.push({
      id: `u1-8-kp1-q${String(i).padStart(3, '0')}`,
      unitId: 'u1-8-fractions',
      kpId: 'u1-8-kp1-meaning',
      kind: 'interactive',
      difficulty: 'intermediate',
      prompt: `请点击下面的${shape === 'pizza' ? '披萨' : '分数条'}，涂出「${fracCn(num, den)}」（${num}/${den}）：`,
      interactive: {
        kind: 'shade-fraction',
        shape,
        denominator: den,
        targetShaded: num,
      },
      correctAnswer: `${num}/${den}`,
      answerFormat: 'fraction',
      explanation: [
        `${num}/${den} 表示在平均分成的 ${den} 份中，涂上任意 ${num} 份！`,
      ],
      labPreset: {
        unitId: 'u1-8-fractions',
        mode: 'explore',
        shape,
        leftNum: num,
        leftDen: den,
        note: `动手涂出 ${num}/${den}`,
      },
      meta: { subtype: 'shade', num, den },
    });
  }

  // 71-85: Intermediate fill — write fraction from text description ("5个1/7是多少")
  for (let i = 71; i <= 85; i++) {
    const den = randInt(rng, 4, 10);
    const num = randInt(rng, 2, den - 1);
    const pattern = i % 2;
    questions.push({
      id: `u1-8-kp1-q${String(i).padStart(3, '0')}`,
      unitId: 'u1-8-fractions',
      kpId: 'u1-8-kp1-meaning',
      kind: 'fill',
      difficulty: 'intermediate',
      prompt:
        pattern === 0
          ? `${num} 个 1/${den} 合起来是（  ）（请用分数形式如 3/5 作答）`
          : `把一根绳子平均剪成 ${den} 段，取其中的 ${num} 段，占这根绳子的（  ）`,
      correctAnswer: `${num}/${den}`,
      answerFormat: 'fraction',
      explanation: [
        `${num} 个 1/${den} 分子是 ${num}，分母是 ${den}，写作 ${num}/${den}（读作${fracCn(num, den)}）。`,
      ],
      labPreset: {
        unitId: 'u1-8-fractions',
        mode: 'explore',
        shape: 'bar',
        leftNum: num,
        leftDen: den,
      },
      meta: { subtype: 'identify', num, den },
    });
  }

  // 86-100: Challenge word & complement problems ("涂了3/7，没涂色占几分之几？")
  const items = ['巧克力', '生日蛋糕', '长方形彩纸', '披萨', '彩带'];
  for (let i = 86; i <= 100; i++) {
    const den = randInt(rng, 5, 10);
    const taken = randInt(rng, 1, den - 2);
    const rest = den - taken;
    const item = pickOne(rng, items);
    questions.push({
      id: `u1-8-kp1-q${String(i).padStart(3, '0')}`,
      unitId: 'u1-8-fractions',
      kpId: 'u1-8-kp1-meaning',
      kind: 'word',
      difficulty: 'challenge',
      prompt: `把一块${item}平均分成 ${den} 份，乐乐拿走了 ${taken} 份，剩下的部分占整块${item}的几分之几？`,
      visual: {
        type: i % 2 === 0 ? 'fraction-bar' : 'fraction-circle',
        denominator: den,
        shaded: taken,
      },
      correctAnswer: `${rest}/${den}`,
      answerFormat: 'fraction',
      explanation: [
        `总共有 ${den} 份，拿走 ${taken} 份，还剩下 ${den} - ${taken} = ${rest} 份。`,
        `所以剩下的占整块的 ${rest}/${den}！`,
      ],
      labPreset: {
        unitId: 'u1-8-fractions',
        mode: 'explore',
        shape: i % 2 === 0 ? 'bar' : 'pizza',
        leftNum: rest,
        leftDen: den,
      },
      meta: { subtype: 'identify', num: rest, den },
    });
  }

  return questions;
}

/** KP2: 分数大小比较 — strictly 100 unique questions */
export function generateFractionKp2Questions(): Question[] {
  const rng = createSeededRng(30802);
  const questions: Question[] = [];

  // 1-40: Basic choice (> < =) — 20 unit fractions (1/a vs 1/b) + 20 same denominator
  for (let i = 1; i <= 40; i++) {
    const sameNum = i <= 20;
    let lNum: number, lDen: number, rNum: number, rDen: number;
    if (sameNum) {
      lNum = 1;
      rNum = 1;
      lDen = randInt(rng, 2, 9);
      do {
        rDen = randInt(rng, 2, 10);
      } while (rDen === lDen);
    } else {
      lDen = randInt(rng, 4, 10);
      rDen = lDen;
      lNum = randInt(rng, 1, lDen - 1);
      do {
        rNum = randInt(rng, 1, rDen - 1);
      } while (rNum === lNum);
    }
    const sym = lNum / lDen > rNum / rDen ? '>' : '<';
    questions.push({
      id: `u1-8-kp2-q${String(i).padStart(3, '0')}`,
      unitId: 'u1-8-fractions',
      kpId: 'u1-8-kp2-compare',
      kind: 'choice',
      difficulty: 'basic',
      prompt: `在括号里填入正确的符号：${lNum}/${lDen} （  ） ${rNum}/${rDen}`,
      visual:
        i <= 10 || (i >= 21 && i <= 30)
          ? { type: 'fraction-compare', left: [lNum, lDen], right: [rNum, rDen], showHints: true }
          : undefined,
      options: [
        { label: '＞（大于）', value: '>' },
        { label: '＜（小于）', value: '<' },
        { label: '＝（等于）', value: '=' },
      ],
      correctAnswer: sym,
      answerFormat: 'symbol',
      explanation: sameNum
        ? [
            `分子都是 1，把同一个整体分得份数越多，每一份越小！`,
            `因为 ${lDen} ${lDen < rDen ? '<' : '>'} ${rDen}，所以 ${lNum}/${lDen} ${sym} ${rNum}/${rDen}。`,
          ]
        : [
            `分母都是 ${lDen}（每份大小一样），直接比分子：${lNum} ${sym} ${rNum}，所以 ${lNum}/${lDen} ${sym} ${rNum}/${rDen}。`,
          ],
      labPreset: {
        unitId: 'u1-8-fractions',
        mode: 'compare',
        shape: 'bar',
        leftNum: lNum,
        leftDen: lDen,
        rightNum: rNum,
        rightDen: rDen,
        note: `重叠比较 ${lNum}/${lDen} 和 ${rNum}/${rDen}`,
      },
      meta: { subtype: 'compare', leftNum: lNum, leftDen: lDen, rightNum: rNum, rightDen: rDen },
    });
  }

  // 41-60: Intermediate judge — bust misconceptions (1/8 > 1/4? whole == n/n?)
  for (let i = 41; i <= 60; i++) {
    const mode = i % 3;
    if (mode === 0) {
      const smallD = randInt(rng, 2, 5);
      const bigD = randInt(rng, smallD + 2, 10);
      const claimTrue = i % 2 === 0;
      const statement = claimTrue
        ? `1/${smallD} > 1/${bigD}`
        : `1/${bigD} > 1/${smallD}`;
      questions.push({
        id: `u1-8-kp2-q${String(i).padStart(3, '0')}`,
        unitId: 'u1-8-fractions',
        kpId: 'u1-8-kp2-compare',
        kind: 'judge',
        difficulty: 'intermediate',
        prompt: `判断对错：${statement}，这个说法对吗？`,
        options: [
          { label: '✓ 正确', value: '对' },
          { label: '✗ 错误', value: '错' },
        ],
        correctAnswer: claimTrue ? '对' : '错',
        answerFormat: 'text',
        explanation: [
          `分子都是 1 时，分母越小，每一份反而越大！所以 1/${smallD} > 1/${bigD}。`,
        ],
        labPreset: {
          unitId: 'u1-8-fractions',
          mode: 'compare',
          shape: 'bar',
          leftNum: 1,
          leftDen: smallD,
          rightNum: 1,
          rightDen: bigD,
        },
        meta: {
          subtype: 'compare',
          leftNum: 1,
          leftDen: smallD,
          rightNum: 1,
          rightDen: bigD,
          primaryMisconception: 'fraction_larger_denom',
        },
      });
    } else if (mode === 1) {
      const den = randInt(rng, 3, 9);
      const num = randInt(rng, 1, den - 1);
      const claimTrue = i % 2 === 1;
      questions.push({
        id: `u1-8-kp2-q${String(i).padStart(3, '0')}`,
        unitId: 'u1-8-fractions',
        kpId: 'u1-8-kp2-compare',
        kind: 'judge',
        difficulty: 'intermediate',
        prompt: claimTrue
          ? `判断对错：${den}/${den} 等于 1，并且大于 ${num}/${den}。`
          : `判断对错：${num}/${den} 比 1 还要大。`,
        options: [
          { label: '✓ 正确', value: '对' },
          { label: '✗ 错误', value: '错' },
        ],
        correctAnswer: claimTrue ? '对' : '错',
        answerFormat: 'text',
        explanation: [
          `${den}/${den} 就是把整体平均分成 ${den} 份且全取完，正好等于 1；而 ${num}/${den} 只取了 ${num} 份，小于 1。`,
        ],
        labPreset: {
          unitId: 'u1-8-fractions',
          mode: 'compare',
          shape: 'bar',
          leftNum: den,
          leftDen: den,
          rightNum: num,
          rightDen: den,
        },
        meta: { subtype: 'compare', leftNum: den, leftDen: den, rightNum: num, rightDen: den },
      });
    } else {
      const d = randInt(rng, 4, 9);
      const a = randInt(rng, 1, d - 2);
      const b = randInt(rng, a + 1, d - 1);
      questions.push({
        id: `u1-8-kp2-q${String(i).padStart(3, '0')}`,
        unitId: 'u1-8-fractions',
        kpId: 'u1-8-kp2-compare',
        kind: 'judge',
        difficulty: 'intermediate',
        prompt: `判断对错：因为 ${a} < ${b}，所以 ${a}/${d} < ${b}/${d}。`,
        options: [
          { label: '✓ 正确', value: '对' },
          { label: '✗ 错误', value: '错' },
        ],
        correctAnswer: '对',
        answerFormat: 'text',
        explanation: [`分母都是 ${d}，每一份一样大，份数少就小，所以 ${a}/${d} < ${b}/${d} 完全正确！`],
        labPreset: {
          unitId: 'u1-8-fractions',
          mode: 'compare',
          shape: 'bar',
          leftNum: a,
          leftDen: d,
          rightNum: b,
          rightDen: d,
        },
        meta: { subtype: 'compare', leftNum: a, leftDen: d, rightNum: b, rightDen: d },
      });
    }
  }

  // 61-80: Intermediate choice — pick the largest / smallest among 4 fractions
  for (let i = 61; i <= 80; i++) {
    const findLargest = i % 2 === 1;
    const sameNum = i <= 70;
    if (sameNum) {
      const dens = shuffleWithRng(rng, [2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4);
      const targetDen = findLargest ? Math.min(...dens) : Math.max(...dens);
      const correct = `1/${targetDen}`;
      questions.push({
        id: `u1-8-kp2-q${String(i).padStart(3, '0')}`,
        unitId: 'u1-8-fractions',
        kpId: 'u1-8-kp2-compare',
        kind: 'choice',
        difficulty: 'intermediate',
        prompt: `下面四个分数中，哪一个${findLargest ? '最大' : '最小'}？`,
        options: dens.map((d) => ({ label: `1/${d}`, value: `1/${d}` })),
        correctAnswer: correct,
        answerFormat: 'fraction',
        explanation: [
          `这四个分数的分子都是 1：分母越${findLargest ? '小' : '大'}，分数就越${findLargest ? '大' : '小'}！`,
          `四个分母中 ${targetDen} 最${findLargest ? '小' : '大'}，所以 ${correct} 最${findLargest ? '大' : '小'}。`,
        ],
        labPreset: {
          unitId: 'u1-8-fractions',
          mode: 'compare',
          shape: 'bar',
          leftNum: 1,
          leftDen: Math.min(...dens),
          rightNum: 1,
          rightDen: Math.max(...dens),
        },
        meta: { subtype: 'compare', leftNum: 1, rightNum: 1, primaryMisconception: 'fraction_larger_denom' },
      });
    } else {
      const den = randInt(rng, 6, 10);
      const nums = shuffleWithRng(
        rng,
        Array.from({ length: den - 1 }, (_, k) => k + 1)
      ).slice(0, 4);
      const targetNum = findLargest ? Math.max(...nums) : Math.min(...nums);
      const correct = `${targetNum}/${den}`;
      questions.push({
        id: `u1-8-kp2-q${String(i).padStart(3, '0')}`,
        unitId: 'u1-8-fractions',
        kpId: 'u1-8-kp2-compare',
        kind: 'choice',
        difficulty: 'intermediate',
        prompt: `下面四个同分母分数中，哪一个${findLargest ? '最大' : '最小'}？`,
        options: nums.map((n) => ({ label: `${n}/${den}`, value: `${n}/${den}` })),
        correctAnswer: correct,
        answerFormat: 'fraction',
        explanation: [
          `分母都是 ${den}，分子越${findLargest ? '大' : '小'}分数就越${findLargest ? '大' : '小'}，所以是 ${correct}。`,
        ],
        labPreset: {
          unitId: 'u1-8-fractions',
          mode: 'compare',
          shape: 'bar',
          leftNum: Math.min(...nums),
          leftDen: den,
          rightNum: Math.max(...nums),
          rightDen: den,
        },
        meta: { subtype: 'compare', leftNum: Math.min(...nums), leftDen: den, rightNum: Math.max(...nums), rightDen: den },
      });
    }
  }

  // 81-100: Challenge word problems (same whole comparison & reverse reasoning)
  const food = ['西瓜', '披萨', '巧克力棒', '大月饼'];
  for (let i = 81; i <= 100; i++) {
    const item = pickOne(rng, food);
    if (i % 2 === 1) {
      const d1 = randInt(rng, 2, 5);
      const d2 = randInt(rng, d1 + 1, 9);
      const swapped = i % 4 === 1;
      const aDen = swapped ? d2 : d1;
      const bDen = swapped ? d1 : d2;
      const winner = aDen < bDen ? '小红' : '小明';
      questions.push({
        id: `u1-8-kp2-q${String(i).padStart(3, '0')}`,
        unitId: 'u1-8-fractions',
        kpId: 'u1-8-kp2-compare',
        kind: 'choice',
        difficulty: 'challenge',
        prompt: `两块同样大的${item}，小红吃了第一块的 1/${aDen}，小明吃了第二块的 1/${bDen}。谁吃得多？`,
        options: [
          { label: '小红吃得多', value: '小红' },
          { label: '小明吃得多', value: '小明' },
          { label: '两人一样多', value: '一样多' },
        ],
        correctAnswer: winner,
        answerFormat: 'text',
        explanation: [
          `同样大的${item}，比较 1/${aDen} 和 1/${bDen}：分子都是 1，分母越小每块越大！`,
          `因为 ${Math.min(aDen, bDen)} < ${Math.max(aDen, bDen)}，所以 ${winner} 吃得多！`,
        ],
        labPreset: {
          unitId: 'u1-8-fractions',
          mode: 'compare',
          shape: 'pizza',
          leftNum: 1,
          leftDen: aDen,
          rightNum: 1,
          rightDen: bDen,
        },
        meta: { subtype: 'compare', leftNum: 1, leftDen: aDen, rightNum: 1, rightDen: bDen },
      });
    } else {
      // Fill a valid denominator: 1/□ > 1/7 (max integer) or 3/8 < □/8 (min integer)
      const den = randInt(rng, 5, 9);
      const baseNum = randInt(rng, 2, den - 2);
      const minValid = baseNum + 1;
      questions.push({
        id: `u1-8-kp2-q${String(i).padStart(3, '0')}`,
        unitId: 'u1-8-fractions',
        kpId: 'u1-8-kp2-compare',
        kind: 'fill',
        difficulty: 'challenge',
        prompt: `要使 ${baseNum}/${den} < （  ）/${den} 成立，括号里最小能填整数几？`,
        correctAnswer: String(minValid),
        answerFormat: 'number',
        explanation: [
          `分母都是 ${den}，要让右边的分数更大，分子必须大于 ${baseNum}。`,
          `大于 ${baseNum} 的最小整数就是 ${minValid}！`,
        ],
        labPreset: {
          unitId: 'u1-8-fractions',
          mode: 'compare',
          shape: 'bar',
          leftNum: baseNum,
          leftDen: den,
          rightNum: minValid,
          rightDen: den,
        },
        meta: { subtype: 'compare', leftNum: baseNum, leftDen: den, rightNum: minValid, rightDen: den },
      });
    }
  }

  return questions;
}

/** KP3: 同分母分数加减与 1 减分数 — strictly 100 unique questions */
export function generateFractionKp3Questions(): Question[] {
  const rng = createSeededRng(30803);
  const questions: Question[] = [];

  // 1-25: Basic choice — same-denominator addition
  for (let i = 1; i <= 25; i++) {
    const den = randInt(rng, 4, 10);
    const n1 = randInt(rng, 1, den - 2);
    const n2 = randInt(rng, 1, den - n1);
    const sum = n1 + n2;
    const correct = sum === den ? '1' : `${sum}/${den}`;
    const opts = new Set<string>([correct]);
    opts.add(`${sum}/${den * 2}`); // classic add-denominator trap!
    if (sum < den) opts.add(`${Math.min(den, sum + 1)}/${den}`);
    if (sum > 1) opts.add(`${sum - 1}/${den}`);
    opts.add(`${sum}/${den + 1}`);
    while (opts.size < 4) opts.add(`${Math.max(1, sum - 2)}/${den}`);

    questions.push({
      id: `u1-8-kp3-q${String(i).padStart(3, '0')}`,
      unitId: 'u1-8-fractions',
      kpId: 'u1-8-kp3-arithmetic',
      kind: 'choice',
      difficulty: 'basic',
      prompt: `计算：${n1}/${den} + ${n2}/${den} = （  ）`,
      options: shuffleWithRng(
        rng,
        Array.from(opts)
          .slice(0, 4)
          .map((v) => ({ label: v === '1' ? `1（即 ${den}/${den}）` : v, value: v }))
      ),
      correctAnswer: correct,
      answerFormat: 'fraction',
      explanation: [
        `同分母分数相加：分母 ${den} 不变，分子相加 ${n1} + ${n2} = ${sum}。`,
        sum === den
          ? `结果是 ${den}/${den}，分子分母相等，正好等于 1！`
          : `所以结果是 ${sum}/${den}（千万不能把分母也加起来变成 ${sum}/${den * 2} 哦）。`,
      ],
      labPreset: {
        unitId: 'u1-8-fractions',
        mode: 'arithmetic',
        shape: 'pizza',
        leftNum: n1,
        leftDen: den,
        rightNum: n2,
        rightDen: den,
        op: '+',
        note: `拼合演示 ${n1}/${den} + ${n2}/${den}`,
      },
      meta: { subtype: 'add-sub', op: '+', n1, n2, den, fromWhole: false },
    });
  }

  // 26-45: Basic judge — catch "add denominators" and "1 minus fraction" traps
  for (let i = 26; i <= 45; i++) {
    const den = randInt(rng, 4, 9);
    const isWholeSub = i > 35;
    if (!isWholeSub) {
      const n1 = randInt(rng, 1, den - 2);
      const n2 = randInt(rng, 1, den - n1 - 1);
      const sum = n1 + n2;
      const isRight = i % 2 === 0;
      const shown = isRight ? `${sum}/${den}` : `${sum}/${den * 2}`;
      questions.push({
        id: `u1-8-kp3-q${String(i).padStart(3, '0')}`,
        unitId: 'u1-8-fractions',
        kpId: 'u1-8-kp3-arithmetic',
        kind: 'judge',
        difficulty: 'basic',
        prompt: `小迷糊这样算：${n1}/${den} + ${n2}/${den} = ${shown}。他算对了吗？`,
        options: [
          { label: '✓ 算对了', value: '对' },
          { label: '✗ 算错了', value: '错' },
        ],
        correctAnswer: isRight ? '对' : '错',
        answerFormat: 'text',
        explanation: isRight
          ? [`算对了！分母不变还是 ${den}，分子 ${n1}+${n2}=${sum}。`]
          : [
              `算错了！同分母相加时分母不能相加！正确结果应该是 ${sum}/${den}，而不是 ${sum}/${den * 2}。`,
            ],
        labPreset: {
          unitId: 'u1-8-fractions',
          mode: 'arithmetic',
          shape: 'bar',
          leftNum: n1,
          leftDen: den,
          rightNum: n2,
          rightDen: den,
          op: '+',
        },
        meta: {
          subtype: 'add-sub',
          op: '+',
          n1,
          n2,
          den,
          primaryMisconception: 'fraction_add_denoms',
        },
      });
    } else {
      const n2 = randInt(rng, 1, den - 1);
      const rest = den - n2;
      const isRight = i % 2 === 0;
      const shown = isRight ? `${rest}/${den}` : `${Math.max(1, rest - 1)}/${den}`;
      questions.push({
        id: `u1-8-kp3-q${String(i).padStart(3, '0')}`,
        unitId: 'u1-8-fractions',
        kpId: 'u1-8-kp3-arithmetic',
        kind: 'judge',
        difficulty: 'basic',
        prompt: `判断这道题算得对不对：1 - ${n2}/${den} = ${shown}`,
        options: [
          { label: '✓ 算对了', value: '对' },
          { label: '✗ 算错了', value: '错' },
        ],
        correctAnswer: isRight ? '对' : '错',
        answerFormat: 'text',
        explanation: [
          `把 1 转化成 ${den}/${den}，再减 ${n2}/${den}，得 ${rest}/${den}！`,
        ],
        labPreset: {
          unitId: 'u1-8-fractions',
          mode: 'arithmetic',
          shape: 'pizza',
          leftNum: den,
          leftDen: den,
          rightNum: n2,
          rightDen: den,
          op: '-',
          fromWhole: true,
        },
        meta: {
          subtype: 'add-sub',
          op: '-',
          n1: den,
          n2,
          den,
          fromWhole: true,
          primaryMisconception: 'whole_minus_fraction',
        },
      });
    }
  }

  // 46-65: Intermediate fill — same-denominator subtraction & addition
  for (let i = 46; i <= 65; i++) {
    const den = randInt(rng, 5, 10);
    const isSub = i % 2 === 0;
    const n1 = isSub ? randInt(rng, 3, den) : randInt(rng, 1, den - 2);
    const n2 = isSub ? randInt(rng, 1, n1 - 1) : randInt(rng, 1, den - n1);
    const ansNum = isSub ? n1 - n2 : n1 + n2;
    const ansStr = ansNum === den ? '1' : `${ansNum}/${den}`;
    questions.push({
      id: `u1-8-kp3-q${String(i).padStart(3, '0')}`,
      unitId: 'u1-8-fractions',
      kpId: 'u1-8-kp3-arithmetic',
      kind: 'fill',
      difficulty: 'intermediate',
      prompt: `计算并写出分数结果：${n1}/${den} ${isSub ? '-' : '+'} ${n2}/${den} = （  ）`,
      correctAnswer: ansStr,
      answerFormat: 'fraction',
      explanation: [
        `分母 ${den} 保持不变，分子计算 ${n1} ${isSub ? '-' : '+'} ${n2} = ${ansNum}。`,
        ansNum === den ? `${den}/${den} 也可以写成 1！` : `结果是 ${ansNum}/${den}。`,
      ],
      labPreset: {
        unitId: 'u1-8-fractions',
        mode: 'arithmetic',
        shape: 'bar',
        leftNum: n1,
        leftDen: den,
        rightNum: n2,
        rightDen: den,
        op: isSub ? '-' : '+',
      },
      meta: { subtype: 'add-sub', op: isSub ? '-' : '+', n1, n2, den, fromWhole: false },
    });
  }

  // 66-80: Intermediate fill — 1 minus fraction专练
  for (let i = 66; i <= 80; i++) {
    const den = randInt(rng, 3, 10);
    const n2 = randInt(rng, 1, den - 1);
    const rest = den - n2;
    questions.push({
      id: `u1-8-kp3-q${String(i).padStart(3, '0')}`,
      unitId: 'u1-8-fractions',
      kpId: 'u1-8-kp3-arithmetic',
      kind: 'fill',
      difficulty: 'intermediate',
      prompt: `把 1 转化成同分母分数来算：1 - ${n2}/${den} = （  ）`,
      correctAnswer: `${rest}/${den}`,
      answerFormat: 'fraction',
      explanation: [
        `看减数的分母是 ${den}，所以把 1 变成 ${den}/${den}。`,
        `${den}/${den} - ${n2}/${den} = ${rest}/${den}！`,
      ],
      labPreset: {
        unitId: 'u1-8-fractions',
        mode: 'arithmetic',
        shape: 'pizza',
        leftNum: den,
        leftDen: den,
        rightNum: n2,
        rightDen: den,
        op: '-',
        fromWhole: true,
        note: `1 - ${n2}/${den} 切分演示`,
      },
      meta: { subtype: 'add-sub', op: '-', n1: den, n2, den, fromWhole: true },
    });
  }

  // 81-100: Challenge word problems (two-part consumption + remainder from whole 1)
  const contexts = [
    { item: '一本故事书', act1: '第一天看了', act2: '第二天看了', rem: '还剩全书的几分之几没看' },
    { item: '一块菜地', act1: '种西红柿占了', act2: '种黄瓜占了', rem: '还剩这块菜地的几分之几没种' },
    { item: '一个大西瓜', act1: '爸爸吃了', act2: '妈妈吃了', rem: '还剩整个西瓜的几分之几' },
    { item: '一桶果汁', act1: '上午喝了', act2: '下午喝了', rem: '还剩整桶果汁的几分之几' },
  ];

  for (let i = 81; i <= 100; i++) {
    const den = randInt(rng, 6, 10);
    const n1 = randInt(rng, 1, Math.floor(den / 2) - 1);
    const n2 = randInt(rng, 1, den - n1 - 1);
    const sum = n1 + n2;
    const rest = den - sum;
    const ctx = contexts[(i - 81) % contexts.length];
    const askRemainder = i % 2 === 0;

    questions.push({
      id: `u1-8-kp3-q${String(i).padStart(3, '0')}`,
      unitId: 'u1-8-fractions',
      kpId: 'u1-8-kp3-arithmetic',
      kind: 'word',
      difficulty: 'challenge',
      prompt: askRemainder
        ? `${ctx.item}，${ctx.act1} ${n1}/${den}，${ctx.act2} ${n2}/${den}。${ctx.rem}？`
        : `${ctx.item}，${ctx.act1} ${n1}/${den}，${ctx.act2} ${n2}/${den}。两次一共占了整体的几分之几？`,
      correctAnswer: askRemainder ? `${rest}/${den}` : `${sum}/${den}`,
      answerFormat: 'fraction',
      explanation: askRemainder
        ? [
            `第一步先算一共用掉多少：${n1}/${den} + ${n2}/${den} = ${sum}/${den}。`,
            `第二步用整体 1 减去：1 - ${sum}/${den} = ${den}/${den} - ${sum}/${den} = ${rest}/${den}。`,
          ]
        : [
            `求一共占几分之几用加法：${n1}/${den} + ${n2}/${den} = ${sum}/${den}（分母不变，分子相加）。`,
          ],
      labPreset: askRemainder
        ? {
            unitId: 'u1-8-fractions',
            mode: 'arithmetic',
            shape: 'bar',
            leftNum: den,
            leftDen: den,
            rightNum: sum,
            rightDen: den,
            op: '-',
            fromWhole: true,
          }
        : {
            unitId: 'u1-8-fractions',
            mode: 'arithmetic',
            shape: 'bar',
            leftNum: n1,
            leftDen: den,
            rightNum: n2,
            rightDen: den,
            op: '+',
          },
      meta: {
        subtype: 'add-sub',
        op: askRemainder ? '-' : '+',
        n1: askRemainder ? den : n1,
        n2: askRemainder ? sum : n2,
        den,
        fromWhole: askRemainder,
      },
    });
  }

  return questions;
}

export function registerUnit18QuestionPools() {
  registerQuestionPool('u1-8-kp1-meaning', generateFractionKp1Questions);
  registerQuestionPool('u1-8-kp2-compare', generateFractionKp2Questions);
  registerQuestionPool('u1-8-kp3-arithmetic', generateFractionKp3Questions);
}
