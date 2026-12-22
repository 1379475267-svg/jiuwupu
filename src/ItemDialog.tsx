import { useEffect, useRef, useState } from "react";
import { SITE } from "./config";
import { catOf, Thumb } from "./ItemCard";
import { money, timeAgo, type Item } from "./store";

interface Props {
  item: Item | null;
  faved: boolean;
  onClose: () => void;
  onFav: (id: string) => void;
  onSold: (id: string, sold: boolean) => void;
  onRemove: (id: string) => void;
  toast: (msg: string) => void;
}

export default function ItemDialog({ item, faved, onClose, onFav, onSold, onRemove, toast }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const dlg = ref.current;
    if (!dlg) return;
    if (item && !dlg.open) dlg.showModal();
    if (!item && dlg.open) dlg.close();
    setRevealed(false);
  }, [item]);

  const copy = (text: string) => {
    void navigator.clipboard?.writeText(text).then(
      () => toast(`已复制微信号 ${text}`),
      () => toast(`请手动复制：${text}`),
    );
  };

  const cat = item ? catOf(item.category) : null;
  const save = item && item.originPrice && item.originPrice > item.price
    ? Math.round((1 - item.price / item.originPrice) * 100)
    : 0;

  return (
    <dialog
      ref={ref}
      className="dlg"
      onClose={onClose}
      onClick={(event) => { if (event.target === ref.current) onClose(); }}
      aria-label={item?.title ?? "商品详情"}
    >
      {item && cat && (
        <>
          <span className="tape tape-red dlg-tape" aria-hidden="true" />
          <div className="dlg-sheet">
            <button type="button" className="dlg-close" onClick={onClose} aria-label="关闭">×</button>
            <div className="dlg-grid">
              <div className="dlg-media">
                <div className="dlg-pic">
                  <Thumb item={item} big />
                  {item.status === "sold" && <span className="sold-stamp" aria-hidden="true">已售出</span>}
                </div>
                {item.demo && <p className="demo-note">示例商品，仅用于展示效果</p>}
              </div>
              <div className="dlg-info">
                <p className="eyebrow">{cat.emoji} {cat.label} · {item.condition}</p>
                <h2>{item.title}</h2>
                <p className="dlg-price">
                  <b><small>¥</small>{money(item.price)}</b>
                  {item.originPrice ? <s>原价 ¥{money(item.originPrice)}</s> : null}
                  {save > 0 && <span className="chip chip-hot">省 {save}%</span>}
                </p>
                <p className="dlg-desc">{item.desc || "卖家没有写描述，可以当面问清楚。"}</p>
                <dl className="dlg-facts">
                  <div><dt>面交地点</dt><dd>📍 {item.place}</dd></div>
                  <div><dt>卖家</dt><dd>{item.mine ? "我自己" : item.seller}</dd></div>
                  <div><dt>发布</dt><dd>{timeAgo(item.createdAt)}</dd></div>
                </dl>

                <div className="dlg-actions">
                  {item.status === "sold" ? (
                    <span className="chip chip-sold">这件已经卖出啦</span>
                  ) : revealed ? (
                    <div className="contact-pill">
                      <span aria-hidden="true">💬</span>
                      <div><small>卖家微信</small><strong>{item.wechat}</strong></div>
                      <button type="button" onClick={() => copy(item.wechat)}>复制</button>
                    </div>
                  ) : (
                    <button type="button" className="btn btn-primary" onClick={() => setRevealed(true)}>我想要 ✎</button>
                  )}
                  <button type="button" className={`btn btn-ghost${faved ? " is-on" : ""}`} onClick={() => onFav(item.id)} aria-pressed={faved}>
                    {faved ? "♥ 已收藏" : "♡ 收藏"}
                  </button>
                </div>

                {item.mine && (
                  <div className="dlg-owner">
                    <button type="button" className="btn btn-ghost" onClick={() => { onSold(item.id, item.status !== "sold"); toast(item.status === "sold" ? "已重新上架" : "已标记为售出"); }}>
                      {item.status === "sold" ? "重新上架" : "标记已售出"}
                    </button>
                    <button type="button" className="btn btn-danger" onClick={() => { if (window.confirm("确定删除这条发布吗？")) { onRemove(item.id); onClose(); toast("已删除"); } }}>
                      删除
                    </button>
                  </div>
                )}

                <p className="dlg-safe">🛡 {SITE.name}小提醒：当面验货、当面付款，不要提前转账或扫陌生人的码。</p>
              </div>
            </div>
          </div>
        </>
      )}
    </dialog>
  );
}
