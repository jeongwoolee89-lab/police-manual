(() => {
  const STORAGE_KEYS = {
    bookmarks: "pm_bookmarks_v1",
    checks: "pm_checks_v1",
    itemMemos: "pm_item_memos_v1",
    globalMemo: "pm_global_memo_v1",
    theme: "pm_theme_v1"
  };

  const CATEGORIES = window.MANUAL_CATEGORIES || [];
  const ITEMS = window.MANUAL_ITEMS || [];
  const COMMON_RULE = window.FIELD_COMMON_RULE || { title: "", items: [] };

  const CATEGORY_SVGS = {
    station_before: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1"/><path d="M9 14l2 2 4-4"/></svg>`,
    station_during: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>`,
    field: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2L4 5v6.09c0 5.05 3.41 9.76 8 10.91 4.59-1.15 8-5.86 8-10.91V5l-8-3z"/><path d="M12 8v4"/><path d="M12 16h.01"/></svg>`,
    guide: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>`
  };

  const STAR_SVG_FILLED = `<svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`;
  const STAR_SVG_OUTLINE = `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`;
  const CHEVRON_SVG = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>`;

  const state = {
    currentView: "home",
    previousView: "home",
    lastScrollY: 0,
    selectedCategory: "all",
    checklistMode: "shift",
    selectedItemId: null,
    bookmarks: loadJson(STORAGE_KEYS.bookmarks, []),
    checks: loadJson(STORAGE_KEYS.checks, {}),
    itemMemos: loadJson(STORAGE_KEYS.itemMemos, {}),
    globalMemo: localStorage.getItem(STORAGE_KEYS.globalMemo) || "",
    theme: localStorage.getItem(STORAGE_KEYS.theme) || "light"
  };

  const QUICK_TAGS = [
    "주취자", "폴조회", "로스트112", "가정폭력",
    "C수배", "당직실", "12대 중과실", "미란다원칙", "실종", "무전취식"
  ];

  // DOM Elements
  const views = {
    home: document.getElementById("view-home"),
    search: document.getElementById("view-search"),
    checklist: document.getElementById("view-checklist"),
    saved: document.getElementById("view-saved"),
    detail: document.getElementById("view-detail")
  };

  const backBtn = document.getElementById("backBtn");
  const headerTitle = document.getElementById("headerTitle");
  const headerSub = document.getElementById("headerSub");
  const bottomNav = document.getElementById("bottomNav");
  const offlineBadge = document.getElementById("offlineBadge");
  const themeToggleBtn = document.getElementById("themeToggleBtn");

  const commonRulesList = document.getElementById("commonRulesList");
  const fieldCommonBanner = document.getElementById("fieldCommonBanner");
  const categoryItemsSection = document.getElementById("categoryItemsSection");
  const categoryGrid = document.getElementById("categoryGrid");
  const selectedCategoryTitle = document.getElementById("selectedCategoryTitle");
  const showAllCategoriesBtn = document.getElementById("showAllCategoriesBtn");
  const homeManualList = document.getElementById("homeManualList");

  const searchInput = document.getElementById("searchInput");
  const clearSearchBtn = document.getElementById("clearSearchBtn");
  const quickTagsEl = document.getElementById("quickTags");
  const searchResultCount = document.getElementById("searchResultCount");
  const searchResultsList = document.getElementById("searchResultsList");

  const checklistContainer = document.getElementById("checklistContainer");
  const checklistProgressLabel = document.getElementById("checklistProgressLabel");
  const checklistProgressBar = document.getElementById("checklistProgressBar");
  const resetChecklistBtn = document.getElementById("resetChecklistBtn");

  const bookmarkCount = document.getElementById("bookmarkCount");
  const bookmarkList = document.getElementById("bookmarkList");
  const globalMemoInput = document.getElementById("globalMemoInput");
  const globalMemoStatus = document.getElementById("globalMemoStatus");

  const detailContainer = document.getElementById("detailContainer");

  function loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveJson(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatTipText(str) {
    let html = escapeHtml(str).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
    // 전화번호 자동 링크 (02-XXX-XXXX, 1661-XXXX 등)
    html = html.replace(/(\b0\d{1,2}-\d{3,4}-\d{4}\b|\b1[568]\d{2}-\d{4}\b)/g, (match) => {
      const digits = match.replace(/[^0-9]/g, "");
      return `<a class="tel-link" href="tel:${digits}">${match}</a>`;
    });
    return html;
  }

  function parseTitleNumber(title) {
    const match = String(title).match(/^(\d+)\.\s*(.+)$/);
    if (!match) return { num: null, cleanTitle: title };
    return {
      num: match[1].padStart(2, "0"),
      cleanTitle: match[2]
    };
  }

  function getCategoryName(catId) {
    const found = CATEGORIES.find((c) => c.id === catId);
    return found ? found.shortName : "";
  }

  // 야간 근무 모드 (테마)
  function applyTheme(theme) {
    state.theme = theme;
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem(STORAGE_KEYS.theme, theme);

    const moonIcon = themeToggleBtn.querySelector(".icon-moon");
    const sunIcon = themeToggleBtn.querySelector(".icon-sun");
    if (moonIcon && sunIcon) {
      moonIcon.classList.toggle("hidden", theme === "dark");
      sunIcon.classList.toggle("hidden", theme !== "dark");
    }

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute("content", theme === "dark" ? "#071224" : "#0b1b33");
    }
  }

  function switchView(viewName, options = {}) {
    const { pushPrev = true, restoreScroll = false } = options;

    if (viewName === "detail" && state.currentView !== "detail") {
      state.lastScrollY = window.scrollY;
    }

    if (viewName !== "detail" && pushPrev) {
      state.previousView = viewName;
    }
    state.currentView = viewName;

    Object.entries(views).forEach(([key, el]) => {
      el.classList.toggle("active", key === viewName);
    });

    const isDetail = viewName === "detail";
    backBtn.classList.toggle("hidden", !isDetail);
    bottomNav.classList.toggle("hidden", isDetail);

    if (!isDetail) {
      headerTitle.textContent = "폴리스 핸드북";
      headerSub.textContent = "신임 경찰관 현장·소내 실무 매뉴얼";
      document.querySelectorAll(".nav-item").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.view === viewName);
      });
    }

    if (viewName === "home") renderHome();
    if (viewName === "search") renderSearch();
    if (viewName === "checklist") renderChecklist();
    if (viewName === "saved") renderSaved();

    if (restoreScroll) {
      requestAnimationFrame(() => window.scrollTo({ top: state.lastScrollY, behavior: "instant" }));
    } else {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }

  // 1. 홈 렌더링
  function renderHome(scrollToSection = false) {
    commonRulesList.innerHTML = COMMON_RULE.items
      .map((rule) => `<li>${escapeHtml(rule)}</li>`)
      .join("");

    categoryGrid.innerHTML = CATEGORIES.map((cat) => {
      const count = ITEMS.filter((item) => item.category === cat.id).length;
      const selected = state.selectedCategory === cat.id ? "selected" : "";
      const iconSvg = CATEGORY_SVGS[cat.id] || cat.icon;
      return `
        <button class="category-card cat-${cat.id} ${selected}" type="button" data-cat="${cat.id}">
          <div class="category-card-top">
            <span class="category-icon-box" aria-hidden="true">${iconSvg}</span>
            <span class="category-count-pill">${count}</span>
          </div>
          <div class="category-title">${escapeHtml(cat.shortName)}</div>
          <div class="category-desc">${escapeHtml(cat.description)}</div>
        </button>
      `;
    }).join("");

    categoryGrid.querySelectorAll(".category-card").forEach((btn) => {
      btn.addEventListener("click", () => {
        const cat = btn.dataset.cat;
        const opening = state.selectedCategory !== cat;
        state.selectedCategory = opening ? cat : "all";
        renderHome(opening);
      });
    });

    if (state.selectedCategory === "all") {
      categoryItemsSection.classList.add("hidden");
      fieldCommonBanner.classList.add("hidden");
      homeManualList.innerHTML = "";
      return;
    }

    const filtered = ITEMS.filter((item) => item.category === state.selectedCategory);
    const catObj = CATEGORIES.find((c) => c.id === state.selectedCategory);

    categoryItemsSection.classList.remove("hidden");
    fieldCommonBanner.classList.toggle("hidden", state.selectedCategory !== "field");
    selectedCategoryTitle.textContent = `${catObj ? catObj.name : ""} (${filtered.length})`;

    homeManualList.innerHTML = renderManualCards(filtered, { hideCategoryPill: true });
    attachManualCardEvents(homeManualList);

    if (scrollToSection) {
      setTimeout(() => {
        categoryItemsSection.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 40);
    }
  }

  function renderManualCards(items, options = {}) {
    const { hideCategoryPill = false } = options;
    if (!items.length) {
      return `<div class="empty-state">표시할 매뉴얼이 없습니다.</div>`;
    }
    return items.map((item) => {
      const isSaved = state.bookmarks.includes(item.id);
      const { num, cleanTitle } = parseTitleNumber(item.title);
      const pillHtml = hideCategoryPill
        ? ""
        : `<span class="manual-cat-pill">${escapeHtml(getCategoryName(item.category))}</span>`;
      const numBadgeHtml = num
        ? `<span class="manual-num-badge">${num}</span>`
        : "";
      return `
        <article class="manual-card" data-id="${item.id}">
          <div class="manual-card-left">
            ${numBadgeHtml}
            <div class="manual-card-body">
              ${pillHtml}
              <h3 class="manual-card-title">${escapeHtml(cleanTitle)}</h3>
              <p class="manual-card-sub">${escapeHtml(item.subtitle)}</p>
            </div>
          </div>
          <div class="manual-card-actions">
            <button class="bookmark-btn ${isSaved ? "active" : ""}" type="button" data-bookmark="${item.id}" aria-label="즐겨찾기">
              ${isSaved ? STAR_SVG_FILLED : STAR_SVG_OUTLINE}
            </button>
            <span class="card-chevron" aria-hidden="true">${CHEVRON_SVG}</span>
          </div>
        </article>
      `;
    }).join("");
  }

  function attachManualCardEvents(container) {
    container.querySelectorAll(".manual-card").forEach((card) => {
      card.addEventListener("click", (e) => {
        if (e.target.closest("[data-bookmark]")) return;
        openDetail(card.dataset.id);
      });
    });

    container.querySelectorAll("[data-bookmark]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        toggleBookmark(btn.dataset.bookmark);
      });
    });
  }

  function toggleBookmark(id) {
    const idx = state.bookmarks.indexOf(id);
    if (idx >= 0) {
      state.bookmarks.splice(idx, 1);
    } else {
      state.bookmarks.push(id);
    }
    saveJson(STORAGE_KEYS.bookmarks, state.bookmarks);

    if (state.currentView === "home") renderHome(false);
    if (state.currentView === "search") renderSearchResults();
    if (state.currentView === "saved") renderSaved();
    if (state.currentView === "detail" && state.selectedItemId === id) {
      const btn = document.getElementById("detailBookmarkBtn");
      if (btn) {
        const isSaved = state.bookmarks.includes(id);
        btn.classList.toggle("active", isSaved);
        btn.innerHTML = isSaved ? STAR_SVG_FILLED : STAR_SVG_OUTLINE;
      }
    }
  }

  // 2. 검색 렌더링
  function renderSearch() {
    quickTagsEl.innerHTML = QUICK_TAGS.map(
      (tag) => `<button class="tag-chip" type="button" data-tag="${escapeHtml(tag)}">#${escapeHtml(tag)}</button>`
    ).join("");

    quickTagsEl.querySelectorAll(".tag-chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        searchInput.value = btn.dataset.tag;
        renderSearchResults();
      });
    });

    renderSearchResults();
  }

  function renderSearchResults() {
    const q = searchInput.value.trim().toLowerCase();
    clearSearchBtn.classList.toggle("hidden", !q);

    const results = !q
      ? ITEMS
      : ITEMS.filter((item) => {
          const haystack = [
            item.title,
            item.subtitle,
            item.summary,
            ...(item.tags || []),
            ...(item.laws || []),
            ...(item.checklist || []).flatMap((c) =>
              typeof c === "string" ? [c] : [c.title, ...(c.items || [])]
            ),
            ...(item.documents || []).flatMap((d) => [d.title, ...(d.items || [])]),
            ...(item.tips || []).flatMap((t) =>
              typeof t === "string" ? [t] : [t.title, ...(t.items || [])]
            )
          ]
            .join(" ")
            .toLowerCase();
          return haystack.includes(q);
        });

    searchResultCount.textContent = q
      ? `"${searchInput.value.trim()}" 검색 결과 ${results.length}건`
      : `전체 매뉴얼 ${results.length}건 (키워드를 입력해 보세요)`;

    searchResultsList.innerHTML = renderManualCards(results);
    attachManualCardEvents(searchResultsList);
  }

  // 3. 체크리스트 렌더링
  function getChecklistGroups(mode) {
    if (mode === "shift") {
      return ITEMS.filter((i) => i.category === "station_before").map((i) => ({
        groupId: i.id,
        title: i.title,
        items: i.checklist
      }));
    }
    if (mode === "field") {
      return [
        {
          groupId: "common-rule",
          title: COMMON_RULE.title || "현장출동시 필수 확인사항",
          items: COMMON_RULE.items
        },
        ...ITEMS.filter((i) => i.category === "field").map((i) => ({
          groupId: i.id,
          title: i.title,
          items: i.checklist
        }))
      ];
    }
    return ITEMS.map((i) => ({
      groupId: i.id,
      title: `[${getCategoryName(i.category)}] ${i.title}`,
      items: i.checklist
    }));
  }

  function renderChecklistRows(groupId, entries, onCount) {
    let idxCounter = 0;
    return (entries || [])
      .map((entry) => {
        if (typeof entry === "string") {
          const checkKey = `${groupId}__${idxCounter++}`;
          const isChecked = !!state.checks[checkKey];
          if (onCount) onCount(isChecked);
          return `
            <label class="check-item ${isChecked ? "checked" : ""}">
              <input type="checkbox" data-check-key="${checkKey}" ${isChecked ? "checked" : ""} />
              <span>${escapeHtml(entry)}</span>
            </label>
          `;
        }
        const subRows = (entry.items || [])
          .map((text) => {
            const checkKey = `${groupId}__${idxCounter++}`;
            const isChecked = !!state.checks[checkKey];
            if (onCount) onCount(isChecked);
            return `
              <label class="check-item ${isChecked ? "checked" : ""}">
                <input type="checkbox" data-check-key="${checkKey}" ${isChecked ? "checked" : ""} />
                <span>${escapeHtml(text)}</span>
              </label>
            `;
          })
          .join("");
        return `
          <div class="checklist-subhead">${escapeHtml(entry.title)}</div>
          ${subRows}
        `;
      })
      .join("");
  }

  function countChecklistItems(entries) {
    return (entries || []).reduce(
      (sum, entry) => sum + (typeof entry === "string" ? 1 : (entry.items || []).length),
      0
    );
  }

  function renderChecklist() {
    document.querySelectorAll("[data-cl-mode]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.clMode === state.checklistMode);
    });

    const groups = getChecklistGroups(state.checklistMode);
    let total = 0;
    let done = 0;

    checklistContainer.innerHTML = groups
      .map((group) => {
        let groupTotal = 0;
        let groupDone = 0;
        const rows = renderChecklistRows(group.groupId, group.items, (isChecked) => {
          total += 1;
          groupTotal += 1;
          if (isChecked) {
            done += 1;
            groupDone += 1;
          }
        });

        const isGroupComplete = groupTotal > 0 && groupDone === groupTotal;
        return `
          <div class="checklist-group">
            <div class="checklist-group-title">
              <div class="group-title-left">
                <span>${escapeHtml(group.title)}</span>
                <span class="group-progress-pill ${isGroupComplete ? "complete" : ""}">${groupDone}/${groupTotal}</span>
              </div>
              ${group.groupId !== "common-rule"
                ? `<button class="text-btn" type="button" data-open-detail="${group.groupId}">상세 →</button>`
                : ""}
            </div>
            ${rows}
          </div>
        `;
      })
      .join("");

    const pct = total ? Math.round((done / total) * 100) : 0;
    checklistProgressLabel.textContent = `완료 ${done} / ${total} (${pct}%)`;
    checklistProgressBar.style.width = `${pct}%`;

    checklistContainer.querySelectorAll("[data-check-key]").forEach((cb) => {
      cb.addEventListener("change", () => {
        const key = cb.dataset.checkKey;
        if (cb.checked) {
          state.checks[key] = true;
        } else {
          delete state.checks[key];
        }
        saveJson(STORAGE_KEYS.checks, state.checks);
        renderChecklist();
      });
    });

    checklistContainer.querySelectorAll("[data-open-detail]").forEach((btn) => {
      btn.addEventListener("click", () => openDetail(btn.dataset.openDetail));
    });
  }

  // 4. 즐겨찾기 & 메모 렌더링
  function renderSaved() {
    const savedItems = ITEMS.filter((item) => state.bookmarks.includes(item.id));
    bookmarkCount.textContent = String(savedItems.length);

    if (!savedItems.length) {
      bookmarkList.innerHTML = `<div class="empty-state">별표를 눌러 자주 보는 매뉴얼을 즐겨찾기에 추가해 보세요.</div>`;
    } else {
      bookmarkList.innerHTML = renderManualCards(savedItems);
      attachManualCardEvents(bookmarkList);
    }

    globalMemoInput.value = state.globalMemo;
  }

  // 5. 상세 뷰 렌더링
  function openDetail(id) {
    const item = ITEMS.find((i) => i.id === id);
    if (!item) return;

    state.selectedItemId = id;
    headerTitle.textContent = getCategoryName(item.category) || "매뉴얼 상세";
    headerSub.textContent = item.title;

    const isSaved = state.bookmarks.includes(item.id);
    const lawsHtml = (item.laws || []).length
      ? `<div class="laws-wrap">${item.laws.map((l) => `<span class="law-pill">⚖️ ${escapeHtml(l)}</span>`).join("")}</div>`
      : "";

    const checklistHtml = renderChecklistRows(item.id, item.checklist || []);

    const documentsHtml = (item.documents || []).length
      ? `
        <div class="detail-section-title">📄 주로 사용하는 서류</div>
        <div class="docs-section">
          ${item.documents
            .map(
              (group) => `
                <div class="doc-group-card">
                  <div class="doc-group-title">${escapeHtml(group.title)}</div>
                  <ul class="doc-group-list">
                    ${group.items.map((line) => `<li>${formatTipText(line)}</li>`).join("")}
                  </ul>
                </div>
              `
            )
            .join("")}
        </div>
      `
      : "";

    const tipsHtml = (item.tips || []).length
      ? `
        <div class="detail-section-title">💡 선배 실무 팁</div>
        <div class="tips-box">
          ${item.tips
            .map((t) => {
              if (typeof t === "string") {
                return `<p class="tip-plain-item">• ${formatTipText(t)}</p>`;
              }
              return `
                <div class="tip-group-card">
                  <div class="tip-group-title">${escapeHtml(t.title)}</div>
                  <ul>${(t.items || []).map((line) => `<li>${formatTipText(line)}</li>`).join("")}</ul>
                </div>
              `;
            })
            .join("")}
        </div>
      `
      : "";

    const itemMemo = state.itemMemos[item.id] || "";

    detailContainer.innerHTML = `
      <div class="detail-card">
        <div class="detail-header">
          <div>
            <span class="manual-cat-pill">${escapeHtml(getCategoryName(item.category))}</span>
            <h2 class="detail-title">${escapeHtml(item.title)}</h2>
          </div>
          <button class="bookmark-btn ${isSaved ? "active" : ""}" type="button" id="detailBookmarkBtn" aria-label="즐겨찾기">
            ${isSaved ? STAR_SVG_FILLED : STAR_SVG_OUTLINE}
          </button>
        </div>

        <p class="detail-summary">${escapeHtml(item.summary)}</p>
        ${lawsHtml}

        <div class="detail-section-title">
          <span>✅ 현장·업무 체크리스트</span>
          <button class="danger-text-btn section-action-right" type="button" id="detailResetChecksBtn">체크 초기화</button>
        </div>
        <div class="detail-checklist-box" id="detailChecklistBox">
          ${checklistHtml}
        </div>

        ${documentsHtml}

        ${tipsHtml}

        <div class="detail-section-title">
          <span>📝 이 항목 내 메모</span>
          <span class="saved-indicator section-action-right" id="itemMemoStatus"></span>
        </div>
        <textarea
          id="itemMemoInput"
          class="memo-textarea"
          rows="4"
          placeholder="우리 지구대/파출소만의 참고사항이나 선배 조언을 메모하세요..."
        >${escapeHtml(itemMemo)}</textarea>
      </div>
    `;

    document.getElementById("detailBookmarkBtn").addEventListener("click", () => {
      toggleBookmark(item.id);
    });

    function bindDetailCheckboxes() {
      detailContainer.querySelectorAll("[data-check-key]").forEach((cb) => {
        cb.addEventListener("change", () => {
          const key = cb.dataset.checkKey;
          if (cb.checked) state.checks[key] = true;
          else delete state.checks[key];
          saveJson(STORAGE_KEYS.checks, state.checks);
          cb.closest(".check-item").classList.toggle("checked", cb.checked);
        });
      });
    }
    bindDetailCheckboxes();

    document.getElementById("detailResetChecksBtn").addEventListener("click", () => {
      const count = countChecklistItems(item.checklist || []);
      for (let idx = 0; idx < count; idx += 1) {
        delete state.checks[`${item.id}__${idx}`];
      }
      saveJson(STORAGE_KEYS.checks, state.checks);
      const box = document.getElementById("detailChecklistBox");
      if (box) {
        box.innerHTML = renderChecklistRows(item.id, item.checklist || []);
        bindDetailCheckboxes();
      }
    });

    const itemMemoInput = document.getElementById("itemMemoInput");
    const itemMemoStatus = document.getElementById("itemMemoStatus");
    itemMemoInput.addEventListener("input", () => {
      state.itemMemos[item.id] = itemMemoInput.value;
      saveJson(STORAGE_KEYS.itemMemos, state.itemMemos);
      itemMemoStatus.textContent = "자동 저장됨";
    });

    switchView("detail", { pushPrev: false });
  }

  // Event Listeners
  bottomNav.querySelectorAll(".nav-item").forEach((btn) => {
    btn.addEventListener("click", () => switchView(btn.dataset.view));
  });

  backBtn.addEventListener("click", () => {
    switchView(state.previousView || "home", { pushPrev: false, restoreScroll: true });
  });

  themeToggleBtn.addEventListener("click", () => {
    applyTheme(state.theme === "dark" ? "light" : "dark");
  });

  document.getElementById("quickSearchBtn").addEventListener("click", () => {
    switchView("search");
    setTimeout(() => searchInput.focus(), 50);
  });

  showAllCategoriesBtn.addEventListener("click", () => {
    state.selectedCategory = "all";
    renderHome(false);
  });

  searchInput.addEventListener("input", renderSearchResults);
  clearSearchBtn.addEventListener("click", () => {
    searchInput.value = "";
    renderSearchResults();
    searchInput.focus();
  });

  document.querySelectorAll("[data-cl-mode]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.checklistMode = btn.dataset.clMode;
      renderChecklist();
    });
  });

  resetChecklistBtn.addEventListener("click", () => {
    const groups = getChecklistGroups(state.checklistMode);
    groups.forEach((g) => {
      const count = countChecklistItems(g.items);
      for (let idx = 0; idx < count; idx += 1) {
        delete state.checks[`${g.groupId}__${idx}`];
      }
    });
    saveJson(STORAGE_KEYS.checks, state.checks);
    renderChecklist();
  });

  globalMemoInput.addEventListener("input", () => {
    state.globalMemo = globalMemoInput.value;
    localStorage.setItem(STORAGE_KEYS.globalMemo, state.globalMemo);
    globalMemoStatus.textContent = "자동 저장됨";
  });

  function updateOnlineStatus() {
    const statusText = offlineBadge.querySelector(".status-text");
    if (navigator.onLine) {
      if (statusText) statusText.textContent = "오프라인 지원";
      offlineBadge.classList.remove("offline");
    } else {
      if (statusText) statusText.textContent = "오프라인 모드";
      offlineBadge.classList.add("offline");
    }
  }

  window.addEventListener("online", updateOnlineStatus);
  window.addEventListener("offline", updateOnlineStatus);

  // Service Worker 등록 (http/https 환경에서 오프라인 캐시)
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  }

  // Init
  applyTheme(state.theme);
  updateOnlineStatus();
  renderHome(false);
})();
