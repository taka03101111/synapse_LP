(() => {
  const player = document.querySelector("#tour-player");
  if (!player || !window.synapseTour) return;
  const {steps, chapters} = window.synapseTour;
  const get = name => player.querySelector(".stour-" + name);
  const point = get("point");
  const media = get("media");
  const guide = get("guide");
  const view = get("view");
  const hint = get("hint");
  const memo = get("memo");
  const next = get("next");
  const prev = get("prev");
  const contact = get("contact");
  const expand = get("expand");
  let active = 0;
  let nearPlayer = false;
  const warmed = new Set();
  function preloadNext() {
    if (!nearPlayer) return;
    const nextStep = steps.find(item => item.id === steps[active].nextStep);
    if (nextStep?.mediaType !== "image" || warmed.has(nextStep.mediaSrc)) return;
    warmed.add(nextStep.mediaSrc);
    const image = new Image();
    image.src = nextStep.mediaSrc;
  }
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      nearPlayer = entries[0].isIntersecting;
      preloadNext();
    }, {rootMargin:"300px"});
    observer.observe(player);
  }
  let fullscreenFocus = null;
  const chapterButtons = chapters.map((title, chapter) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = title;
    button.addEventListener("click", () => show(steps.findIndex(step => step.chapter === chapter)));
    get("chapters").append(button);
    return button;
  });

  function samplePaper(kind) {
    const input = kind === "input";
    const sample = document.createElement("div");
    sample.className = "stour-sample";
    const paper = document.createElement("article");
    paper.className = "stour-paper";
    const label = document.createElement("small");
    label.textContent = "デモ用の作例 ｜ " + ({input:"会議メモ", draft:"チャットの回答例",review:"承認前の下書き",done:"承認済み"}[kind] || "議事録");
    const title = document.createElement("h4");
    title.textContent = "案内資料の更新会議";
    const notes = document.createElement("dl");
    const rows = input ? [["会議メモ", "案内資料は6月20日に公開。営業が13日までに初稿、広報が17日までにレビュー。"]] :
      [["決定事項", "新しい案内資料を6月20日に公開する。"],["次のタスク", "営業：6月13日までに初稿を作成。"],["確認担当", "広報：6月17日までに内容をレビュー。"]];
    for (const [key,value] of rows) {
      const heading = document.createElement("dt");
      const body = document.createElement("dd");
      heading.textContent = key;
      body.textContent = value;
      notes.append(heading,body);
    }
    paper.append(label,title,notes);
    if (kind !== "done") {
      const action = document.createElement("button");
      action.type = "button";
      action.className = "stour-paper-action";
      action.textContent = steps[active].action;
      action.addEventListener("click",advance);
      paper.append(action);
    }
    sample.append(paper);
    return sample;
  }

  function setMedia(step) {
    const previousVideo = media.querySelector("video");
    if (previousVideo) previousVideo.pause();
    media.dataset.transition = step.transition || "";
    if (step.mediaType === "sample") {
      media.replaceChildren(samplePaper(step.sample));
      return;
    }
    const isVideo = step.mediaType === "video";
    if (!isVideo && media.firstChild?.getAttribute?.("src") === step.mediaSrc) return;
    const el = document.createElement(isVideo ? "video" : "img");
    el.width = step.width;
    el.height = step.height;
    if (isVideo) {
      el.muted = true;
      el.playsInline = true;
      el.controls = true;
      el.poster = step.poster || "";
      el.setAttribute("aria-label", step.alt || step.title);
      const finish = () => {
        if (media.firstChild !== el) return;
        guide.hidden = false;
        point.hidden = hint.hidden = !step.hotspot;
        el.pause();
      };
      el.addEventListener("loadedmetadata", () => {
        if (step.start) el.currentTime = step.start;
        if (!matchMedia("(prefers-reduced-motion: reduce)").matches && media.firstChild === el) {
          guide.hidden = true;
          point.hidden = true;
          hint.hidden = true;
          el.play().catch(finish);
        }
      }, {once:true});
      el.addEventListener("ended",finish);
      el.addEventListener("error",finish);
      el.addEventListener("pause",finish);
      el.addEventListener("timeupdate", () => {
        if (Number.isFinite(step.end) && el.currentTime >= step.end) {
          if (el.currentTime > step.end + .05) el.currentTime = step.end;
          finish();
        }
      });
    } else {
      el.alt = step.alt || step.title;
      el.loading = nearPlayer ? "eager" : "lazy";
      el.decoding = "async";
    }
    media.replaceChildren(el);
    el.src = step.mediaSrc;
  }

  // Fit the reference screenshot on desktop. On a phone, pan a readable crop
  // to the active control, mapping both the target and its callout to that crop.
  function placeTarget() {
    const step = steps[active];
    if (point.hidden || !step.hotspot || !view.clientWidth) return;
    const [cx,cy,w,h] = step.hotspot.map(n => n / 100);
    const width = view.clientWidth, height = view.clientHeight;
    const compact = width < 700 && step.mediaType === "image";
    const imageWidth = compact ? Math.max(width,850) : width;
    const imageHeight = imageWidth * step.height / step.width;
    const bound = (n,min,max) => Math.max(min,Math.min(max,n));
    const dx = bound(width*.5-imageWidth*cx,Math.min(0,width-imageWidth),0);
    const dy = bound(height*.43-imageHeight*cy,Math.min(0,height-imageHeight),0);
    media.style.width = imageWidth+"px";
    media.style.transform = "translate("+dx+"px,"+dy+"px)";
    const x = imageWidth*cx+dx, y = imageHeight*cy+dy;
    const rectW = Math.min(width, Math.max(36,imageWidth*w));
    const rectH = Math.min(height, Math.max(30,imageHeight*h));
    const left = bound(x-rectW/2,0,width-rectW);
    const top = bound(y-rectH/2,0,height-rectH);
    Object.assign(point.style,{left:left+"px",top:top+"px",width:rectW+"px",height:rectH+"px"});
    const above = top > hint.offsetHeight+22;
    hint.dataset.side = above ? "above" : "below";
    const hintX = bound(x-hint.offsetWidth/2,6,width-hint.offsetWidth-6);
    hint.style.left = hintX+"px";
    hint.style.top = bound(above ? top-hint.offsetHeight-9 : top+rectH+9,2,height-hint.offsetHeight-2)+"px";
    hint.style.setProperty("--tip",bound(x-hintX,12,hint.offsetWidth-12)+"px");
    if (!memo.hidden) {
      Object.assign(memo.style,{left:(dx+.407*imageWidth)+"px",top:(dy+.464*imageHeight)+"px",width:(.337*imageWidth)+"px",height:(.074*imageHeight)+"px"});
    }
  }

  function show(index) {
    if (index < 0 || index >= steps.length) return;
    const focus = document.activeElement;
    active = index;
    const step = steps[index];
    const last = !step.nextStep;
    const ratio = step.width / step.height;
    player.style.setProperty("--ratio", ratio);
    const count = String(index + 1).padStart(2,"0");
    get("step").textContent = "STEP " + count + " / " + steps.length;
    guide.dataset.position = step.tooltipPosition;
    guide.querySelector("h3").textContent = step.title;
    guide.querySelector("p").textContent = step.description;
    guide.hidden = false;
    point.hidden = !step.hotspot || step.mediaType === "sample";
    hint.hidden = last;
    point.setAttribute("aria-label",step.action);
    get("instruction").textContent = step.action;
    get("purpose").textContent = step.purpose;
    view.dataset.screen = String(step.mediaType !== "sample");
    memo.hidden = step.id !== 3;
    media.style.width = "";
    media.style.transform = "";
    prev.disabled = index === 0;
    next.hidden = last;
    contact.hidden = !last;
    chapterButtons.forEach((btn,i) => {
      if (i === step.chapter) btn.setAttribute("aria-current","step");
      else btn.removeAttribute("aria-current");
    });
    const progress = get("progress");
    progress.setAttribute("aria-valuemax",steps.length);
    progress.setAttribute("aria-valuenow",index + 1);
    progress.firstElementChild.style.width = ((index + 1) / steps.length * 100) + "%";
    if (hint.parentElement !== view) view.append(hint);
    setMedia(step);
    if (step.mediaType === "sample" && !last) media.querySelector(".stour-paper").append(hint);
    placeTarget();
    preloadNext();
    if (last && (focus === next || focus === point)) contact.focus({preventScroll:true});
    if (!last && focus === next) next.focus({preventScroll:true});
    if (!index && focus === prev) next.focus({preventScroll:true});
  }

  const advance = () => {
    const nextId = steps[active].nextStep;
    if (nextId != null) show(steps.findIndex(step => step.id === nextId));
  };
  point.addEventListener("click",advance);

  new ResizeObserver(placeTarget).observe(view);
  next.addEventListener("click",advance);
  prev.addEventListener("click",() => show(active - 1));
  get("restart").addEventListener("click",() => show(0));

  const expanded = () => document.fullscreenElement === player || player.classList.contains("stour-expanded");
  function refreshFullscreen() {
    const label = expanded() ? "全画面表示を閉じる" : "デモを全画面表示";
    expand.setAttribute("aria-label",label);
    expand.title = label;
    expand.lastElementChild.textContent = expanded() ? "閉じる" : "全画面";
    if (!expanded() && fullscreenFocus) {
      fullscreenFocus.focus({preventScroll:true});
      fullscreenFocus = null;
    }
  }
  async function toggleFullscreen() {
    if (document.fullscreenElement === player) await document.exitFullscreen();
    else if (player.classList.contains("stour-expanded")) player.classList.remove("stour-expanded");
    else {
      fullscreenFocus = document.activeElement;
      try { await player.requestFullscreen(); }
      catch { player.classList.add("stour-expanded"); }
    }
    refreshFullscreen();
  }
  expand.addEventListener("click",toggleFullscreen);
  document.addEventListener("fullscreenchange",refreshFullscreen);
  contact.addEventListener("click", async event => {
    if (!expanded()) return;
    event.preventDefault();
    await toggleFullscreen();
    window.location.hash = contact.hash;
    document.querySelector(contact.hash)?.scrollIntoView();
  });
  player.addEventListener("keydown",event => {
    if (event.key === "Escape" && player.classList.contains("stour-expanded")) toggleFullscreen();
    if (event.key === "Tab" && player.classList.contains("stour-expanded")) {
      const buttons = [...player.querySelectorAll("button,a[href],video[controls]")].filter(el => !el.disabled && !el.hidden);
      if (event.shiftKey && event.target === buttons[0]) { event.preventDefault(); buttons.at(-1).focus(); }
      if (!event.shiftKey && event.target === buttons.at(-1)) { event.preventDefault(); buttons[0].focus(); }
    }
    if (event.target.tagName === "VIDEO") return;
    if (event.key === "ArrowRight") { event.preventDefault(); advance(); }
    if (event.key === "ArrowLeft") { event.preventDefault(); show(active - 1); }
  });
  const intro = document.querySelector(".stour-intro");
  intro.hidden = false;
  intro.querySelector(".stour-start").addEventListener("click", () => {
    player.hidden = false;
    intro.hidden = true;
    show(0);
    player.scrollIntoView({block:"start",behavior:"instant"});
    next.focus({preventScroll:true});
  }, {once:true});
})();




