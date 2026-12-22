import { useState } from "react";
import ItemCard from "./ItemCard";
import { type Item } from "./store";

interface Props {
  items: Item[];
  favSet: Set<string>;
  onOpen: (id: string) => void;
  onFav: (id: string) => void;
  onPublish: () => void;
  onResetDemo: () => void;
}

export default function Mine({ items, favSet, onOpen, onFav, onPublish, onResetDemo }: Props) {
  const [tab, setTab] = useState<"fav" | "mine">("mine");
  const favItems = items.filter((it) => favSet.has(it.id));
  const mineItems = items.filter((it) => it.mine);
  const list = tab === "fav" ? favItems : mineItems;

  return (
    <section className="mine" aria-label="我的">
      <h1 className="form-title">我的小本本</h1>
      <div className="tabs" role="tablist">
        <button type="button" role="tab" aria-selected={tab === "mine"} className={tab === "mine" ? "on" : ""} onClick={() => setTab("mine")}>我发布的 {mineItems.length}</button>
        <button type="button" role="tab" aria-selected={tab === "fav"} className={tab === "fav" ? "on" : ""} onClick={() => setTab("fav")}>我收藏的 {favItems.length}</button>
      </div>

      {list.length > 0 ? (
        <div className="grid">
          {list.map((item, index) => (
            <ItemCard key={item.id} item={item} index={index} faved={favSet.has(item.id)} onOpen={onOpen} onFav={onFav} />
          ))}
        </div>
      ) : (
        <div className="empty">
          <span aria-hidden="true">{tab === "fav" ? "♡" : "✎"}</span>
          <p>{tab === "fav" ? "还没有收藏的闲置" : "你还没发布过闲置"}</p>
          <small>{tab === "fav" ? "看到喜欢的，点卡片右上角的爱心。" : "毕业、换宿舍、断舍离，都是出手的好时机。"}</small>
          <div className="empty-actions">
            {tab === "mine" && <button type="button" className="btn btn-primary" onClick={onPublish}>发布第一件 ✎</button>}
          </div>
        </div>
      )}

      <p className="mine-foot">
        当前为演示原型：数据只保存在这台设备的浏览器里。
        <button type="button" className="link-btn" onClick={() => { if (window.confirm("会恢复示例商品，你自己发布的内容会保留。继续吗？")) onResetDemo(); }}>恢复示例商品</button>
      </p>
    </section>
  );
}
