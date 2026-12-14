import type { Question } from '../../types/curriculum';
import { createSeededRng, pickOne, randInt, shuffleWithRng } from '../../engine/seededRandom';
import { registerQuestionPool } from '../../engine/questionEngine';
import { isLeapYear } from './CalendarTime24Lab';

const BIG_MONTHS = [1, 3, 5, 7, 8, 10, 12];
const SMALL_MONTHS = [4, 6, 9, 11];

/** KP1: 大小月与季度天数 — 100 题 */
export function generateCalKp1Questions(): Question[] {
  const rng = createSeededRng(32601);
  const qs: Question[] = [];
  for (let i = 1; i <= 100; i++) {
    if (i <= 50) {
      const m = randInt(rng, 1, 12);
      const isBig = BIG_MONTHS.includes(m);
      const isSmall = SMALL_MONTHS.includes(m);
      const ans = isBig ? '31' : isSmall ? '30' : '28或29';
      qs.push({
        id: `u2-6-kp1-q${String(i).padStart(3, '0')}`,
        unitId: 'u2-6-calendar',
        kpId: 'u2-6-kp1-months',
        kind: 'choice',
        difficulty: 'basic',
        prompt: `${m} 月有多少天？`,
        options: [
          { label: '31 天（大月）', value: '31' },
          { label: '30 天（小月）', value: '30' },
          { label: '28 天或 29 天（平/闰二月）', value: '28或29' },
        ],
        correctAnswer: ans,
        answerFormat: 'text',
        explanation: [
          `背口诀“一三五七八十腊，三十一天永不差；四六九冬三十整”，所以 ${m} 月有 ${ans} 天！`,
        ],
        labPreset: { unitId: 'u2-6-calendar', mode: 'year', year: 2025 },
        meta: { primaryMisconception: 'leap_century_trap' },
      });
    } else if (i <= 80) {
      // Valid/Invalid birthday date judge (e.g. June 31, Sept 31)
      const isTrap = i % 2 === 0;
      const m = isTrap ? pickOne(rng, SMALL_MONTHS) : pickOne(rng, BIG_MONTHS);
      qs.push({
        id: `u2-6-kp1-q${String(i).padStart(3, '0')}`,
        unitId: 'u2-6-calendar',
        kpId: 'u2-6-kp1-months',
        kind: 'judge',
        difficulty: 'intermediate',
        prompt: `小迷糊说：“我的生日是 ${m} 月 31 日！”这句话可能是真的吗？`,
        options: [
          { label: '✓ 可能是真的', value: '对' },
          { label: '✗ 不可能（没有这天）', value: '错' },
        ],
        correctAnswer: isTrap ? '错' : '对',
        answerFormat: 'text',
        explanation: [
          isTrap
            ? `${m} 月是小月，只有 30 天，日历上根本没有 ${m} 月 31 日！`
            : `${m} 月是大月，有 31 天，所以有 ${m} 月 31 日！`,
        ],
        labPreset: { unitId: 'u2-6-calendar', mode: 'year', year: 2025 },
        meta: { primaryMisconception: 'leap_century_trap' },
      });
    } else {
      // Quarter days (Q2=91, Q3=92, Q4=92)
      const qNum = pickOne(rng, [2, 3, 4] as const);
      const ans = qNum === 2 ? 91 : 92;
      qs.push({
        id: `u2-6-kp1-q${String(i).padStart(3, '0')}`,
        unitId: 'u2-6-calendar',
        kpId: 'u2-6-kp1-months',
        kind: 'fill',
        difficulty: 'challenge',
        prompt: `一年中第 ${qNum} 季度（${qNum === 2 ? '4、5、6月' : qNum === 3 ? '7、8、9月' : '10、11、12月'}）一共有多少天？`,
        correctAnswer: String(ans),
        answerFormat: 'number',
        unitSuffix: '天',
        explanation: [
          qNum === 2
            ? '4月30天 + 5月31天 + 6月30天 = 91 天！'
            : qNum === 3
              ? '7月31天 + 8月31天 + 9月30天 = 92 天！'
              : '10月31天 + 11月30天 + 12月31天 = 92 天！',
        ],
        labPreset: { unitId: 'u2-6-calendar', mode: 'year', year: 2025 },
      });
    }
  }
  return qs;
}

/** KP2: 平年、闰年判断 — 100 题 */
export function generateCalKp2Questions(): Question[] {
  const rng = createSeededRng(32602);
  const qs: Question[] = [];
  const centuryYears = [1800, 1900, 2000, 2100, 2200, 2400];

  for (let i = 1; i <= 100; i++) {
    const useCentury = i % 4 === 0;
    const y = useCentury ? pickOne(rng, centuryYears) : randInt(rng, 1980, 2048);
    const leap = isLeapYear(y);

    if (i <= 55) {
      qs.push({
        id: `u2-6-kp2-q${String(i).padStart(3, '0')}`,
        unitId: 'u2-6-calendar',
        kpId: 'u2-6-kp2-leap-year',
        kind: 'choice',
        difficulty: useCentury ? 'challenge' : 'basic',
        prompt: `${y} 年是平年还是闰年？`,
        options: [
          { label: '平年（全年 365 天）', value: '平年' },
          { label: '闰年（全年 366 天）', value: '闰年' },
        ],
        correctAnswer: leap ? '闰年' : '平年',
        answerFormat: 'text',
        explanation: [
          useCentury
            ? `${y} 是整百年份，要除以 400 判断：${y} ÷ 400 ${leap ? '能整除，是闰年' : '有余数，是平年'}！`
            : `${y} ÷ 4 ${leap ? '能整除，所以是闰年' : '有余数，所以是平年'}！`,
        ],
        labPreset: { unitId: 'u2-6-calendar', mode: 'year', year: y },
        meta: { primaryMisconception: 'leap_century_trap' },
      });
    } else {
      const askFeb = i % 2 === 0;
      const ans = askFeb ? (leap ? 29 : 28) : leap ? 366 : 365;
      qs.push({
        id: `u2-6-kp2-q${String(i).padStart(3, '0')}`,
        unitId: 'u2-6-calendar',
        kpId: 'u2-6-kp2-leap-year',
        kind: 'fill',
        difficulty: useCentury ? 'challenge' : 'intermediate',
        prompt: askFeb ? `${y} 年的 2 月有（  ）天。` : `${y} 年全年一共有（  ）天。`,
        correctAnswer: String(ans),
        answerFormat: 'number',
        unitSuffix: '天',
        explanation: [
          `${y} 年是${leap ? '闰年' : '平年'}，所以 2 月有 ${leap ? 29 : 28} 天，全年 ${leap ? 366 : 365} 天！`,
        ],
        labPreset: { unitId: 'u2-6-calendar', mode: 'year', year: y },
        meta: { primaryMisconception: 'leap_century_trap' },
      });
    }
  }
  return qs;
}

/** KP3: 24 时计时法与跨午经过时间 — 100 题 */
export function generateCalKp3Questions(): Question[] {
  const rng = createSeededRng(32603);
  const qs: Question[] = [];
  for (let i = 1; i <= 100; i++) {
    if (i <= 45) {
      // 12h -> 24h conversion
      const isPm = i % 3 !== 0;
      const h12 = isPm ? randInt(rng, 1, 11) : randInt(rng, 7, 11);
      const min = pickOne(rng, [0, 15, 20, 30, 45]);
      const h24 = isPm ? h12 + 12 : h12;
      const label12 = `${isPm ? (h12 < 6 ? '下午' : '晚上') : '上午'} ${h12}:${String(min).padStart(2, '0')}`;
      const ans = `${h24}:${String(min).padStart(2, '0')}`;
      const wrong1 = `${isPm ? h12 : h12 + 12}:${String(min).padStart(2, '0')}`;
      const wrong2 = `${(h24 + 2) % 24}:${String(min).padStart(2, '0')}`;
      const wrong3 = `${(h24 + 1) % 24}:${String(min).padStart(2, '0')}`;
      qs.push({
        id: `u2-6-kp3-q${String(i).padStart(3, '0')}`,
        unitId: 'u2-6-calendar',
        kpId: 'u2-6-kp3-24h',
        kind: 'choice',
        difficulty: 'basic',
        prompt: `把「${label12}」改写成 24 时计时法是（  ）`,
        options: shuffleWithRng(
          rng,
          Array.from(new Set([ans, wrong1, wrong2, wrong3])).map((v) => ({ label: v, value: v }))
        ),
        correctAnswer: ans,
        answerFormat: 'text',
        explanation: [
          isPm
            ? `下午/晚上转 24 时计时法，去掉时间词再加 12：${h12} + 12 = ${h24}，即 ${ans}！`
            : `上午时间在 12 时以前，直接去掉“上午”不用加 12，即 ${ans}！`,
        ],
        labPreset: { unitId: 'u2-6-calendar', mode: 'time24', hour24: h24, minute: min },
        meta: { subtype: 'time24', primaryMisconception: 'time24_pm_forgot_12' },
      });
    } else {
      // Cross-noon business hours duration
      const openH = randInt(rng, 8, 11);
      const closePm = randInt(rng, 5, 10);
      const close24 = closePm + 12;
      const hours = close24 - openH;
      qs.push({
        id: `u2-6-kp3-q${String(i).padStart(3, '0')}`,
        unitId: 'u2-6-calendar',
        kpId: 'u2-6-kp3-24h',
        kind: i <= 75 ? 'fill' : 'word',
        difficulty: i <= 75 ? 'intermediate' : 'challenge',
        prompt: `一家书店每天营业时间是上午 ${openH}:00 到晚上 ${closePm}:00，全天一共营业多少小时？`,
        correctAnswer: String(hours),
        answerFormat: 'number',
        unitSuffix: '小时',
        explanation: [
          `先把晚上 ${closePm}:00 转化成 24 时计时法：${closePm} + 12 = ${close24}:00。`,
          `再用结束减开始：${close24} - ${openH} = ${hours} 小时！`,
        ],
        labPreset: { unitId: 'u2-6-calendar', mode: 'time24', hour24: close24, minute: 0 },
        meta: { subtype: 'time24', primaryMisconception: 'time24_pm_forgot_12' },
      });
    }
  }
  return qs;
}

export function registerUnit26QuestionPools() {
  registerQuestionPool('u2-6-kp1-months', generateCalKp1Questions);
  registerQuestionPool('u2-6-kp2-leap-year', generateCalKp2Questions);
  registerQuestionPool('u2-6-kp3-24h', generateCalKp3Questions);
}
