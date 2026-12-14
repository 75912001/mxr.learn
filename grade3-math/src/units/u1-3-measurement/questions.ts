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

/** KP1: 毫米、分米与非0刻度测量 — 100 题 */
export function generateMeasKp1Questions(): Question[] {
  const rng = createSeededRng(30301);
  const qs: Question[] = [];
  for (let i = 1; i <= 100; i++) {
    if (i <= 40) {
      // Non-zero ruler measurement
      const startCm = randInt(rng, 1, 5);
      const lenMm = randInt(rng, 15, 65);
      const endTotal = startCm * 10 + lenMm;
      const endCm = Math.floor(endTotal / 10);
      const endMm = endTotal % 10;
      qs.push({
        id: `u1-3-kp1-q${String(i).padStart(3, '0')}`,
        unitId: 'u1-3-measurement',
        kpId: 'u1-3-kp1-mm-dm',
        kind: i <= 20 ? 'choice' : 'fill',
        difficulty: i <= 20 ? 'basic' : 'intermediate',
        prompt: `用断直尺量一根小棒：左端对齐 ${startCm} 厘米，右端指在 ${endCm} 厘米 ${endMm} 毫米处，小棒长（  ）毫米。`,
        options: i <= 20 ? numOpts(rng, lenMm, [endTotal, lenMm + 10, Math.max(5, lenMm - 10)]) : undefined,
        correctAnswer: String(lenMm),
        answerFormat: 'number',
        unitSuffix: '毫米',
        explanation: [
          `终点是 ${endTotal} 毫米，起点是 ${startCm * 10} 毫米。`,
          `真实长度 = 终点 - 起点 = ${endTotal} - ${startCm * 10} = ${lenMm} 毫米！`,
        ],
        labPreset: { unitId: 'u1-3-measurement', mode: 'ruler', startCm, lengthMm: lenMm },
        meta: { subtype: 'ruler', primaryMisconception: 'ruler_nonzero_start' },
      });
    } else if (i <= 75) {
      // cm <-> mm, dm <-> cm conversion
      const isCmToMm = i % 2 === 0;
      const val = randInt(rng, 2, 18);
      const extra = i > 60 ? randInt(rng, 1, 9) : 0;
      const ans = val * 10 + extra;
      qs.push({
        id: `u1-3-kp1-q${String(i).padStart(3, '0')}`,
        unitId: 'u1-3-measurement',
        kpId: 'u1-3-kp1-mm-dm',
        kind: i <= 55 ? 'choice' : 'fill',
        difficulty: 'intermediate',
        prompt: isCmToMm
          ? extra > 0
            ? `${val} 厘米 ${extra} 毫米 = （  ）毫米`
            : `${val} 厘米 = （  ）毫米`
          : extra > 0
            ? `${val} 分米 ${extra} 厘米 = （  ）厘米`
            : `${val} 分米 = （  ）厘米`,
        options: i <= 55 ? numOpts(rng, ans, [val * 100 + extra, ans + 10, Math.max(2, ans - 10)]) : undefined,
        correctAnswer: String(ans),
        answerFormat: 'number',
        unitSuffix: isCmToMm ? '毫米' : '厘米',
        explanation: [
          isCmToMm
            ? `1 厘米 = 10 毫米，所以 ${val} 厘米${extra ? ` ${extra} 毫米` : ''} = ${ans} 毫米。`
            : `1 分米 = 10 厘米，所以 ${val} 分米${extra ? ` ${extra} 厘米` : ''} = ${ans} 厘米。`,
        ],
        labPreset: { unitId: 'u1-3-measurement', mode: 'ruler', startCm: 0, lengthMm: Math.min(75, ans) },
        meta: { primaryMisconception: 'unit_rate_confusion' },
      });
    } else {
      // Challenge word problems (ribbon cutting in dm/cm)
      const totalDm = randInt(rng, 12, 35);
      const cutCm = randInt(rng, 25, totalDm * 10 - 30);
      const restCm = totalDm * 10 - cutCm;
      qs.push({
        id: `u1-3-kp1-q${String(i).padStart(3, '0')}`,
        unitId: 'u1-3-measurement',
        kpId: 'u1-3-kp1-mm-dm',
        kind: 'word',
        difficulty: 'challenge',
        prompt: `一根彩带长 ${totalDm} 分米，剪去 ${cutCm} 厘米包礼物，还剩下多少厘米？`,
        correctAnswer: String(restCm),
        answerFormat: 'number',
        unitSuffix: '厘米',
        explanation: [
          `先统一单位：${totalDm} 分米 = ${totalDm * 10} 厘米。`,
          `再相减：${totalDm * 10} - ${cutCm} = ${restCm} 厘米！`,
        ],
        labPreset: { unitId: 'u1-3-measurement', mode: 'ruler', startCm: 0, lengthMm: 50 },
        meta: { primaryMisconception: 'unit_rate_confusion' },
      });
    }
  }
  return qs;
}

/** KP2: 千米与综合换算 — 100 题 */
export function generateMeasKp2Questions(): Question[] {
  const rng = createSeededRng(30302);
  const qs: Question[] = [];
  const unitFit = [
    { text: '高铁每小时大约行驶 300（  ）', ans: '千米' },
    { text: '一枚 1 元硬币的厚度大约是 2（  ）', ans: '毫米' },
    { text: '课桌的高度大约是 7（  ）', ans: '分米' },
    { text: '教室黑板的长度大约是 4（  ）', ans: '米' },
  ];
  for (let i = 1; i <= 100; i++) {
    if (i <= 20) {
      const u = unitFit[(i - 1) % unitFit.length];
      qs.push({
        id: `u1-3-kp2-q${String(i).padStart(3, '0')}`,
        unitId: 'u1-3-measurement',
        kpId: 'u1-3-kp2-km',
        kind: 'choice',
        difficulty: 'basic',
        prompt: `选择最合适的长度单位：${u.text}`,
        options: [
          { label: '毫米', value: '毫米' },
          { label: '分米', value: '分米' },
          { label: '米', value: '米' },
          { label: '千米', value: '千米' },
        ],
        correctAnswer: u.ans,
        answerFormat: 'text',
        explanation: [`结合生活物体尺度判断，应选「${u.ans}」。`],
        labPreset: { unitId: 'u1-3-measurement', mode: 'ruler', startCm: 0, lengthMm: 50 },
        meta: { primaryMisconception: 'unit_rate_confusion' },
      });
    } else if (i <= 70) {
      const km = randInt(rng, 1, 8);
      const extraM = i > 45 ? randInt(rng, 2, 95) * 10 : 0;
      const ans = km * 1000 + extraM;
      qs.push({
        id: `u1-3-kp2-q${String(i).padStart(3, '0')}`,
        unitId: 'u1-3-measurement',
        kpId: 'u1-3-kp2-km',
        kind: i <= 45 ? 'choice' : 'fill',
        difficulty: i <= 45 ? 'basic' : 'intermediate',
        prompt: extraM > 0 ? `${km} 千米 ${extraM} 米 = （  ）米` : `${km} 千米 = （  ）米`,
        options: i <= 45 ? numOpts(rng, ans, [km * 100 + extraM, ans + 100, ans + 1000]) : undefined,
        correctAnswer: String(ans),
        answerFormat: 'number',
        unitSuffix: '米',
        explanation: [`1 千米 = 1000 米，所以 ${km} 千米 = ${km * 1000} 米${extraM ? `，加上 ${extraM} 米共 ${ans} 米` : ''}。`],
        labPreset: { unitId: 'u1-3-measurement', mode: 'ruler', startCm: 0, lengthMm: 50 },
        meta: { primaryMisconception: 'unit_rate_confusion' },
      });
    } else {
      const lap = i % 2 === 0 ? 400 : 200;
      const laps = lap === 400 ? randInt(rng, 5, 10) : randInt(rng, 5, 15);
      const kmAns = (lap * laps) / 1000;
      if (Number.isInteger(kmAns)) {
        qs.push({
          id: `u1-3-kp2-q${String(i).padStart(3, '0')}`,
          unitId: 'u1-3-measurement',
          kpId: 'u1-3-kp2-km',
          kind: 'word',
          difficulty: 'challenge',
          prompt: `操场跑道一圈长 ${lap} 米，小明跑了 ${laps} 圈，一共跑了多少千米？`,
          correctAnswer: String(kmAns),
          answerFormat: 'number',
          unitSuffix: '千米',
          explanation: [`先算总米数：${lap} × ${laps} = ${lap * laps} 米 = ${kmAns} 千米！`],
          labPreset: { unitId: 'u1-3-measurement', mode: 'ruler', startCm: 0, lengthMm: 50 },
          meta: { primaryMisconception: 'unit_rate_confusion' },
        });
      } else {
        const km = randInt(rng, 2, 6);
        const walked = randInt(rng, 350, 950);
        const left = km * 1000 - walked;
        qs.push({
          id: `u1-3-kp2-q${String(i).padStart(3, '0')}`,
          unitId: 'u1-3-measurement',
          kpId: 'u1-3-kp2-km',
          kind: 'word',
          difficulty: 'challenge',
          prompt: `从家到公园全长 ${km} 千米，已经走了 ${walked} 米，还要走多少米才能到？`,
          correctAnswer: String(left),
          answerFormat: 'number',
          unitSuffix: '米',
          explanation: [`${km} 千米 = ${km * 1000} 米，${km * 1000} - ${walked} = ${left} 米。`],
          labPreset: { unitId: 'u1-3-measurement', mode: 'ruler', startCm: 0, lengthMm: 50 },
          meta: { primaryMisconception: 'unit_rate_confusion' },
        });
      }
    }
  }
  return qs;
}

/** KP3: 吨与合理配载 — 100 题 */
export function generateMeasKp3Questions(): Question[] {
  const rng = createSeededRng(30303);
  const qs: Question[] = [];
  for (let i = 1; i <= 100; i++) {
    if (i <= 50) {
      const ton = randInt(rng, 1, 9);
      const extraKg = i > 25 ? randInt(rng, 5, 95) * 10 : 0;
      const ans = ton * 1000 + extraKg;
      qs.push({
        id: `u1-3-kp3-q${String(i).padStart(3, '0')}`,
        unitId: 'u1-3-measurement',
        kpId: 'u1-3-kp3-ton',
        kind: i <= 25 ? 'choice' : 'fill',
        difficulty: i <= 25 ? 'basic' : 'intermediate',
        prompt: extraKg > 0 ? `${ton} 吨 ${extraKg} 千克 = （  ）千克` : `${ton} 吨 = （  ）千克`,
        options: i <= 25 ? numOpts(rng, ans, [ton * 100 + extraKg, ans + 100, ans + 1000]) : undefined,
        correctAnswer: String(ans),
        answerFormat: 'number',
        unitSuffix: '千克',
        explanation: [`1 吨 = 1000 千克，所以 ${ton} 吨${extraKg ? ` ${extraKg} 千克` : ''} = ${ans} 千克！`],
        labPreset: { unitId: 'u1-3-measurement', mode: 'scale', targetKg: 1000 },
        meta: { primaryMisconception: 'unit_rate_confusion' },
      });
    } else if (i <= 75) {
      const load = randInt(rng, 1, 3);
      const w1 = randInt(rng, 300, load * 600);
      const w2 = randInt(rng, 300, load * 600);
      const ok = w1 + w2 <= load * 1000;
      qs.push({
        id: `u1-3-kp3-q${String(i).padStart(3, '0')}`,
        unitId: 'u1-3-measurement',
        kpId: 'u1-3-kp3-ton',
        kind: 'judge',
        difficulty: 'intermediate',
        prompt: `一辆限载 ${load} 吨的货车，装上 ${w1} 千克苹果和 ${w2} 千克梨，会超载吗？`,
        options: [
          { label: '会超载', value: '会' },
          { label: '不会超载', value: '不会' },
        ],
        correctAnswer: ok ? '不会' : '会',
        answerFormat: 'text',
        explanation: [
          `${load} 吨 = ${load * 1000} 千克；总重 = ${w1} + ${w2} = ${w1 + w2} 千克，${ok ? '未超过限载，不会超载' : '超过了限载，会超载'}！`,
        ],
        labPreset: { unitId: 'u1-3-measurement', mode: 'scale', targetKg: 1000 },
        meta: { primaryMisconception: 'unit_rate_confusion' },
      });
    } else {
      const ton = randInt(rng, 2, 5);
      const each = 250;
      const ans = (ton * 1000) / each;
      qs.push({
        id: `u1-3-kp3-q${String(i).padStart(3, '0')}`,
        unitId: 'u1-3-measurement',
        kpId: 'u1-3-kp3-ton',
        kind: 'word',
        difficulty: 'challenge',
        prompt: `一头小牛重 ${each} 千克，多少头这样的小牛合起来正好重 ${ton} 吨？`,
        correctAnswer: String(ans),
        answerFormat: 'number',
        unitSuffix: '头',
        explanation: [`4 头 250 千克的小牛正好是 1000 千克（1 吨），所以 ${ton} 吨需要 4 × ${ton} = ${ans} 头！`],
        labPreset: { unitId: 'u1-3-measurement', mode: 'scale', targetKg: 1000 },
        meta: { primaryMisconception: 'unit_rate_confusion' },
      });
    }
  }
  return qs;
}

export function registerUnit13QuestionPools() {
  registerQuestionPool('u1-3-kp1-mm-dm', generateMeasKp1Questions);
  registerQuestionPool('u1-3-kp2-km', generateMeasKp2Questions);
  registerQuestionPool('u1-3-kp3-ton', generateMeasKp3Questions);
}
