import { useCallback, useEffect, useMemo, useState } from "react";
import type { Condition } from "./config";

export interface Item {
  id: string;
  title: string;
  price: number;
  originPrice?: number;
  category: string;
  condition: Condition;
  desc: string;
  place: string;
  wechat: string;
  seller: string;
  createdAt: number;
  image?: string;
  emoji?: string;
  status: "on" | "sold";
  mine?: boolean;
  demo?: boolean;
}

const KEY = "jwp-items-v1";
const FAV = "jwp-favs-v1";
const H = 3600_000;

function seed(): Item[] {
  const now = Date.now();
  const mk = (
    n: number,
    title: string,
    price: number,
    originPrice: number | undefined,
    category: string,
    condition: Condition,
    desc: string,
    place: string,
    hoursAgo: number,
    emoji: string,
  ): Item => ({
    id: `demo-${n}`,
    title,
    price,
    originPrice,
    category,
    condition,
    desc,
    place,
    wechat: `demo_wechat_${n}`,
    seller: ["小林", "阿杰", "小米", "大雄", "糖糖", "老周"][n % 6],
    createdAt: now - hoursAgo * H,
    emoji,
    status: "on",
    demo: true,
  });
  return [
    mk(1, "高等数学（同济第七版）上下册", 18, 78, "book", "轻微使用痕迹", "两本都有少量笔记，不影响阅读，期末复习刚好用得上。", "图书馆门口", 2, "📚"),
    mk(2, "索尼 WH-1000XM4 降噪耳机", 780, 2299, "digital", "几乎全新", "用了半年，成色好，附原装盒子、收纳包和充电线。", "东区宿舍楼下", 5, "🎧"),
    mk(3, "小型宿舍电煮锅 1.5L", 35, 89, "dorm", "轻微使用痕迹", "煮面、煮粥都行，搬宿舍出，功能完好。", "西区宿舍楼下", 9, "🍲"),
    mk(4, "二手山地自行车 21 速", 260, 899, "ride", "明显使用痕迹", "骑了两年，刹车刚换过，毕业带不走，可小刀。", "校门口", 20, "🚲"),
    mk(5, "羽毛球拍 2 支 + 球筒", 45, 160, "sport", "几乎全新", "只打过几次，附 6 个新球和拍套。", "体育馆", 26, "🏸"),
    mk(6, "宿舍护眼台灯（可充电）", 22, 69, "daily", "轻微使用痕迹", "三档亮度，续航够一晚，底座有一点划痕。", "二教", 30, "💡"),
    mk(7, "冬季加厚羽绒服 M 码", 120, 399, "wear", "几乎全新", "只穿过一个冬天，已干洗，男女均可。", "食堂门口", 40, "🧥"),
    mk(8, "大学英语四级真题 + 词汇书", 12, 58, "book", "轻微使用痕迹", "四级过了，整套出，真题有少量笔记。", "图书馆门口", 52, "📖"),
    mk(9, "iPad 第 9 代 64G + 保护壳", 1450, 2499, "digital", "几乎全新", "无拆修，电池健康度 95% 以上，附原装充电器。", "一教", 70, "📱"),
    mk(10, "小型落地风扇", 28, 79, "dorm", "轻微使用痕迹", "三档风速，摇头正常，夏天用完闲置。", "东区宿舍楼下", 96, "🌀"),
  ];
}

function load<T>(key: string, fallback: () => T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw) as T;
  } catch {
    /* ignore corrupted storage */
  }
  return fallback();
}

export function useStore() {
  const [items, setItems] = useState<Item[]>(() => load(KEY, seed));
  const [favs, setFavs] = useState<string[]>(() => load(FAV, () => []));

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(items)); } catch { /* quota */ }
  }, [items]);
  useEffect(() => {
    try { localStorage.setItem(FAV, JSON.stringify(favs)); } catch { /* quota */ }
  }, [favs]);

  const addItem = useCallback((input: Omit<Item, "id" | "createdAt" | "status" | "mine" | "demo">) => {
    const item: Item = { ...input, id: `u-${Date.now()}`, createdAt: Date.now(), status: "on", mine: true };
    setItems((prev) => [item, ...prev]);
    return item;
  }, []);

  const toggleFav = useCallback((id: string) => {
    setFavs((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }, []);

  const setSold = useCallback((id: string, sold: boolean) => {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, status: sold ? "sold" : "on" } : it)));
  }, []);

  const removeItem = useCallback((id: string) => {
    setItems((prev) => prev.filter((it) => it.id !== id));
    setFavs((prev) => prev.filter((x) => x !== id));
  }, []);

  const resetDemo = useCallback(() => {
    setItems((prev) => [...prev.filter((it) => it.mine), ...seed()]);
  }, []);

  const favSet = useMemo(() => new Set(favs), [favs]);

  return { items, favs, favSet, addItem, toggleFav, setSold, removeItem, resetDemo };
}

export function timeAgo(ts: number): string {
  const diff = Date.now() - ts;
  if (diff < 5 * 60_000) return "刚刚";
  if (diff < H) return `${Math.floor(diff / 60_000)} 分钟前`;
  if (diff < 24 * H) return `${Math.floor(diff / H)} 小时前`;
  return `${Math.floor(diff / (24 * H))} 天前`;
}

export function money(n: number): string {
  return Number.isInteger(n) ? String(n) : n.toFixed(1);
}

/** Downscale an uploaded photo so it fits comfortably in localStorage. */
export function fileToDataUrl(file: File, max = 720): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("read failed"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("decode failed"));
      img.onload = () => {
        const scale = Math.min(1, max / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        if (!ctx) { reject(new Error("no canvas")); return; }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.74));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
