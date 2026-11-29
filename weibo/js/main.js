"use strict";

var KEY = "wb-site-v1";
var AUTHORS = {
  zhou: { name: "海边老周", handle: "hai_zhou", letter: "周", tone: "b", bio: "堤上走走，风大就回家。", loc: "营口 · 鲅鱼圈" },
  breakfast: { name: "营口早餐记", handle: "yk_breakfast", letter: "早", tone: "c", bio: "只记录早饭。", loc: "营口" },
  sunset: { name: "晚霞收集者", handle: "sunset_box", letter: "霞", tone: "d", bio: "天干净的时候会停下来。", loc: "营口" }
};

var state = load();
var view = "home";
var query = "";
var draft = "";
var pendingImage = "";
var openCommentId = null;
var openDeleteId = null;
var openReset = false;
var activeMsg = null;
var focusPostId = null;
var focusComment = false;
var toastTimer = 0;

function defaultState() {
  return {
    me: {
      name: "tiger",
      handle: "tiger",
      bio: "营口。爱拍照，随手记下来。",
      loc: "辽宁 · 营口鲅鱼圈"
    },
    follows: ["zhou", "breakfast"],
    feedTab: "all",
    posts: [
      {
        id: "p-noodle",
        authorId: "breakfast",
        text: "中午煮了碗面，香菜撒多了，但是挺香。\n#一碗面#",
        image: "images/wb-noodles.jpg",
        time: "2026-11-25T12:05:00+08:00",
        likes: 11,
        liked: false,
        reposts: 1,
        reposted: false,
        comments: [
          { id: "c-n1", authorId: "me", text: "看着就饿了。", time: "2026-11-25T12:28:00+08:00" }
        ]
      },
      {
        id: "p-bfast",
        authorId: "breakfast",
        text: "豆浆和油条。这个摊子开了十年，味道没变。\n#早饭#",
        image: "images/wb-breakfast.jpg",
        time: "2026-11-25T07:20:00+08:00",
        likes: 8,
        liked: false,
        reposts: 0,
        reposted: false,
        comments: []
      },
      {
        id: "p-sea",
        authorId: "me",
        text: "早上风很大，海是灰蓝色的。站在堤边看了一会儿，就回去了。\n#鲅鱼圈的风#",
        image: "images/wb-sea.jpg",
        time: "2026-11-25T06:40:00+08:00",
        likes: 18,
        liked: false,
        reposts: 2,
        reposted: false,
        comments: [
          { id: "c-s1", authorId: "zhou", text: "风是真大，我帽子都没戴住。", time: "2026-11-25T07:05:00+08:00" }
        ]
      },
      {
        id: "p-wind",
        authorId: "zhou",
        text: "风把晾着的衣服吹到栏杆上。下去捡的时候，月亮已经出来了。",
        image: "",
        time: "2026-11-24T19:30:00+08:00",
        likes: 4,
        liked: false,
        reposts: 0,
        reposted: false,
        comments: []
      },
      {
        id: "p-sunset",
        authorId: "sunset",
        text: "下班那条路，今天的天干净得过分。\n#今天的晚霞#",
        image: "images/wb-sunset.jpg",
        time: "2026-11-24T16:50:00+08:00",
        likes: 26,
        liked: false,
        reposts: 3,
        reposted: false,
        comments: [
          { id: "c-u1", authorId: "zhou", text: "这条路我认识。", time: "2026-11-24T17:10:00+08:00" },
          { id: "c-u2", authorId: "me", text: "停下来就对了。", time: "2026-11-24T17:22:00+08:00" }
        ]
      },
      {
        id: "p-coffee",
        authorId: "me",
        text: "窗边坐着喝了杯咖啡，外头雾蒙蒙的，港看不太清。",
        image: "images/wb-coffee.jpg",
        time: "2026-11-24T08:15:00+08:00",
        likes: 6,
        liked: false,
        reposts: 0,
        reposted: false,
        comments: [
          { id: "c-c1", authorId: "breakfast", text: "窗口的光很好。", time: "2026-11-24T08:40:00+08:00" }
        ]
      },
      {
        id: "p-beach",
        authorId: "zhou",
        text: "周末海边人不多，沙子是凉的，走了很远。\n#周末海边#",
        image: "images/wb-beach.jpg",
        time: "2026-11-23T10:10:00+08:00",
        likes: 15,
        liked: false,
        reposts: 1,
        reposted: false,
        comments: []
      },
      {
        id: "p-album",
        authorId: "me",
        text: "晚上把这周拍的照片翻了一遍。还是早上那张海最好。",
        image: "",
        time: "2026-11-22T21:05:00+08:00",
        likes: 3,
        liked: false,
        reposts: 0,
        reposted: false,
        comments: []
      }
    ],
    messages: [
      {
        id: "m1",
        with: "zhou",
        unread: 1,
        thread: [
          { from: "zhou", text: "明天风小一点，要不要一起去堤上走走？", time: "2026-11-25T09:12:00+08:00" }
        ]
      },
      {
        id: "m2",
        with: "breakfast",
        unread: 0,
        thread: [
          { from: "breakfast", text: "你说的那家豆浆，我今天也去排了。", time: "2026-11-25T07:40:00+08:00" },
          { from: "me", text: "对，就路口那个。油条要趁热。", time: "2026-11-25T07:52:00+08:00" }
        ]
      }
    ]
  };
}

function load() {
  try {
    var raw = localStorage.getItem(KEY);
    if (!raw) return defaultState();
    var data = JSON.parse(raw);
    if (!data || !Array.isArray(data.posts) || !data.me) return defaultState();
    data.feedTab = data.feedTab === "follow" ? "follow" : "all";
    data.follows = Array.isArray(data.follows) ? data.follows : [];
    data.messages = Array.isArray(data.messages) ? data.messages : [];
    var renamed = false;
    if (data.me.name === "贺经理") { data.me.name = "tiger"; renamed = true; }
    if (data.me.handle === "he_bayuquan") { data.me.handle = "tiger"; renamed = true; }
    if (renamed) {
      try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (err) {}
    }
    return data;
  } catch (err) {
    return defaultState();
  }
}

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch (err) {
    toast("这条没能存下，图片可能太大");
  }
}

function esc(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function safeImg(src) {
  if (!src) return "";
  if (src.indexOf("images/") === 0 && src.indexOf("..") === -1) return src;
  if (src.indexOf("data:image/jpeg") === 0 || src.indexOf("data:image/png") === 0 || src.indexOf("data:image/webp") === 0) return src;
  return "";
}

function authorView(id) {
  if (id === "me") {
    var name = (state.me && state.me.name) || "tiger";
    return {
      name: name,
      handle: (state.me && state.me.handle) || "tiger",
      bio: (state.me && state.me.bio) || "",
      loc: (state.me && state.me.loc) || "",
      letter: (name.slice(0, 1) || "t").toUpperCase(),
      tone: "a"
    };
  }
  return AUTHORS[id] || { name: "用户", handle: "user", bio: "", loc: "", letter: "用", tone: "a" };
}

function relTime(iso) {
  var d = new Date(iso);
  if (isNaN(d.getTime())) return "";
  var diff = (Date.now() - d.getTime()) / 1000;
  var hm = String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
  if (diff < 60) return "刚刚";
  if (diff < 3600) return Math.floor(diff / 60) + "分钟前";
  if (diff < 86400) return Math.floor(diff / 3600) + "小时前";
  var startToday = new Date();
  startToday.setHours(0, 0, 0, 0);
  var startThat = new Date(d);
  startThat.setHours(0, 0, 0, 0);
  var dayDiff = Math.round((startToday - startThat) / 86400000);
  if (dayDiff === 1) return "昨天 " + hm;
  if (dayDiff === 2) return "前天 " + hm;
  return (d.getMonth() + 1) + "月" + d.getDate() + "日 " + hm;
}

function formatText(s) {
  return esc(s).replace(/#([^#\n]{1,24})#/g, function (_, tag) {
    return '<button type="button" class="tag" data-tag="' + tag + '">#' + tag + "#</button>";
  });
}

function sortedPosts() {
  return state.posts.slice().sort(function (a, b) {
    return new Date(b.time) - new Date(a.time);
  });
}

function myCount() {
  return state.posts.filter(function (p) { return p.authorId === "me"; }).length;
}

function hotList() {
  var map = {};
  state.posts.forEach(function (p) {
    var tags = String(p.text || "").match(/#([^#\n]{1,24})#/g) || [];
    var heat = (p.likes || 0) * 3 + ((p.comments && p.comments.length) || 0) * 5 + (p.reposts || 0) * 4 + 10;
    tags.forEach(function (t) {
      var name = t.slice(1, -1);
      map[name] = (map[name] || 0) + heat;
    });
  });
  return Object.keys(map).map(function (name) {
    return { name: name, heat: map[name] };
  }).sort(function (a, b) { return b.heat - a.heat; });
}

function matches(p) {
  if (!query) return true;
  var author = authorView(p.authorId).name;
  var hay = (p.text || "") + " " + author;
  return hay.toLowerCase().indexOf(query.replace(/#/g, "").toLowerCase()) !== -1;
}

function visiblePosts() {
  return sortedPosts().filter(function (p) {
    if (view === "me") return p.authorId === "me" && matches(p);
    if (state.feedTab === "follow") return state.follows.indexOf(p.authorId) !== -1 && matches(p);
    return matches(p);
  });
}

function icon(name) {
  if (name === "repeat") return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7h10l-2.2-2.2M17 17H7l2.2 2.2" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><path d="M17 4.5V8h-3.5M7 19.5V16h3.5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  if (name === "comment") return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 16.5 4.5 19.5c2 .2 3.4-.2 4.6-1 1.6.6 3.3.8 4.9.4 3.6-.9 6-3.8 6-7.2S16.8 5 12.2 5 5 8.2 5 12.2c0 1.6.5 3.1 1.4 4.3Z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>';
  return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19s-7-4.4-7-9a4 4 0 0 1 7-2 4 4 0 0 1 7 2c0 4.6-7 9-7 9Z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>';
}

function countLabel(word, n) {
  return n > 0 ? word + " " + n : word;
}

function htmlQuote(id) {
  var p = null;
  state.posts.forEach(function (item) { if (item.id === id) p = item; });
  if (!p) return '<div class="quote muted">原微博已删除</div>';
  var a = authorView(p.authorId);
  var img = safeImg(p.image);
  return '<div class="quote"><button type="button" class="name" data-author="' + esc(a.name) + '">' + esc(a.name) + '</button><div class="post-text">' + formatText(p.text || "") + "</div>" + (img ? picHtml(img) : "") + "</div>";
}

function picHtml(src) {
  var safe = esc(src);
  return '<button type="button" class="pic-btn" data-img="' + safe + '"><img src="' + safe + '" alt="微博图片"></button>';
}

function htmlComments(p) {
  var comments = p.comments || [];
  if (openCommentId !== p.id && comments.length === 0) return "";
  var list = comments.map(function (c) {
    var a = authorView(c.authorId);
    return '<div class="comment"><span class="avatar sm ' + a.tone + '">' + esc(a.letter) + '</span><div><button type="button" class="name" data-author="' + esc(a.name) + '">' + esc(a.name) + '</button> <span class="time">' + esc(relTime(c.time)) + '</span><p>' + esc(c.text) + "</p></div></div>";
  }).join("");
  var box = openCommentId === p.id
    ? '<form class="comment-box" data-comment-form="' + esc(p.id) + '"><input id="comment-input" maxlength="100" placeholder="写评论" autocomplete="off"><button class="send" type="submit">发送</button></form>'
    : "";
  return '<div class="comments">' + list + box + "</div>";
}

function htmlPost(p) {
  var a = authorView(p.authorId);
  var img = safeImg(p.image);
  var more = "";
  if (p.authorId === "me") {
    more = openDeleteId === p.id
      ? '<button type="button" class="post-more danger" data-confirm-delete="' + esc(p.id) + '">确认删除</button>'
      : '<button type="button" class="post-more" data-delete="' + esc(p.id) + '">删除</button>';
  }
  return '<article class="card post" id="post-' + esc(p.id) + '"><div class="post-top"><span class="avatar ' + a.tone + '">' + esc(a.letter) + '</span><div class="post-main"><div class="post-head"><button type="button" class="name" data-author="' + esc(a.name) + '">' + esc(a.name) + '</button><span class="time">' + esc(relTime(p.time)) + "</span>" + more + '</div><div class="post-text">' + formatText(p.text || "") + "</div>" + (img ? picHtml(img) : "") + (p.quoteId ? htmlQuote(p.quoteId) : "") + '<div class="actions"><button type="button" data-repost="' + esc(p.id) + '"' + (p.reposted ? ' class="is-on"' : "") + ">" + icon("repeat") + countLabel("转发", p.reposts || 0) + '</button><button type="button" data-comment="' + esc(p.id) + '">' + icon("comment") + countLabel("评论", (p.comments || []).length) + '</button><button type="button" data-like="' + esc(p.id) + '"' + (p.liked ? ' class="is-on"' : "") + ">" + icon("heart") + countLabel("赞", p.likes || 0) + "</button></div>" + htmlComments(p) + "</div></div></article>";
}

function htmlComposer() {
  var over = draft.length > 200;
  var preview = pendingImage
    ? '<div class="preview"><img src="' + esc(pendingImage) + '" alt="待发布图片"><button type="button" data-clear-pic aria-label="移除图片">×</button></div>'
    : "";
  return '<div class="card composer"><textarea id="composer-text" maxlength="220" placeholder="有什么新鲜事想告诉大家？">' + esc(draft) + '</textarea><div class="composer-bar"><label class="tool">图片<input id="pic-input" type="file" accept="image/*"></label><span class="char-count' + (over ? " over" : "") + '" id="char-count">' + draft.length + '/200</span><button type="button" class="publish" id="publish-btn" data-publish' + (draft.trim() && !over ? "" : " disabled") + ">发布</button></div>" + preview + '<p class="hint">Ctrl 或 ⌘ + Enter 发布。写在这台浏览器里，刷新还在。</p></div>';
}

function htmlFeed() {
  var posts = visiblePosts();
  if (!posts.length) {
    var msg = query ? "没有找到相关微博" : (state.feedTab === "follow" ? "关注的人还没有发微博" : "还没有微博");
    return '<div class="card empty">' + msg + "</div>";
  }
  return posts.map(htmlPost).join("");
}

function htmlLeft() {
  var me = authorView("me");
  var people = state.follows.map(function (id) {
    var a = authorView(id);
    return '<li><span class="avatar sm ' + a.tone + '">' + esc(a.letter) + '</span><span>' + esc(a.name) + '</span><button type="button" class="linkish" data-follow="' + id + '">取消</button></li>';
  }).join("");
  if (!people) people = '<li class="muted">还没有关注</li>';
  return '<div class="card profile-card"><span class="avatar lg ' + me.tone + '">' + esc(me.letter) + '</span><div class="who"><h2>' + esc(me.name) + '</h2><p class="handle">@' + esc(me.handle) + '</p><p class="bio">' + esc(me.bio) + '</p><p class="loc">' + esc(me.loc) + '</p></div><div class="stats"><button type="button" data-nav="me"><b>' + myCount() + '</b><span>微博</span></button><button type="button" data-feed="follow"><b>' + state.follows.length + '</b><span>关注</span></button><div><b>0</b><span>粉丝</span></div></div><ul class="follow-list">' + people + '</ul></div><p class="side-note">这是本站微博。点赞、评论和你新发的内容，都保存在这台浏览器里。</p>';
}

function htmlHotRows(limit) {
  var list = hotList();
  if (!list.length) return '<div class="empty">还没有热搜</div>';
  return list.slice(0, limit || list.length).map(function (item, i) {
    var cls = i < 3 ? " r" + (i + 1) : "";
    return '<button type="button" class="hot-row" data-tag="' + esc(item.name) + '"><span class="rank' + cls + '">' + (i + 1) + '</span><span class="hot-word">#' + esc(item.name) + '#</span><span class="heat">' + item.heat + "</span></button>";
  }).join("");
}

function htmlRight() {
  if (view === "hot") {
    var latest = sortedPosts().slice(0, 5).map(function (p) {
      var text = String(p.text || "").replace(/\s+/g, " ");
      if (text.length > 28) text = text.slice(0, 28) + "…";
      return '<button type="button" class="mini-row" data-focus="' + esc(p.id) + '"><span class="avatar sm ' + authorView(p.authorId).tone + '">' + esc(authorView(p.authorId).letter) + "</span><span>" + esc(text) + "</span></button>";
    }).join("");
    return '<div class="card panel"><h2>最新微博</h2>' + latest + "</div>";
  }
  var sug = ["zhou", "breakfast", "sunset"].filter(function (id) {
    return state.follows.indexOf(id) === -1;
  });
  var sugHtml = sug.length
    ? sug.map(function (id) {
      var a = authorView(id);
      return '<div class="person"><span class="avatar sm ' + a.tone + '">' + esc(a.letter) + '</span><span class="who-line"><b>' + esc(a.name) + "</b><span>" + esc(a.bio) + '</span></span><button type="button" class="send" data-follow="' + id + '">关注</button></div>';
    }).join("")
    : '<p class="muted">你已经关注了这里的人</p>';
  return '<div class="card panel"><h2>微博热搜</h2>' + htmlHotRows(8) + '</div><div class="card panel" style="margin-top:12px"><h2>推荐关注</h2>' + sugHtml + "</div>";
}

function htmlHome() {
  return htmlComposer() + '<div class="feed-tabs"><button type="button" data-feed="all"' + (state.feedTab === "all" ? ' class="is-active"' : "") + '>推荐</button><button type="button" data-feed="follow"' + (state.feedTab === "follow" ? ' class="is-active"' : "") + '>关注</button></div><div id="feed">' + htmlFeed() + "</div>";
}

function htmlHotPage() {
  return '<div class="card board hot-page"><h2>热门</h2>' + htmlHotRows() + "</div>";
}

function htmlMessages() {
  var list = state.messages.map(function (m) {
    var a = authorView(m.with);
    var last = m.thread[m.thread.length - 1];
    return '<button type="button" class="msg-item' + (activeMsg === m.id ? " is-active" : "") + '" data-open-msg="' + esc(m.id) + '"><span class="avatar sm ' + a.tone + '">' + esc(a.letter) + '</span><span><b>' + esc(a.name) + "</b><p>" + esc(last ? last.text : "") + "</p></span>" + (m.unread ? '<i class="dot"></i>' : "") + "</button>";
  }).join("");
  var msg = null;
  state.messages.forEach(function (item) { if (item.id === activeMsg) msg = item; });
  var thread = '<div class="msg-thread"><div class="empty">选左边一个人，开始聊天</div></div>';
  if (msg) {
    var a = authorView(msg.with);
    var bubbles = msg.thread.map(function (t) {
      var mine = t.from === "me";
      return '<div class="bubble' + (mine ? " me" : "") + '">' + esc(t.text) + "<time>" + esc(relTime(t.time)) + "</time></div>";
    }).join("");
    thread = '<div class="msg-thread"><div class="msg-head"><button type="button" class="msg-back" data-msg-back>返回</button><span class="avatar sm ' + a.tone + '">' + esc(a.letter) + "</span>" + esc(a.name) + '</div><div class="msg-body" id="msg-thread-body">' + bubbles + '</div><form class="msg-form" id="msg-form"><input id="msg-input" maxlength="200" placeholder="写私信" autocomplete="off"><button class="send" type="submit">发送</button></form></div>';
  }
  return '<div class="card msg-layout' + (activeMsg ? " is-open" : "") + '"><div class="msg-list">' + (list || '<div class="empty">没有消息</div>') + "</div>" + thread + "</div>";
}

function htmlMe() {
  var me = authorView("me");
  var posts = sortedPosts().filter(function (p) { return p.authorId === "me"; }).map(htmlPost).join("");
  var resetBtn = openReset
    ? '<button type="button" class="text-btn" data-reset-confirm>确认清空</button> <button type="button" class="text-btn" data-reset-cancel>取消</button>'
    : '<button type="button" class="text-btn" data-reset>清空本机记录</button>';
  return '<article class="card profile-hero"><div class="banner"></div><div class="profile-body"><span class="avatar lg">' + esc(me.letter) + '</span><div class="profile-id"><h1>' + esc(me.name) + '</h1><p class="handle">@' + esc(me.handle) + '</p><p class="bio">' + esc(me.bio) + '</p><p class="loc">' + esc(me.loc) + '</p></div><div class="stats"><div><b>' + myCount() + '</b><span>微博</span></div><div><b>' + state.follows.length + '</b><span>关注</span></div><div><b>0</b><span>粉丝</span></div></div><form class="edit" id="profile-form"><input id="edit-name" maxlength="12" value="' + esc(me.name) + '" aria-label="名字"><input id="edit-loc" maxlength="20" value="' + esc(me.loc) + '" aria-label="所在地"><textarea id="edit-bio" maxlength="60" aria-label="简介">' + esc(me.bio) + '</textarea><div class="edit-actions"><button class="save" type="submit">保存资料</button>' + resetBtn + "</div></form></div></article>" + (posts || '<div class="card empty">你还没有发微博</div>') + '<p class="side-note">粉丝按本站计算，新账号是 0。这里不是产品页。</p>';
}

function captureDraft() {
  var el = document.getElementById("composer-text");
  if (el) draft = el.value;
}

function syncNav() {
  document.querySelectorAll("[data-nav]").forEach(function (el) {
    el.classList.toggle("is-active", el.getAttribute("data-nav") === view);
  });
  var n = state.messages.reduce(function (sum, m) { return sum + (m.unread || 0); }, 0);
  document.querySelectorAll(".msg-badge").forEach(function (el) {
    el.hidden = n === 0;
    el.textContent = n > 99 ? "99+" : String(n);
  });
  var titles = { home: "首页", hot: "热门", messages: "消息", me: "我的" };
  document.title = (titles[view] || "首页") + " - 微博";
}

function render() {
  captureDraft();
  if (view === "messages" && !activeMsg && window.matchMedia("(min-width: 861px)").matches && state.messages.length) {
    activeMsg = state.messages[0].id;
    if (state.messages[0].unread) {
      state.messages[0].unread = 0;
      save();
    }
  }
  var y = window.scrollY;
  var main = htmlHome();
  if (view === "hot") main = htmlHotPage();
  if (view === "messages") main = htmlMessages();
  if (view === "me") main = htmlMe();
  document.getElementById("col-left").innerHTML = htmlLeft();
  document.getElementById("col-main").innerHTML = main;
  document.getElementById("col-right").innerHTML = htmlRight();
  syncNav();
  window.scrollTo(0, y);
  var box = document.getElementById("comment-input");
  if (box && focusComment) {
    box.focus();
    focusComment = false;
  }
  var thread = document.getElementById("msg-thread-body");
  if (thread) thread.scrollTop = thread.scrollHeight;
  if (focusPostId) {
    var post = document.getElementById("post-" + focusPostId);
    if (post) post.scrollIntoView({ block: "center" });
    focusPostId = null;
  }
}

function toast(text) {
  var el = document.getElementById("toast");
  el.textContent = text;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () { el.classList.remove("show"); }, 1800);
}

function go(next) {
  view = next;
  if (location.hash === "#" + next) render();
  else location.hash = next;
}

function findPost(id) {
  for (var i = 0; i < state.posts.length; i++) {
    if (state.posts[i].id === id) return state.posts[i];
  }
  return null;
}

function publish() {
  captureDraft();
  var text = draft.trim();
  if (!text) { toast("写点什么再发布"); return; }
  if (text.length > 200) { toast("最多 200 字"); return; }
  state.posts.unshift({
    id: "p" + Date.now(),
    authorId: "me",
    text: text,
    image: safeImg(pendingImage),
    time: new Date().toISOString(),
    likes: 0,
    liked: false,
    reposts: 0,
    reposted: false,
    comments: []
  });
  draft = "";
  pendingImage = "";
  state.feedTab = "all";
  query = "";
  var search = document.getElementById("search-input");
  if (search) search.value = "";
  save();
  go("home");
  toast("已发布");
}

function fileToJpeg(file) {
  return new Promise(function (resolve, reject) {
    if (!file || !file.type || file.type.indexOf("image/") !== 0) { reject(new Error("type")); return; }
    var img = new Image();
    var url = URL.createObjectURL(file);
    img.onload = function () {
      var max = 1280;
      var w = img.width;
      var h = img.height;
      if (w > max) { h = Math.round(h * max / w); w = max; }
      var canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      canvas.getContext("2d").drawImage(img, 0, 0, w, h);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", 0.72));
    };
    img.onerror = function () {
      URL.revokeObjectURL(url);
      reject(new Error("load"));
    };
    img.src = url;
  });
}

function currentView() {
  var h = (location.hash || "#home").replace("#", "");
  if (h === "hot" || h === "messages" || h === "me" || h === "home") return h;
  return "home";
}

document.body.addEventListener("click", function (e) {
  var nav = e.target.closest("[data-nav]");
  if (nav) {
    if (nav.tagName === "A") e.preventDefault();
    go(nav.getAttribute("data-nav"));
    return;
  }
  var feed = e.target.closest("[data-feed]");
  if (feed) {
    state.feedTab = feed.getAttribute("data-feed") === "follow" ? "follow" : "all";
    save();
    go("home");
    return;
  }
  var tag = e.target.closest("[data-tag]");
  if (tag) {
    query = tag.getAttribute("data-tag") || "";
    var input = document.getElementById("search-input");
    if (input) input.value = query;
    state.feedTab = "all";
    go("home");
    return;
  }
  var author = e.target.closest("[data-author]");
  if (author) {
    query = author.getAttribute("data-author") || "";
    var search = document.getElementById("search-input");
    if (search) search.value = query;
    state.feedTab = "all";
    go("home");
    return;
  }
  var like = e.target.closest("[data-like]");
  if (like) {
    var post = findPost(like.getAttribute("data-like"));
    if (!post) return;
    post.liked = !post.liked;
    post.likes = Math.max(0, (post.likes || 0) + (post.liked ? 1 : -1));
    save();
    render();
    return;
  }
  var repost = e.target.closest("[data-repost]");
  if (repost) {
    var origin = findPost(repost.getAttribute("data-repost"));
    if (!origin) return;
    if (origin.reposted) { toast("已经转发过了"); return; }
    origin.reposted = true;
    origin.reposts = (origin.reposts || 0) + 1;
    state.posts.unshift({
      id: "p" + Date.now(),
      authorId: "me",
      text: "转发微博",
      image: "",
      quoteId: origin.id,
      time: new Date().toISOString(),
      likes: 0,
      liked: false,
      reposts: 0,
      reposted: false,
      comments: []
    });
    save();
    go("home");
    toast("已转发");
    return;
  }
  var comment = e.target.closest("[data-comment]");
  if (comment) {
    var id = comment.getAttribute("data-comment");
    openCommentId = openCommentId === id ? null : id;
    focusComment = openCommentId === id;
    render();
    return;
  }
  var follow = e.target.closest("[data-follow]");
  if (follow) {
    var fid = follow.getAttribute("data-follow");
    if (!AUTHORS[fid]) return;
    var idx = state.follows.indexOf(fid);
    if (idx >= 0) {
      state.follows.splice(idx, 1);
      toast("已取消关注");
    } else {
      state.follows.push(fid);
      toast("已关注");
    }
    save();
    render();
    return;
  }
  var del = e.target.closest("[data-delete]");
  if (del) {
    openDeleteId = del.getAttribute("data-delete");
    render();
    return;
  }
  var confirmDel = e.target.closest("[data-confirm-delete]");
  if (confirmDel) {
    var did = confirmDel.getAttribute("data-confirm-delete");
    state.posts = state.posts.filter(function (p) { return p.id !== did; });
    openDeleteId = null;
    save();
    render();
    toast("已删除");
    return;
  }
  if (e.target.closest("[data-publish]")) { publish(); return; }
  if (e.target.closest("[data-clear-pic]")) {
    pendingImage = "";
    render();
    return;
  }
  var openMsg = e.target.closest("[data-open-msg]");
  if (openMsg) {
    activeMsg = openMsg.getAttribute("data-open-msg");
    state.messages.forEach(function (m) { if (m.id === activeMsg) m.unread = 0; });
    save();
    render();
    return;
  }
  if (e.target.closest("[data-msg-back]")) {
    activeMsg = null;
    render();
    return;
  }
  var focus = e.target.closest("[data-focus]");
  if (focus) {
    query = "";
    var searchBox = document.getElementById("search-input");
    if (searchBox) searchBox.value = "";
    state.feedTab = "all";
    focusPostId = focus.getAttribute("data-focus");
    go("home");
    return;
  }
  if (e.target.closest("[data-reset]")) { openReset = true; render(); return; }
  if (e.target.closest("[data-reset-cancel]")) { openReset = false; render(); return; }
  if (e.target.closest("[data-reset-confirm]")) {
    state = defaultState();
    draft = "";
    pendingImage = "";
    query = "";
    openReset = false;
    openCommentId = null;
    activeMsg = null;
    var searchBox2 = document.getElementById("search-input");
    if (searchBox2) searchBox2.value = "";
    save();
    go("home");
    toast("已恢复初始内容");
  }
});

document.body.addEventListener("submit", function (e) {
  var commentForm = e.target.closest("[data-comment-form]");
  if (commentForm) {
    e.preventDefault();
    var post = findPost(commentForm.getAttribute("data-comment-form"));
    var input = document.getElementById("comment-input");
    var text = input ? input.value.trim() : "";
    if (!post || !text) { toast("写点什么再评论"); return; }
    post.comments = post.comments || [];
    post.comments.push({ id: "c" + Date.now(), authorId: "me", text: text.slice(0, 100), time: new Date().toISOString() });
    save();
    focusComment = true;
    render();
    toast("已评论");
    return;
  }
  if (e.target.id === "msg-form") {
    e.preventDefault();
    var msgInput = document.getElementById("msg-input");
    var msgText = msgInput ? msgInput.value.trim() : "";
    var thread = null;
    state.messages.forEach(function (m) { if (m.id === activeMsg) thread = m; });
    if (!thread || !msgText) { toast("写点什么再发送"); return; }
    thread.thread.push({ from: "me", text: msgText.slice(0, 200), time: new Date().toISOString() });
    save();
    render();
    toast("已发送");
    return;
  }
  if (e.target.id === "profile-form") {
    e.preventDefault();
    var name = document.getElementById("edit-name").value.trim() || "tiger";
    state.me.name = name.slice(0, 12);
    state.me.loc = document.getElementById("edit-loc").value.trim().slice(0, 20);
    state.me.bio = document.getElementById("edit-bio").value.trim().slice(0, 60);
    save();
    render();
    toast("资料已保存");
    return;
  }
  if (e.target.id === "search-form") {
    e.preventDefault();
    query = document.getElementById("search-input").value.trim();
    state.feedTab = "all";
    go("home");
  }
});

document.body.addEventListener("input", function (e) {
  if (e.target.id === "composer-text") {
    draft = e.target.value;
    var count = document.getElementById("char-count");
    var btn = document.getElementById("publish-btn");
    if (count) {
      count.textContent = draft.length + "/200";
      count.classList.toggle("over", draft.length > 200);
    }
    if (btn) btn.disabled = draft.trim().length === 0 || draft.length > 200;
  }
  if (e.target.id === "search-input") {
    query = e.target.value.trim();
    var feed = document.getElementById("feed");
    if (feed && view === "home") feed.innerHTML = htmlFeed();
  }
});

document.body.addEventListener("change", function (e) {
  if (e.target.id !== "pic-input") return;
  var file = e.target.files && e.target.files[0];
  e.target.value = "";
  if (!file) return;
  fileToJpeg(file).then(function (data) {
    if (data.length > 900000) { toast("图片太大，换一张小一点的"); return; }
    pendingImage = data;
    render();
  }).catch(function () {
    toast("这张图片打不开");
  });
});

document.body.addEventListener("keydown", function (e) {
  if ((e.metaKey || e.ctrlKey) && e.key === "Enter" && e.target.id === "composer-text") {
    e.preventDefault();
    publish();
  }
  if (e.key === "Escape") {
    document.getElementById("lightbox").hidden = true;
  }
});

document.getElementById("lightbox").addEventListener("click", function (e) {
  if (e.target.id === "lightbox" || e.target.id === "lightbox-close") {
    e.currentTarget.hidden = true;
  }
});

document.body.addEventListener("click", function (e) {
  var pic = e.target.closest("[data-img]");
  if (!pic) return;
  var src = safeImg(pic.getAttribute("data-img"));
  if (!src) return;
  var box = document.getElementById("lightbox");
  box.querySelector("img").src = src;
  box.hidden = false;
});

window.addEventListener("hashchange", function () {
  view = currentView();
  render();
});

view = currentView();
if (!location.hash) history.replaceState(null, "", "#home");
render();
