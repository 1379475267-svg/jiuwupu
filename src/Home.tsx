import { useMemo, useState } from "react";
import { CATEGORIES, CONDITIONS } from "./config";
import ItemCard from "./ItemCard";
import { type Item } from "./store";

interface Props {
  items: Item[];
  favSet: Set<string>;
  onOpen: (id: string) => void;
  onFav: (id: string) => void;
  onPublish: () => void;
}

type Sort = "new" | "low" | "high";

export default function Home({ items, favSet, onOpen, onFav, onPublish }: Props) {
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState("all");
  const [cond, setCond] = useState("all");
  const [sort, setSort] = useState<Sort>("new");
  const [maxPrice, setMaxPrice] = useState("");
  const [showSold, setShowSold] = useState(false);

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    const cap = Number(maxPrice);
    const out = items.filter((it) => {
      if (!showSold && it.status === "sold") return false;
      if (cat !== "all" && it.category !== cat) return false;
      if (cond !== "all" && it.condition !== cond) return false;
      if (maxPrice && Number.isFinite(cap) && it.price > cap) return false;
      if (q && !`${it.title} ${it.desc} ${it.place}`.toLowerCase().includes(q)) return false;
      return true;
    });
    out.sort((a, b) => {
      if (a.status !== b.status) return a.status === "sold" ? 1 : -1;
      if (sort === "low") return a.price - b.price;
      if (sort === "high") return b.price - a.price;
      return b.createdAt - a.createdAt;
    });
    return out;
  }, [items, query, cat, cond, sort, maxPrice, showSold]);

  const reset = () => { setQuery(""); setCat("all"); setCond("all"); setSort("new"); setMaxPrice(""); setShowSold(false); };
  const dirty = query || cat !== "all" || cond !== "all" || maxPrice || showSold || sort !== "new";

  return (
    <div className="layout">
      <section className="main-col" aria-label="商品列表">
        <div className="steps-banner">
          <span className="tape tape-sage" aria-hidden="true" />
          <ol>
            <li><i>1</i>发布闲置，拍张照写句话</li>
            <li><i>2</i>同学看到，微信联系你</li>
            <li><i>3</i>约好地点，当面验货交易</li>
          </ol>
        </div>

        <div className="search-row">
          <label className="search">
            <span aria-hidden="true">🔍</span>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="搜教材、耳机、自行车……"
              aria-label="搜索闲置"
            />
          </label>
          <button type="button" className="btn btn-primary desktop-only" onClick={onPublish}>发布闲置 ✎</button>
        </div>

        <div className="pills" role="tablist" aria-label="分类">
          <button type="button" role="tab" aria-selected={cat === "all"} className={`pill${cat === "all" ? " on" : ""}`} onClick={() => setCat("all")}>全部</button>
          {CATEGORIES.map((c) => (
            <button key={c.id} type="button" role="tab" aria-selected={cat === c.id} className={`pill${cat === c.id ? " on" : ""}`} onClick={() => setCat(c.id)}>
              <span aria-hidden="true">{c.emoji}</span> {c.label}
            </button>
          ))}
        </div>

        <div className="filters">
          <label>
            成色
            <select value={cond} onChange={(event) => setCond(event.target.value)}>
              <option value="all">不限</option>
              {CONDITIONS.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </label>
          <label>
            价格不超过
            <input type="number" min="0" inputMode="numeric" value={maxPrice} onChange={(event) => setMaxPrice(event.target.value)} placeholder="不限" />
          </label>
          <label>
            排序
            <select value={sort} onChange={(event) => setSort(event.target.value as Sort)}>
              <option value="new">最新发布</option>
              <option value="low">价格从低到高</option>
              <option value="high">价格从高到低</option>
            </select>
          </label>
          <label className="check">
            <input type="checkbox" checked={showSold} onChange={(event) => setShowSold(event.target.checked)} />
            显示已售出
          </label>
          {dirty ? <button type="button" className="link-btn" onClick={reset}>清除筛选</button> : null}
        </div>

        <p className="result-count" aria-live="polite">共 {list.length} 件闲置</p>

        {list.length > 0 ? (
          <div className="grid">
            {list.map((item, index) => (
              <ItemCard key={item.id} item={item} index={index} faved={favSet.has(item.id)} onOpen={onOpen} onFav={onFav} />
            ))}
          </div>
        ) : (
          <div className="empty">
            <span aria-hidden="true">🗒</span>
            <p>没找到合适的闲置</p>
            <small>换个关键词，或者清除筛选再看看。</small>
            <div className="empty-actions">
              <button type="button" className="btn btn-ghost" onClick={reset}>清除筛选</button>
              <button type="button" className="btn btn-primary" onClick={onPublish}>我来发一件 ✎</button>
            </div>
          </div>
        )}
      </section>

      <aside className="side-col" aria-label="使用说明">
        <div className="side-card">
          <span className="tape tape-gold" aria-hidden="true" />
          <h2>怎么交易</h2>
          <ol className="side-steps">
            <li><i>1</i><span>找到心仪的闲置，点<b>「我想要」</b>查看卖家微信</span></li>
            <li><i>2</i><span>微信聊好价格、成色和时间</span></li>
            <li><i>3</i><span>在校内公共地点<b>当面验货、当面付款</b></span></li>
          </ol>
        </div>
        <div className="side-card">
          <span className="tape tape-sage" aria-hidden="true" />
          <h2>小贴士</h2>
          <ul className="tips">
            <li>优先选图书馆、食堂门口等人多的地方交接</li>
            <li>不提前转账，不点陌生链接，不扫陌生人的码</li>
            <li>电子产品当面开机、检查序列号和账号锁</li>
            <li>卖掉后记得点「标记已售出」，别让同学白跑</li>
          </ul>
        </div>
      </aside>
    </div>
  );
}
