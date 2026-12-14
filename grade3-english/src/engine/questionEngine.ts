import type { Question, QuestionOption, UnitDefinition, VocabItem } from '../types/curriculum';
import { GRADE3_ENGLISH_UNITS } from '../units/catalog';
import { createSeededRandom, seededShuffle } from './seededRandom';

const poolCache = new Map<string, Question[]>();
let initialized = false;

function buildLetterPool(word: string, rng: () => number): string[] {
  const clean = word.replace(/[^a-zA-Z]/g, '').toLowerCase();
  const extras = 'aeiourstlnmpbcdghk'.split('').filter((ch) => !clean.includes(ch));
  const distractors = seededShuffle(extras, rng).slice(0, Math.min(3, Math.max(2, 7 - clean.length)));
  return seededShuffle([...clean.split(''), ...distractors], rng);
}

function makeWordPattern(word: string): string {
  return word
    .split('')
    .map((ch) => (ch === ' ' || ch === '-' ? ch : '_'))
    .join(' ');
}

function pickDistractorVocab(
  target: VocabItem,
  unitVocab: VocabItem[],
  allVocab: VocabItem[],
  count: number,
  rng: () => number
): VocabItem[] {
  const sameUnit = seededShuffle(
    unitVocab.filter((v) => v.word !== target.word && v.zh !== target.zh),
    rng
  );
  const picked = sameUnit.slice(0, count);
  if (picked.length < count) {
    const others = seededShuffle(
      allVocab.filter(
        (v) =>
          v.word !== target.word &&
          v.zh !== target.zh &&
          !picked.some((p) => p.word === v.word)
      ),
      rng
    );
    picked.push(...others.slice(0, count - picked.length));
  }
  return picked;
}

function generateUnitQuestions(unit: UnitDefinition, allVocab: VocabItem[]): Map<string, Question[]> {
  const result = new Map<string, Question[]>();
  const kpPhonics = unit.knowledgePoints[0];
  const kpDialogue = unit.knowledgePoints[1];
  const kpSentence = unit.knowledgePoints[2];

  const phonicsQs: Question[] = [];
  const dialogueQs: Question[] = [];
  const sentenceQs: Question[] = [];

  const rng = createSeededRandom(`pool:${unit.id}`);

  // ================= KP1: Phonics & Vocabulary (Listen + Phonics + Spell) =================
  unit.vocab.forEach((item, idx) => {
    const distractors = pickDistractorVocab(item, unit.vocab, allVocab, 3, rng);
    // 1A: Listen to English word -> choose Chinese meaning + emoji
    const listenOptions: QuestionOption[] = seededShuffle(
      [item, ...distractors].map((v) => ({
        label: v.zh,
        value: v.word,
        emoji: v.emoji,
      })),
      rng
    );
    phonicsQs.push({
      id: `${unit.id}-q-listen-zh-${idx + 1}`,
      unitId: unit.id,
      kpId: kpPhonics.id,
      domain: 'phonics',
      kind: 'listen-choice',
      difficulty: 'basic',
      prompt: '点击喇叭听英语发音，选出对应的图意！',
      promptSub: '可以先点“正常语速”，听不清再点“慢速”哦。',
      audioText: item.word,
      options: listenOptions,
      correctAnswer: item.word,
      explanation: [
        `听到的单词是 ${item.word} ${item.ipa}，意思是“${item.zh}” ${item.emoji}。`,
        `例句：${item.sampleSentence}（${item.sampleZh}）`,
      ],
      defaultMisconceptionId: 'en-listening-minimal',
      labPreset: {
        unitId: unit.id,
        kpId: kpPhonics.id,
        labKind: 'phonics-words',
        focusWord: item.word,
        note: `回到拼读实验室多听几遍 ${item.word}（${item.zh}）！`,
      },
    });

    // 1B: See emoji + Chinese -> pick English word (vocab recognition)
    const wordOptions: QuestionOption[] = seededShuffle(
      [item, ...distractors].map((v) => ({
        label: v.word,
        value: v.word,
        subLabel: v.ipa,
      })),
      rng
    );
    phonicsQs.push({
      id: `${unit.id}-q-zh-to-en-${idx + 1}`,
      unitId: unit.id,
      kpId: kpPhonics.id,
      domain: 'vocab',
      kind: 'phonics-choice',
      difficulty: 'basic',
      prompt: `看图选出“${item.zh}”对应的英文单词：${item.emoji}`,
      promptSub: `例句提示：${item.sampleZh}`,
      audioText: item.word,
      options: wordOptions,
      correctAnswer: item.word,
      explanation: [
        `“${item.zh}”对应的英文单词是 ${item.word} ${item.ipa}。`,
        item.phonicsChunks
          ? `自然拼读拆音：${item.phonicsChunks.join(' · ')} → ${item.word}`
          : `例句：${item.sampleSentence}`,
      ],
      defaultMisconceptionId: 'en-vocab-confusable',
      labPreset: {
        unitId: unit.id,
        kpId: kpPhonics.id,
        labKind: 'phonics-words',
        focusWord: item.word,
        note: `在拼读词卡里重点记忆 ${item.word}！`,
      },
    });
  });

  // 1C: Phonics rule recognition & contrast pairs
  unit.phonicsRules.forEach((rule, rIdx) => {
    rule.exampleWords.forEach((ex, eIdx) => {
      const otherWords = allVocab
        .filter(
          (v) =>
            v.word.toLowerCase() !== ex.word.toLowerCase() &&
            !rule.exampleWords.some((e) => e.word.toLowerCase() === v.word.toLowerCase()) &&
            !v.word.toLowerCase().includes(ex.highlight.toLowerCase().replace('-', ''))
        );
      const pickedOthers = seededShuffle(otherWords, rng).slice(0, 3);
      if (pickedOthers.length === 3) {
        const opts: QuestionOption[] = seededShuffle(
          [
            { label: ex.word, value: ex.word, emoji: ex.emoji, subLabel: ex.zh },
            ...pickedOthers.map((w) => ({
              label: w.word,
              value: w.word,
              emoji: w.emoji,
              subLabel: w.zh,
            })),
          ],
          rng
        );
        const miscId =
          rule.symbol.includes('-e') || rule.symbol === '-e'
            ? 'en-phonics-magic-e'
            : rule.symbol === 'c' || rule.symbol === 'g'
              ? 'en-phonics-hard-soft'
              : 'en-phonics-letter-sound';
        phonicsQs.push({
          id: `${unit.id}-q-phonics-rule-${rIdx + 1}-${eIdx + 1}`,
          unitId: unit.id,
          kpId: kpPhonics.id,
          domain: 'phonics',
          kind: 'phonics-choice',
          difficulty: 'intermediate',
          prompt: `哪一个单词符合拼读规则【${rule.label}】？`,
          promptSub: `拼读提示：${rule.tip}`,
          audioText: ex.word,
          options: opts,
          correctAnswer: ex.word,
          explanation: [
            `正确答案是 ${ex.word}（${ex.zh}），含目标拼读【${rule.symbol} → ${rule.sound}】。`,
            `跟读歌谣：${rule.chant}`,
          ],
          defaultMisconceptionId: miscId,
          labPreset: {
            unitId: unit.id,
            kpId: kpPhonics.id,
            labKind: 'phonics-words',
            focusRuleSymbol: rule.symbol,
            note: `去拼读屋重温规则 ${rule.label}！`,
          },
        });
      }
    });

    // Magic-e or Hard/Soft contrast listening challenge
    if (rule.contrastPairs) {
      rule.contrastPairs.forEach((pair, pIdx) => {
        const isLongTarget = pIdx % 2 === 0;
        const targetWord = isLongTarget ? pair.longWord : pair.shortWord;
        const targetIpa = isLongTarget ? pair.longIpa : pair.shortIpa;
        const targetZh = isLongTarget ? pair.longZh : pair.shortZh;
        const miscId =
          rule.symbol === 'c' || rule.symbol === 'g'
            ? 'en-phonics-hard-soft'
            : 'en-phonics-magic-e';

        phonicsQs.push({
          id: `${unit.id}-q-contrast-${rIdx + 1}-${pIdx + 1}`,
          unitId: unit.id,
          kpId: kpPhonics.id,
          domain: 'phonics',
          kind: 'listen-choice',
          difficulty: 'challenge',
          prompt: `辨音大挑战：听清读音，选出你听到的单词！`,
          promptSub: `注意区分 ${pair.shortWord} ${pair.shortIpa} 与 ${pair.longWord} ${pair.longIpa}`,
          audioText: targetWord,
          options: seededShuffle(
            [
              {
                label: pair.shortWord,
                value: pair.shortWord,
                subLabel: `${pair.shortIpa} · ${pair.shortZh}`,
              },
              {
                label: pair.longWord,
                value: pair.longWord,
                subLabel: `${pair.longIpa} · ${pair.longZh}`,
              },
            ],
            rng
          ),
          correctAnswer: targetWord,
          explanation: [
            `听到的单词是 ${targetWord} ${targetIpa}（${targetZh}）。`,
            `规则回顾：${rule.tip}`,
          ],
          defaultMisconceptionId: miscId,
          labPreset: {
            unitId: unit.id,
            kpId: kpPhonics.id,
            labKind: 'phonics-words',
            focusRuleSymbol: rule.symbol,
            note: `点击魔法对比卡，反复听辨 ${pair.shortWord} 和 ${pair.longWord}！`,
          },
        });
      });
    }
  });

  // ================= KP2: Dialogue & Listening Comprehension =================
  unit.dialogues.forEach((scene, sIdx) => {
    scene.lines.forEach((line, lIdx) => {
      if (line.rolePlayChoices && line.rolePlayChoices.length >= 2 && lIdx > 0) {
        const prev = scene.lines[lIdx - 1];
        dialogueQs.push({
          id: `${unit.id}-q-dlg-reply-${sIdx + 1}-${lIdx + 1}`,
          unitId: unit.id,
          kpId: kpDialogue.id,
          domain: 'dialogue',
          kind: 'dialogue-choice',
          difficulty: 'basic',
          prompt: `情景对话：在“${scene.setting}”中，该怎么自然回应？`,
          audioText: prev.en,
          dialoguePrompt: {
            speakerName: prev.name,
            avatarEmoji: prev.avatarEmoji,
            lineEn: prev.en,
            lineZh: prev.zh,
          },
          options: seededShuffle(
            line.rolePlayChoices.map((c) => ({ label: c, value: c })),
            rng
          ),
          correctAnswer: line.en,
          explanation: [
            `${prev.name} 说：“${prev.en}”（${prev.zh}）`,
            `最自然的回应是：“${line.en}”（${line.zh}）`,
          ],
          defaultMisconceptionId: 'en-dialogue-pragmatics',
          labPreset: {
            unitId: unit.id,
            kpId: kpDialogue.id,
            labKind: 'dialogue-stage',
            note: `回到情景小剧场《${scene.title}》再练一遍对话接龙！`,
          },
        });
      }

      // Listen to dialogue sentence -> choose Chinese meaning
      const otherLines = unit.dialogues
        .flatMap((d) => d.lines)
        .filter((l) => l.en !== line.en && l.zh !== line.zh);
      const extraVocabSamples = unit.vocab.map((v) => ({ en: v.sampleSentence, zh: v.sampleZh }));
      const distractorZhs = seededShuffle(
        [...otherLines.map((l) => l.zh), ...extraVocabSamples.map((v) => v.zh)].filter(
          (z) => z !== line.zh
        ),
        rng
      ).slice(0, 3);
      if (distractorZhs.length >= 2) {
        dialogueQs.push({
          id: `${unit.id}-q-dlg-listen-${sIdx + 1}-${lIdx + 1}`,
          unitId: unit.id,
          kpId: kpDialogue.id,
          domain: 'dialogue',
          kind: 'listen-choice',
          difficulty: 'intermediate',
          prompt: '听一听这句对话，选出正确的中文意思！',
          audioText: line.en,
          options: seededShuffle(
            [line.zh, ...distractorZhs].map((z) => ({ label: z, value: z })),
            rng
          ),
          correctAnswer: line.zh,
          explanation: [
            `原句：${line.en}`,
            `中文意思：${line.zh}`,
          ],
          defaultMisconceptionId: 'en-listening-minimal',
          labPreset: {
            unitId: unit.id,
            kpId: kpDialogue.id,
            labKind: 'dialogue-stage',
            note: `去剧场慢速听读：${line.en}`,
          },
        });
      }
    });
  });

  // Also add sample-sentence context listening questions to KP2
  unit.vocab.slice(0, 5).forEach((item, idx) => {
    const others = pickDistractorVocab(item, unit.vocab, allVocab, 3, rng);
    dialogueQs.push({
      id: `${unit.id}-q-ctx-sent-${idx + 1}`,
      unitId: unit.id,
      kpId: kpDialogue.id,
      domain: 'dialogue',
      kind: 'listen-choice',
      difficulty: 'intermediate',
      prompt: '听完整例句，判断句子里提到的核心事物是哪一个？',
      promptSub: '抓住关键词听音，不必逐字翻译！',
      audioText: item.sampleSentence,
      options: seededShuffle(
        [item, ...others].map((v) => ({
          label: `${v.word}（${v.zh}）`,
          value: v.word,
          emoji: v.emoji,
        })),
        rng
      ),
      correctAnswer: item.word,
      explanation: [
        `例句：${item.sampleSentence}`,
        `中文：${item.sampleZh}（核心词：${item.word}）`,
      ],
      defaultMisconceptionId: 'en-listening-minimal',
      labPreset: {
        unitId: unit.id,
        kpId: kpDialogue.id,
        labKind: 'dialogue-stage',
        focusWord: item.word,
      },
    });
  });

  // ================= KP3: Sentence Builder, Spelling & Grammar Judge =================
  // 3A: Sentence ordering (连词成句)
  unit.sentencePatterns.forEach((pat, pIdx) => {
    const cleanWords = pat.tokens.filter((t) => t.role !== 'punct').map((t) => t.text);
    const punct = pat.tokens.find((t) => t.role === 'punct')?.text ?? '.';
    const scrambled = seededShuffle(cleanWords, rng);
    // Ensure scrambled differs from original when length >= 3
    if (scrambled.length >= 3 && scrambled.join(' ') === cleanWords.join(' ')) {
      [scrambled[0], scrambled[1]] = [scrambled[1], scrambled[0]];
    }
    sentenceQs.push({
      id: `${unit.id}-q-order-${pIdx + 1}`,
      unitId: unit.id,
      kpId: kpSentence.id,
      domain: 'grammar',
      kind: 'sentence-order',
      difficulty: 'intermediate',
      prompt: `连词成句：把词块排成“${pat.zh}”（句末标点 ${punct}）`,
      promptSub: pat.grammarTip,
      audioText: pat.fullSentence,
      wordChips: scrambled,
      correctAnswer: pat.fullSentence,
      acceptedAnswers: [cleanWords.join(' '), `${cleanWords.join(' ')}${punct}`],
      explanation: [
        `标准英文句子：${pat.fullSentence}`,
        `语法秘籍：${pat.grammarTip}`,
      ],
      defaultMisconceptionId: 'en-sentence-word-order',
      labPreset: {
        unitId: unit.id,
        kpId: kpSentence.id,
        labKind: 'sentence-spell',
        focusSentenceId: pat.id,
        note: `到磁吸造句工坊反复拼装：${pat.fullSentence}`,
      },
    });
  });

  // 3B: Interactive letter-tile word spelling (核心词拼写)
  const spellCandidates = unit.vocab.filter(
    (v) => /^[a-zA-Z]+$/.test(v.word) && v.word.length >= 3 && v.word.length <= 9
  );
  spellCandidates.slice(0, 6).forEach((item, idx) => {
    sentenceQs.push({
      id: `${unit.id}-q-spell-${idx + 1}`,
      unitId: unit.id,
      kpId: kpSentence.id,
      domain: 'vocab',
      kind: 'spell-fill',
      difficulty: item.word.length <= 4 ? 'basic' : 'challenge',
      prompt: `点击字母块，拼出“${item.zh}”的英文单词！`,
      promptSub: item.phonicsChunks
        ? `拼读拆音线索：${item.phonicsChunks.join(' - ')}`
        : `先听发音 ${item.ipa} 再拼写`,
      audioText: item.word,
      spellMeta: {
        emoji: item.emoji,
        meaningZh: item.zh,
        wordPattern: makeWordPattern(item.word),
        letterPool: buildLetterPool(item.word, rng),
        highlightHint: item.highlightPart,
      },
      correctAnswer: item.word,
      explanation: [
        `正确拼写：${item.word} ${item.ipa}（${item.zh}）`,
        `例句：${item.sampleSentence}`,
      ],
      defaultMisconceptionId: 'en-spelling-order',
      labPreset: {
        unitId: unit.id,
        kpId: kpSentence.id,
        labKind: 'sentence-spell',
        focusWord: item.word,
        note: `到拼写台用自然拼读法练习 ${item.word}！`,
      },
    });
  });

  // 3C: Grammar Judge (火眼金睛语法判断)
  unit.grammarJudges.forEach((jg, jIdx) => {
    sentenceQs.push({
      id: `${unit.id}-q-judge-${jIdx + 1}`,
      unitId: unit.id,
      kpId: kpSentence.id,
      domain: 'grammar',
      kind: 'judge',
      difficulty: 'challenge',
      prompt: `${jg.promptZh}\n“${jg.statementEn}”`,
      audioText: jg.statementEn,
      options: [
        { label: '✓ 表达正确', value: 'true' },
        { label: '✗ 有语法或用词错误', value: 'false' },
      ],
      correctAnswer: jg.isCorrect ? 'true' : 'false',
      explanation: [
        jg.isCorrect ? `这句话是正确的：${jg.fixEn}` : `正确表达应改为：${jg.fixEn}`,
        jg.explanation,
      ],
      defaultMisconceptionId: jg.misconceptionId,
      labPreset: {
        unitId: unit.id,
        kpId: kpSentence.id,
        labKind: 'sentence-spell',
        note: `回顾句型要点：${jg.fixEn}`,
      },
    });
  });

  result.set(kpPhonics.id, phonicsQs);
  result.set(kpDialogue.id, dialogueQs);
  result.set(kpSentence.id, sentenceQs);
  return result;
}

export function initAllQuestionPools() {
  if (initialized) return;
  const allVocab = GRADE3_ENGLISH_UNITS.flatMap((u) => u.vocab);
  for (const unit of GRADE3_ENGLISH_UNITS) {
    const unitPools = generateUnitQuestions(unit, allVocab);
    for (const [kpId, qs] of unitPools.entries()) {
      poolCache.set(kpId, qs);
    }
  }
  initialized = true;
}

export function getQuestionPool(kpId: string): Question[] {
  initAllQuestionPools();
  return poolCache.get(kpId) ?? [];
}

export function getAllQuestions(): Question[] {
  initAllQuestionPools();
  return Array.from(poolCache.values()).flat();
}

export function getQuestionById(questionId: string): Question | undefined {
  initAllQuestionPools();
  for (const qs of poolCache.values()) {
    const found = qs.find((q) => q.id === questionId);
    if (found) return found;
  }
  return undefined;
}

/** Pick a balanced practice batch prioritizing unanswered questions and ascending difficulty */
export function pickPracticeQuestions(
  kpId: string,
  count: number,
  answeredIds: string[] = [],
  seedKey = `${kpId}-${Date.now()}`
): Question[] {
  const pool = getQuestionPool(kpId);
  if (pool.length === 0) return [];
  const answeredSet = new Set(answeredIds);
  const rng = createSeededRandom(seedKey);

  const unseen = seededShuffle(
    pool.filter((q) => !answeredSet.has(q.id)),
    rng
  );
  const seen = seededShuffle(
    pool.filter((q) => answeredSet.has(q.id)),
    rng
  );

  const combined = [...unseen, ...seen].slice(0, Math.min(count, pool.length));
  const weight = { basic: 0, intermediate: 1, challenge: 2 };
  return combined.sort((a, b) => weight[a.difficulty] - weight[b.difficulty]);
}
