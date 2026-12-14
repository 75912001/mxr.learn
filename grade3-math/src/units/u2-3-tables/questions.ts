import type { Question } from '../../types/curriculum';
import { createSeededRng, randInt, shuffleWithRng } from '../../engine/seededRandom';
import { registerQuestionPool } from '../../engine/questionEngine';

function numOpts(rng: () => number, correct: number, wrong: number[]) {
  const s = new Set<number>([correct]);
  for (const w of wrong) {
    if (w >= 0 && w !== correct) s.add(w);
    if (s.size >= 4) break;
  }
  let d = 2;
  while (s.size < 4) {
    s.add(correct + d);
    d += 2;
  }
  return shuffleWithRng(rng, Array.from(s).map((v) => ({ label: String(v), value: String(v) })));
}

/** KP1: 复式统计表概念与读数 — 100 题 */
export function generateTblKp1Questions(): Question[] {
  const rng = createSeededRng(32301);
  const qs: Question[] = [];
  const items = ['篮球', '书法', '围棋', '合唱'];

  for (let i = 1; i <= 100; i++) {
    const b = [randInt(rng, 4, 18), randInt(rng, 4, 18), randInt(rng, 4, 18), randInt(rng, 4, 18)];
    const g = [randInt(rng, 4, 18), randInt(rng, 4, 18), randInt(rng, 4, 18), randInt(rng, 4, 18)];
    const idx = i % 4;
    const isBoy = i % 2 === 0;
    const ans = isBoy ? b[idx] : g[idx];

    if (i <= 35) {
      qs.push({
        id: `u2-3-kp1-q${String(i).padStart(3, '0')}`,
        unitId: 'u2-3-tables',
        kpId: 'u2-3-kp1-read',
        kind: 'choice',
        difficulty: 'basic',
        prompt: `某班兴趣班复式表数据如下——男生：篮球${b[0]}人、书法${b[1]}人、围棋${b[2]}人、合唱${b[3]}人；女生：篮球${g[0]}人、书法${g[1]}人、围棋${g[2]}人、合唱${g[3]}人。请问${isBoy ? '男生' : '女生'}报「${items[idx]}」的有多少人？`,
        options: numOpts(rng, ans, [isBoy ? g[idx] : b[idx], b[idx] + g[idx], ans + 3]),
        correctAnswer: String(ans),
        answerFormat: 'number',
        unitSuffix: '人',
        explanation: [`用十字交叉法定位「${isBoy ? '男生' : '女生'}」行与「${items[idx]}」列，交叉数据是 ${ans} 人！`],
        labPreset: { unitId: 'u2-3-tables', dataset: 'clubs', merged: true },
        meta: { primaryMisconception: 'table_row_col_misread' },
      });
    } else if (i <= 65) {
      const right = i % 2 === 0;
      qs.push({
        id: `u2-3-kp1-q${String(i).padStart(3, '0')}`,
        unitId: 'u2-3-tables',
        kpId: 'u2-3-kp1-read',
        kind: 'judge',
        difficulty: 'basic',
        prompt: right
          ? '判断对错：复式统计表把几张项目相同的单式统计表合并在一起，更便于同时比较几组数据。'
          : '判断对错：任意两张项目完全不同的单式统计表都可以直接合并成一张复式统计表。',
        options: [
          { label: '✓ 正确', value: '对' },
          { label: '✗ 错误', value: '错' },
        ],
        correctAnswer: right ? '对' : '错',
        answerFormat: 'text',
        explanation: ['只有统计项目相同（有共同列或行）的单式统计表，才能合并成复式统计表。'],
        labPreset: { unitId: 'u2-3-tables', dataset: 'clubs', merged: true },
        meta: { primaryMisconception: 'table_row_col_misread' },
      });
    } else {
      // Find which item has the most boys/girls
      const arr = isBoy ? b : g;
      // Ensure unique max
      const maxVal = Math.max(...arr);
      const uniqueArr = arr.map((v, k) => (v === maxVal && k !== arr.indexOf(maxVal) ? v - 1 : v));
      const bestIdx = uniqueArr.indexOf(Math.max(...uniqueArr));
      qs.push({
        id: `u2-3-kp1-q${String(i).padStart(3, '0')}`,
        unitId: 'u2-3-tables',
        kpId: 'u2-3-kp1-read',
        kind: 'choice',
        difficulty: 'intermediate',
        prompt: `统计表中${isBoy ? '男生' : '女生'}各项目人数为：篮球${uniqueArr[0]}人、书法${uniqueArr[1]}人、围棋${uniqueArr[2]}人、合唱${uniqueArr[3]}人。${isBoy ? '男生' : '女生'}最喜欢哪一项？`,
        options: items.map((it) => ({ label: it, value: it })),
        correctAnswer: items[bestIdx],
        answerFormat: 'text',
        explanation: [`比较${isBoy ? '男生' : '女生'}这一行的四个数，最大的是 ${uniqueArr[bestIdx]}，对应「${items[bestIdx]}」！`],
        labPreset: { unitId: 'u2-3-tables', dataset: 'clubs', merged: true },
        meta: { primaryMisconception: 'table_row_col_misread' },
      });
    }
  }
  return qs;
}

/** KP2: 复式统计表合计与对比分析 — 100 题 */
export function generateTblKp2Questions(): Question[] {
  const rng = createSeededRng(32302);
  const qs: Question[] = [];
  for (let i = 1; i <= 100; i++) {
    const b1 = randInt(rng, 6, 20);
    const b2 = randInt(rng, 6, 20);
    const g1 = randInt(rng, 6, 20);
    const g2 = randInt(rng, 6, 20);
    const mode = i % 3;

    if (mode === 0) {
      // Column sum
      const sum = b1 + g1;
      qs.push({
        id: `u2-3-kp2-q${String(i).padStart(3, '0')}`,
        unitId: 'u2-3-tables',
        kpId: 'u2-3-kp2-analyze',
        kind: i <= 50 ? 'choice' : 'fill',
        difficulty: 'basic',
        prompt: `复式统计表显示：参加科普社的男生有 ${b1} 人、女生有 ${g1} 人；参加朗诵社的男生有 ${b2} 人、女生有 ${g2} 人。参加科普社的一共有多少人？`,
        options: i <= 50 ? numOpts(rng, sum, [b1 + b2, g1 + g2, Math.abs(b1 - g1)]) : undefined,
        correctAnswer: String(sum),
        answerFormat: 'number',
        unitSuffix: '人',
        explanation: [`求科普社列合计 = 男生 ${b1} + 女生 ${g1} = ${sum} 人！`],
        labPreset: { unitId: 'u2-3-tables', dataset: 'clubs', merged: true },
        meta: { primaryMisconception: 'table_row_col_misread' },
      });
    } else if (mode === 1) {
      // Difference between boys and girls
      const diff = Math.abs(b1 - g1);
      const more = b1 >= g1 ? '多' : '少';
      qs.push({
        id: `u2-3-kp2-q${String(i).padStart(3, '0')}`,
        unitId: 'u2-3-tables',
        kpId: 'u2-3-kp2-analyze',
        kind: 'fill',
        difficulty: 'intermediate',
        prompt: `统计表中三年级喜欢游泳的男生有 ${b1} 人，女生有 ${g1} 人。喜欢游泳的男生比女生${more}（  ）人。`,
        correctAnswer: String(diff),
        answerFormat: 'number',
        unitSuffix: '人',
        explanation: [`求相差多少用大数减小数：${Math.max(b1, g1)} - ${Math.min(b1, g1)} = ${diff} 人。`],
        labPreset: { unitId: 'u2-3-tables', dataset: 'clubs', merged: true },
        meta: { primaryMisconception: 'table_row_col_misread' },
      });
    } else {
      // Grand total of 2x2 table
      const grand = b1 + b2 + g1 + g2;
      qs.push({
        id: `u2-3-kp2-q${String(i).padStart(3, '0')}`,
        unitId: 'u2-3-tables',
        kpId: 'u2-3-kp2-analyze',
        kind: 'word',
        difficulty: 'challenge',
        prompt: `图书角借阅复式表：一班借故事书 ${b1} 本、科普书 ${b2} 本；二班借故事书 ${g1} 本、科普书 ${g2} 本。两个班一共借了多少本书？`,
        correctAnswer: String(grand),
        answerFormat: 'number',
        unitSuffix: '本',
        explanation: [`总计 = 一班 (${b1}+${b2}=${b1 + b2}) + 二班 (${g1}+${g2}=${g1 + g2}) = ${grand} 本！`],
        labPreset: { unitId: 'u2-3-tables', dataset: 'clubs', merged: true },
        meta: { primaryMisconception: 'table_row_col_misread' },
      });
    }
  }
  return qs;
}

export function registerUnit23QuestionPools() {
  registerQuestionPool('u2-3-kp1-read', generateTblKp1Questions);
  registerQuestionPool('u2-3-kp2-analyze', generateTblKp2Questions);
}
