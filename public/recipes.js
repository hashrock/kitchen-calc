// レシピの材料は、どれも「基準の重量 base」に比例する。
// ratio: base に対する比率。range: [下限, 上限] の比率。text: 計算しない分量（ひとつまみ など）。

export const recipes = [
  {
    id: 'potato-salad',
    title: '基本のミニマルポテトサラダ',
    page: 'P.30',
    defaultBase: 300,
    lead: 'じゃがいもはお好きなだけ。分量はゆでて皮をむいたじゃがいもの重量に対して。',
    items: [
      { name: 'じゃがいも', prep: 'ゆでて皮をむいた重量', ratio: 1 },
      { name: '玉ネギ', prep: '繊維に沿ってスライス', ratio: 0.1, approx: true, note: '10%を目安に適量' },
      { name: 'キュウリ', prep: '小口切り', ratio: 0.1, approx: true, note: '10%を目安に適量' },
      { name: '塩', ratio: 0.01, note: '1%' },
      { name: '黒コショウ', text: 'ひとつまみ' },
      { name: '米酢', ratio: 0.04, note: '4%' },
      { name: 'サラダ油', prep: 'またはオリーブ油', ratio: 0.05, note: '5%' },
    ],
  },
  {
    id: 'meat-salt-pepper',
    title: '肉の塩・黒コショウ',
    defaultBase: 300,
    lead: '肉の量はお好みで。2人で300g食べるなら、塩は3g、ブラックペッパーは0.6g。',
    items: [
      { name: '肉', ratio: 1 },
      { name: '塩', ratio: 0.01, suffix: '弱', note: '肉の重量の1%弱' },
      { name: '黒コショウ', ratio: 0.002, note: '塩の重量の20%' },
    ],
  },
  {
    id: 'mapo-tofu',
    title: '基本のミニマル麻婆豆腐',
    page: 'P.16',
    defaultBase: 300,
    servingsPer: 150, // 木綿豆腐 300g で 2人前
    lead: '豆腐のパックの重さを入れると、ほかの材料が合わせて決まります。',
    items: [
      { group: 'A', name: 'サラダ油', ratio: 15 / 300 },
      { group: 'A', name: '合挽き肉', ratio: 150 / 300 },
      { group: 'A', name: 'ニンニク', prep: '粗みじん切り', ratio: 15 / 300 },
      { group: 'A', name: '一味唐辛子', range: [2 / 300, 6 / 300] },
      { group: 'B', name: '水', ratio: 100 / 300 },
      { group: 'B', name: '濃口醤油', ratio: 30 / 300 },
      { group: 'B', name: '木綿豆腐', prep: '1.5cm角に切る', ratio: 1 },
      { group: 'C', name: '長ネギ', prep: '粗みじん切り', ratio: 30 / 300 },
      { group: 'C', name: '黒コショウ', ratio: 2 / 300 },
    ],
  },
  {
    id: 'eggplant-soy',
    title: 'なすの醤油煮 基本形',
    page: 'P.10',
    defaultBase: 300,
    items: [
      { name: 'ナス', prep: '乱切り', ratio: 1 },
      { name: 'サラダ油', ratio: 30 / 300 },
      { name: '濃口醤油', ratio: 20 / 300 },
      { name: '水', ratio: 150 / 300 },
    ],
  },
  {
    id: 'salad-chicken',
    title: '基本のしっとりサラダチキンと鶏スープ',
    page: 'P.76',
    defaultBase: 250,
    lead: '鶏肉はお好きなだけ。1枚250gなら水は500gになります。',
    items: [
      { name: '鶏ムネ肉', prep: 'または鶏モモ肉', ratio: 1 },
      { name: '水', ratio: 2, note: '鶏肉の重量の200%' },
      { name: '塩', ratio: 0.02, note: '水の重量の1%' },
      { name: 'ネギ・ショウガ', text: '少々' },
    ],
  },
];

// 料理用の表示。1g 未満は 0.01g、10g 未満は 0.1g、それ以上は 1g 単位。
export function formatGrams(g) {
  if (!Number.isFinite(g)) return '';
  const digits = g < 1 ? 2 : g < 10 ? 1 : 0;
  return String(Number(g.toFixed(digits)));
}

// 全角数字や読点も受け付ける。正の数でなければ null。
export function parseGrams(s) {
  const t = String(s)
    .replace(/[０-９．]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0))
    .replace(/[,、，]/g, '.')
    .trim();
  if (!/^\d*\.?\d+$|^\d+\.$/.test(t)) return null;
  const v = parseFloat(t);
  return v > 0 ? v : null;
}

export function amountOf(item, base) {
  if (item.ratio != null) return item.ratio * base;
  if (item.range) return item.range.map((r) => r * base);
  return null;
}

// ある材料の重量を入れたときの基準重量。
export function baseFromItem(item, grams) {
  return grams / item.ratio;
}
