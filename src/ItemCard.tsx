import { CATEGORIES, TAPES } from "./config";
import { money, timeAgo, type Item } from "./store";

export function catOf(id: string) {
  return CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[CATEGORIES.length - 1];
}

export function Thumb({ item, big = false }: { item: Pick<Item, "image" | "emoji" | "category">; big?: boolean }) {
  const cat = catOf(item.category);
  return (
    <div className={`thumb${big ? " thumb-big" : ""}`} style={{ background: item.image ? "#fff" : cat.tint }}>
      {item.image ? (
        <img src={item.image} alt="" loading="lazy" decoding="async" />
      ) : (
        <span className="thumb-emoji" aria-hidden="true">{item.emoji ?? cat.emoji}</span>
      )}
    </div>
  );
}

interface CardProps {
  item: Item;
  index: number;
  faved: boolean;
  onOpen: (id: string) => void;
  onFav: (id: string) => void;
}

export default function ItemCard({ item, index, faved, onOpen, onFav }: CardProps) {
  const cat = catOf(item.category);
  const tape = TAPES[index % TAPES.length];
  const sold = item.status === "sold";
  return (
    <article className={`card${sold ? " is-sold" : ""}`}>
      <span className={`tape tape-${tape}`} aria-hidden="true" />
      <button type="button" className="card-main" onClick={() => onOpen(item.id)} aria-label={`查看 ${item.title}`}>
        <Thumb item={item} />
        <div className="card-body">
          <h3>{item.title}</h3>
          <p className="card-price">
            <b><small>¥</small>{money(item.price)}</b>
            {item.originPrice ? <s>¥{money(item.originPrice)}</s> : null}
          </p>
          <div className="card-chips">
            <span className="chip">{cat.label}</span>
            <span className="chip chip-soft">{item.condition}</span>
          </div>
          <p className="card-meta">
            <span>📍 {item.place}</span>
            <span>{timeAgo(item.createdAt)}</span>
          </p>
        </div>
        {sold && <span className="sold-stamp" aria-hidden="true">已售出</span>}
      </button>
      <button
        type="button"
        className={`fav${faved ? " on" : ""}`}
        aria-pressed={faved}
        aria-label={faved ? "取消收藏" : "收藏"}
        onClick={() => onFav(item.id)}
      >
        {faved ? "♥" : "♡"}
      </button>
    </article>
  );
}
