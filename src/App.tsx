import { useCallback, useEffect, useRef, useState } from "react";
import { SITE } from "./config";
import Home from "./Home";
import ItemDialog from "./ItemDialog";
import Mine from "./Mine";
import Publish from "./Publish";
import { useStore } from "./store";

type View = "home" | "publish" | "mine";

function readView(): View {
  const h = window.location.hash.replace(/^#\/?/, "");
  return h === "publish" || h === "mine" ? h : "home";
}

export default function App() {
  const store = useStore();
  const [view, setView] = useState<View>(readView);
  const [openId, setOpenId] = useState<string | null>(null);
  const [toasts, setToasts] = useState<{ id: number; text: string }[]>([]);
  const seq = useRef(0);

  useEffect(() => {
    const onHash = () => { setView(readView()); setOpenId(null); window.scrollTo(0, 0); };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const go = useCallback((next: View) => {
    window.location.hash = next === "home" ? "#/" : `#/${next}`;
  }, []);

  const toast = useCallback((text: string) => {
    const id = ++seq.current;
    setToasts((prev) => [...prev.slice(-2), { id, text }]);
    window.setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 2400);
  }, []);

  const current = store.items.find((it) => it.id === openId) ?? null;

  return (
    <div className="app" data-view={view}>
      <a className="skip" href="#main">跳到主要内容</a>
      <header className="top">
        <button type="button" className="brand" onClick={() => go("home")} aria-label={`${SITE.name} 首页`}>
          <span className="brand-doodle" aria-hidden="true">🎒</span>
          <span>
            <strong>{SITE.name}</strong>
            <small>{SITE.slogan}</small>
          </span>
        </button>
        <nav className="top-nav" aria-label="主导航">
          <button type="button" className={view === "home" ? "on" : ""} onClick={() => go("home")}>逛逛</button>
          <button type="button" className={view === "mine" ? "on" : ""} onClick={() => go("mine")}>我的</button>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => go("publish")}>发布 ✎</button>
        </nav>
      </header>

      <main id="main">
        {view === "home" && (
          <Home
            items={store.items}
            favSet={store.favSet}
            onOpen={setOpenId}
            onFav={store.toggleFav}
            onPublish={() => go("publish")}
          />
        )}
        {view === "publish" && (
          <Publish
            toast={toast}
            onCancel={() => go("home")}
            onSubmit={(draft) => { store.addItem(draft); toast("发布成功，同学们能看到啦"); go("home"); }}
          />
        )}
        {view === "mine" && (
          <Mine
            items={store.items}
            favSet={store.favSet}
            onOpen={setOpenId}
            onFav={store.toggleFav}
            onPublish={() => go("publish")}
            onResetDemo={() => { store.resetDemo(); toast("已恢复示例商品"); }}
          />
        )}
      </main>

      <footer className="foot">
        <p>{SITE.name} · 仅限校内同学使用 · 当面交易，注意安全</p>
      </footer>

      <nav className="tabbar" aria-label="底部导航">
        <button type="button" className={view === "home" ? "on" : ""} onClick={() => go("home")}><span aria-hidden="true">🏠</span>逛逛</button>
        <button type="button" className="tabbar-add" onClick={() => go("publish")} aria-label="发布闲置"><span aria-hidden="true">＋</span></button>
        <button type="button" className={view === "mine" ? "on" : ""} onClick={() => go("mine")}><span aria-hidden="true">📒</span>我的</button>
      </nav>

      <ItemDialog
        item={current}
        faved={current ? store.favSet.has(current.id) : false}
        onClose={() => setOpenId(null)}
        onFav={store.toggleFav}
        onSold={store.setSold}
        onRemove={store.removeItem}
        toast={toast}
      />

      <div className="toasts" role="status" aria-live="polite">
        {toasts.map((t) => <div key={t.id} className="toast">{t.text}</div>)}
      </div>
    </div>
  );
}
