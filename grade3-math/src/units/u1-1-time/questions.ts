import type { Question } from '../../types/curriculum';
import { createSeededRng, pickOne, randInt, shuffleWithRng } from '../../engine/seededRandom';
import { registerQuestionPool } from '../../engine/questionEngine';

function pad2(n: number) {
  return String(n).padStart(2, '0');
}

function numOpts(rng: () => number, correct: number, wrong: number[]) {
  const s = new Set<number>([correct]);
  for (const w of wrong) {
    if (w > 0 && w !== correct) s.add(w);
    if (s.size >= 4) break;
  }
  let step = 5;
  while (s.size < 4) {
    s.add(correct + step);
    step += 5;
  }
  return shuffleWithRng(rng, Array.from(s).map((v) => ({ label: String(v), value: String(v) })));
}

/** KP1: 认识秒与 1 分 = 60 秒 — 100 题 */
export function generateTimeKp1Questions(): Question[] {
  const rng = createSeededRng(30101);
  const qs: Question[] = [];

  // 1-35: Choice — second hand moves N large ticks / choose right unit
  const unitScenes = [
    { text: '系好一根红领巾大约需要 20（  ）', ans: '秒' },
    { text: '眨一下眼睛大约用 1（  ）', ans: '秒' },
    { text: '跑完 50 米短跑大约需要 10（  ）', ans: '秒' },
    { text: '一节数学课的时间是 40（  ）', ans: '分' },
    { text: '小学生每天大约睡 9（  ）', ans: '小时' },
    { text: '做一套眼保健操大约需要 5（  ）', ans: '分' },
    { text: '深呼吸一次大约需要 4（  ）', ans: '秒' },
    { text: '看一场电影大约需要 2（  ）', ans: '小时' },
  ];
  for (let i = 1; i <= 35; i++) {
    if (i <= 16) {
      const sc = unitScenes[(i - 1) % unitScenes.length];
      qs.push({
        id: `u1-1-kp1-q${String(i).padStart(3, '0')}`,
        unitId: 'u1-1-time',
        kpId: 'u1-1-kp1-seconds',
        kind: 'choice',
        difficulty: 'basic',
        prompt: `填合适的时间单位：${sc.text}`,
        options: [
          { label: '秒', value: '秒' },
          { label: '分', value: '分' },
          { label: '小时', value: '小时' },
        ],
        correctAnswer: sc.ans,
        answerFormat: 'text',
        explanation: [`结合生活经验判断：${sc.text.replace('（  ）', sc.ans)}。`],
        labPreset: { unitId: 'u1-1-time', mode: 'clock', startH: 8, startM: 0 },
        meta: { primaryMisconception: 'time_base100_trap' },
      });
    } else {
      const startTick = randInt(rng, 1, 6);
      const ticks = randInt(rng, 1, 6);
      const endTick = startTick + ticks;
      const ans = ticks * 5;
      qs.push({
        id: `u1-1-kp1-q${String(i).padStart(3, '0')}`,
        unitId: 'u1-1-time',
        kpId: 'u1-1-kp1-seconds',
        kind: 'choice',
        difficulty: 'basic',
        prompt: `钟面上秒针从数字 ${startTick} 走到数字 ${endTick}，一共经过了多少秒？`,
        visual: { type: 'clock-face', hour: 8, minute: 0, second: (endTick * 5) % 60 },
        options: numOpts(rng, ans, [ticks, ans + 5, ans - 5]),
        correctAnswer: String(ans),
        answerFormat: 'number',
        unitSuffix: '秒',
        explanation: [`秒针每走 1 大格是 5 秒，从 ${startTick} 到 ${endTick} 走了 ${ticks} 大格，${ticks} × 5 = ${ans} 秒！`],
        labPreset: { unitId: 'u1-1-time', mode: 'clock', startH: 8, startM: 0 },
        meta: { primaryMisconception: 'time_base100_trap' },
      });
    }
  }

  // 36-65: Judge — clock facts
  for (let i = 36; i <= 65; i++) {
    const mins = randInt(rng, 1, 5);
    const isRight = i % 2 === 0;
    const shown = isRight ? mins * 60 : mins * 100;
    qs.push({
      id: `u1-1-kp1-q${String(i).padStart(3, '0')}`,
      unitId: 'u1-1-time',
      kpId: 'u1-1-kp1-seconds',
      kind: 'judge',
      difficulty: 'intermediate',
      prompt: `判断对错：秒针走 ${mins} 圈，正好是 ${shown} 秒。`,
      options: [
        { label: '✓ 正确', value: '对' },
        { label: '✗ 错误', value: '错' },
      ],
      correctAnswer: isRight ? '对' : '错',
      answerFormat: 'text',
      explanation: [`秒针走 1 圈是 60 秒，走 ${mins} 圈是 ${mins} × 60 = ${mins * 60} 秒！`],
      labPreset: { unitId: 'u1-1-time', mode: 'clock', startH: 9, startM: 0 },
      meta: { primaryMisconception: 'time_base100_trap' },
    });
  }

  // 66-100: Fill & Word
  for (let i = 66; i <= 100; i++) {
    const isWord = i > 80;
    if (!isWord) {
      const m = randInt(rng, 2, 7);
      const ans = m * 60;
      qs.push({
        id: `u1-1-kp1-q${String(i).padStart(3, '0')}`,
        unitId: 'u1-1-time',
        kpId: 'u1-1-kp1-seconds',
        kind: 'fill',
        difficulty: 'intermediate',
        prompt: `${m} 分 = （  ）秒`,
        correctAnswer: String(ans),
        answerFormat: 'number',
        unitSuffix: '秒',
        explanation: [`1 分 = 60 秒，${m} 分就是 ${m} 个 60 秒：${m} × 60 = ${ans} 秒。`],
        labPreset: { unitId: 'u1-1-time', mode: 'clock', startH: 8, startM: 0 },
        meta: { primaryMisconception: 'time_base100_trap' },
      });
    } else {
      const perItem = randInt(rng, 4, 9);
      const count = randInt(rng, 5, 10);
      const total = perItem * count;
      qs.push({
        id: `u1-1-kp1-q${String(i).padStart(3, '0')}`,
        unitId: 'u1-1-time',
        kpId: 'u1-1-kp1-seconds',
        kind: 'word',
        difficulty: 'challenge',
        prompt: `乐乐每做 1 道口算题需要 ${perItem} 秒，照这样算，做 ${count} 道口算题需要多少秒？`,
        correctAnswer: String(total),
        answerFormat: 'number',
        unitSuffix: '秒',
        explanation: [`每道 ${perItem} 秒，${count} 道需要 ${perItem} × ${count} = ${total} 秒。`],
        labPreset: { unitId: 'u1-1-time', mode: 'clock', startH: 8, startM: 0 },
      });
    }
  }
  return qs;
}

/** KP2: 时间单位换算与大小比较 — 100 题 */
export function generateTimeKp2Questions(): Question[] {
  const rng = createSeededRng(30102);
  const qs: Question[] = [];

  for (let i = 1; i <= 100; i++) {
    if (i <= 40) {
      // m 分 s 秒 = ? 秒
      const m = randInt(rng, 1, 4);
      const s = randInt(rng, 5, 55);
      const ans = m * 60 + s;
      qs.push({
        id: `u1-1-kp2-q${String(i).padStart(3, '0')}`,
        unitId: 'u1-1-time',
        kpId: 'u1-1-kp2-conversion',
        kind: i <= 20 ? 'choice' : 'fill',
        difficulty: 'basic',
        prompt: `${m} 分 ${s} 秒 = （  ）秒`,
        options: i <= 20 ? numOpts(rng, ans, [m * 100 + s, ans + 10, ans - 10]) : undefined,
        correctAnswer: String(ans),
        answerFormat: 'number',
        unitSuffix: '秒',
        explanation: [`先把 ${m} 分化成 ${m * 60} 秒，再加 ${s} 秒：${m * 60} + ${s} = ${ans} 秒！`],
        labPreset: { unitId: 'u1-1-time', mode: 'clock', startH: 10, startM: 0 },
        meta: { primaryMisconception: 'time_base100_trap' },
      });
    } else if (i <= 70) {
      // Compare time (> < =)
      const m = randInt(rng, 1, 3);
      const s = randInt(rng, 10, 50);
      const leftSec = m * 60 + s;
      const delta = pickOne(rng, [-20, -10, 0, 10, 25]);
      const rightSec = Math.max(30, leftSec + delta);
      const sym = leftSec > rightSec ? '>' : leftSec < rightSec ? '<' : '=';
      qs.push({
        id: `u1-1-kp2-q${String(i).padStart(3, '0')}`,
        unitId: 'u1-1-time',
        kpId: 'u1-1-kp2-conversion',
        kind: 'choice',
        difficulty: 'intermediate',
        prompt: `比大小：${m} 分 ${s} 秒 （  ） ${rightSec} 秒`,
        options: [
          { label: '＞', value: '>' },
          { label: '＜', value: '<' },
          { label: '＝', value: '=' },
        ],
        correctAnswer: sym,
        answerFormat: 'symbol',
        explanation: [`先把 ${m} 分 ${s} 秒换算成 ${leftSec} 秒，再和 ${rightSec} 秒比：${leftSec} ${sym} ${rightSec}。`],
        labPreset: { unitId: 'u1-1-time', mode: 'clock', startH: 10, startM: 0 },
        meta: { primaryMisconception: 'time_base100_trap' },
      });
    } else {
      // Race winner / hours to minutes
      if (i % 2 === 0) {
        const h = randInt(rng, 1, 4);
        const m = randInt(rng, 5, 50);
        const ans = h * 60 + m;
        qs.push({
          id: `u1-1-kp2-q${String(i).padStart(3, '0')}`,
          unitId: 'u1-1-time',
          kpId: 'u1-1-kp2-conversion',
          kind: 'fill',
          difficulty: 'challenge',
          prompt: `${h} 时 ${m} 分 = （  ）分`,
          correctAnswer: String(ans),
          answerFormat: 'number',
          unitSuffix: '分',
          explanation: [`1 时 = 60 分，${h} 时 = ${h * 60} 分，加上 ${m} 分共 ${ans} 分。`],
          labPreset: { unitId: 'u1-1-time', mode: 'clock', startH: h, startM: m },
          meta: { primaryMisconception: 'time_base100_trap' },
        });
      } else {
        const m = 1;
        const s = randInt(rng, 15, 45);
        const aSec = m * 60 + s;
        const bSec = aSec + (i % 4 === 1 ? 15 : -12);
        const faster = aSec < bSec ? '小红' : '小刚';
        qs.push({
          id: `u1-1-kp2-q${String(i).padStart(3, '0')}`,
          unitId: 'u1-1-time',
          kpId: 'u1-1-kp2-conversion',
          kind: 'choice',
          difficulty: 'challenge',
          prompt: `400 米赛跑，小红用了 ${m} 分 ${s} 秒，小刚用了 ${bSec} 秒，谁跑得更快？`,
          options: [
            { label: '小红跑得更快', value: '小红' },
            { label: '小刚跑得更快', value: '小刚' },
          ],
          correctAnswer: faster,
          answerFormat: 'text',
          explanation: [`小红用了 ${aSec} 秒，小刚用了 ${bSec} 秒。跑同样距离，用时越短跑得越快，所以${faster}更快！`],
          labPreset: { unitId: 'u1-1-time', mode: 'clock', startH: 9, startM: 0 },
          meta: { primaryMisconception: 'time_base100_trap' },
        });
      }
    }
  }
  return qs;
}

/** KP3: 计算经过的时间 — 100 题 */
export function generateTimeKp3Questions(): Question[] {
  const rng = createSeededRng(30103);
  const qs: Question[] = [];

  for (let i = 1; i <= 100; i++) {
    if (i <= 40) {
      // Same-hour elapsed
      const h = randInt(rng, 7, 16);
      const sm = randInt(rng, 5, 35);
      const dur = randInt(rng, 10, 58 - sm);
      const em = sm + dur;
      qs.push({
        id: `u1-1-kp3-q${String(i).padStart(3, '0')}`,
        unitId: 'u1-1-time',
        kpId: 'u1-1-kp3-elapsed',
        kind: i <= 20 ? 'choice' : 'fill',
        difficulty: 'basic',
        prompt: `从 ${h}:${pad2(sm)} 到 ${h}:${pad2(em)}，一共经过了多少分钟？`,
        options: i <= 20 ? numOpts(rng, dur, [dur + 10, dur - 5, dur + 5]) : undefined,
        correctAnswer: String(dur),
        answerFormat: 'number',
        unitSuffix: '分钟',
        explanation: [`同一个小时内直接用结束分钟减开始分钟：${em} - ${sm} = ${dur} 分钟。`],
        labPreset: { unitId: 'u1-1-time', mode: 'elapsed', startH: h, startM: sm, endH: h, endM: em },
        meta: { subtype: 'elapsed' },
      });
    } else if (i <= 80) {
      // Cross-hour elapsed
      const sh = randInt(rng, 7, 15);
      const sm = randInt(rng, 30, 55);
      const em = randInt(rng, 5, 40);
      const eh = sh + 1;
      const dur = 60 - sm + em;
      qs.push({
        id: `u1-1-kp3-q${String(i).padStart(3, '0')}`,
        unitId: 'u1-1-time',
        kpId: 'u1-1-kp3-elapsed',
        kind: i <= 60 ? 'choice' : 'fill',
        difficulty: 'intermediate',
        prompt: `跨整点挑战：从 ${sh}:${pad2(sm)} 到 ${eh}:${pad2(em)}，一共经过了多少分钟？`,
        options: i <= 60 ? numOpts(rng, dur, [dur + 40, dur + 10, Math.max(5, dur - 10)]) : undefined,
        correctAnswer: String(dur),
        answerFormat: 'number',
        unitSuffix: '分钟',
        explanation: [
          `用分段跳整点法：从 ${sh}:${pad2(sm)} 到 ${eh}:00 经过 ${60 - sm} 分钟；`,
          `从 ${eh}:00 到 ${eh}:${pad2(em)} 又经过 ${em} 分钟，合起来 ${60 - sm} + ${em} = ${dur} 分钟！`,
        ],
        labPreset: { unitId: 'u1-1-time', mode: 'elapsed', startH: sh, startM: sm, endH: eh, endM: em },
        meta: { subtype: 'elapsed', primaryMisconception: 'time_cross_hour_trap' },
      });
    } else {
      // Word problems
      const sh = randInt(rng, 8, 15);
      const sm = pickOne(rng, [35, 40, 45, 50]);
      const dur = pickOne(rng, [25, 30, 35, 40, 45]);
      const endTotal = sh * 60 + sm + dur;
      const eh = Math.floor(endTotal / 60);
      const em = endTotal % 60;
      const correct = `${eh}:${pad2(em)}`;
      qs.push({
        id: `u1-1-kp3-q${String(i).padStart(3, '0')}`,
        unitId: 'u1-1-time',
        kpId: 'u1-1-kp3-elapsed',
        kind: 'choice',
        difficulty: 'challenge',
        prompt: `一节音乐课从 ${sh}:${pad2(sm)} 开始，上课时间是 ${dur} 分钟，这节课什么时候下课？`,
        options: shuffleWithRng(rng, [
          { label: correct, value: correct },
          { label: `${eh}:${pad2((em + 10) % 60)}`, value: `${eh}:${pad2((em + 10) % 60)}` },
          { label: `${sh}:${pad2((sm + dur) % 60)}`, value: `${sh}:${pad2((sm + dur) % 60)}` },
          { label: `${eh + 1}:${pad2(em)}`, value: `${eh + 1}:${pad2(em)}` },
        ]),
        correctAnswer: correct,
        answerFormat: 'text',
        explanation: [
          `${sm} 分 + ${dur} 分 = ${sm + dur} 分，满 60 分向小时进 1 变成 ${eh} 时 ${pad2(em)} 分，即 ${correct}。`,
        ],
        labPreset: { unitId: 'u1-1-time', mode: 'elapsed', startH: sh, startM: sm, endH: eh, endM: em },
        meta: { subtype: 'elapsed', primaryMisconception: 'time_cross_hour_trap' },
      });
    }
  }
  return qs;
}

export function registerUnit11QuestionPools() {
  registerQuestionPool('u1-1-kp1-seconds', generateTimeKp1Questions);
  registerQuestionPool('u1-1-kp2-conversion', generateTimeKp2Questions);
  registerQuestionPool('u1-1-kp3-elapsed', generateTimeKp3Questions);
}
