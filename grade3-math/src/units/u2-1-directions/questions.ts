import type { Question } from '../../types/curriculum';
import { createSeededRng, pickOne, shuffleWithRng } from '../../engine/seededRandom';
import { registerQuestionPool } from '../../engine/questionEngine';
import { CAMPUS_PLACES, getDirectionBetween } from './CompassMapLab';

const ALL_DIRS = ['东', '南', '西', '北', '东北', '东南', '西北', '西南'];
const OPPOSITE: Record<string, string> = {
  东: '西',
  西: '东',
  南: '北',
  北: '南',
  东北: '西南',
  西南: '东北',
  东南: '西北',
  西北: '东南',
};

/** KP1: 八个方向与相对方向 — 100 题 */
export function generateDirKp1Questions(): Question[] {
  const rng = createSeededRng(32101);
  const qs: Question[] = [];
  const facingScenes = [
    { face: '东', back: '西', left: '北', right: '南' },
    { face: '南', back: '北', left: '东', right: '西' },
    { face: '西', back: '东', left: '南', right: '北' },
    { face: '北', back: '南', left: '西', right: '东' },
  ];

  for (let i = 1; i <= 100; i++) {
    if (i <= 40) {
      const d = ALL_DIRS[(i - 1) % ALL_DIRS.length];
      const opp = OPPOSITE[d];
      const opts = shuffleWithRng(
        rng,
        Array.from(new Set([opp, ...shuffleWithRng(rng, ALL_DIRS).slice(0, 4)])).slice(0, 4)
      );
      qs.push({
        id: `u2-1-kp1-q${String(i).padStart(3, '0')}`,
        unitId: 'u2-1-directions',
        kpId: 'u2-1-kp1-eight-dirs',
        kind: 'choice',
        difficulty: 'basic',
        prompt: `与「${d}」方向正好相对（相反）的是哪个方向？`,
        options: opts.map((v) => ({ label: v, value: v })),
        correctAnswer: opp,
        answerFormat: 'text',
        explanation: [`东对西、南对北，所以「${d}」的对面是「${opp}」！`],
        labPreset: { unitId: 'u2-1-directions', centerId: 'playground', targetId: 'tech' },
        meta: { primaryMisconception: 'direction_reference_swap' },
      });
    } else if (i <= 70) {
      const sc = facingScenes[i % facingScenes.length];
      const ask = pickOne(rng, ['后面', '左面', '右面'] as const);
      const ans = ask === '后面' ? sc.back : ask === '左面' ? sc.left : sc.right;
      qs.push({
        id: `u2-1-kp1-q${String(i).padStart(3, '0')}`,
        unitId: 'u2-1-directions',
        kpId: 'u2-1-kp1-eight-dirs',
        kind: 'choice',
        difficulty: 'intermediate',
        prompt: `乐乐面向「${sc.face}」方站立，他的${ask}是什么方向？`,
        options: ['东', '南', '西', '北'].map((v) => ({ label: v, value: v })),
        correctAnswer: ans,
        answerFormat: 'text',
        explanation: [`面向${sc.face}，后面是${sc.back}，左面是${sc.left}，右面是${sc.right}！`],
        labPreset: { unitId: 'u2-1-directions', centerId: 'playground' },
        meta: { primaryMisconception: 'direction_reference_swap' },
      });
    } else {
      // Wind / nature direction clues
      const d = pickOne(rng, ALL_DIRS);
      const blowTo = OPPOSITE[d];
      const isRight = i % 2 === 0;
      const shown = isRight ? blowTo : d;
      qs.push({
        id: `u2-1-kp1-q${String(i).padStart(3, '0')}`,
        unitId: 'u2-1-directions',
        kpId: 'u2-1-kp1-eight-dirs',
        kind: 'judge',
        difficulty: 'challenge',
        prompt: `自然常识：刮「${d}风」时，风从${d}方吹来，红旗会飘向「${shown}」方，对吗？`,
        options: [
          { label: '✓ 正确', value: '对' },
          { label: '✗ 错误', value: '错' },
        ],
        correctAnswer: isRight ? '对' : '错',
        answerFormat: 'text',
        explanation: [`${d}风是从${d}方吹过来的，所以红旗会飘向相反的「${blowTo}」方！`],
        labPreset: { unitId: 'u2-1-directions', centerId: 'playground' },
        meta: { primaryMisconception: 'direction_reference_swap' },
      });
    }
  }
  return qs;
}

/** KP2: 参照物辨方向与路线 — 100 题 */
export function generateDirKp2Questions(): Question[] {
  const rng = createSeededRng(32102);
  const qs: Question[] = [];
  for (let i = 1; i <= 100; i++) {
    const from = pickOne(rng, CAMPUS_PLACES);
    let to = pickOne(rng, CAMPUS_PLACES);
    while (to.id === from.id) to = pickOne(rng, CAMPUS_PLACES);
    const dir = getDirectionBetween(from, to);
    const opp = OPPOSITE[dir];

    if (i <= 55) {
      // Reverse relativity question: "If A is in dir of B, then B is in ? of A"
      const opts = shuffleWithRng(
        rng,
        Array.from(new Set([opp, dir, ...shuffleWithRng(rng, ALL_DIRS).slice(0, 3)])).slice(0, 4)
      );
      qs.push({
        id: `u2-1-kp2-q${String(i).padStart(3, '0')}`,
        unitId: 'u2-1-directions',
        kpId: 'u2-1-kp2-relative-route',
        kind: 'choice',
        difficulty: i <= 30 ? 'basic' : 'intermediate',
        prompt: `已知【${to.name}】在【${from.name}】的「${dir}」方向，那么反过来，【${from.name}】在【${to.name}】的（  ）方向。`,
        options: opts.map((v) => ({ label: v, value: v })),
        correctAnswer: opp,
        answerFormat: 'text',
        explanation: [
          `观测点从${from.name}换到了${to.name}，方向正好相反！「${dir}」的对面是「${opp}」！`,
        ],
        labPreset: { unitId: 'u2-1-directions', centerId: to.id, targetId: from.id },
        meta: { primaryMisconception: 'direction_reference_swap' },
      });
    } else {
      // Route return question
      const isRight = i % 2 === 0;
      const shown = isRight ? opp : dir;
      qs.push({
        id: `u2-1-kp2-q${String(i).padStart(3, '0')}`,
        unitId: 'u2-1-directions',
        kpId: 'u2-1-kp2-relative-route',
        kind: 'judge',
        difficulty: 'challenge',
        prompt: `上学时小明从家向「${dir}」方向走到学校，放学按原路回家应该向「${shown}」方向走，对吗？`,
        options: [
          { label: '✓ 正确', value: '对' },
          { label: '✗ 错误', value: '错' },
        ],
        correctAnswer: isRight ? '对' : '错',
        answerFormat: 'text',
        explanation: [`原路返回的方向与去的方向正好相反，去时向${dir}，回来就要向「${opp}」！`],
        labPreset: { unitId: 'u2-1-directions', centerId: from.id, targetId: to.id },
        meta: { primaryMisconception: 'direction_reference_swap' },
      });
    }
  }
  return qs;
}

export function registerUnit21QuestionPools() {
  registerQuestionPool('u2-1-kp1-eight-dirs', generateDirKp1Questions);
  registerQuestionPool('u2-1-kp2-relative-route', generateDirKp2Questions);
}
