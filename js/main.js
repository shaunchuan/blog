/* ============================================================
   lin.dev 站点脚本：主题 / 导航 / 渲染 / 筛选 / 入场动画
   ============================================================ */

(function () {
  "use strict";

  /* ---------- 主题 ---------- */
  var root = document.documentElement;
  var themeToggle = document.getElementById("themeToggle");

  function applyTheme(theme, persist) {
    root.dataset.theme = theme;
    if (themeToggle) {
      var isDark = theme === "dark";
      themeToggle.textContent = isDark ? "亮" : "暗";
      themeToggle.setAttribute("aria-label", isDark ? "切换到浅色主题" : "切换到深色主题");
    }
    if (persist) {
      try {
        localStorage.setItem("theme", theme);
      } catch (e) {
        /* 隐私模式下忽略 */
      }
    }
  }

  var storedTheme = null;
  try {
    storedTheme = localStorage.getItem("theme");
  } catch (e) {
    /* ignore */
  }
  var initialTheme =
    storedTheme ||
    (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  applyTheme(initialTheme, false);

  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      applyTheme(root.dataset.theme === "dark" ? "light" : "dark", true);
    });
  }

  /* ---------- 移动端导航 ---------- */
  var navToggle = document.getElementById("navToggle");
  var siteNav = document.getElementById("siteNav");

  function closeNav() {
    if (!siteNav) return;
    siteNav.classList.remove("open");
    if (navToggle) {
      navToggle.textContent = "菜单";
      navToggle.setAttribute("aria-expanded", "false");
    }
  }

  if (navToggle && siteNav) {
    navToggle.addEventListener("click", function () {
      var open = siteNav.classList.toggle("open");
      navToggle.textContent = open ? "关闭" : "菜单";
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    siteNav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeNav);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeNav();
    });
  }

  /* ---------- 当前页高亮 ---------- */
  var pageName = (location.pathname.split("/").pop() || "index.html").toLowerCase();
  var navMap = {
    "index.html": 0,
    "projects.html": 1,
    "blog.html": 2,
    "post.html": 2,
    "about.html": 3
  };
  var activeIndex = navMap[pageName];
  if (typeof activeIndex === "number" && siteNav) {
    var links = siteNav.querySelectorAll(".nav-link");
    if (links[activeIndex]) links[activeIndex].classList.add("active");
  }

  /* ---------- 项目渲染与筛选 ---------- */
  var projectGrid = document.getElementById("projectGrid");
  var emptyState = document.getElementById("projectEmpty");

  var STATUS_META = {
    developing: { chip: "chip-accent", dot: "dot-accent" },
    shipped: { chip: "chip-ok", dot: "dot-ok" },
    maintaining: { chip: "chip-ok", dot: "dot-ok" },
    planned: { chip: "chip-muted", dot: "dot-muted" }
  };

  function projectCard(p) {
    var meta = STATUS_META[p.status] || STATUS_META.planned;
    var cover =
      '<div class="project-cover hidden"><img src="./assets/projects/' +
      p.slug +
      '.png" alt="' +
      p.name +
      ' 截图" loading="lazy" onload="this.parentNode.classList.remove(\'hidden\')"></div>';
    var links = "";
    if (p.demo && /^https?:/i.test(p.demo)) {
      links +=
        '<a class="btn btn-sm btn-primary" href="' +
        p.demo +
        '" target="_blank" rel="noopener">在线演示 <span aria-hidden="true">→</span></a>';
    }
    if (p.repo && /^https?:/i.test(p.repo)) {
      links +=
        '<a class="btn btn-sm btn-ghost" href="' + p.repo + '" target="_blank" rel="noopener">源代码</a>';
    }
    if (!links) {
      links = '<span class="project-note mono">源码暂未公开</span>';
    }
    return (
      '<article class="project-card reveal" data-status="' +
      p.status +
      '" id="' +
      p.slug +
      '">' +
      cover +
      '<div class="project-plate mono"><span><b>' +
      p.path +
      '</b><span class="slash">/</span></span>' +
      '<span class="chip ' +
      meta.chip +
      '"><span class="dot ' +
      meta.dot +
      '"></span>' +
      p.statusText +
      "</span></div>" +
      '<h3 class="project-name">' +
      p.name +
      "</h3>" +
      '<p class="project-desc">' +
      p.desc +
      "</p>" +
      '<div class="project-progress mono"><span>' +
      p.version +
      '</span><span class="bar"><span class="bar-fill" style="--pct: ' +
      p.progress +
      '%"></span></span><span>' +
      p.progress +
      "%</span></div>" +
      '<ul class="tag-list">' +
      p.tech
        .map(function (t) {
          return '<li class="tag">' + t + "</li>";
        })
        .join("") +
      "</ul>" +
      '<div class="project-links">' +
      links +
      "</div>" +
      "</article>"
    );
  }

  if (projectGrid && window.PROJECTS) {
    projectGrid.innerHTML = window.PROJECTS.map(projectCard).join("");

    var chips = document.querySelectorAll(".filter-chip");
    chips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        chips.forEach(function (c) {
          c.classList.toggle("active", c === chip);
        });
        var filter = chip.dataset.filter || "all";
        var shown = 0;
        projectGrid.querySelectorAll(".project-card").forEach(function (card) {
          var show = filter === "all" || card.dataset.status === filter;
          card.classList.toggle("hidden", !show);
          if (show) shown += 1;
        });
        if (emptyState) emptyState.classList.toggle("hidden", shown > 0);
      });
    });
  }

  /* ---------- 开发阶段时间线 ---------- */
  var stageWrap = document.getElementById("stageWrap");
  if (stageWrap && window.PROJECTS) {
    var stageProject = window.PROJECTS.find(function (p) {
      return p.stages && p.stages.length;
    });
    if (stageProject) {
      var stageMeta = {
        done: { cls: "done", label: "已完成" },
        doing: { cls: "doing", label: "进行中" },
        planned: { cls: "planned", label: "规划中" }
      };
      var stageHtml =
        '<div class="stage-head"><p class="eyebrow">' +
        stageProject.path +
        " · stages</p><h3 class=\"stage-title\">" +
        stageProject.name +
        " · 开发阶段</h3></div><ol class=\"stage-list\">";
      stageHtml += stageProject.stages
        .map(function (s) {
          var m = stageMeta[s.status] || stageMeta.planned;
          return (
            '<li class="stage-item ' +
            m.cls +
            '"><span class="stage-dot" aria-hidden="true"></span><div class="stage-body">' +
            '<p class="stage-label">' +
            s.label +
            '</p><p class="stage-meta mono">' +
            s.date +
            " · " +
            m.label +
            '</p><p class="stage-desc">' +
            s.desc +
            "</p></div></li>"
          );
        })
        .join("");
      stageHtml += "</ol>";
      stageWrap.innerHTML = stageHtml;
    }
  }

  /* ---------- 日志列表渲染 ---------- */
  var postList = document.getElementById("postList");

  function postRow(p) {
    return (
      '<li class="post-row reveal" data-tags="' +
      p.tags.join(",") +
      '">' +
      '<a class="post-row-link" href="./post.html?id=' +
      p.slug +
      '">' +
      '<span class="post-no mono">LOG #' +
      p.no +
      "</span>" +
      '<span class="post-date mono">' +
      p.dateLabel +
      "</span>" +
      '<span class="post-main"><span class="post-title">' +
      p.title +
      '</span><span class="post-excerpt">' +
      p.excerpt +
      "</span></span>" +
      '<span class="post-tags mono">' +
      p.tags.join(" · ") +
      '</span><span class="post-arrow" aria-hidden="true">→</span>' +
      "</a>" +
      "</li>"
    );
  }

  if (postList && window.POSTS) {
    postList.innerHTML = window.POSTS.map(postRow).join("");

    // 标签筛选
    var tagFilter = document.getElementById("tagFilter");
    var postEmpty = document.getElementById("postEmpty");
    if (tagFilter) {
      var allTags = [];
      window.POSTS.forEach(function (p) {
        p.tags.forEach(function (t) {
          if (allTags.indexOf(t) === -1) allTags.push(t);
        });
      });

      var chipsHtml =
        '<button class="filter-chip active" type="button" data-tag="all">全部 <span class="mono">' +
        window.POSTS.length +
        "</span></button>";
      chipsHtml += allTags
        .map(function (t) {
          return '<button class="filter-chip" type="button" data-tag="' + t + '">' + t + "</button>";
        })
        .join("");
      tagFilter.innerHTML = chipsHtml;

      tagFilter.querySelectorAll(".filter-chip").forEach(function (chip) {
        chip.addEventListener("click", function () {
          tagFilter.querySelectorAll(".filter-chip").forEach(function (c) {
            c.classList.toggle("active", c === chip);
          });
          var tag = chip.dataset.tag;
          var shown = 0;
          postList.querySelectorAll(".post-row").forEach(function (row) {
            var match = tag === "all" || row.dataset.tags.indexOf(tag) !== -1;
            row.classList.toggle("hidden", !match);
            if (match) shown += 1;
          });
          if (postEmpty) postEmpty.classList.toggle("hidden", shown > 0);
        });
      });
    }
  }

  /* ---------- 文章页渲染 ---------- */
  var postWrap = document.getElementById("postWrap");
  if (postWrap) {
    var postId = new URLSearchParams(location.search).get("id");
    var posts = window.POSTS || [];
    var post = posts.find(function (p) {
      return p.slug === postId;
    });

    if (!post) {
      postWrap.innerHTML =
        '<article class="post-article">' +
        '<p class="eyebrow">404</p>' +
        "<h1>没找到这篇日志</h1>" +
        '<p class="sub" style="color: var(--ink-2)">链接可能已经失效，或者日志还没有写出来。</p>' +
        '<p><a class="btn btn-primary" href="./blog.html">返回日志 <span aria-hidden="true">→</span></a></p>' +
        "</article>";
      document.title = "日志不存在 · 黎忠顺";
    } else {
      document.title = post.title + " · 黎忠顺";

      var eyebrow = document.getElementById("postEyebrow");
      if (eyebrow) {
        eyebrow.textContent = "LOG #" + post.no + " · " + post.dateLabel + " · " + post.minutes + " 分钟读完";
      }
      var title = document.getElementById("postTitle");
      if (title) title.textContent = post.title;
      var metaTags = document.getElementById("postTags");
      if (metaTags) metaTags.textContent = post.tags.join(" / ");
      var body = document.getElementById("postBody");
      if (body) {
        body.innerHTML = window.Markdown ? window.Markdown.render(post.body) : post.body;
      }

      var index = posts.indexOf(post);
      var prev = posts[index - 1];
      var next = posts[index + 1];
      var prevLink = document.getElementById("prevPost");
      var nextLink = document.getElementById("nextPost");
      if (prev && prevLink) {
        prevLink.setAttribute("href", "./post.html?id=" + prev.slug);
        prevLink.querySelector(".post-nav-title").textContent = prev.title;
      } else if (prevLink) {
        prevLink.remove();
      }
      if (next && nextLink) {
        nextLink.setAttribute("href", "./post.html?id=" + next.slug);
        nextLink.querySelector(".post-nav-title").textContent = next.title;
      } else if (nextLink) {
        nextLink.remove();
      }
      if (postNavEmpty()) {
        var postNav = document.getElementById("postNav");
        if (postNav) postNav.remove();
      }
    }
  }

  function postNavEmpty() {
    var nav = document.getElementById("postNav");
    if (!nav) return true;
    return nav.querySelectorAll(".post-nav-link").length === 0;
  }

  /* ---------- 个人头像自动加载 ----------
     把照片放到 assets/avatar.jpg 就会自动显示，没有照片时保留占位框 */
  var avatarSlot = document.getElementById("avatarSlot");
  if (avatarSlot) {
    var avatarImg = new Image();
    avatarImg.onload = function () {
      avatarSlot.classList.add("has-avatar");
      avatarSlot.innerHTML = "";
      avatarImg.alt = "个人头像";
      avatarSlot.appendChild(avatarImg);
    };
    avatarImg.src = "./assets/avatar.jpg";
  }

  /* ---------- 入场动画 ---------- */
  function initReveal() {
    var targets = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      targets.forEach(function (el) {
        el.classList.add("is-in");
      });
      return;
    }
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    targets.forEach(function (el) {
      var rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight && rect.bottom > 0) {
        // 首屏元素直接显示，避免闪一下
        el.classList.add("is-in");
      } else {
        io.observe(el);
      }
    });
  }

  initReveal();
})();
