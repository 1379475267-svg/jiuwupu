import { useRef, useState, type FormEvent } from "react";
import { CATEGORIES, CONDITIONS, PLACES, type Condition } from "./config";
import { catOf } from "./ItemCard";
import { fileToDataUrl, money, type Item } from "./store";

type Draft = Omit<Item, "id" | "createdAt" | "status" | "mine" | "demo">;

interface Props {
  onSubmit: (draft: Draft) => void;
  onCancel: () => void;
  toast: (msg: string) => void;
}

const WECHAT_KEY = "jwp-wechat-v1";

export default function Publish({ onSubmit, onCancel, toast }: Props) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("book");
  const [condition, setCondition] = useState<Condition>("几乎全新");
  const [price, setPrice] = useState("");
  const [origin, setOrigin] = useState("");
  const [desc, setDesc] = useState("");
  const [place, setPlace] = useState<string>(PLACES[0]);
  const [wechat, setWechat] = useState(() => {
    try { return localStorage.getItem(WECHAT_KEY) ?? ""; } catch { return ""; }
  });
  const [image, setImage] = useState<string | undefined>();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const fileRef = useRef<HTMLInputElement>(null);

  const clearErr = (key: string) => setErrors((prev) => {
    if (!prev[key]) return prev;
    const next = { ...prev };
    delete next[key];
    return next;
  });

  const cat = catOf(category);
  const priceNum = Number(price);
  const priceOk = price !== "" && Number.isFinite(priceNum) && priceNum > 0;

  const pick = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) { toast("请选择图片文件"); return; }
    try {
      setImage(await fileToDataUrl(file));
    } catch {
      toast("图片读取失败，换一张试试");
    }
  };

  const validate = () => {
    const next: Record<string, string> = {};
    if (title.trim().length < 2) next.title = "标题至少写 2 个字";
    if (!priceOk) next.price = "请填写大于 0 的价格";
    if (origin && Number(origin) <= 0) next.origin = "原价需要大于 0";
    if (wechat.trim().length < 3) next.wechat = "请留下可联系的微信号";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!validate()) { toast("还有几项没填好"); return; }
    try { localStorage.setItem(WECHAT_KEY, wechat.trim()); } catch { /* ignore */ }
    onSubmit({
      title: title.trim(),
      price: priceNum,
      originPrice: origin ? Number(origin) : undefined,
      category,
      condition,
      desc: desc.trim(),
      place,
      wechat: wechat.trim(),
      seller: "我",
      image,
      emoji: cat.emoji,
    });
  };

  return (
    <form className="layout publish" onSubmit={submit} noValidate>
      <aside className="receipt-col" aria-label="小票预览">
        <div className="receipt" aria-live="polite">
          <header>
            <strong>{`旧物铺`}</strong>
            <span>你的闲置小票，边填边看</span>
          </header>
          <div className="receipt-pic" style={{ background: image ? "#fff" : cat.tint }}>
            {image ? <img src={image} alt="已选照片预览" /> : <span aria-hidden="true">{cat.emoji}</span>}
          </div>
          <h3>{title.trim() || "还没写标题"}</h3>
          <dl>
            <div><dt>分类</dt><dd>{cat.label}</dd></div>
            <div><dt>成色</dt><dd>{condition}</dd></div>
            <div><dt>面交</dt><dd>{place}</dd></div>
          </dl>
          <div className="receipt-total">
            <span>标价</span>
            <b>{priceOk ? `¥${money(priceNum)}` : "¥ --"}</b>
          </div>
          <div className="barcode" aria-hidden="true" />
          <span className="stamp" aria-hidden="true">草稿</span>
        </div>
      </aside>

      <section className="form-col" aria-label="发布表单">
        <h1 className="form-title">发布一件闲置</h1>

        <fieldset className="step">
          <legend><i>1</i>它长什么样</legend>
          <div className="photo-row">
            <button type="button" className="photo-btn" onClick={() => fileRef.current?.click()}>
              {image ? <img src={image} alt="" /> : <><span aria-hidden="true">＋</span><small>添加照片</small></>}
            </button>
            <input ref={fileRef} type="file" accept="image/*" hidden onChange={(event) => void pick(event.target.files?.[0])} />
            <p className="hint">
              有实物照片更好卖。不上传的话，会用「{cat.label}」的小图标代替。
              {image && <button type="button" className="link-btn" onClick={() => setImage(undefined)}>移除照片</button>}
            </p>
          </div>
        </fieldset>

        <fieldset className="step">
          <legend><i>2</i>写个标题和介绍</legend>
          <label className="field">
            <span>标题</span>
            <input value={title} onChange={(event) => { setTitle(event.target.value); clearErr("title"); }} maxLength={40} placeholder="比如：高等数学同济第七版上下册" aria-invalid={Boolean(errors.title)} />
            {errors.title && <em className="err">{errors.title}</em>}
          </label>
          <label className="field">
            <span>介绍（可选）</span>
            <textarea value={desc} onChange={(event) => setDesc(event.target.value)} rows={4} maxLength={300} placeholder="用了多久、有没有瑕疵、配件齐不齐……" />
            <small className="count">{desc.length}/300</small>
          </label>
        </fieldset>

        <fieldset className="step">
          <legend><i>3</i>分类和成色</legend>
          <div className="pills" role="radiogroup" aria-label="分类">
            {CATEGORIES.map((c) => (
              <button key={c.id} type="button" role="radio" aria-checked={category === c.id} className={`pill${category === c.id ? " on" : ""}`} onClick={() => setCategory(c.id)}>
                <span aria-hidden="true">{c.emoji}</span> {c.label}
              </button>
            ))}
          </div>
          <div className="pills" role="radiogroup" aria-label="成色">
            {CONDITIONS.map((c) => (
              <button key={c} type="button" role="radio" aria-checked={condition === c} className={`pill${condition === c ? " on" : ""}`} onClick={() => setCondition(c)}>{c}</button>
            ))}
          </div>
        </fieldset>

        <fieldset className="step">
          <legend><i>4</i>想卖多少钱</legend>
          <div className="two">
            <label className="field">
              <span>售价（元）</span>
              <input type="number" min="0" step="0.5" inputMode="decimal" value={price} onChange={(event) => { setPrice(event.target.value); clearErr("price"); }} placeholder="例如 35" aria-invalid={Boolean(errors.price)} />
              {errors.price && <em className="err">{errors.price}</em>}
            </label>
            <label className="field">
              <span>原价（可选）</span>
              <input type="number" min="0" step="0.5" inputMode="decimal" value={origin} onChange={(event) => { setOrigin(event.target.value); clearErr("origin"); }} placeholder="例如 99" aria-invalid={Boolean(errors.origin)} />
              {errors.origin && <em className="err">{errors.origin}</em>}
            </label>
          </div>
        </fieldset>

        <fieldset className="step">
          <legend><i>5</i>在哪里交接、怎么联系你</legend>
          <div className="pills" role="radiogroup" aria-label="面交地点">
            {PLACES.map((p) => (
              <button key={p} type="button" role="radio" aria-checked={place === p} className={`pill${place === p ? " on" : ""}`} onClick={() => setPlace(p)}>📍 {p}</button>
            ))}
          </div>
          <label className="field">
            <span>你的微信号</span>
            <input value={wechat} onChange={(event) => { setWechat(event.target.value); clearErr("wechat"); }} placeholder="只在对方点「我想要」后显示" autoComplete="off" aria-invalid={Boolean(errors.wechat)} />
            {errors.wechat && <em className="err">{errors.wechat}</em>}
          </label>
          <p className="hint">🛡 提醒买家当面验货、当面付款；请不要在介绍里留下手机号和宿舍门牌号。</p>
        </fieldset>

        <div className="form-actions desktop-only">
          <button type="button" className="btn btn-ghost" onClick={onCancel}>先不发了</button>
          <button type="submit" className="btn btn-primary">发布 ✎</button>
        </div>
      </section>

      <div className="bottom-bar mobile-only">
        <div>
          <small>标价</small>
          <b>{priceOk ? `¥${money(priceNum)}` : "¥ --"}</b>
        </div>
        <button type="button" className="btn btn-ghost" onClick={onCancel}>取消</button>
        <button type="submit" className="btn btn-primary">发布 ✎</button>
      </div>
    </form>
  );
}
