import type { Question } from '../types/curriculum';
import type { MisconceptionDefinition } from '../types/learning';

export const MISCONCEPTIONS: Record<string, MisconceptionDefinition> = {
  'en-phonics-letter-sound': {
    id: 'en-phonics-letter-sound',
    domain: 'phonics',
    name: '字母名与自然拼读音混淆',
    shortLabel: '字母拼读音',
    kidTip: '字母有“名字”也有在单词里的“声音”！比如 Aa 名字叫 /eɪ/，在 apple 里发出大嘴短音 /æ/。',
    parentGuidance: '先练 26 个字母在单词中的基础发音，再听音指词，不要只背 ABC 歌。',
    homeActivity: '玩“声音寻宝”：家长发 /b/ 或 /æ/，孩子在房间里找 2 个对应发音开头的物品。',
    severity: 'high',
  },
  'en-phonics-magic-e': {
    id: 'en-phonics-magic-e',
    domain: 'phonics',
    name: '长短元音与魔法 e（Magic-e）混淆',
    shortLabel: '魔法 e 变音',
    kidTip: '词尾安静的魔法 e 会把能量传给前面的元音，让它读出自己的字母名（cap→cape，kit→kite，cut→cute）！',
    parentGuidance: '用成对卡片做最小对立对比（hat/hate, not/note, cut/cute），让孩子自己观察结尾有没有 e。',
    homeActivity: '拿一张写着 e 的便利贴，贴在 cap、kit、not、cut 后面，一起变魔术并朗读变音前后！',
    severity: 'high',
  },
  'en-phonics-hard-soft': {
    id: 'en-phonics-hard-soft',
    domain: 'phonics',
    name: '字母 c / g 硬音与软音区分不清',
    shortLabel: 'c/g 硬软音',
    kidTip: '记住小口诀：c/g 遇到 e、i、y 就变温柔（face /s/，orange /dʒ/），其他时候发硬音（cat /k/，leg /ɡ/）！',
    parentGuidance: '把 cat/cake/face/rice 和 leg/girl/orange/giraffe 分两列对比朗读，建立视觉敏感度。',
    homeActivity: '给家里东西贴便签，找出含 c 或 g 的英文词，按“硬音队/软音队”分类。',
    severity: 'medium',
  },
  'en-vocab-confusable': {
    id: 'en-vocab-confusable',
    domain: 'vocab',
    name: '形近词或词义类别混淆',
    shortLabel: '词汇辨析',
    kidTip: '遇到长得像的词（如 bird/bear、cap/map、sister/brother），先看核心字母和画面联想再选！',
    parentGuidance: '通过“配图+造短句”记单词，避免孤立背诵中英文对照表。',
    homeActivity: '每天挑 3 组易混词玩“你说动作我来演”，用肢体把意思彻底分开。',
    severity: 'medium',
  },
  'en-listening-minimal': {
    id: 'en-listening-minimal',
    domain: 'phonics',
    name: '听音辨词与词形连接不熟',
    shortLabel: '听音辨词',
    kidTip: '多听一遍慢速朗读，抓住开头辅音和中间元音，声音和单词就能马上对上号！',
    parentGuidance: '开启顶部“慢速朗读”，让孩子先听音再看词，每周坚持 3 次 5 分钟磨耳朵。',
    homeActivity: '家长放单词音频，孩子闭眼指图片或抢答中文意思，连对 5 个得一颗星。',
    severity: 'high',
  },
  'en-spelling-order': {
    id: 'en-spelling-order',
    domain: 'vocab',
    name: '单词字母拼写顺序或漏写字母',
    shortLabel: '拼写顺序',
    kidTip: '不要死记一串字母！先按读音拆成音节和音素（如 f-i-f-t-ee-n），边念音边摆字母块。',
    parentGuidance: '引导孩子用自然拼读规则“听音拼词”，重点关注不规则部分（如 friend、eight、fifteen）。',
    homeActivity: '用磁吸字母或便签纸玩“缺字填空”，每次只遮住 1–2 个元音让孩子补全。',
    severity: 'high',
  },
  'en-grammar-be-verb': {
    id: 'en-grammar-be-verb',
    domain: 'grammar',
    name: 'be 动词（am/is/are）或指代搭配错误',
    shortLabel: 'am/is/are 搭配',
    kidTip: '记住口诀：我(I)用 am，你(you)用 are，is 跟着他(he)她(she)它(it)和单数！问 Is this...? 答 Yes, it is.',
    parentGuidance: '重点区分单数（This is / Where is my cap?）与复数（Vegetables are...），并用顺口溜巩固。',
    homeActivity: '用客厅物品玩快问快答：家长指物品说“This...”，孩子立刻接“is a ...”。',
    severity: 'high',
  },
  'en-grammar-have-has': {
    id: 'en-grammar-have-has',
    domain: 'grammar',
    name: 'have / has 三单及 Do you 问答混淆',
    shortLabel: 'have 与 has',
    kidTip: 'I / You / We 都用 have；只有 It / He / She 一个小动物或一个人时才变身 has！Do you 问就用 do 答。',
    parentGuidance: '描述小动物时（It has a long tail.）最容易错用 have，建议用玩具公仔反复造句。',
    homeActivity: '拿两只玩偶，让孩子分别用 I have... 和 It has... 造 3 组对比句。',
    severity: 'high',
  },
  'en-grammar-article-plural': {
    id: 'en-grammar-article-plural',
    domain: 'grammar',
    name: '冠词 a/an/the 与可数/不可数复数易错',
    shortLabel: '冠词与单复数',
    kidTip: '元音音素开头用 an（an elephant / an eraser / an egg）；颜色单独不加 a；milk/bread/rice/yuan 都不加 s！',
    parentGuidance: '把“要加 an”、“要加复数 s”、“不能加 s”的常见词整理成三张彩色小贴士贴在书桌旁。',
    homeActivity: '逛超市或看冰箱时，一起用 a/an/some 给食物分类：an egg, some milk, apples。',
    severity: 'high',
  },
  'en-grammar-preposition': {
    id: 'en-grammar-preposition',
    domain: 'grammar',
    name: '方位介词 in / on / under 混淆',
    shortLabel: '方位介词',
    kidTip: 'in 是躲在里面（盒子里），on 是稳稳放在表面上（架子上），under 是藏在正下方（床底下）！',
    parentGuidance: '方位介词最适合实物演练，不要光靠中文翻译死记。',
    homeActivity: '拿一个文具盒和一块橡皮玩“听指令放橡皮”：in the box / on the desk / under the book。',
    severity: 'medium',
  },
  'en-sentence-word-order': {
    id: 'en-sentence-word-order',
    domain: 'grammar',
    name: '英语语序与疑问句结构偏差',
    shortLabel: '句子语序',
    kidTip: '英文疑问句要把疑问词（What/Where/Who/How）和动词提前，形容词要乖乖排在名词前面（brown bear）！',
    parentGuidance: '多在“造句工坊”里观察词块颜色顺序（疑问词→动词→主语→宾语），形成英语语感。',
    homeActivity: '把一个句子写成 4 张纸条打乱，和孩子比赛谁最快排通顺并大声读出来。',
    severity: 'medium',
  },
  'en-dialogue-pragmatics': {
    id: 'en-dialogue-pragmatics',
    domain: 'dialogue',
    name: '情景交际问句关键词抓错（答非所问）',
    shortLabel: '情景应答',
    kidTip: '先抓住问句开头的“超级线索词”：How old 问几岁、How many 问多少个、How much 问多少钱、Where 问哪里！',
    parentGuidance: '和孩子做情景角色扮演时，先用中文确认“对方在问什么”，再说英文答句。',
    homeActivity: '在家开一个 3 分钟“迷你英语商店/动物园”，轮流当老板和顾客练习真实问答。',
    severity: 'high',
  },
};

export function getMisconceptionById(id: string): MisconceptionDefinition {
  return MISCONCEPTIONS[id] ?? MISCONCEPTIONS['en-vocab-confusable'];
}

function normalizeEnglishAnswer(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[’‘`]/g, "'")
    .replace(/\bi'm\b/g, 'i am')
    .replace(/\bit's\b/g, 'it is')
    .replace(/\bthat's\b/g, 'that is')
    .replace(/\bwhat's\b/g, 'what is')
    .replace(/\bwho's\b/g, 'who is')
    .replace(/\blet's\b/g, 'let us')
    .replace(/\bi'd\b/g, 'i would')
    .replace(/\bdon't\b/g, 'do not')
    .replace(/\bisn't\b/g, 'is not')
    .replace(/\bname's\b/g, 'name is')
    .replace(/\s+([?.!,])/g, '$1')
    .replace(/[?.!,]+$/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function isAnswerCorrect(question: Question, rawAnswer: string): boolean {
  const userNorm = normalizeEnglishAnswer(rawAnswer);
  if (!userNorm) return false;
  const accepted = [question.correctAnswer, ...(question.acceptedAnswers ?? [])];
  return accepted.some((ans) => normalizeEnglishAnswer(ans) === userNorm);
}

export function diagnoseMisconception(question: Question, rawAnswer: string): string {
  const trimmed = rawAnswer.trim();
  if (question.misconceptionByWrongValue && question.misconceptionByWrongValue[trimmed]) {
    return question.misconceptionByWrongValue[trimmed];
  }
  const lower = trimmed.toLowerCase();
  if (question.kind === 'spell-fill') {
    if (lower.length === question.correctAnswer.toLowerCase().length) {
      return 'en-spelling-order';
    }
    return question.defaultMisconceptionId || 'en-spelling-order';
  }
  if (question.kind === 'sentence-order') {
    return question.defaultMisconceptionId || 'en-sentence-word-order';
  }
  if (question.kind === 'listen-choice') {
    return question.defaultMisconceptionId || 'en-listening-minimal';
  }
  if (question.kind === 'dialogue-choice') {
    return question.defaultMisconceptionId || 'en-dialogue-pragmatics';
  }
  return question.defaultMisconceptionId || 'en-vocab-confusable';
}
