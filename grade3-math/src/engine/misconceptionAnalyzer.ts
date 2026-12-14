import type { Question } from '../types/curriculum';
import type { MisconceptionDefinition } from '../types/learning';

export const MISCONCEPTIONS: Record<string, MisconceptionDefinition> = {
  // === Unit 1-1: 时、分、秒 ===
  time_base100_trap: {
    id: 'time_base100_trap',
    unitId: 'u1-1-time',
    name: '把时间进率误当成 100（1分=60秒混淆）',
    shortLabel: '时间 60 进率混淆',
    kidTip: '时间家族是“60 进制”不是“100 进制”！1 分 = 60 秒、1 时 = 60 分，比如 1 分 20 秒 = 60 + 20 = 80 秒，不是 120 秒哦！',
    parentGuidance:
      '受十进制/百进制习惯影响，孩子极易把 1 分 30 秒写成 130 秒。带孩子在时钟教具里看秒针走完一整圈（60 小格）分针才走 1 小格，建立直观记忆。',
    homeActivity: '用手机秒表计时 1 分钟，数一数 60 秒后是不是跳成 01:00，再提问 1 分 15 秒是多少秒。',
    severity: 'high',
  },
  time_cross_hour_trap: {
    id: 'time_cross_hour_trap',
    unitId: 'u1-1-time',
    name: '跨整点计算经过时间出错',
    shortLabel: '跨整点时间出错',
    kidTip: '算经过时间遇到跨整点（如 8:45 到 9:20），用“分段跳整点法”最稳：先跳到 9:00（15分），再跳到 9:20（20分），合起来 35 分！',
    parentGuidance:
      '如果直接用 9:20 - 8:45，孩子容易按十进制借 100 算成 75 分。教会孩子“先凑整点、再加零头”的数轴分段法，准确率极高。',
    homeActivity: '出门或看动画片前记下开始时间（如 7:40），结束后（如 8:15）让孩子用“先到 8:00 再加 15 分”口算经过了多久。',
    severity: 'high',
  },

  // === Unit 1-2: 万以内的加减法（一） ===
  mental_carry_drop: {
    id: 'mental_carry_drop',
    unitId: 'u1-2-add-sub-1',
    name: '口算拆数时漏加进位或漏退位',
    shortLabel: '口算进退位遗漏',
    kidTip: '口算两位数加减时，先把第二个数拆成“整十 + 个位”，一步一步算，满十进一、不够减就退十！',
    parentGuidance: '口算 38 + 46 时容易算完 30+40=70、8+6=14 却写成 74。让孩子先说“38 + 40 = 78，78 + 6 = 84”分步累加更稳。',
    homeActivity: '逛超市买两样几十元商品时，让孩子口算总价并说出拆数过程。',
    severity: 'medium',
  },
  estimate_direction_error: {
    id: 'estimate_direction_error',
    unitId: 'u1-2-add-sub-1',
    name: '估算解决“够不够”时估大估小方向用反',
    shortLabel: '估算方向用反',
    kidTip: '判断“带钱够不够”：往大估都够，那实际肯定够！往小估都不够，那实际肯定不够！',
    parentGuidance: '三年级估算的核心是“不等式放缩思想”。别让孩子死套四舍五入，多结合“最贵也不超预算”的生活逻辑来体会。',
    homeActivity: '假设带 500 元买 228 元和 256 元两样东西，问孩子都估成 230 和 260 加起来 490，够不够？为什么？',
    severity: 'high',
  },

  // === Unit 1-3: 测量 ===
  ruler_nonzero_start: {
    id: 'ruler_nonzero_start',
    unitId: 'u1-3-measurement',
    name: '直尺不从 0 刻度量时忘记减起点刻度',
    shortLabel: '非 0 刻度忘减起点',
    kidTip: '断尺子不从 0 开始量也没关系！记住公式：「物体长度 = 终点刻度 - 起点刻度」，千万别直接读终点数字！',
    parentGuidance: '试卷高频易错题！在直尺教具中把起点移到 2 厘米或 3 厘米处，让孩子亲眼数格验证终点减起点才是真实长度。',
    homeActivity: '故意遮住家里的直尺 0~2 厘米部分，让孩子量橡皮有多长。',
    severity: 'high',
  },
  unit_rate_confusion: {
    id: 'unit_rate_confusion',
    unitId: 'u1-3-measurement',
    name: '长度/质量单位进率（10 与 1000）混淆',
    shortLabel: '测量单位进率混淆',
    kidTip: '排好队记住口诀：米→分米→厘米→毫米，相邻都是 10；千米到米是 1000，吨到千克也是 1000！',
    parentGuidance: '1 米 = 100 厘米（跨两级）与 1 千米 = 1000 米容易记混。画一阶一阶的“单位楼梯图”最一目了然。',
    homeActivity: '指着家里的书桌、手机厚度、门高、电梯承重 1000kg（1吨），让孩子现场说出最合适的单位。',
    severity: 'high',
  },

  // === Unit 1-4: 万以内的加法和减法（二） ===
  carry_forgot_add: {
    id: 'carry_forgot_add',
    unitId: 'u1-4-add-sub',
    name: '满十进位后忘加进位 1',
    shortLabel: '进位忘加 1',
    kidTip: '满十变成 1 根新积木送去前一位时，一定要先在竖式右下角写上小小的「1」，算前一位时别把它忘啦！',
    parentGuidance:
      '孩子口算进位时容易“心里记着、写着就忘”。建议要求孩子每次进位都把小“1”标在十位或百位下方，并出声念“满十进一，加上进上来的1”。',
    homeActivity:
      '用 3 分钟玩“进位小侦探”：家长故意写一道漏加进位 1 的竖式（如 268+157=315），让孩子当老师圈出错误并说明原因。',
    severity: 'high',
  },
  carry_extra_add: {
    id: 'carry_extra_add',
    unitId: 'u1-4-add-sub',
    name: '没有满十却多加了进位 1',
    shortLabel: '误多进位',
    kidTip: '只有某一位加起来达到 10 或超过 10 时才需要向前一位进 1，没满 10 就不用送积木过去哦。',
    parentGuidance:
      '连续进位练多后，孩子容易产生惯性，不管满不满十都顺手加 1。可以让孩子先判断“这一位满十了吗？”再动笔。',
    homeActivity:
      '把“不进位”和“进位”两道题并排写（如 324+153 和 328+157），让孩子先圈出“哪一位会满十”。',
    severity: 'medium',
  },
  borrow_forgot_minus_one: {
    id: 'borrow_forgot_minus_one',
    unitId: 'u1-4-add-sub',
    name: '退位借 1 后前一位忘减 1',
    shortLabel: '退位忘减 1',
    kidTip: '前一位借出 1 根积木后自己已经少 1 啦！一定要在它头顶打上退位点「·」，提醒自己先减 1 再继续算。',
    parentGuidance:
      '退位忘减 1 是三年级减法第一大高频失误。强烈建议让孩子在教具里亲手“拆积木”，建立“借走就真的少1根”的视觉记忆。',
    homeActivity:
      '让孩子在草稿纸上给被借位数字戴“小圆点帽子”，并在旁边小字写出减 1 后的新数字，坚持一周准确率能大幅提升。',
    severity: 'high',
  },
  borrow_zero_trap: {
    id: 'borrow_zero_trap',
    unitId: 'u1-4-add-sub',
    name: '隔位退位中“0 变 9”出错',
    shortLabel: '隔位 0 变 9 陷阱',
    kidTip: '十位是 0 没法借，先向百位借 1 变成 10 个十，再借给个位 1 个十，十位手里就只剩下 9 个十啦！记住口诀：“0 上有点看作 9”。',
    parentGuidance:
      '形如 304 - 168、500 - 237 的“被减数中间有0”是三年级最大难点。请带孩子点击“去教具看演示”，反复观察百位拆成10个十、再分走1个十剩9个十的过程。',
    homeActivity:
      '用 1 张百元纸币（或积木）模拟买 38 元玩具：先换成 10 张 10 元，拿 1 张 10 元换成 10 个 1 元，数一数手里还剩几张 10 元（9张）。',
    severity: 'high',
  },
  reverse_subtraction: {
    id: 'reverse_subtraction',
    unitId: 'u1-4-add-sub',
    name: '不够减时用下面减上面',
    shortLabel: '倒减错误',
    kidTip: '竖式减法永远是“上面的数减下面的数”！如果上面小、下面大，不能倒过来减，必须向前一位借 1 当 10。',
    parentGuidance:
      '部分孩子遇到个位 4 - 8 会下意识写成 8 - 4 = 4。建议口头强化“上面是被减数，不够减只能找邻居借”。',
    homeActivity:
      '拿 4 颗糖问孩子“要拿走 8 颗够不够？”，建立生活直觉：不够就必须再拆一盒（10颗），绝不能倒过来算。',
    severity: 'high',
  },
  digit_alignment_error: {
    id: 'digit_alignment_error',
    unitId: 'u1-4-add-sub',
    name: '相同数位没有对齐',
    shortLabel: '数位未对齐',
    kidTip: '列竖式时个位要对个位、十位对十位、百位对百位，右端对齐才不会把“几十”当成“几百”来算！',
    parentGuidance:
      '遇到“三位数加减两位数”时，孩子容易习惯性左对齐。可以让孩子先画三条竖虚线标上“百、十、个”再填数字。',
    homeActivity: '在方格本上每格只写一个数字，从右往左（先写个位再写十位）对齐书写。',
    severity: 'medium',
  },
  check_formula_confusion: {
    id: 'check_formula_confusion',
    unitId: 'u1-4-add-sub',
    name: '加减法验算或逆向关系混淆',
    shortLabel: '验算/关系混淆',
    kidTip: '记住“部分 + 部分 = 总数”！验算减法时，把「差 + 减数」加起来，看看是不是等于「被减数」；或者用「被减数 - 差 = 减数」。',
    parentGuidance:
      '孩子容易记混“被减数、减数、差”谁大谁小。画一条线段图（总长=被减数，两段=减数和差）比死背公式有效得多。',
    homeActivity:
      '购物小票验算：给孩子一张真实小票或假设“付 200 元，花 136 元，找回 64 元”，让孩子用加法反推是不是 200 元。',
    severity: 'medium',
  },

  // === Unit 1-5: 倍的认识 ===
  multiple_mul_div_mix: {
    id: 'multiple_mul_div_mix',
    unitId: 'u1-5-multiples',
    name: '求“几倍”与求“一个数的几倍”乘除用反',
    shortLabel: '倍比乘除用反',
    kidTip: '先找谁是“1 份”（标准量）！问“大数是小数的几倍”用除法（大÷小）；已知 1 份求“几倍是多少”用乘法（1份×倍数）！',
    parentGuidance: '孩子常一看到“倍”字就盲目做乘法。教孩子把“的”字前面的数圈成 1 份，画两条线段对比立刻分清该乘还是该除。',
    homeActivity: '摆 3 颗红豆、12 颗黄豆，先问黄豆是红豆的几倍（圈一圈），再问如果绿豆是红豆的 5 倍需要摆几颗。',
    severity: 'high',
  },

  // === Unit 1-6: 多位数乘一位数 ===
  mult_carry_forgot: {
    id: 'mult_carry_forgot',
    unitId: 'u1-6-multi-by-one',
    name: '笔算乘法进位忘加或先加后乘',
    shortLabel: '乘法进位出错',
    kidTip: '笔算乘法记住顺序：「先乘、再加进位」！千万不要把进位先加到因数上再去乘哦！',
    parentGuidance: '如 16×3 容易先算 1+1=2 再乘 3 得 68。让孩子在教具里看清 10×3=30 再加个位进来的 10 得 40。',
    homeActivity: '让孩子口述计算 27×4 的步骤：“四七二十八写 8 进 2，二四得八，8 加进位 2 得 10，所以是 108”。',
    severity: 'high',
  },
  mult_zero_trap: {
    id: 'mult_zero_trap',
    unitId: 'u1-6-multi-by-one',
    name: '因数中间或末尾有 0 的乘法出错',
    shortLabel: '因数含 0 陷阱',
    kidTip: '0 乘任何数都得 0！因数中间有 0 时：没进位要写 0 占位，有进位就直接写进位；末尾有 0 先算前面再在末尾补 0！',
    parentGuidance: '经典错题如 304×5=15020 或 304×5=170。带孩子在拆解乘法教具里看 300×5=1500 加 4×5=20 等于 1520，一眼看懂。',
    homeActivity: '对比两道题：203×3（中间无进位，十位写 0）和 206×3（中间有进位 1，十位写 1）。',
    severity: 'high',
  },

  // === Unit 1-7: 周长 ===
  perimeter_forgot_double: {
    id: 'perimeter_forgot_double',
    unitId: 'u1-7-perimeter',
    name: '算长方形周长忘记乘 2（只算了长+宽）',
    shortLabel: '周长忘乘 2',
    kidTip: '长方形有 2 条长和 2 条宽，一共 4 条边！只算“长 + 宽”只走了半圈，一定要再乘 2 才是一整圈周长！',
    parentGuidance: '让孩子在周长教具里看小蚂蚁绕边爬一圈，体会“长+宽”只是走到对角的一半路程。',
    homeActivity: '用手指沿着课本封面四条边摸一圈，边摸边念“一条长、一条宽、两条长、两条宽”。',
    severity: 'high',
  },
  perimeter_join_trap: {
    id: 'perimeter_join_trap',
    unitId: 'u1-7-perimeter',
    name: '图形拼接/靠墙围篱笆周长漏减重合边',
    shortLabel: '拼图/靠墙边数出错',
    kidTip: '周长只算图形最外面的“封闭一圈”！两个图形拼一起后，藏在中间的边就不是外圈啦；靠墙围篱笆，墙那一边不用围！',
    parentGuidance: '拿两张完全一样的小纸片拼一拼、指一指，摸摸哪两条边“躲到里面去了”，比背公式好懂十倍。',
    homeActivity: '拿两张扑克牌并排拼成一个大长方形，让孩子用彩笔只描最外面一圈。',
    severity: 'high',
  },

  // === Unit 1-8: 分数的初步认识 ===
  unequal_parts_trap: {
    id: 'unequal_parts_trap',
    unitId: 'u1-8-fractions',
    name: '忽略“平均分”前提',
    shortLabel: '忘记平均分',
    kidTip: '写分数有一个铁规则：每一份必须大小完全一样（平均分）！如果切得一大一小，就不能直接用几分之一表示哦。',
    parentGuidance:
      '概念判断题常在“没有平均分”上设陷阱。建议和孩子在分数实验室里打开“非平均分对比”，一眼看出为什么不公平切分不能写分数。',
    homeActivity:
      '折纸游戏：拿一张正方形纸，故意歪着折和对齐中线折，问孩子哪一种才算把纸平均分成 2 份。',
    severity: 'high',
  },
  numerator_denom_swap: {
    id: 'numerator_denom_swap',
    unitId: 'u1-8-fractions',
    name: '分子与分母位置颠倒',
    shortLabel: '分子分母写反',
    kidTip: '记住好方法：“分母妈妈在下托着全部份数，分子宝宝在上表示取了几份”！先数一共平均分了几份放下面，再数涂了多少份放上面。',
    parentGuidance:
      '孩子刚接触分数符号时，常把“涂色份数”写到分母位置。用“分母妈妈在下面，分子宝宝在上面”的形象口诀最容易记住。',
    homeActivity:
      '吃橘子或切苹果时口头提问：“一共 6 瓣，妈妈吃了 2 瓣，下面写几？上面写几？读作几分之几？”',
    severity: 'high',
  },
  fraction_larger_denom: {
    id: 'fraction_larger_denom',
    unitId: 'u1-8-fractions',
    name: '误以为分母越大分数越大',
    shortLabel: '分母越大误判',
    kidTip: '分子都是 1 时，把同一个披萨分给越多人（分母越大），每人分到的一小块反而越小！所以 1/3 比 1/5 大。',
    parentGuidance:
      '这是整数思维向分数思维过渡时最经典的负迁移！不要强背“分子相同分母大反而小”，请用教具的“重叠比较”功能让孩子直观看到大小差距。',
    homeActivity:
      '生活提问：“同一个大西瓜，平均分给 2 个人吃，和平均分给 8 个人吃，哪一种你拿到的一块更大？”',
    severity: 'high',
  },
  fraction_add_denoms: {
    id: 'fraction_add_denoms',
    unitId: 'u1-8-fractions',
    name: '同分母加减时误把分母也相加减',
    shortLabel: '分母误相加减',
    kidTip: '同分母分数相加减，好比“1 块小披萨 + 2 块同样大的小披萨 = 3 块同样大的小披萨”，每块的大小（分母）没有变，只把块数（分子）相加减！',
    parentGuidance:
      '把 1/5 + 2/5 写成 3/10 说明孩子还在做机械数字加法，没有建立“分数单位”概念。引导孩子读成“1 个五分之一加 2 个五分之一等于 3 个五分之一”。',
    homeActivity:
      '用单位类比：“1 个苹果 + 2 个苹果 = 3 个苹果”，把“苹果”换成“五分之一”，孩子立刻明白分母不变。',
    severity: 'high',
  },
  whole_minus_fraction: {
    id: 'whole_minus_fraction',
    unitId: 'u1-8-fractions',
    name: '“1 减几分之几”未将 1 转化成分数',
    shortLabel: '1 减分数转化出错',
    kidTip: '计算 1 - 几分之几时，先把整个“1”变成和减数分母一样的分数（比如 1 = 5/5 或 8/8），再相减就超简单啦！',
    parentGuidance:
      '孩子容易对“整数 1 怎么减分数”感到茫然。在教具的“加减拼搭”模式中，点击演示把 1 整张披萨切成对应份数再拿走几块，直观立竿见影。',
    homeActivity:
      '快问快答：“如果减数是 3/7，那 1 要变成七分之几？如果减数是 2/9，1 要变成九分之几？”',
    severity: 'high',
  },

  // === Unit 2-1: 位置与方向 ===
  direction_reference_swap: {
    id: 'direction_reference_swap',
    unitId: 'u2-1-directions',
    name: '“A 在 B 的什么方向”找错观测点',
    shortLabel: '观测点找反',
    kidTip: '记住金钥匙：“在谁的什么方向，就把十字罗盘放在谁的身上！”问“图书馆在操场的哪面”，就要站在操场上往图书馆看！',
    parentGuidance: '位置相对性是三年级下册首大难关。在互动罗盘教具里让孩子点击切换观测中心，感受“站在 A 看 B”和“站在 B 看 A”方向刚好相反。',
    homeActivity: '客厅里亲子面对面站立：“站在妈妈位置看你在哪面？站在你位置看妈妈又在哪面？”',
    severity: 'high',
  },

  // === Unit 2-2: 除数是一位数的除法 ===
  div_zero_omitted: {
    id: 'div_zero_omitted',
    unitId: 'u2-2-division',
    name: '商中间或末尾不够商 1 时漏写 0 占位',
    shortLabel: '商中间/末尾漏 0',
    kidTip: '笔算除法每落下一位数字都要问一句“够不够分？”只要不够商 1，就一定要在商的那一位写上「0」占位，千万别空着！',
    parentGuidance: '如 618÷3 错写成 26 是三年级除法头号杀手。让孩子先估商是几位数（百位 6≥3，商一定是三位数），能立刻检查出漏 0！',
    homeActivity: '每次做除法前先玩 5 秒“猜位数”游戏：看到 412÷4 先说“商是三位数”，写完发现变成两位数 13 立刻自查！',
    severity: 'high',
  },
  div_remainder_too_big: {
    id: 'div_remainder_too_big',
    unitId: 'u2-2-division',
    name: '余数规则错误或有余数验算忘加余数',
    shortLabel: '余数规则/验算错',
    kidTip: '两条铁律：① 余数一定要比除数小（余数 < 除数）；② 有余数除法验算用「商 × 除数 + 余数 = 被除数」！',
    parentGuidance: '如果余数比除数大，说明还能再每人分 1 份。用分糖果的方式直观体验，孩子永远不会忘。',
    homeActivity: '提问：“把糖平均分给 5 个小朋友，分完最多可能剩下几颗？（4颗）”',
    severity: 'high',
  },

  // === Unit 2-3: 复式统计表 ===
  table_row_col_misread: {
    id: 'table_row_col_misread',
    unitId: 'u2-3-tables',
    name: '复式统计表看错行/列或漏算合计',
    shortLabel: '复式表行列读错',
    kidTip: '查复式统计表用“手指十字交叉法”：左手按住项目行，右手按住男女/年级列，两根手指交叉的格子就是答案！',
    parentGuidance: '复式统计表信息密度比单式表翻倍，孩子容易串行。养成用手指或尺子比着行列交叉读取的习惯即可轻松满分。',
    homeActivity: '看一次快递运费表或高铁时刻表，让孩子用十字交叉法快速查出指定数据。',
    severity: 'medium',
  },

  // === Unit 2-4: 两位数乘两位数 ===
  two_digit_shift_error: {
    id: 'two_digit_shift_error',
    unitId: 'u2-4-two-digit-mult',
    name: '两位数乘法第二层积未对准十位',
    shortLabel: '第二层未对十位',
    kidTip: '用第二个因数的十位去乘时，乘出来的是“多少个十”，所以末尾必须对准十位（其实个位藏着一个隐形 0）！',
    parentGuidance: '请打开“四色点子面积图”教具，让孩子亲眼看到 14×12 的第二层其实是 14×10=140，而不是 14，彻底明白为什么要错一位写。',
    homeActivity: '让孩子做两位数竖式时，先在第二层个位轻轻画一个虚线“0”占位再写数，熟练后再省略。',
    severity: 'high',
  },
  oral_mult_zero_count: {
    id: 'oral_mult_zero_count',
    unitId: 'u2-4-two-digit-mult',
    name: '整十数相乘漏数积末尾的 0',
    shortLabel: '末尾 0 个数漏数',
    kidTip: '算 50 × 40 时，先算 5 × 4 = 20（本身已经多出 1 个 0！），再添上两个因数末尾一共的 2 个 0，所以结果是 2000，一共 3 个 0！',
    parentGuidance: '“两个因数末尾一共有几个 0，积末尾就只有几个 0”是常见误区，5×2、5×4、5×6 自己还会产生新的 0！',
    homeActivity: '专练三道易错口算：20×50、40×50、60×50，让孩子说出“先算几乘几，再添几个 0”。',
    severity: 'high',
  },

  // === Unit 2-5: 面积 ===
  area_perimeter_confusion: {
    id: 'area_perimeter_confusion',
    unitId: 'u2-5-area',
    name: '周长与面积公式或单位混淆',
    shortLabel: '周长面积混淆',
    kidTip: '记住形象对比：「周长是一条线（围篱笆），用厘米/米；面积是一大片（铺地砖），用平方厘米/平方米，面积 = 长 × 宽」！',
    parentGuidance: '三年级下册最容易混淆的一对概念！用教具里的“铺砖面积 vs 蚂蚁周长”对比模式，看清周长相同面积不同。',
    homeActivity: '问孩子：给相框镶金边是算周长还是面积？给相框配玻璃又是算周长还是面积？',
    severity: 'high',
  },
  area_unit_rate_10: {
    id: 'area_unit_rate_10',
    unitId: 'u2-5-area',
    name: '把面积单位进率 100 误当成 10',
    shortLabel: '面积进率 100 混淆',
    kidTip: '1 分米 = 10 厘米，但 1 平方分米是“10 厘米 × 10 厘米 = 100 平方厘米”！相邻面积单位进率是 100（加减两个 0）！',
    parentGuidance: '在教具“1平方分米=100平方厘米”百格图里数一数 10 行 × 10 列 = 100 格，孩子一眼就记住为什么是 100。',
    homeActivity: '口头速答：3 平方米 = 多少平方分米？（300）；500 平方厘米 = 多少平方分米？（5）。',
    severity: 'high',
  },

  // === Unit 2-6: 年、月、日 ===
  leap_century_trap: {
    id: 'leap_century_trap',
    unitId: 'u2-6-calendar',
    name: '平年闰年判断（尤其整百年份 ÷400 规则）出错',
    shortLabel: '闰年/整百年陷阱',
    kidTip: '一般年份看是不是 4 的倍数；但遇到末尾带两个 0 的整百年（如 1900、2000），必须是 400 的倍数才是闰年！所以 1900 年是平年哦！',
    parentGuidance: '“四年一闰，百年不闰，四百年再闰”里的 1900 年是必考陷阱。在日历探秘教具里输一下 1900 和 2000 直观对比。',
    homeActivity: '全家生日年份大检验：把爸爸、妈妈、孩子出生年份分别除以 4 看看谁出生在闰年。',
    severity: 'high',
  },
  time24_pm_forgot_12: {
    id: 'time24_pm_forgot_12',
    unitId: 'u2-6-calendar',
    name: '24 时计时法与 12 时计时法转换出错',
    shortLabel: '24 时转换出错',
    kidTip: '下午 1 时到晚上 11 时转 24 时计时法，去掉“下午/晚上”再把小时加上 12！上午时间则直接去掉“上午”不用加 12。',
    parentGuidance: '用 24 小时昼夜滑块直观看到 13:00 就是下午 1 时、20:00 就是晚上 8 时，再算跨中午时长直接用 24 时相减最简单。',
    homeActivity: '出门看商场营业牌（如 9:30—22:00），让孩子翻译成“上午几时到晚上几时”并算营业几小时。',
    severity: 'high',
  },

  // === Unit 2-7: 小数的初步认识 ===
  decimal_dot_misalign: {
    id: 'decimal_dot_misalign',
    unitId: 'u2-7-decimals',
    name: '小数加减法没有把小数点对齐',
    shortLabel: '小数点未对齐',
    kidTip: '小数加减法唯一铁律：「先把小数点上下对齐」，遇到整数（如 5 - 2.3）先给整数补上小数点和 0 变成 5.0 再对齐算！',
    parentGuidance: '孩子常把 5 + 1.4 末位对齐算成 1.9。在小数竖式教具里把小数点对齐想象成“元对元、角对角”立刻就懂。',
    homeActivity: '拿一张超市小票，挑两件带小数的零食（如 3.5 元和 2 元），让孩子列竖式算总价。',
    severity: 'high',
  },
  decimal_length_trap: {
    id: 'decimal_length_trap',
    unitId: 'u2-7-decimals',
    name: '比较小数大小误以为位数多就大',
    shortLabel: '小数比大小误判',
    kidTip: '比小数大小要“从高位往低位一位一位比”：先比整数部分，再比十分位（角），再比百分位（分）！比如 0.6 元（6角）大于 0.45 元（4角5分）！',
    parentGuidance: '把小数全部想象成“元、角、分”是三年级比较小数大小最管用的生活翻译法！',
    homeActivity: '比一比 0.8 元和 0.75 元谁贵？换成 8 角和 7 角 5 分，孩子一秒答对。',
    severity: 'high',
  },

  // === Unit 2-8: 搭配（二） ===
  combo_zero_leading: {
    id: 'combo_zero_leading',
    unitId: 'u2-8-combinatorics',
    name: '含 0 数字组数时忘记 0 不能在最高位',
    shortLabel: '0 不能排首位',
    kidTip: '用数字卡片组两位数时，0 绝对不能排在十位上！先选十位（跳过 0），再选个位（这时可以用 0），有序枚举不重不漏！',
    parentGuidance: '在搭配教具中勾选包含 0 的卡片，观察十位把 0 划掉的过程，轻松理解为什么 4 张含 0 卡片只能组 3×3=9 个两位数。',
    homeActivity: '写 4 张小纸条（0、2、5、8），亲手摆一摆能组成几个没有重复数字的两位数。',
    severity: 'high',
  },
  combo_double_count: {
    id: 'combo_double_count',
    unitId: 'u2-8-combinatorics',
    name: '握手/比赛组合问题重复计数',
    shortLabel: '组合重复计数',
    kidTip: '甲和乙握手、乙和甲握手是同一次！用“按顺序只和后面的人连线”的方法：4 人就是 3 + 2 + 1 = 6 次，绝不重复！',
    parentGuidance: '让孩子在搭配教具的圆桌连线图里数线段条数，直观感受 4 个人每人握 3 次为什么总共不是 12 次而是 6 次。',
    homeActivity: '一家 4 口人现场互相击掌一次，数一数一共击掌几次（3+2+1=6次）。',
    severity: 'high',
  },

  general_calculation_slip: {
    id: 'general_calculation_slip',
    unitId: 'general',
    name: '计算细心度或审题偏差',
    shortLabel: '计算/审题偏差',
    kidTip: '差一点就对啦！再仔细读一遍题目条件，一步一步检查一下计算过程，你一定能做对！',
    parentGuidance:
      '这道题暂未命中特定典型算理漏洞，多为口算疏忽或看错数字/符号。建议引导孩子养成“写完再验算或重读题干”的习惯。',
    homeActivity:
      '让孩子自己把解题过程讲给家长听一遍，很多小粗心在“讲出来”的瞬间孩子自己就能发现。',
    severity: 'medium',
  },
};

export function getMisconception(id: string): MisconceptionDefinition {
  return MISCONCEPTIONS[id] ?? MISCONCEPTIONS.general_calculation_slip;
}

export function normalizeAnswer(raw: string): string {
  return raw
    .trim()
    .replace(/\s+/g, '')
    .replace(/[／]/g, '/')
    .replace(/[：]/g, ':')
    .replace(/[．。]/g, '.')
    .replace(/[＞]/g, '>')
    .replace(/[＜]/g, '<')
    .replace(/[＝]/g, '=')
    .replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0));
}

export function isAnswerCorrect(question: Question, rawAnswer: string): boolean {
  const user = normalizeAnswer(rawAnswer);
  const expected = normalizeAnswer(question.correctAnswer);
  if (!user) return false;
  if (user === expected) return true;

  // Numeric decimal equivalence (e.g. "5.0" == "5", "3.40" == "3.4")
  if (question.answerFormat === 'number' && /^-?\d+(\.\d+)?$/.test(user) && /^-?\d+(\.\d+)?$/.test(expected)) {
    if (Math.abs(Number(user) - Number(expected)) < 1e-9) return true;
  }

  // Allow equivalent fraction representation for whole = n/n when answer is "1" or "n/n"
  if (question.answerFormat === 'fraction') {
    const parseFrac = (s: string): [number, number] | null => {
      if (/^\d+$/.test(s)) return [Number(s), 1];
      const m = s.match(/^(\d+)\/(\d+)$/);
      if (!m) return null;
      const den = Number(m[2]);
      if (den === 0) return null;
      return [Number(m[1]), den];
    };
    const u = parseFrac(user);
    const e = parseFrac(expected);
    if (u && e && u[0] * e[1] === e[0] * u[1]) {
      if (e[0] === e[1] || (e[0] === 1 && e[1] === 1)) {
        return true;
      }
    }
  }
  return false;
}

export function diagnoseMisconception(question: Question, rawWrongAnswer: string): string {
  const user = normalizeAnswer(rawWrongAnswer);
  const meta = question.meta ?? {};

  // 1. Explicit misconception tag on conceptual/judge/unit questions
  if (typeof meta.primaryMisconception === 'string' && MISCONCEPTIONS[meta.primaryMisconception]) {
    return meta.primaryMisconception;
  }

  // 2. Unit 1-4: Multi-digit addition & subtraction diagnostics
  if (question.unitId === 'u1-4-add-sub') {
    const op = meta.op as '+' | '-' | undefined;
    const a = typeof meta.a === 'number' ? meta.a : undefined;
    const b = typeof meta.b === 'number' ? meta.b : undefined;
    const numAns = /^\d+$/.test(user) ? Number(user) : NaN;

    if (op === '+' && a !== undefined && b !== undefined && !Number.isNaN(numAns)) {
      const expected = a + b;
      const a0 = a % 10;
      const b0 = b % 10;
      const a1 = Math.floor(a / 10) % 10;
      const b1 = Math.floor(b / 10) % 10;
      const a2 = Math.floor(a / 100);
      const b2 = Math.floor(b / 100);

      const carry1 = a0 + b0 >= 10 ? 1 : 0;
      const carry2 = a1 + b1 + carry1 >= 10 ? 1 : 0;
      const diff = expected - numAns;

      if (
        (carry1 && diff === 10) ||
        (carry2 && diff === 100) ||
        (carry1 && carry2 && diff === 110)
      ) {
        return 'carry_forgot_add';
      }
      if (diff === -10 || diff === -100) return 'carry_extra_add';
      if (b < 100 && numAns === a + b * 10) return 'digit_alignment_error';
      const noCarryResult =
        ((a2 + b2) % 10) * 100 + ((a1 + b1) % 10) * 10 + ((a0 + b0) % 10);
      if ((carry1 || carry2) && numAns === noCarryResult) return 'carry_forgot_add';
      if (carry1 || carry2) return 'carry_forgot_add';
    }

    if (op === '-' && a !== undefined && b !== undefined && !Number.isNaN(numAns)) {
      const expected = a - b;
      const a0 = a % 10;
      const b0 = b % 10;
      const a1 = Math.floor(a / 10) % 10;
      const b1 = Math.floor(b / 10) % 10;
      const a2 = Math.floor(a / 100);
      const b2 = Math.floor(b / 100);

      const borrowFromTens = a0 < b0;
      const tensAfterBorrow = a1 - (borrowFromTens ? 1 : 0);
      const borrowFromHundreds = tensAfterBorrow < b1;

      const revSub =
        Math.abs(a2 - b2) * 100 + Math.abs(a1 - b1) * 10 + Math.abs(a0 - b0);
      if ((borrowFromTens || borrowFromHundreds) && numAns === revSub) {
        return 'reverse_subtraction';
      }
      if (a1 === 0 && borrowFromTens) return 'borrow_zero_trap';

      const diff = numAns - expected;
      if (
        (borrowFromTens && diff === 10) ||
        (borrowFromHundreds && diff === 100) ||
        (borrowFromTens && borrowFromHundreds && diff === 110)
      ) {
        return 'borrow_forgot_minus_one';
      }
      if (b < 100 && numAns === Math.abs(a - b * 10)) return 'digit_alignment_error';
      if (borrowFromTens || borrowFromHundreds) return 'borrow_forgot_minus_one';
    }

    if (meta.subtype === 'check') return 'check_formula_confusion';
  }

  // 3. Unit 1-8: Fractions diagnostics
  if (question.unitId === 'u1-8-fractions') {
    const subtype = meta.subtype as string | undefined;
    if (subtype === 'unequal') return 'unequal_parts_trap';
    if (subtype === 'identify' || subtype === 'shade') return 'numerator_denom_swap';
    if (subtype === 'compare') return 'fraction_larger_denom';
    if (subtype === 'add-sub') {
      if (Boolean(meta.fromWhole)) return 'whole_minus_fraction';
      return 'fraction_add_denoms';
    }
  }

  // 4. Default unit-level fallback mapping for the 14 expanded units
  const unitDefaults: Record<string, string> = {
    'u1-1-time': meta.subtype === 'elapsed' ? 'time_cross_hour_trap' : 'time_base100_trap',
    'u1-2-add-sub-1': meta.subtype === 'estimate' ? 'estimate_direction_error' : 'mental_carry_drop',
    'u1-3-measurement': meta.subtype === 'ruler' ? 'ruler_nonzero_start' : 'unit_rate_confusion',
    'u1-5-multiples': 'multiple_mul_div_mix',
    'u1-6-multi-by-one': meta.hasZero ? 'mult_zero_trap' : 'mult_carry_forgot',
    'u1-7-perimeter': meta.subtype === 'variant' ? 'perimeter_join_trap' : 'perimeter_forgot_double',
    'u2-1-directions': 'direction_reference_swap',
    'u2-2-division': meta.subtype === 'remainder' ? 'div_remainder_too_big' : 'div_zero_omitted',
    'u2-3-tables': 'table_row_col_misread',
    'u2-4-two-digit-mult': meta.subtype === 'oral' ? 'oral_mult_zero_count' : 'two_digit_shift_error',
    'u2-5-area': meta.subtype === 'conversion' ? 'area_unit_rate_10' : 'area_perimeter_confusion',
    'u2-6-calendar': meta.subtype === 'time24' ? 'time24_pm_forgot_12' : 'leap_century_trap',
    'u2-7-decimals': meta.subtype === 'compare' ? 'decimal_length_trap' : 'decimal_dot_misalign',
    'u2-8-combinatorics': meta.subtype === 'combine' ? 'combo_double_count' : 'combo_zero_leading',
  };

  return unitDefaults[question.unitId] ?? 'general_calculation_slip';
}
