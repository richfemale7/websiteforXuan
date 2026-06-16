/* ============================================================
   main.js —— 打字机动效 + 页面渲染
   图片清单见 js/manifest.js（由 generate-manifest.sh 自动生成）
   ============================================================ */

/* ---------- 打字机 ---------- */
function typewriter(el, text, speed = 55) {
  if (!el) return;
  // 尊重 prefers-reduced-motion
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    el.textContent = text; el.classList.remove("typed"); return;
  }
  el.textContent = "";
  el.classList.add("typed");
  let i = 0;
  (function tick() {
    if (i <= text.length) {
      el.textContent = text.slice(0, i);
      i++;
      setTimeout(tick, speed);
    } else {
      // 打完保留光标一会儿再去掉
      setTimeout(() => el.classList.remove("typed"), 1800);
    }
  })();
}

/* ---------- meet-me 摄影：左目录 + 右倾斜卡片，切换淡入 ---------- */
function initPhotoGallery() {
  const menu = document.getElementById("place-menu");
  const display = document.getElementById("place-display");
  if (!menu || !display || !window.IMAGES) return;
  const { photolibrary, photoOrder } = window.IMAGES;

  menu.innerHTML = photoOrder.map((k, i) =>
    `<button class="place-item${i === 0 ? " active" : ""}" data-key="${k}">${photolibrary[k].en}</button>`
  ).join("");

  function render(key) {
    const g = photolibrary[key];
    display.innerHTML = `<div class="place-grid">` + g.files.map(f =>
      `<div class="tilt"><img loading="lazy" src="images/photolibrary/${g.folder}/${f}" alt="${g.en}"></div>`
    ).join("") + `</div>`;
    bindTilt(display);
  }

  function select(key) {
    [...menu.children].forEach(b => b.classList.toggle("active", b.dataset.key === key));
    display.classList.add("fading");           // 旧内容淡出
    setTimeout(() => { render(key); display.classList.remove("fading"); }, 300);  // 新内容淡入
  }

  menu.addEventListener("click", e => {
    const b = e.target.closest(".place-item");
    if (!b || b.classList.contains("active")) return;
    select(b.dataset.key);
  });

  render(photoOrder[0]);   // 默认第一个地点
}

/* 倾斜卡片：鼠标跟随 3D 倾斜（约 10 度）+ 略放大 */
function bindTilt(scope) {
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) return;
  scope.querySelectorAll(".tilt").forEach(card => {
    card.addEventListener("mousemove", e => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;   // -0.5 ~ 0.5
      const py = (e.clientY - r.top) / r.height - 0.5;
      const MAX = 10;
      card.style.transform =
        `perspective(700px) rotateY(${px * MAX}deg) rotateX(${-py * MAX}deg) scale(1.05)`;
    });
    card.addEventListener("mouseleave", () => { card.style.transform = ""; });
  });
}

/* ---------- Story Teller 层叠卡片轮播 ---------- */
function initStack() {
  const stack = document.getElementById("stack");
  if (!stack || !window.IMAGES) return;
  const imgs = window.IMAGES.mycreatives;
  if (!imgs.length) return;

  const vp = document.createElement("div");
  vp.className = "stack-viewport";
  const cards = imgs.map((f, i) => {
    const fig = document.createElement("figure");
    fig.className = "stack-card";
    fig.innerHTML = `<img src="images/mycreatives/${f}" alt="社媒内容 ${i + 1}" draggable="false">`;
    vp.appendChild(fig);
    return fig;
  });
  stack.appendChild(vp);

  // 每张封面对应的引导文案 + 链接（跟随最前卡片变化）
  const META = {
    "0mycreatives.jpg": { text: "Talking 类", url: "https://www.xiaohongshu.com/explore/69cd16f5000000001f000249?xsec_token=ABL78W1DzC4V0DK8Puxse5C-xo7eWm5C2UlYEX3MMqcRc=&xsec_source=pc_user" },
    "1mycreatives.jpg": { text: "图文帖：干货类", url: "https://www.xiaohongshu.com/explore/69d4ab860000000023015a55?xsec_token=ABOroic3gqX_Cm72-gncgyCtMO1GpbtwttF_FmSANbsBA=&xsec_source=pc_user" },
    "2mycreatives.jpg": { text: "旅行 vlog：日记类（不作为科技类内容参考）", url: "https://www.xiaohongshu.com/explore/6909b1b4000000000301ea56?xsec_token=ABt4PhQOGOBRpY6jr-jAAMZxrlNuVdUT3jqLt4EiSF4y4=&xsec_source=pc_user" }
  };
  const link = document.createElement("a");
  link.className = "stack-link";
  link.target = "_blank"; link.rel = "noopener";
  stack.appendChild(link);

  const dots = document.createElement("div");
  dots.className = "stack-dots";
  imgs.forEach((_, i) => {
    const d = document.createElement("button");
    d.className = "dot"; d.dataset.i = i; d.setAttribute("aria-label", "第 " + (i + 1) + " 张");
    dots.appendChild(d);
  });
  stack.appendChild(dots);

  let order = imgs.map((_, i) => i);   // order[0] = 最前
  function layout() {
    cards.forEach(c => c.classList.remove("pos0", "pos1", "pos2"));
    order.forEach((idx, pos) => cards[idx].classList.add("pos" + Math.min(pos, 2)));
    [...dots.children].forEach((d, i) => d.classList.toggle("active", i === order[0]));
    const meta = META[imgs[order[0]]];      // 跟随最前卡片更新引导文案/链接
    if (meta) { link.textContent = meta.text; link.href = meta.url; }
  }
  let animating = false;
  function advance() {
    if (animating) return;
    animating = true;
    const front = cards[order[0]];
    front.classList.add("leaving");
    setTimeout(() => {
      front.classList.add("no-trans");
      front.classList.remove("leaving");
      order.push(order.shift());        // 最前的移到最后
      layout();
      requestAnimationFrame(() => requestAnimationFrame(() => {
        front.classList.remove("no-trans");
        animating = false;
      }));
    }, 380);
  }
  function goTo(target) {
    if (animating || order[0] === target) return;
    while (order[0] !== target) order.push(order.shift());
    layout();                            // 直接重排，CSS 过渡平滑切换
  }

  layout();
  vp.addEventListener("click", e => {
    if (e.target.closest(".stack-card") === cards[order[0]]) advance();
  });
  // 拖动（指针滑动）
  let sx = null;
  vp.addEventListener("pointerdown", e => { sx = e.clientX; });
  window.addEventListener("pointerup", e => {
    if (sx !== null && sx - e.clientX > 40) advance();
    sx = null;
  });
  dots.addEventListener("click", e => {
    const d = e.target.closest(".dot");
    if (d) goTo(+d.dataset.i);
  });
}

/* ---------- 滚动入场 / 解锁（IntersectionObserver） ---------- */
function initReveal() {
  const items = document.querySelectorAll(".reveal, .unlock");
  if (!items.length) return;
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !("IntersectionObserver" in window)) {
    items.forEach(i => i.classList.add("in"));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    });
  }, { rootMargin: "0px 0px -10% 0px", threshold: 0.2 });
  items.forEach(i => io.observe(i));
}

/* ---------- 选题页：滚动高亮当前步骤（子页面C） ---------- */
function initFlowHighlight() {
  const steps = document.querySelectorAll(".steps .step");
  const links = document.querySelectorAll(".flow li");
  if (!steps.length || !("IntersectionObserver" in window)) return;
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        const idx = [...steps].indexOf(e.target);
        links.forEach((l,i) => l.classList.toggle("is-active", i === idx));
      }
    });
  }, { rootMargin: "-45% 0px -45% 0px" });
  steps.forEach(s => io.observe(s));
}

/* ---------- why-me：大标题逐词「模糊浮现」+ 五行打字机 ---------- */
function initWhyMe() {
  const title = document.getElementById("why-title");
  const lines = document.getElementById("about-lines");
  if (!title || !lines) return;

  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const STAGGER = 150, WORD_DUR = 500, SPEED = 75;
  const aboutLines = [
    "在科技公司品牌部做过内容营销",
    "小红书做过小爆款视频",
    "强项是讲故事",
    "互联网原住民",
    "AI Native。"
  ];

  // 1) 大标题拆词
  const words = title.textContent.trim().split(/\s+/);
  title.textContent = "";
  words.forEach((w, i) => {
    const span = document.createElement("span");
    span.className = "w";
    span.textContent = w;
    if (!reduce) span.style.animationDelay = (i * STAGGER) + "ms";
    title.appendChild(span);
    if (i < words.length - 1) title.appendChild(document.createTextNode(" "));
  });

  // 2) 预建五行容器（已在 CSS 预留高度，防抖动）
  const lineEls = aboutLines.map(() => {
    const d = document.createElement("div");
    d.className = "aline";
    lines.appendChild(d);
    return d;
  });

  if (reduce) {                 // 尊重 reduce-motion：直接全部显示，无动画
    aboutLines.forEach((t, i) => { lineEls[i].textContent = t; });
    return;
  }

  // 大标题入场
  title.classList.add("anim", "play");
  const titleTotal = (words.length - 1) * STAGGER + WORD_DUR;

  // 3) 大标题结束后再开始逐行打字机
  const cursor = document.createElement("span");
  cursor.className = "type-cursor";
  cursor.textContent = "|";
  let li = 0, ci = 0;
  function step() {
    if (li >= aboutLines.length) { lineEls[aboutLines.length - 1].appendChild(cursor); return; }
    const el = lineEls[li], t = aboutLines[li];
    el.textContent = t.slice(0, ci);
    el.appendChild(cursor);     // appendChild 会把光标从上一行移动到当前行
    if (ci < t.length) { ci++; setTimeout(step, SPEED); }
    else { li++; ci = 0; setTimeout(step, SPEED); }
  }
  setTimeout(step, titleTotal + 120);   // 初始延迟 = 大标题总时长
}

/* ---------- 页面切换淡出（多页面架构，原生实现） ---------- */
function initPageTransition() {
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  // 浏览器后退/前进恢复时，确保页面是可见的（避免停留在淡出状态）
  window.addEventListener("pageshow", e => {
    if (e.persisted) document.body.classList.remove("page-leaving");
  });

  document.addEventListener("click", e => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest("a");
    if (!a) return;
    const href = a.getAttribute("href");
    if (!href) return;
    // 仅拦截站内 .html 跳转；锚点 / 外链 / mailto / 新标签页 不处理
    if (a.target === "_blank" || href.startsWith("#") ||
        href.startsWith("http") || href.startsWith("mailto:") || href.startsWith("tel:")) return;

    e.preventDefault();
    // 关掉入场动画，避免 fill 锁住 opacity 导致淡出不生效
    document.body.style.animation = "none";
    document.body.classList.add("page-leaving");
    setTimeout(() => { window.location.href = href; }, 340);
  });
}

/* ---------- 启动 ---------- */
document.addEventListener("DOMContentLoaded", () => {
  initPageTransition();

  // 首页格子3 引言打字机
  const q = document.getElementById("home-quote");
  if (q) typewriter(q, q.dataset.text || "", 60);

  // 子页面B 顶部打字机（可选）
  const mb = document.getElementById("meet-typed");
  if (mb) typewriter(mb, mb.dataset.text || "", 70);

  initPhotoGallery();
  initStack();
  initFlowHighlight();
  initWhyMe();
  initReveal();
});
