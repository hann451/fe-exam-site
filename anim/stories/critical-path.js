export default {
  slug: 'critical-path',
  title: 'クリティカルパス',
  goal: '作業の道すじを足して、全体の日数を決める道を見ます。',
  legacy: false,
  quizChapter: { 79: 'paths', 80: 'wait' },
  chapters: [
    {
      id: 'paths',
      title: '一番長い道をさがす',
      level: 'basic',
      layout: 'code+boxes',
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
        { op: 'cursor', line: 1, say: '経路1を足すと…' },
        { op: 'show', id: 'p1', value: '10日', say: '3＋5＋2＝10日' },
        { op: 'cursor', line: 2, say: '経路2を足すと…' },
        { op: 'show', id: 'p2', value: '11日', say: '4＋4＋3＝11日' },
        { op: 'cursor', line: 3, say: '経路3を足すと…' },
        { op: 'show', id: 'p3', value: '8日', say: '6＋2＝8日' },
        { op: 'focus', id: 'p2', say: '一番長いのは 経路2 の11日' },
        { op: 'note', say: '全体は 最短でも11日かかる' },
      ],
      summary: '一番長い道＝クリティカルパス（11日）',
      expectEnd: (s) => s.values.p1 === '10日' && s.values.p2 === '11日' && s.values.p3 === '8日' && s.focus === 'p2',
    },
    {
      id: 'wait',
      title: '待ち時間と余裕',
      level: 'basic',
      layout: 'net',
      items: [
        { type: 'node', id: 'st', value: '始', x: 40, y: 130 },
        { type: 'node', id: 'nA', value: 'A', x: 170, y: 70, parents: ['st'], sub: '3日' },
        { type: 'node', id: 'nB', value: 'B', x: 170, y: 190, parents: ['st'], sub: '5日' },
        { type: 'node', id: 'nC', value: 'C', x: 300, y: 130, parents: ['nA', 'nB'], sub: '2日' },
      ],
      steps: [
        { op: 'note', say: 'A と B が両方終わったら C' },
        { op: 'focus', id: 'nA', say: 'A は 3日 かかる' },
        { op: 'focus', id: 'nB', say: 'B は 5日 かかる' },
        { op: 'badge', id: 'nC', text: '5', say: 'C は 5日目の後まで 待つ' },
        { op: 'badge', id: 'nA', text: '+2', say: 'A は 2日 遅れても大丈夫' },
        { op: 'focus', id: 'nB', say: 'B は 余裕0。遅らせられない' },
        { op: 'done', ids: ['st', 'nB', 'nC'], say: '余裕のない 始→B→C が一番長い道' },
        { op: 'note', say: 'B が遅れると 全体も遅れる' },
      ],
      summary: '余裕のない一番長い道＝クリティカルパス',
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
