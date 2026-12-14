import type { Question } from '../../types/curriculum';
import { createSeededRng, randInt, shuffleWithRng } from '../../engine/seededRandom';
import { registerQuestionPool } from '../../engine/questionEngine';

function numOpts(rng: () => number, correct: number, wrong: number[]) {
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

/** KP1: 有序搭配与含0数字组数 — 100 题 */
export function generateComboKp1Questions(): Question[] {
  const rng = createSeededRng(32801);
  const qs: Question[] = [];
  for (let i = 1; i <= 100; i++) {
    if (i <= 50) {
      // Wardrobe / Menu / Route multiplication pairing
      const a = randInt(rng, 2, 6);
      const b = randInt(rng, 2, 6);
      const ans = a * b;
      const scene = i % 3;
      const prompt =
        scene === 0
          ? `衣柜里有 ${a} 件不同的上衣和 ${b} 条不同的裤子，每次穿 1 件上衣配 1 条裤子，一共有多少种不同的穿法？`
          : scene === 1
            ? `早餐店有 ${a} 种饮料和 ${b} 种点心，选 1 种饮料配 1 种点心，一共有多少种不同的搭配？`
            : `从家到公园有 ${a} 条路，从公园到图书馆有 ${b} 条路，从家经过公园到图书馆共有多少种走法？`;
      qs.push({
        id: `u2-8-kp1-q${String(i).padStart(3, '0')}`,
        unitId: 'u2-8-combinatorics',
        kpId: 'u2-8-kp1-arrange',
        kind: i <= 25 ? 'choice' : 'fill',
        difficulty: i <= 25 ? 'basic' : 'intermediate',
        prompt,
        options: i <= 25 ? numOpts(rng, ans, [a + b, ans + 1, Math.max(1, ans - 1)]) : undefined,
        correctAnswer: String(ans),
        answerFormat: 'number',
        unitSuffix: '种',
        explanation: [`有序搭配用乘法：${a} × ${b} = ${ans} 种（注意不是相加哦）！`],
        labPreset: { unitId: 'u2-8-combinatorics', mode: 'outfits', topCount: Math.min(4, a), bottomCount: Math.min(5, b) },
      });
    } else {
      // 2-digit numbers from N cards (with or without 0!)
      const hasZero = i % 2 === 0;
      const count = randInt(rng, 3, 5);
      const ans = hasZero ? (count - 1) * (count - 1) : count * (count - 1);
      const cards = hasZero
        ? [0, 1, 3, 5, 7].slice(0, count)
        : [1, 2, 4, 6, 9].slice(0, count);
      qs.push({
        id: `u2-8-kp1-q${String(i).padStart(3, '0')}`,
        unitId: 'u2-8-combinatorics',
        kpId: 'u2-8-kp1-arrange',
        kind: i <= 75 ? 'choice' : 'word',
        difficulty: hasZero ? 'challenge' : 'intermediate',
        prompt: `用数字卡片 ${cards.join('、')} 一共能组成多少个没有重复数字的两位数？`,
        options:
          i <= 75
            ? numOpts(rng, ans, [count * (count - 1), count * count, ans - 2])
            : undefined,
        correctAnswer: String(ans),
        answerFormat: 'number',
        unitSuffix: '个',
        explanation: hasZero
          ? [
              `⚠️ 0 不能排在十位！十位只能选 ${count - 1} 个非零数字，个位从剩下的 ${count - 1} 张（含 0）里选：${count - 1} × ${count - 1} = ${ans} 个！`,
            ]
          : [`十位有 ${count} 种选法，个位从剩下 ${count - 1} 张里选：${count} × ${count - 1} = ${ans} 个！`],
        labPreset: { unitId: 'u2-8-combinatorics', mode: 'digits', digits: cards },
        meta: { primaryMisconception: 'combo_zero_leading' },
      });
    }
  }
  return qs;
}

/** KP2: 两两握手/比赛不重复组合 — 100 题 */
export function generateComboKp2Questions(): Question[] {
  const rng = createSeededRng(32802);
  const qs: Question[] = [];
  for (let i = 1; i <= 100; i++) {
    const n = randInt(rng, 3, 8);
    const ans = (n * (n - 1)) / 2;
    const wrongDouble = n * (n - 1);
    const scene = i % 3;

    if (i <= 40) {
      qs.push({
        id: `u2-8-kp2-q${String(i).padStart(3, '0')}`,
        unitId: 'u2-8-combinatorics',
        kpId: 'u2-8-kp2-combine',
        kind: 'choice',
        difficulty: 'basic',
        prompt:
          scene === 0
            ? `${n} 个好朋友见面，每两个人握一次手，一共要握多少次手？`
            : scene === 1
              ? `${n} 支足球队进行单循环比赛（每两队踢 1 场），一共要踢多少场？`
              : `${n} 位同学之间每两人通一次电话，一共要通多少次电话？`,
        options: numOpts(rng, ans, [wrongDouble, n, ans + 1]),
        correctAnswer: String(ans),
        answerFormat: 'number',
        explanation: [
          `两人之间不分先后只算一次！用有序连线相加：${Array.from({ length: n - 1 }, (_, k) => n - 1 - k).join(' + ')} = ${ans}！`,
        ],
        labPreset: { unitId: 'u2-8-combinatorics', mode: 'matches', teamCount: Math.min(6, n) },
        meta: { subtype: 'combine', primaryMisconception: 'combo_double_count' },
      });
    } else if (i <= 65) {
      const right = i % 2 === 0;
      const shown = right ? ans : wrongDouble;
      qs.push({
        id: `u2-8-kp2-q${String(i).padStart(3, '0')}`,
        unitId: 'u2-8-combinatorics',
        kpId: 'u2-8-kp2-combine',
        kind: 'judge',
        difficulty: 'intermediate',
        prompt: `判断对错：${n} 支篮球队每两队比赛 1 场，一共要比 ${shown} 场。`,
        options: [
          { label: '✓ 正确', value: '对' },
          { label: '✗ 错误', value: '错' },
        ],
        correctAnswer: right ? '对' : '错',
        answerFormat: 'text',
        explanation: [`每两队只比 1 场不重复，场次 = ${ans} 场（不能算成 ${wrongDouble} 场）！`],
        labPreset: { unitId: 'u2-8-combinatorics', mode: 'matches', teamCount: Math.min(6, n) },
        meta: { subtype: 'combine', primaryMisconception: 'combo_double_count' },
      });
    } else {
      qs.push({
        id: `u2-8-kp2-q${String(i).padStart(3, '0')}`,
        unitId: 'u2-8-combinatorics',
        kpId: 'u2-8-kp2-combine',
        kind: i <= 85 ? 'fill' : 'word',
        difficulty: 'challenge',
        prompt: `袋子里有 ${n} 种不同口味的水果糖，每次任意选 2 种不同的拼成一袋，一共有多少种不同的选法？`,
        correctAnswer: String(ans),
        answerFormat: 'number',
        unitSuffix: '种',
        explanation: [`任意选 2 种不分先后：${Array.from({ length: n - 1 }, (_, k) => n - 1 - k).join(' + ')} = ${ans} 种！`],
        labPreset: { unitId: 'u2-8-combinatorics', mode: 'matches', teamCount: Math.min(6, n) },
        meta: { subtype: 'combine', primaryMisconception: 'combo_double_count' },
      });
    }
  }
  return qs;
}

export function registerUnit28QuestionPools() {
  registerQuestionPool('u2-8-kp1-arrange', generateComboKp1Questions);
  registerQuestionPool('u2-8-kp2-combine', generateComboKp2Questions);
}
