import { rand, money } from "./ui";
export const assets = ["BTC", "ETH", "SOL", "DOGE"];
export const actions = [
  ["接单赚钱", "完成一个开发订单", 25],
  ["学习技术", "提升能力和报酬", 20],
  ["探索空投", "寻找代币奖励", 15],
  ["休息一下", "恢复 30 精力", 0],
];
export const items = [
  ["机械键盘", 65, "每次接单多赚 $8"],
  ["人体工学椅", 110, "接单消耗降低 5 点"],
  ["双屏工作站", 225, "每次学习额外获得 15 经验"],
  ["自动交易终端", 400, "每天获得 $24 技术服务费"],
  ["城市公寓", 1300, "每天获得 $90 租金"],
  ["超级跑车", 3500, "解锁收藏家结局"],
];
export const rigs = [
  ["入门显卡", 75, 7],
  ["双卡矿机", 250, 28],
  ["专业矿柜", 900, 115],
];
export const tasks = [
  ["第一桶金", "完成一次接单", 15, (s) => s.jobs > 0],
  ["初入币圈", "买入任意代币", 10, (s) => s.trades > 0],
  ["矿场主", "购入第一台矿机", 25, (s) => s.rigs.some(Boolean)],
  ["好学少年", "技能达到 3 级", 50, (s) => s.xp >= 200],
  ["千元户", "净资产达到 $1,000", 100, (s) => worth(s) >= 1000],
  ["打工之王", "累计接单 20 次", 150, (s) => s.jobs >= 20],
  ["收藏家", "拥有一辆超级跑车", 200, (s) => s.items.includes(5)],
];
export function initial() {
  return {
    name: "小林",
    face: 0,
    day: 1,
    cash: 100,
    energy: 100,
    xp: 0,
    jobs: 0,
    trades: 0,
    rest: false,
    cat: false,
    drop: false,
    learned: false,
    items: [],
    rigs: [0, 0, 0],
    claimed: [],
    hold: [0, 0, 0, 0],
    prices: [
      [96700, 3143, 165.8, 0.273],
      [98240, 3080, 177.35, 0.261],
    ],
    logs: [{ d: 1, t: "带着 $100 和一台旧电脑，开始你的加密人生！" }],
    seed: Math.floor(Math.random() * 1e6),
    over: false,
  };
}
export const level = (s) => Math.floor(s.xp / 100) + 1;
export const current = (s) => s.prices.at(-1);
export const worth = (s) =>
  s.cash +
  s.hold.reduce((v, h, i) => v + h * current(s)[i], 0) +
  s.rigs.reduce((v, h, i) => v + h * rigs[i][1], 0) +
  s.items.reduce((v, i) => v + items[i][1], 0);
export const income = (s) =>
  s.rigs.reduce((v, n, i) => v + n * rigs[i][2], 0) +
  (s.items.includes(3) ? 24 : 0) +
  (s.items.includes(4) ? 90 : 0);
export const cost = (s, i) =>
  actions[i][2] - (i === 0 && s.items.includes(1) ? 5 : 0);
export const wage = (s) => 18 + level(s) * 6 + (s.items.includes(0) ? 8 : 0);
export const add = (s, t) => ({ ...s, logs: [{ d: s.day, t }, ...s.logs] });
export function act(s, i) {
  const value = cost(s, i);
  if (
    s.over ||
    value > s.energy ||
    (i === 3 && s.rest) ||
    (i === 2 && s.drop) ||
    (i === 3 && s.energy === 100)
  )
    return s;
  const v = { ...s, energy: s.energy - value };
  if (i === 0)
    return add(
      { ...v, cash: s.cash + wage(s), xp: s.xp + 12, jobs: s.jobs + 1 },
      "完成开发订单，收入 " + money(wage(s)) + "，经验 +12",
    );
  if (i === 1) {
    const xp = 35 + (s.items.includes(2) ? 15 : 0);
    return add({ ...v, xp: s.xp + xp }, "完成技术课程，经验 +" + xp);
  }
  if (i === 2) {
    const amount = Math.floor(8 + rand(s.seed + s.day * 735)() * 70);
    return add(
      { ...v, drop: true, cash: s.cash + amount },
      "发现社区空投，兑换了 " + money(amount),
    );
  }
  return add(
    { ...v, rest: true, energy: Math.min(100, s.energy + 30) },
    "短暂休息，恢复精力",
  );
}
export function settle(s) {
  if (s.over) return s;
  const r = rand(s.seed + s.day * 22341),
    news = [
      ["社区活动奖金", 22],
      ["设备维修", -12],
      ["收到项目分红", 37],
      ["平静的一天", 0],
      ["带猫咪体检", -8],
      ["客户发来小费", 15],
    ][Math.floor(r() * 6)];
  const next = current(s).map(
    (v, i) => v * (1 + (r() - 0.48) * (0.14 + i * 0.055)),
  );
  const cash = s.cash + income(s) - 10 + news[1];
  const v = add(
    { ...s, cash, prices: [...s.prices, next] },
    "结算收入 " +
      money(income(s)) +
      "，生活费 −$10。" +
      news[0] +
      " " +
      money(news[1]),
  );
  return {
    ...v,
    day: Math.min(30, s.day + 1),
    rest: false,
    cat: false,
    drop: false,
    energy: 100,
    over: s.day === 30 || cash < 0,
  };
}
export const ending = (s) =>
  s.cash < 0
    ? "现金流告急"
    : s.items.includes(5)
      ? "跑车收藏家"
      : worth(s) >= 10000
        ? "加密人生赢家"
        : income(s) >= 100
          ? "矿业大亨"
          : level(s) >= 10
            ? "技术创业者"
            : "独立探索者";
