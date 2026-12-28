export default {
  slug: 'critical-path',
  title: 'クリティカルパス',
  intro: {
    topic: '作業を並行して進めるとき、全体は何日かかるか',
    why: '作業の矢印の図（アローダイアグラム）の問題が科目Aで出る',
    example: 'カレーとご飯を同時に作る。遅い方が終わるまで食べられない',
    exam: '「全体の最短日数は？」「遅れてはいけない作業は？」',
  },
  outro: {
    keep: [
      '全体の日数＝一番長い道の日数',
      'その道の作業は、1日も遅らせられない',
    ],
    exam: '合流点ごとに「一番遅い到着日」を書きこみながら右へ進む。最後の数が答え。',
  },
  legacy: false,
  quizChapter: { 79: 'paths', 80: 'wait' },
  chapters: [
    {
      id: 'paths',
      title: '一番長い道をさがす',
      level: 'basic',
      layout: 'code+boxes',
      context: '完成までの道すじが、3本あります。',
      ask: '全体は、最短で何日かかる？',
      items: [
        { type: 'line', id: 'l1', text: '経路1：3日 → 5日 → 2日' },
        { type: 'line', id: 'l2', text: '経路2：4日 → 4日 → 3日' },
        { type: 'line', id: 'l3', text: '経路3：6日 → 2日' },
        { type: 'box', id: 'p1', label: '経路1', value: '', hidden: true },
        { type: 'box', id: 'p2', label: '経路2', value: '', hidden: true },
        { type: 'box', id: 'p3', label: '経路3', value: '', hidden: true },
      ],
      steps: [
        { op: 'note', say: '3つの経路を 全部終えたら完成' },
        { op: 'cursor', line: 1, say: '経路1を足すと…', why: '道すじごとに、かかる日数を足す' },
        { op: 'show', id: 'p1', value: '10日', say: '3＋5＋2＝10日', why: '道すじごとに、かかる日数を足す' },
        { op: 'cursor', line: 2, say: '経路2を足すと…', why: '道すじごとに、かかる日数を足す' },
        { op: 'show', id: 'p2', value: '11日', say: '4＋4＋3＝11日', why: '道すじごとに、かかる日数を足す' },
        { op: 'cursor', line: 3, say: '経路3を足すと…', why: '道すじごとに、かかる日数を足す' },
        { op: 'show', id: 'p3', value: '8日', say: '6＋2＝8日', why: '道すじごとに、かかる日数を足す' },
        { op: 'focus', id: 'p2', say: '一番長いのは 経路2 の11日', why: '全部終わるまで完成しない。一番長い道で決まる' },
        { op: 'note', say: '全体は 最短でも11日かかる' },
      ],
      learned: '一番長い 11日が、全体の日数',
      sowhat: 'この一番長い道を、クリティカルパスと呼ぶ。',
      expectEnd: (s) => s.values.p1 === '10日' && s.values.p2 === '11日' && s.values.p3 === '8日' && s.focus === 'p2',
    },
    {
      id: 'wait',
      title: '待ち時間と余裕',
      level: 'basic',
      layout: 'net',
      context: '道が合流する所では、遅い方を待ちます。',
      ask: 'どの作業が遅れると、全体が遅れる？',
      items: [
        { type: 'node', id: 'st', value: '始', x: 40, y: 130 },
        { type: 'node', id: 'nA', value: 'A', x: 170, y: 70, parents: ['st'], sub: '3日' },
        { type: 'node', id: 'nB', value: 'B', x: 170, y: 190, parents: ['st'], sub: '5日' },
        { type: 'node', id: 'nC', value: 'C', x: 300, y: 130, parents: ['nA', 'nB'], sub: '2日' },
      ],
      steps: [
        { op: 'note', say: 'A と B が両方終わったら C' },
        { op: 'focus', id: 'nA', say: 'A は 3日 かかる', why: 'C は、A と B の両方が終わるのを待つ' },
        { op: 'focus', id: 'nB', say: 'B は 5日 かかる', why: 'C は、A と B の両方が終わるのを待つ' },
        { op: 'badge', id: 'nC', text: '5', say: 'C は 5日目の後まで 待つ', why: '遅い B に合わせて待つ' },
        { op: 'badge', id: 'nA', text: '+2', say: 'A は 2日 遅れても大丈夫', why: 'A は早く終わる。その差が余裕' },
        { op: 'focus', id: 'nB', say: 'B は 余裕0。遅らせられない', why: 'B には余裕がない' },
        { op: 'done', ids: ['st', 'nB', 'nC'], say: '余裕のない 始→B→C が一番長い道', why: '余裕のない作業をつなぐと、一番長い道' },
        { op: 'note', say: 'B が遅れると 全体も遅れる' },
      ],
      learned: '余裕のない 始→B→C がクリティカルパス',
      sowhat: '全体を短くするには B を縮める。A を縮めても変わらない。',
      expectEnd: (s) =>
        s.badges.nC === '5' &&
        s.badges.nA === '+2' &&
        s.done.has('st') &&
        s.done.has('nB') &&
        s.done.has('nC') &&
        s.focus === null,
    },
  ],
};
