"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Image from "next/image";
import { scriptList, type ScriptItem } from "@/lib/scripts";

type UserInfoResponse = {
  code?: number;
  message?: string;
  data?: {
    name?: string;
    avatarUrl?: string;
    [key: string]: unknown;
  };
  [key: string]: unknown;
};

type Viewer = {
  id: string;
  name: string;
  avatar: string;
};

type ActiveGame = {
  scriptId: string;
  mode: "solo" | "team";
  playerNames: string[];
  eventIndex: number;
  affinityScore: number;
  isFinished: boolean;
};

const heroCarouselImages = [
  { src: "/characters/materials/role-01.webp", alt: "角色1" },
  { src: "/characters/materials/role-02.webp", alt: "角色2" },
  { src: "/characters/materials/role-03.webp", alt: "角色3" },
  { src: "/characters/materials/role-04.webp", alt: "角色4" },
  { src: "/characters/materials/role-05.webp", alt: "角色5" },
  { src: "/characters/materials/role-06.webp", alt: "角色6" },
  { src: "/characters/materials/role-07.webp", alt: "角色7" },
  { src: "/characters/materials/role-08.webp", alt: "角色8" },
  { src: "/characters/materials/role-09.webp", alt: "角色9" },
  { src: "/characters/materials/role-10.webp", alt: "角色10" },
  { src: "/characters/materials/role-11.webp", alt: "角色11" },
  { src: "/characters/materials/role-12.webp", alt: "角色12" },
  { src: "/characters/materials/role-13.webp", alt: "角色13" },
];

const viewerDirectory: Viewer[] = [
  { id: "viewer-01", name: "星澜", avatar: "/characters/materials/role-01.webp" },
  { id: "viewer-02", name: "小羽", avatar: "/characters/materials/role-02.webp" },
  { id: "viewer-03", name: "阿青", avatar: "/characters/materials/role-03.webp" },
  { id: "viewer-04", name: "千夏", avatar: "/characters/materials/role-04.webp" },
  { id: "viewer-05", name: "莉安", avatar: "/characters/materials/role-05.webp" },
  { id: "viewer-06", name: "乔伊", avatar: "/characters/materials/role-06.webp" },
  { id: "viewer-07", name: "可可", avatar: "/characters/materials/role-07.webp" },
  { id: "viewer-08", name: "诺亚", avatar: "/characters/materials/role-08.webp" },
  { id: "viewer-09", name: "米娅", avatar: "/characters/materials/role-09.webp" },
];

export default function SecondMeDashboard() {
  const searchParams = useSearchParams();
  const [userInfo, setUserInfo] = useState<UserInfoResponse | null>(null);
  const [error, setError] = useState<string>("");
  const [notice, setNotice] = useState<string>("");
  const [carouselStart, setCarouselStart] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState<string>("全部");
  const [searchText, setSearchText] = useState<string>("");
  const [selectedScriptId, setSelectedScriptId] = useState<string | null>(null);
  const [readyByScript, setReadyByScript] = useState<Record<string, Record<string, boolean>>>({});
  const [activeGame, setActiveGame] = useState<ActiveGame | null>(null);

  const oauthError = useMemo(() => searchParams.get("error") ?? "", [searchParams]);
  const loginSuccess = useMemo(
    () => searchParams.get("login") === "success",
    [searchParams],
  );
  const isAuthenticated = loginSuccess || Boolean(userInfo?.data);
  const avatarUrl =
    userInfo?.data?.avatarUrl && typeof userInfo.data.avatarUrl === "string"
      ? userInfo.data.avatarUrl
      : "";
  const currentViewerId = "viewer-me";
  const currentViewerName =
    userInfo?.data?.name && typeof userInfo.data.name === "string"
      ? userInfo.data.name
      : "我";
  const currentViewerAvatar = avatarUrl || "/characters/materials/role-10.webp";
  const visibleCarouselItems = [0, 1, 2].map(
    (offset) => heroCarouselImages[(carouselStart + offset) % heroCarouselImages.length],
  );
  const scriptCategories = ["全部", ...Array.from(new Set(scriptList.map((s) => s.category)))];
  const filteredScripts = scriptList.filter((script) => {
    const matchCategory =
      selectedCategory === "全部" || script.category === selectedCategory;
    const keyword = searchText.trim().toLowerCase();
    const matchSearch =
      !keyword ||
      script.title.toLowerCase().includes(keyword) ||
      script.category.toLowerCase().includes(keyword);
    return matchCategory && matchSearch;
  });
  const selectedScript =
    selectedScriptId !== null ? scriptList.find((script) => script.id === selectedScriptId) ?? null : null;
  const currentGameScript =
    activeGame !== null
      ? scriptList.find((script) => script.id === activeGame.scriptId) ?? null
      : null;

  async function loadUserInfo() {
    setError("");
    const response = await fetch("/api/user/info", { cache: "no-store" });
    const result = (await response.json()) as UserInfoResponse;
    if (!response.ok || (typeof result.code === "number" && result.code !== 0)) {
      throw new Error(result.message ?? "获取用户信息失败");
    }
    setUserInfo(result);
    return result;
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUserInfo(null);
    setNotice("已退出登录");
  }

  async function onViewAccount() {
    try {
      const latest = await loadUserInfo();
      const name =
        latest.data?.name && typeof latest.data.name === "string"
          ? latest.data.name
          : "SecondMe 用户";
      setNotice(`当前账号：${name}`);
    } catch (err) {
      const message = err instanceof Error ? err.message : "读取账号失败";
      setError(message);
    }
  }

  function showNextSlides() {
    setCarouselStart((prev) => (prev + 1) % heroCarouselImages.length);
  }

  function showPrevSlides() {
    setCarouselStart(
      (prev) => (prev - 1 + heroCarouselImages.length) % heroCarouselImages.length,
    );
  }

  function resolveScriptViewers(script: ScriptItem) {
    const knownViewers = script.todayViewerIds
      .map((id) => viewerDirectory.find((viewer) => viewer.id === id))
      .filter((viewer): viewer is Viewer => Boolean(viewer));
    const me: Viewer = {
      id: currentViewerId,
      name: currentViewerName,
      avatar: currentViewerAvatar,
    };
    return [me, ...knownViewers];
  }

  function isViewerReady(scriptId: string, viewerId: string) {
    return Boolean(readyByScript[scriptId]?.[viewerId]);
  }

  function toggleReady(scriptId: string, viewerId: string) {
    setReadyByScript((prev) => ({
      ...prev,
      [scriptId]: {
        ...(prev[scriptId] ?? {}),
        [viewerId]: !prev[scriptId]?.[viewerId],
      },
    }));
  }

  function startSoloGame(script: ScriptItem) {
    setError("");
    setActiveGame({
      scriptId: script.id,
      mode: "solo",
      playerNames: [currentViewerName],
      eventIndex: 0,
      affinityScore: 0,
      isFinished: false,
    });
    setNotice(`你已单人开始《${script.title}》`);
  }

  function startTeamGame(script: ScriptItem) {
    const viewers = resolveScriptViewers(script);
    const readyViewers = viewers.filter((viewer) => isViewerReady(script.id, viewer.id));

    if (readyViewers.length === 0) {
      setError("暂无准备中的玩家，请先点击“准备”后再开始组队游戏。");
      return;
    }

    setError("");
    setActiveGame({
      scriptId: script.id,
      mode: "team",
      playerNames: readyViewers.map((item) => item.name),
      eventIndex: 0,
      affinityScore: 0,
      isFinished: false,
    });
    setNotice(`《${script.title}》组队开局成功：${readyViewers.map((item) => item.name).join("、")}`);
  }

  function exitGame() {
    if (!activeGame) return;
    const scriptName = currentGameScript?.title ?? "当前剧本";
    setActiveGame(null);
    setSelectedScriptId(null);
    setNotice(`已退出《${scriptName}》`);
  }

  function chooseGameOption(script: ScriptItem, affinityDelta: number) {
    setActiveGame((prev) => {
      if (!prev || prev.scriptId !== script.id || prev.isFinished) {
        return prev;
      }
      const totalEvents = script.eventPool?.length ?? 0;
      const nextIndex = prev.eventIndex + 1;
      const finished = totalEvents > 0 && nextIndex >= totalEvents;
      const nextState: ActiveGame = {
        ...prev,
        eventIndex: finished ? prev.eventIndex : nextIndex,
        affinityScore: prev.affinityScore + affinityDelta,
        isFinished: finished,
      };
      if (finished) {
        setNotice(
          `《${script.title}》结算：好感度 ${nextState.affinityScore}。${
            nextState.affinityScore >= 20 ? "你有很大机会获得最终结局！" : "继续优化选择可提升结局。"
          }`,
        );
      }
      return nextState;
    });
  }

  useEffect(() => {
    if (isAuthenticated) {
      return;
    }

    const timer = setInterval(() => {
      setCarouselStart((prev) => (prev + 1) % heroCarouselImages.length);
    }, 3500);

    return () => clearInterval(timer);
  }, [isAuthenticated]);

  if (!isAuthenticated) {
    const stars = [
      { top: "12%", left: "8%", size: "6px", delay: "0s", duration: "4.5s" },
      { top: "18%", left: "22%", size: "5px", delay: "1.2s", duration: "5.2s" },
      { top: "25%", left: "38%", size: "7px", delay: "2.6s", duration: "4.2s" },
      { top: "14%", left: "58%", size: "6px", delay: "0.9s", duration: "5.1s" },
      { top: "28%", left: "74%", size: "5px", delay: "2.1s", duration: "4.6s" },
      { top: "20%", left: "90%", size: "6px", delay: "1.8s", duration: "5.4s" },
      { top: "46%", left: "12%", size: "5px", delay: "1.4s", duration: "4.7s" },
      { top: "52%", left: "28%", size: "6px", delay: "0.4s", duration: "5.6s" },
      { top: "40%", left: "46%", size: "7px", delay: "2.4s", duration: "4.4s" },
      { top: "58%", left: "64%", size: "5px", delay: "0.7s", duration: "5.3s" },
      { top: "48%", left: "82%", size: "6px", delay: "2.2s", duration: "4.8s" },
      { top: "66%", left: "8%", size: "6px", delay: "1.1s", duration: "5.5s" },
      { top: "72%", left: "24%", size: "5px", delay: "2.8s", duration: "4.9s" },
      { top: "78%", left: "40%", size: "7px", delay: "0.3s", duration: "5.7s" },
      { top: "74%", left: "58%", size: "5px", delay: "1.7s", duration: "4.3s" },
      { top: "84%", left: "76%", size: "6px", delay: "2.9s", duration: "5.8s" },
      { top: "70%", left: "92%", size: "5px", delay: "1.9s", duration: "4.1s" },
    ];

    return (
      <div className="relative h-screen overflow-hidden bg-[radial-gradient(circle_at_20%_15%,#ffe7f1_0%,#fff2c8_45%,#ffe4b8_100%)] text-slate-900">
        <div className="pointer-events-none absolute inset-0 opacity-35 [background-image:radial-gradient(#ffffff_1px,transparent_1px)] [background-size:28px_28px]" />
        <div className="aurora aurora-a" />
        <div className="aurora aurora-b" />
        <div className="aurora aurora-c" />
        <div className="pointer-events-none absolute -left-28 top-16 h-80 w-80 rounded-full bg-rose-200/40 blur-3xl" />
        <div className="pointer-events-none absolute right-0 top-24 h-96 w-96 rounded-full bg-amber-200/35 blur-3xl" />
        <div className="pointer-events-none absolute bottom-[-120px] left-1/3 h-72 w-72 rounded-full bg-orange-200/35 blur-3xl" />
        <div className="pointer-events-none absolute inset-0">
          {stars.map((star, idx) => (
            <span
              key={`star-${idx}`}
              className="star-dot"
              style={{
                top: star.top,
                left: star.left,
                width: star.size,
                height: star.size,
                animationDelay: star.delay,
                animationDuration: star.duration,
              }}
            />
          ))}
        </div>

        <header className="relative z-10 translate-y-3 flex w-full items-center justify-between px-6 py-2 md:translate-y-4 md:px-10 xl:px-14">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/80 text-lg shadow-sm">🎭</div>
            <span className="text-lg font-bold tracking-wide">模拟人生</span>
          </div>
          <a
            href="/api/auth/login"
            className="rounded-full bg-white px-5 py-2 text-sm font-semibold text-slate-900 transition hover:bg-slate-100"
          >
            登录
          </a>
        </header>

        <main className="relative z-10 mx-auto grid h-[calc(100vh-52px)] w-full max-w-7xl items-center gap-20 overflow-hidden px-1 pb-0 md:grid-cols-[0.86fr_1.14fr] md:gap-30 md:px-2 xl:gap-36 xl:px-3">
          <section className="mx-auto max-w-xl text-left md:mx-0">
            <p className="mb-4 inline-flex rounded-full border border-rose-200 bg-white/70 px-6 py-1.5 text-sm font-semibold tracking-[0.2em] text-rose-500">
              SIM LIFE
            </p>
            <h1 className="whitespace-nowrap text-6xl font-black leading-tight sm:text-7xl md:text-8xl lg:text-[8rem]">
              模拟人生
            </h1>
            <p className="mt-3 max-w-3xl text-xl leading-[1.55] text-slate-700 md:text-2xl">
              在剧本中塑造角色，在互动里推进命运。校园、都市、冒险、治愈等多种人生线，由你定义。
            </p>

            {oauthError ? (
              <div className="mt-6 rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                登录失败：{oauthError}
              </div>
            ) : null}
          </section>

          <section className="relative mx-auto w-full max-w-[1500px]">
            <div className="relative p-1">
              <div className="grid grid-cols-3 items-end gap-1">
                {visibleCarouselItems.map((item, index) => (
                  <div
                    key={`${item.alt}-${index}`}
                    className={`relative overflow-hidden ${
                      index === 1
                        ? "h-[clamp(390px,56vh,680px)]"
                        : "h-[clamp(300px,42vh,520px)]"
                    }`}
                  >
                    <Image
                      src={item.src}
                      alt={item.alt}
                      width={520}
                      height={820}
                      className={`h-full w-full object-contain drop-shadow-[0_20px_32px_rgba(0,0,0,0.28)] ${
                        index === 1 ? "scale-110" : "scale-[1.02] opacity-90"
                      }`}
                      priority={index < 2}
                    />
                  </div>
                ))}
              </div>

              <div className="mt-2 flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={showPrevSlides}
                  className="rounded-full bg-white/85 px-4 py-2 text-lg font-semibold text-slate-700 shadow transition hover:bg-white"
                >
                  ←
                </button>
                <button
                  type="button"
                  onClick={showNextSlides}
                  className="rounded-full bg-white/85 px-4 py-2 text-lg font-semibold text-slate-700 shadow transition hover:bg-white"
                >
                  →
                </button>
              </div>
            </div>
          </section>

          <div className="md:col-span-2 flex -translate-y-4 items-center justify-center pt-0.5 md:-translate-y-5 md:pt-1">
            <a
              href="/api/auth/login"
              className="inline-flex rounded-2xl bg-white px-8 py-3 text-lg font-semibold text-slate-900 shadow-lg transition hover:scale-[1.02] hover:bg-slate-100"
            >
              通过 Second Me 登录
            </a>
          </div>
        </main>

      </div>
    );
  }

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[radial-gradient(circle_at_20%_15%,#ffe7f1_0%,#fff2c8_45%,#ffe4b8_100%)] px-6 py-10 text-slate-900 md:px-10 xl:px-14">
      <div className="pointer-events-none absolute inset-0 opacity-30 [background-image:radial-gradient(#ffffff_1px,transparent_1px)] [background-size:28px_28px]" />
      <div className="aurora aurora-a" />
      <div className="aurora aurora-b" />
      <div className="aurora aurora-c" />
      <div className="relative z-10">
      <header className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-100 text-lg">🎭</div>
          <span className="text-base font-bold tracking-wide text-slate-900">模拟人生</span>
        </div>

        <div className="group relative">
          <button
            type="button"
            className="h-11 w-11 overflow-hidden rounded-full border-2 border-white bg-slate-200 shadow"
          >
            {avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={avatarUrl} alt="用户头像" className="h-full w-full object-cover" />
            ) : (
              <span className="flex h-full w-full items-center justify-center text-sm font-bold text-slate-700">
                {String(userInfo?.data?.name ?? "U").slice(0, 1)}
              </span>
            )}
          </button>

          <div className="invisible absolute right-0 top-12 z-20 w-40 rounded-2xl border border-slate-200 bg-white p-2 opacity-0 shadow-lg transition group-hover:visible group-hover:opacity-100">
            <button
              type="button"
              onClick={() => setNotice("设置功能即将上线")}
              className="w-full rounded-xl px-3 py-2 text-left text-sm font-medium text-slate-700 transition hover:bg-slate-100"
            >
              设置
            </button>
            <button
              type="button"
              onClick={onViewAccount}
              className="w-full rounded-xl px-3 py-2 text-left text-sm font-medium text-slate-700 transition hover:bg-slate-100"
            >
              查看账号
            </button>
            <button
              type="button"
              onClick={logout}
              className="w-full rounded-xl px-3 py-2 text-left text-sm font-medium text-rose-600 transition hover:bg-rose-50"
            >
              退出登录
            </button>
          </div>
        </div>
      </header>

      {error ? (
        <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      ) : null}

      {notice ? (
        <div className="mb-4 rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-700">
          {notice}
        </div>
      ) : null}

      <section className="mb-6 rounded-[2rem] border border-white bg-white/28 p-4 shadow-[0_10px_28px_rgba(255,255,255,0.22)] backdrop-blur-xl md:p-6">
        <div className="grid gap-6 md:grid-cols-[240px_1fr]">
          {activeGame && currentGameScript ? (
            <aside className="flex min-h-[520px] flex-col rounded-3xl border border-white bg-white/42 p-4 backdrop-blur-lg">
              <h3 className="text-lg font-bold text-slate-900">当前正在游戏</h3>
              <p className="mt-2 text-base font-semibold text-rose-500">{currentGameScript.title}</p>
              <p className="mt-1 text-xs text-slate-600">
                模式：{activeGame.mode === "solo" ? "单人" : "组队"}
              </p>
              <p className="mt-1 text-xs text-slate-600">
                当前好感度：{activeGame.affinityScore}
              </p>
              <div className="mt-3 rounded-xl bg-white/70 p-2 text-xs text-slate-700">
                玩家：{activeGame.playerNames.join("、")}
              </div>
              <div className="mt-3 flex-1 overflow-hidden rounded-xl border border-white/70 bg-white/65">
                <Image
                  src={currentGameScript.coverImage}
                  alt={currentGameScript.title}
                  width={560}
                  height={760}
                  className="h-full w-full object-cover"
                />
              </div>
              <button
                type="button"
                onClick={exitGame}
                className="mt-4 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
              >
                退出游戏
              </button>
            </aside>
          ) : (
            <aside className="rounded-3xl border border-white bg-white/42 p-4 backdrop-blur-lg">
              <h3 className="text-lg font-bold text-slate-900">类型筛选</h3>
              <div className="mt-4 flex flex-col gap-2">
                {scriptCategories.map((category) => {
                  const active = category === selectedCategory;
                  return (
                    <button
                      key={category}
                      type="button"
                      onClick={() => {
                        setSelectedCategory(category);
                        setSelectedScriptId(null);
                      }}
                      className={`rounded-xl px-3 py-2 text-left text-sm font-medium transition ${
                        active
                          ? "bg-slate-900 text-white"
                          : "bg-white/70 text-slate-700 hover:bg-white"
                      }`}
                    >
                      {category}
                    </button>
                  );
                })}
              </div>
            </aside>
          )}

          <div>
            {!selectedScript ? (
              <>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-2xl font-black tracking-tight text-slate-900">热门剧本</p>
                    <p className="mt-1 text-sm text-slate-600">
                      <span className="font-bold text-rose-500">{filteredScripts.length}款</span> 当前结果
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex w-full items-center gap-3 rounded-full border border-white bg-white/55 px-4 py-3 shadow-sm backdrop-blur-md">
                  <span className="text-xl text-slate-400">🔎</span>
                  <input
                    type="text"
                    value={searchText}
                    onChange={(event) => setSearchText(event.target.value)}
                    placeholder="搜索剧本名称或类型"
                    className="flex-1 bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
                  />
                </div>

                <div className="script-panel mt-6">
                  <div className="script-scroll pr-1">
                    <div className="script-grid">
                      {filteredScripts.map((script) => (
                        <article
                          key={script.id}
                          className="script-card cursor-pointer overflow-hidden rounded-2xl border border-white bg-white/42 shadow-[0_10px_22px_rgba(255,255,255,0.2)] backdrop-blur-lg transition hover:-translate-y-0.5"
                          onClick={() => setSelectedScriptId(script.id)}
                        >
                          <div className={`relative h-full bg-gradient-to-br ${script.bgClassName}`}>
                            {script.isFavorite ? (
                              <span className="absolute right-0 top-0 rounded-bl-xl bg-yellow-300 px-3 py-1 text-sm font-bold text-slate-900">
                                ☆{script.badgeText ?? "收藏"}
                              </span>
                            ) : null}
                            <div className="absolute inset-0 flex items-center justify-center text-5xl">
                              {script.icon}
                            </div>
                            <div className="absolute bottom-0 left-0 right-0 bg-white/78 p-2.5 backdrop-blur-sm">
                              <h3 className="text-sm font-black leading-tight text-slate-900">
                                {script.title}
                              </h3>
                              <p className="mt-1 text-[11px] font-medium text-slate-800">
                                {script.playersText}
                              </p>
                            </div>
                          </div>
                        </article>
                      ))}
                    </div>
                  </div>
                </div>
              </>
            ) : activeGame && selectedScript.id === activeGame.scriptId ? (
              <div className="rounded-3xl border border-white bg-white/45 p-4 backdrop-blur-lg">
                <div className="mb-4 flex items-center gap-2 text-sm text-slate-600">
                  <button
                    type="button"
                    onClick={() => setSelectedScriptId(null)}
                    className="font-semibold text-slate-800 hover:underline"
                  >
                    剧本列表
                  </button>
                  <span>/</span>
                  <span className="font-semibold text-slate-900">{selectedScript.title}</span>
                  <span>/</span>
                  <span className="font-semibold text-emerald-700">游戏进行中</span>
                </div>

                {(() => {
                  const event = selectedScript.eventPool?.[activeGame.eventIndex];
                  if (!event || activeGame.isFinished) {
                    return (
                      <div className="rounded-2xl border border-white/80 bg-white/70 p-4">
                        <h4 className="text-lg font-bold text-slate-900">本局已结束</h4>
                        <p className="mt-2 text-sm text-slate-700">
                          当前好感度：{activeGame.affinityScore}
                        </p>
                        <button
                          type="button"
                          onClick={exitGame}
                          className="mt-4 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
                        >
                          退出游戏
                        </button>
                      </div>
                    );
                  }

                  return (
                    <div className="rounded-2xl border border-white/80 bg-white/70 p-4">
                      <h4 className="text-xl font-black text-slate-900">{event.title}</h4>
                      <p className="mt-2 text-sm leading-7 text-slate-700">{event.scene}</p>

                      <div className="mt-3 overflow-hidden rounded-2xl border border-white bg-white/75">
                        <Image
                          src={event.illustration ?? selectedScript.coverImage}
                          alt={event.title}
                          width={900}
                          height={520}
                          className="h-[220px] w-full object-cover"
                        />
                      </div>

                      <div className="mt-4 space-y-2">
                        {event.options.map((option, idx) => (
                          <button
                            key={`${event.id}-${idx}`}
                            type="button"
                            onClick={() => chooseGameOption(selectedScript, option.affinityDelta)}
                            className="w-full rounded-xl border border-white bg-white px-3 py-2 text-left text-sm text-slate-700 transition hover:bg-rose-50"
                          >
                            <span className="font-semibold">{option.label}</span>
                            <span className="ml-2 text-slate-500">{option.effect}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })()}
              </div>
            ) : (
              <div className="rounded-3xl border border-white bg-white/45 p-4 backdrop-blur-lg">
                <div className="mb-4 flex items-center gap-2 text-sm text-slate-600">
                  <button
                    type="button"
                    onClick={() => setSelectedScriptId(null)}
                    className="font-semibold text-slate-800 hover:underline"
                  >
                    剧本列表
                  </button>
                  <span>/</span>
                  <span className="font-semibold text-slate-900">{selectedScript.title}</span>
                </div>

                <div className="grid gap-4 lg:grid-cols-[280px_1fr]">
                  <div className="overflow-hidden rounded-2xl border border-white/80 bg-white/60">
                    <Image
                      src={selectedScript.coverImage}
                      alt={selectedScript.title}
                      width={560}
                      height={760}
                      className="h-full w-full object-cover"
                    />
                  </div>

                  <div>
                    <h3 className="text-2xl font-black text-slate-900">{selectedScript.title}</h3>
                    <p className="mt-3 text-sm leading-7 text-slate-700">{selectedScript.description}</p>

                    <div className="mt-4">
                      <p className="text-sm font-semibold text-slate-700">主要人物</p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {selectedScript.mainCharacters.map((character) => (
                          <span
                            key={character}
                            className="rounded-full bg-white/80 px-3 py-1 text-xs font-medium text-slate-800"
                          >
                            {character}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="mt-5">
                      <p className="text-sm font-semibold text-slate-700">当前查看该剧本的玩家</p>
                      <div className="mt-2 flex flex-wrap gap-3">
                        {resolveScriptViewers(selectedScript).map((viewer) => (
                          <div key={viewer.id} className="flex flex-col items-center gap-1">
                            <div className="relative h-12 w-12 overflow-hidden rounded-full border border-white bg-white shadow-sm">
                              <Image
                                src={viewer.avatar}
                                alt={viewer.name}
                                width={96}
                                height={96}
                                className="h-full w-full object-cover"
                              />
                            </div>
                            <p className="text-[11px] text-slate-700">{viewer.name}</p>
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                                isViewerReady(selectedScript.id, viewer.id)
                                  ? "bg-emerald-100 text-emerald-700"
                                  : "bg-slate-100 text-slate-500"
                              }`}
                            >
                              {isViewerReady(selectedScript.id, viewer.id) ? "已准备" : "未准备"}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="mt-6 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => startSoloGame(selectedScript)}
                        className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
                      >
                        单人开始游戏
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleReady(selectedScript.id, currentViewerId)}
                        className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        {isViewerReady(selectedScript.id, currentViewerId) ? "取消准备" : "准备"}
                      </button>
                      <button
                        type="button"
                        onClick={() => startTeamGame(selectedScript)}
                        className="rounded-xl bg-rose-500 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-600"
                      >
                        和当前查看玩家一起开始
                      </button>
                    </div>

                    {selectedScript.eventPool?.length ? (
                      <div className="mt-6">
                        <p className="text-sm font-semibold text-slate-700">互动事件池（示例）</p>
                        <div className="mt-2 max-h-[280px] space-y-2 overflow-y-auto pr-1">
                          {selectedScript.eventPool.map((event) => (
                            <details
                              key={event.id}
                              className="rounded-xl border border-white/80 bg-white/70 p-3"
                            >
                              <summary className="cursor-pointer text-sm font-semibold text-slate-800">
                                {event.title}
                              </summary>
                              <p className="mt-2 text-xs leading-6 text-slate-600">{event.scene}</p>
                              <div className="mt-2 space-y-1">
                                {event.options.map((option, idx) => (
                                  <div
                                    key={`${event.id}-${idx}`}
                                    className="rounded-lg bg-white/70 px-2 py-1 text-xs text-slate-700"
                                  >
                                    <span className="font-semibold">{option.label}</span>
                                    <span className="ml-2 text-slate-500">{option.effect}</span>
                                    <span
                                      className={`ml-2 font-semibold ${
                                        option.affinityDelta >= 0 ? "text-emerald-600" : "text-rose-600"
                                      }`}
                                    >
                                      {option.affinityDelta >= 0 ? `+${option.affinityDelta}` : option.affinityDelta}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </details>
                          ))}
                        </div>
                      </div>
                    ) : null}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
      </div>
    </div>
  );
}
