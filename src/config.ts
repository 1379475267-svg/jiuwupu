/** 站点配置：换学校时只需要改这里。 */
export const SITE = {
  name: "旧物铺",
  slogan: "校内闲置，当面交接",
  campus: "本校",
};

export const PLACES = [
  "图书馆门口",
  "一教",
  "二教",
  "食堂门口",
  "东区宿舍楼下",
  "西区宿舍楼下",
  "体育馆",
  "校门口",
  "快递站",
] as const;

export interface CategoryDef {
  id: string;
  label: string;
  emoji: string;
  tint: string;
}

export const CATEGORIES: CategoryDef[] = [
  { id: "book", label: "教材书籍", emoji: "📚", tint: "#F2CFC4" },
  { id: "digital", label: "数码电子", emoji: "🎧", tint: "#D6E3D6" },
  { id: "dorm", label: "宿舍电器", emoji: "🔌", tint: "#EAE0D0" },
  { id: "daily", label: "生活用品", emoji: "🧺", tint: "#F6E3B4" },
  { id: "wear", label: "衣物鞋包", emoji: "👟", tint: "#F2CFC4" },
  { id: "sport", label: "运动器材", emoji: "🏀", tint: "#D6E3D6" },
  { id: "ride", label: "代步工具", emoji: "🚲", tint: "#EAE0D0" },
  { id: "other", label: "其他", emoji: "✨", tint: "#F6E3B4" },
];

export const CONDITIONS = ["全新", "几乎全新", "轻微使用痕迹", "明显使用痕迹"] as const;
export type Condition = (typeof CONDITIONS)[number];

export const TAPES = ["red", "sage", "gold"] as const;
