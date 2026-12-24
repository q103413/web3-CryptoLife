import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Gamepad2,
  Settings,
  Wallet,
  Trophy,
  BookOpen,
  Pickaxe,
  Store,
  Sun,
  ArrowRight,
  ChevronRight,
  ChartCandlestick,
  Coins,
  Zap,
  Star,
  Heart,
  Home,
  CodeXml,
  GraduationCap,
  Gift,
  Monitor,
  Check,
  Keyboard,
  Armchair,
  MonitorCog,
  Bot,
  Building2,
  Car,
  HelpCircle,
  Pencil,
  Coffee,
  Save,
} from "lucide-react";
import BTC from "@web3icons/react/icons/tokens/TokenBTC";
import ETH from "@web3icons/react/icons/tokens/TokenETH";
import SOL from "@web3icons/react/icons/tokens/TokenSOL";
import DOGE from "@web3icons/react/icons/tokens/TokenDOGE";
import { Modal, useSaved, useToast, Tabs, num, money, rand } from "./ui";
import {
  assets,
  actions,
  items,
  rigs,
  tasks,
  initial,
  level,
  current,
  worth,
  income,
  cost,
  wage,
  add,
  act,
  settle,
  ending,
} from "./game";
import "./style.css";
function Coin({ i }) {
  const Icon = [BTC, ETH, SOL, DOGE][i];
  return <Icon size={30} variant="background" className="coin" />;
}
function Portrait({ id }) {
  return (
    <span
      className="portrait"
      style={{
        backgroundPosition:
          (id % 2) * 100 + "% " + Math.floor(id / 2) * 100 + "%",
      }}
    />
  );
}
const price = (v) => money(v, v < 1 ? 5 : 2);
function Quote({ s, i }) {
  const v = (current(s)[i] / s.prices.at(-2)[i] - 1) * 100;
  return (
    <b className={v >= 0 ? "up" : "down"}>
      {v >= 0 ? "+" : ""}
      {num(v)}%
    </b>
  );
}
function Shop({ s, save, mine }) {
  const [msg, tell] = useState("");
  function buy(i, c, n) {
    if (s.cash < c || s.over || (!mine && s.items.includes(i))) return;
    const next = { ...s, cash: s.cash - c };
    if (mine) next.rigs = s.rigs.map((v, k) => v + (i === k ? 1 : 0));
    else next.items = [...s.items, i];
    save(add(next, "购入" + n + "，花费 " + money(c)));
    tell("已购入 " + n);
  }
  return (
    <>
      <div className="between wallet">
        <span>
          可用现金 <b>{money(s.cash)}</b>
        </span>
        <span>每日收入 {money(income(s), 0)}</span>
      </div>
      <p>
        {mine
          ? "矿机每天自动生产虚拟收益，可重复购买。"
          : "每种物品限购一次，购入后立即生效。"}
      </p>
      {(mine ? rigs : items).map(([n, c, desc], i) => {
        const owned = !mine && s.items.includes(i),
          Icon = mine
            ? MonitorCog
            : [Keyboard, Armchair, Monitor, Bot, Building2, Car][i];
        return (
          <div className="entry" key={i}>
            <span className="tile">
              <Icon />
            </span>
            <div className="grow">
              <b>{n}</b>
              <small>
                {mine
                  ? "每日 +$" + desc + " · 已有 " + s.rigs[i] + " 台"
                  : desc}
              </small>
            </div>
            <button
              className="btn yellow"
              disabled={owned || s.over || s.cash < c}
              onClick={() => buy(i, c, n)}
            >
              {owned ? "已拥有" : "$" + c + " 购买"}
            </button>
          </div>
        );
      })}
      <p role="status">{msg}</p>
    </>
  );
}
function Exchange({ s, save, idx, pick }) {
  const [side, set] = useState(0),
    [qty, input] = useState(""),
    [msg, tell] = useState("");
  const p = current(s)[idx],
    owned = s.hold[idx],
    amount = side ? +qty : +qty / p,
    value = side ? amount * p : +qty;
  function trade() {
    if (s.over) return;
    if (!Number.isFinite(value) || value < 0.000001)
      return tell("请输入有效数量");
    if (side ? amount > owned : value > s.cash) return tell("余额或持仓不足");
    const text =
      (side ? "卖出" : "买入") +
      " " +
      num(amount, 8) +
      " " +
      assets[idx] +
      "，成交 " +
      money(value);
    save(
      add(
        {
          ...s,
          cash: s.cash + (side ? value : -value),
          hold: s.hold.map((h, i) =>
            i === idx ? Math.max(0, h + (side ? -amount : amount)) : h,
          ),
          trades: s.trades + 1,
        },
        text,
      ),
    );
    tell(text);
    input("");
  }
  const r = rand(8283 + idx);
  const points = [
    ...Array.from(
      { length: 14 },
      () => s.prices[0][idx] * (1 + (r() - 0.5) * 0.15),
    ),
    ...s.prices.map((v) => v[idx]),
  ];
  const lo = Math.min(...points),
    hi = Math.max(...points);
  return (
    <div className="exchange">
      <div>
        <div className="row coins">
          {assets.map((a, i) => (
            <button
              key={a}
              className={idx === i ? "selected" : ""}
              onClick={() => {
                pick(i);
                input("");
                tell("");
              }}
            >
              <Coin i={i} />
              {a}
            </button>
          ))}
        </div>
        <div className="between">
          <h2>{price(p)}</h2>
          <Quote i={idx} s={s} />
        </div>
        <svg className="chart" viewBox="0 0 320 120" preserveAspectRatio="none">
          <polyline
            points={points
              .map((v, i) =>
                [
                  (i / (points.length - 1)) * 320,
                  110 - ((v - lo) / (hi - lo)) * 100,
                ].join(","),
              )
              .join(" ")}
            stroke="#158575"
            strokeWidth="3"
            fill="none"
          />
        </svg>
        <small>模拟价格 · 每日结算时更新</small>
      </div>
      <div className="col">
        <Tabs
          list={["买入", "卖出"]}
          value={side}
          set={(i) => {
            set(i);
            input("");
            tell("");
          }}
        />
        <b>可用现金 {money(s.cash)}</b>
        <small>
          持有 {num(owned, 8)} {assets[idx]}
        </small>
        <input
          aria-label="交易金额"
          type="number"
          placeholder={side ? "卖出代币数量" : "投入美元金额"}
          value={qty}
          onChange={(e) => input(e.target.value)}
        />
        <div className="between ratios">
          {[0.25, 0.5, 1].map((f) => (
            <button
              key={f}
              onClick={() => input(String((side ? owned : s.cash) * f))}
            >
              {f * 100}%
            </button>
          ))}
        </div>
        <small>
          预计获得 {side ? money(value) : num(amount, 8) + " " + assets[idx]}
        </small>
        <button className="btn mint" disabled={s.over} onClick={trade}>
          确认{side ? "卖出" : "买入"}
        </button>
        <small role="status">{msg}</small>
      </div>
    </div>
  );
}
function App() {
  const [s, save] = useSaved("crypto-life-v1", initial()),
    [toast, tell] = useToast();
  const [panel, open] = useState(""),
    [idx, pick] = useState(0),
    [face, icon] = useState(s.face);
  const done = s.claimed.length;
  const visible = tasks
    .map((t, i) => [...t, i])
    .sort(
      (a, b) =>
        Number(s.claimed.includes(a[4])) - Number(s.claimed.includes(b[4])),
    )
    .slice(0, 3);
  function claim(i) {
    const [title, , cash, ready] = tasks[i];
    if (!ready(s) || s.claimed.includes(i) || s.over) return;
    save(
      add(
        { ...s, cash: s.cash + cash, claimed: [...s.claimed, i] },
        "领取成就奖励「" + title + "」 +$" + cash,
      ),
    );
  }
  function task([title, desc, cash, ready, i]) {
    const got = s.claimed.includes(i);
    return (
      <div className="task" key={i}>
        <span className={"check " + (got ? "done" : "")}>
          {got ? <Check size={14} /> : null}
        </span>
        <div className="grow">
          <b>{title}</b>
          <small>{desc}</small>
        </div>
        <button
          onClick={() => claim(i)}
          disabled={got || !ready(s) || s.over}
          className={got ? "" : ready(s) ? "claim" : "prize"}
        >
          {got ? (
            "已领取"
          ) : ready(s) ? (
            "领取 $" + cash
          ) : (
            <>
              <Coins size={16} />
              {money(cash, 0)}
            </>
          )}
        </button>
      </div>
    );
  }
  const scene = [
    [
      "开源赏金",
      "一个开源项目邀请你修复支付组件。",
      ["提交补丁", 65, 35, 35],
      ["只写使用文档", 16, 8, 5],
    ],
    [
      "社区分享",
      "当地的开发者聚会需要一名讲师。",
      ["上台分享", 40, 95, 40],
      ["买票去听讲", -12, 60, 0],
    ],
    [
      "旧机改造",
      "朋友的工作室在清理旧显卡。",
      ["帮忙组装", 110, 20, 45],
      ["参加维修培训", -35, 115, 10],
    ],
    [
      "黑客松邀请",
      "周末有一场区块链应用开发赛。",
      ["带队参赛", 180, 120, 70],
      ["担任志愿者", 60, 45, 20],
    ],
    [
      "教育直播",
      "社区邀请你带新人了解钱包操作。",
      ["录制系列课", 285, 65, 65],
      ["做一场答疑", 100, 20, 25],
    ],
  ][s.day / 5 - 1];
  const opportunity = scene && s.answered !== s.day && !s.over;
  function respond([name, cash, xp, energy]) {
    if (!opportunity || s.cash + cash < 0 || s.energy < energy) return;
    const text = name + " · 现金 " + money(cash) + "，经验 +" + xp;
    save(
      add(
        {
          ...s,
          answered: s.day,
          energy: s.energy - energy,
          cash: s.cash + cash,
          xp: s.xp + xp,
        },
        text,
      ),
    );
    open("");
    tell(text);
  }
  function next() {
    const v = settle(s);
    save(v);
    open(v.over ? "人生结局" : "每日结算");
  }
  function play(i) {
    const v = act(s, i);
    if (v !== s) {
      save(v);
      tell(v.logs[0].t);
    }
  }
  function pet() {
    if (s.over || s.cat) return;
    save(add({ ...s, cat: true, xp: s.xp + 8 }, "橘猫蹭了蹭你，经验 +8"));
    tell("喵！今日撸猫经验 +8");
  }
  function edit() {
    icon(s.face);
    open("角色设置");
  }
  const market = (i) => {
    pick(i);
    open("交易所");
  };
  return (
    <>
      <header>
        <div className="wrap between">
          <button className="brand" onClick={() => open("游戏指南")}>
            <Gamepad2 size={34} strokeWidth={2.5} />
            Crypto<span>Life</span>
          </button>
          <nav>
            {[
              [Home, "我的房间"],
              [ChartCandlestick, "交易所"],
              [Pickaxe, "矿场"],
              [Store, "商店"],
              [Trophy, "成就"],
            ].map(([Icon, n], i) => (
              <button
                key={n}
                onClick={() => (i ? open(n) : window.scrollTo(0, 0))}
              >
                <Icon size={18} />
                {n}
                {i === 4 &&
                  tasks.some((t, j) => !s.claimed.includes(j) && t[3](s)) && (
                    <i />
                  )}
              </button>
            ))}
          </nav>
          <div className="row">
            <button className="saved" onClick={() => open("游戏指南")}>
              <Save size={15} />
              自动存档
            </button>
            <button title="游戏指南" onClick={() => open("游戏指南")}>
              <HelpCircle size={21} />
            </button>
            <button title="设置" onClick={() => open("设置")}>
              <Settings size={21} />
            </button>
          </div>
        </div>
      </header>
      <main className="wrap">
        <section className="panel room">
          <div className="art">
            <div className="day">
              <Sun fill="#ffcc48" size={23} /> 第 {s.day} 天{" "}
              <small>/ 30 天</small>
            </div>
            {opportunity && (
              <button
                className="event btn yellow"
                onClick={() => open("特别事件")}
              >
                <Gift size={16} /> {scene[0]}
              </button>
            )}
            <button
              className="hot cat"
              disabled={s.cat || s.over}
              onClick={pet}
            >
              <Heart fill="#ff7c80" size={17} /> {s.cat ? "已撸猫" : "撸猫"}
            </button>
            <button className="hot desk" onClick={() => market(0)}>
              <ChartCandlestick size={17} />
              交易所
            </button>
            <button className="hot rig" onClick={() => open("矿场")}>
              <Pickaxe size={16} />
              矿场 {s.rigs.reduce((a, b) => a + b, 0) || ""}
            </button>
          </div>
          <div className="between strip">
            <b>
              <Home size={18} /> {s.items.includes(4) ? "城市公寓" : "起步小屋"}
            </b>
            <span>
              <Coins size={18} /> 被动收入 <b>+{money(income(s), 0)}/天</b>
            </span>
            <span>生活费 $10/天</span>
          </div>
        </section>
        <section className="panel player">
          <div className="row">
            <Portrait id={s.face} />
            <div className="grow">
              <h2>
                {s.name}{" "}
                <button onClick={edit} title="编辑角色">
                  <Pencil size={15} />
                </button>
              </h2>
              <span className="level">Lv.{level(s)}</span>{" "}
              {level(s) < 3
                ? "币圈新人"
                : level(s) < 8
                  ? "技术达人"
                  : "开发大师"}
            </div>
          </div>
          <button className="total" onClick={() => open("资产明细")}>
            总资产 <ChevronRight size={16} />
            <strong>{money(worth(s))}</strong>
          </button>
          <div className="between">
            <span>
              <Wallet size={17} /> 可用现金
            </span>
            <b>{money(s.cash)}</b>
          </div>
          {[
            ["精力", s.energy, Zap],
            ["经验", s.xp % 100, Star],
          ].map(([n, v, Icon], i) => (
            <div className="gauge" key={n}>
              <div className="between">
                <b>
                  <Icon size={17} fill={i ? "#b3a0ff" : "#ffd054"} /> {n}
                </b>
                <b>{v} / 100</b>
              </div>
              <div className="bar">
                <div
                  style={{
                    width: v + "%",
                    background: i ? "#a798fd" : "#56d6af",
                  }}
                />
              </div>
            </div>
          ))}
          <button
            className="btn yellow next"
            onClick={() => open(s.over ? "人生结局" : "结束今天")}
          >
            {s.over ? "查看结局" : s.day === 30 ? "结算人生" : "进入下一天"}
            <ArrowRight size={20} />
          </button>
        </section>
        <section className="panel today">
          <div className="between">
            <h2>
              <Zap size={21} fill="#ffcf48" /> 今日行动
            </h2>
            <small>消耗精力，积累财富</small>
          </div>
          <div className="actions">
            {actions.map(([title], i) => {
              const Icon = [CodeXml, GraduationCap, Gift, Coffee][i];
              const used = (i === 2 && s.drop) || (i === 3 && s.rest);
              return (
                <button
                  key={title}
                  className={"action a" + i}
                  disabled={
                    s.over ||
                    used ||
                    cost(s, i) > s.energy ||
                    (i === 3 && s.energy === 100)
                  }
                  onClick={() => play(i)}
                >
                  <Icon size={34} strokeWidth={2.1} />
                  <b>{title}</b>
                  <span>
                    {
                      [
                        "+$" + wage(s) + " 现金",
                        "+" + (35 + (s.items.includes(2) ? 15 : 0)) + " 经验",
                        "随机奖励",
                        "恢复精力",
                      ][i]
                    }
                  </span>
                  <small>
                    <Zap size={13} fill="#ffcb40" />
                    {used ? "今日已用" : i === 3 ? "+30" : "−" + cost(s, i)}
                  </small>
                </button>
              );
            })}
          </div>
        </section>
        <section className="panel quests">
          <div className="between">
            <h2>
              <Trophy size={21} fill="#ffcf48" /> 成就任务
            </h2>
            <button onClick={() => open("成就")}>
              {done} / {tasks.length}
              <ChevronRight size={16} />
            </button>
          </div>
          {visible.map(task)}
        </section>
        <section className="panel prices">
          <div className="between">
            <h2>
              <ChartCandlestick size={21} /> 市场行情
            </h2>
            <button onClick={() => market(0)}>
              进入交易所 <ArrowRight size={15} />
            </button>
          </div>
          <div className="quotes">
            {assets.map((a, i) => (
              <button key={a} onClick={() => market(i)}>
                <Coin i={i} />
                <b>{a}</b>
                <span>{price(current(s)[i])}</span>
                <Quote i={i} s={s} />
              </button>
            ))}
          </div>
        </section>
        <section className="panel logs">
          <div className="between">
            <h2>
              <BookOpen size={20} /> 人生日志
            </h2>
            <button onClick={() => open("人生日志")}>查看全部</button>
          </div>
          {s.logs.slice(0, 3).map((v, i) => (
            <p key={i}>
              D{v.d}　{v.t}
            </p>
          ))}
        </section>
      </main>
      <footer>CryptoLife · 单机模拟经营游戏 · 虚拟行情与资金</footer>
      {panel && (
        <Modal title={panel} wide={panel === "交易所"} close={() => open("")}>
          {panel === "特别事件" ? (
            <div className="col">
              <h2>{scene[0]}</h2>
              <p>{scene[1]} 今天只能选一次，过期自动跳过。</p>
              {scene.slice(2).map((v) => (
                <button
                  key={v[0]}
                  className="choice"
                  disabled={s.cash + v[1] < 0 || s.energy < v[3]}
                  onClick={() => respond(v)}
                >
                  <b>{v[0]}</b>
                  <small>
                    现金 {v[1] >= 0 ? "+" : ""}
                    {money(v[1], 0)}　经验 +{v[2]}　精力 −{v[3]}
                  </small>
                </button>
              ))}
            </div>
          ) : panel === "交易所" ? (
            <Exchange s={s} save={save} idx={idx} pick={pick} />
          ) : panel === "商店" || panel === "矿场" ? (
            <Shop mine={panel === "矿场"} s={s} save={save} />
          ) : panel === "成就" ? (
            tasks.map((t, i) => task([...t, i]))
          ) : panel === "人生日志" ? (
            s.logs.map((v, i) => (
              <p key={i}>
                第 {v.d} 天 · {v.t}
              </p>
            ))
          ) : panel === "资产明细" ? (
            <>
              <h2>{money(worth(s))}</h2>
              <p>现金 {money(s.cash)}</p>
              {assets.map((a, i) => (
                <div key={a} className="entry">
                  <Coin i={i} />
                  <span className="grow">
                    {a} · {num(s.hold[i], 8)}
                  </span>
                  <b>{money(s.hold[i] * current(s)[i])}</b>
                </div>
              ))}
              <p>矿机和物品按购入价计入总资产，不能直接用于支付生活费。</p>
              <button className="btn mint block" onClick={() => market(0)}>
                交易所
              </button>
            </>
          ) : panel === "角色设置" ? (
            <form
              className="col"
              onSubmit={(e) => {
                e.preventDefault();
                save({
                  ...s,
                  face,
                  name: e.target.nick.value.trim() || s.name,
                });
                open("");
              }}
            >
              <div className="between">
                {[0, 1, 2, 3].map((v) => (
                  <button
                    className={v === face ? "chosen" : ""}
                    key={v}
                    type="button"
                    onClick={() => icon(v)}
                  >
                    <Portrait id={v} />
                  </button>
                ))}
              </div>
              <input
                defaultValue={s.name}
                name="nick"
                maxLength={10}
                required
              />
              <button className="btn yellow">保存角色</button>
            </form>
          ) : panel === "设置" ? (
            <div className="col">
              <button className="btn" onClick={edit}>
                编辑角色
              </button>
              <button className="btn" onClick={() => open("游戏指南")}>
                游戏指南
              </button>
              <button className="btn pink" onClick={() => open("重新开始")}>
                重新开始
              </button>
            </div>
          ) : panel === "重新开始" ? (
            <>
              <p>这会清除本浏览器的当前进度，从第 1 天重新开始。</p>
              <button
                className="btn pink block"
                onClick={() => {
                  save(initial());
                  open("");
                }}
              >
                确认重新开始
              </button>
            </>
          ) : panel === "结束今天" ? (
            <>
              <h3>第 {s.day} 天 · 日终结算</h3>
              {opportunity && (
                <p>
                  今天的特别事件尚未完成。
                  <button onClick={() => open("特别事件")}>前往查看 →</button>
                </p>
              )}
              <p>
                预计被动收入 {money(income(s))}，生活费
                $10。随机事件会额外影响现金。明早精力恢复至
                100，未用完的精力不累积。
              </p>
              <button className="btn yellow block" onClick={next}>
                确认结算
              </button>
            </>
          ) : panel === "每日结算" || panel === "人生结局" ? (
            <>
              <h2>{s.over ? ending(s) : "第 " + s.day + " 天，早上好！"}</h2>
              <p>{s.logs[0].t}</p>
              <p>
                总资产 {money(worth(s))} · 技能 Lv.{level(s)} · 达成 {done}{" "}
                项成就
              </p>
              {s.over && (
                <button
                  className="btn yellow block"
                  onClick={() => open("重新开始")}
                >
                  再玩一次
                </button>
              )}
            </>
          ) : (
            <>
              <p>
                用 $100 开始 30 天的模拟人生。每天有 100
                点精力，可以接单、学习、探索空投。休息、空投和撸猫每天各一次。每
                100 经验升一级，接单报酬也会增加。
              </p>
              <p>
                收盘后币价随机变化，自动结算矿场和物品收入，扣除 $10
                生活费，并触发随机事件。如果现金为负则提前结束。所有数据只保存在本浏览器。
              </p>
              <p>
                尝试达成不同结局，例如购买跑车、积累 $10,000
                净资产、被动收入达到 $100/天或升到 10 级。
              </p>
            </>
          )}
        </Modal>
      )}
      {toast}
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
