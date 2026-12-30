// Favicon cho mọi trang (đường dẫn tương đối để chạy trên project site)
(function () {
  const favicon = document.createElement('link');
  favicon.rel = 'icon';
  favicon.href = '/assets/bee.png';
  document.head.appendChild(favicon);
})();

// Tạo phần tử và gán chữ bằng textContent để tránh XSS
function el(tag, text, cls) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (cls) node.className = cls;
  return node;
}
const formatDate = d => d.split('-').reverse().join('/'); // YYYY-MM-DD -> DD/MM/YYYY

async function load(url) {
  const res = await fetch(url, { cache: 'no-cache' });
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  return res;
}

// Bỏ dấu để gõ "mat khau" vẫn tìm được "Mật khẩu"
const norm = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase();

function searchBox(label, onInput) {
  const input = el('input', '', 'search');
  input.type = 'search';
  input.placeholder = label;
  input.setAttribute('aria-label', label);
  input.oninput = () => onInput(norm(input.value.trim()));
  return input;
}

// Bấm để chọn, bấm lại để bỏ; không chọn gì ('') thì hiện tất cả
function chips(values, onPick) {
  const row = el('div', '', 'chips');
  for (const value of values) {
    const btn = el('button', value);
    btn.type = 'button';
    btn.setAttribute('aria-pressed', 'false');
    btn.onclick = () => {
      const selected = btn.getAttribute('aria-pressed') === 'true';
      press(row, selected ? null : btn);
      onPick(selected ? '' : value.toLowerCase());
    };
    row.append(btn);
  }
  return row;
}
const press = (row, active) => row.querySelectorAll('button')
  .forEach(b => b.setAttribute('aria-pressed', String(b === active)));

async function showList(box) {
  const { list, type } = box.dataset;
  const items = await (await load(list)).json();
  items.sort((a, b) => b.date.localeCompare(a.date)); // mới nhất lên đầu
  box.textContent = '';
  const cards = items.map(p => {
    const card = el('a', '', 'card');
    card.href = `post.html?type=${type}&slug=${encodeURIComponent(p.slug)}`;
    const time = el('time', formatDate(p.date));
    time.dateTime = p.date;
    card.append(el('h2', p.title), time);
    const tag = [p.platform, p.difficulty].filter(Boolean).join(' · ');
    if (tag) card.append(el('span', tag, `badge ${(p.difficulty || '').toLowerCase()}`));
    card.append(el('p', p.excerpt));
    box.append(card);
    const key = norm([p.title, p.excerpt, p.platform, p.difficulty].filter(Boolean).join(' '));
    return { p, card, key };
  });

  const state = { q: '', platform: '', level: '' };
  const empty = el('p', 'Không có bài phù hợp.');
  const apply = () => {
    let shown = 0;
    for (const { p, card, key } of cards) {
      const ok = key.includes(state.q)
        && (!state.platform || (p.platform || '').toLowerCase() === state.platform)
        && (!state.level || (p.difficulty || '').toLowerCase() === state.level);
      card.hidden = !ok;
      if (ok) shown++;
    }
    empty.hidden = shown > 0;
  };

  const bar = el('div', '', 'filters');
  bar.append(searchBox('Tìm kiếm…', q => { state.q = q; apply(); }));
  if (type === 'writeup') {
    const platforms = [...new Set(['Hackthebox', 'Portswigger','Offsec', ...items.map(p => p.platform).filter(Boolean)])];
    const levels = chips(['Easy', 'Medium', 'Hard', 'Insane'], v => { state.level = v; apply(); });
    levels.hidden = true;
    bar.append(chips(platforms, v => {
      state.platform = v;
      state.level = '';
      press(levels, null);
      levels.hidden = v !== 'hackthebox'; // mức độ chỉ dành cho Hackthebox
      apply();
    }), levels);
  }
  box.before(bar);
  box.after(empty);
  apply();
}

// Cheatsheet: "## " là mục lớn (Tool, OS...), "### " là từng ghi chú
async function showSheet(box) {
  const body = await markdown(box.dataset.sheet);
  const intro = el('div'), sections = [];
  let section, item;
  for (const node of [...body.childNodes]) {
    if (node.nodeName === 'H2') {
      section = { name: node.textContent, node: el('section'), items: [] };
      section.node.append(node);
      sections.push(section);
      item = null;
    } else if (!section) {
      intro.append(node);
    } else {
      if (node.nodeName === 'H3' || (!item && node.textContent.trim())) {
        item = el('div');
        section.items.push(item);
        section.node.append(item);
      }
      (item || section.node).append(node);
    }
  }
  for (const s of sections)
    s.keys = s.items.map(i => norm(`${s.name} ${i.textContent.replaceAll('Sao chép', '')}`));

  let query = '', picked = '';
  const empty = el('p', 'Không tìm thấy ghi chú nào.');
  const apply = () => {
    let total = 0;
    for (const s of sections) {
      let shown = 0;
      s.items.forEach((i, n) => {
        i.hidden = !s.keys[n].includes(query);
        if (!i.hidden) shown++;
      });
      s.node.hidden = !shown || (picked && s.name.toLowerCase() !== picked);
      if (!s.node.hidden) total += shown;
    }
    empty.hidden = total > 0;
  };
  const bar = el('div', '', 'filters');
  bar.append(searchBox('Tìm lệnh, công cụ…', q => { query = q; apply(); }),
    chips(sections.map(s => s.name), v => { picked = v; apply(); }));
  box.replaceChildren(intro, bar, ...sections.map(s => s.node), empty);
  apply();
}

// Render Markdown, thêm nút sao chép cho mỗi khối lệnh
async function markdown(path) {
  const body = el('div');
  body.innerHTML = DOMPurify.sanitize(marked.parse(await (await load(path)).text()));
  for (const pre of body.querySelectorAll('pre')) {
    const code = pre.textContent;
    const btn = el('button', 'Sao chép', 'copy');
    btn.type = 'button';
    btn.onclick = () => navigator.clipboard.writeText(code)
      .then(() => { btn.textContent = 'Đã sao chép'; })
      .catch(() => { btn.textContent = 'Không sao chép được'; });
    pre.before(btn);
  }
  return body;
}

// Mục lục bên trái: đánh dấu mục đang đọc, mục đã qua và % tiến độ
function buildToc(article) {
  const heads = [...article.querySelectorAll('h2, h3')];
  if (!heads.length) return;
  const toc = el('details', '', 'toc');
  const wide = matchMedia('(min-width: 1160px)');
  toc.open = wide.matches;
  const percent = el('span');
  // const summary = el('summary', 'Mục lục · ');
  const summary = el('summary');
  // summary.append(percent);
  const bar = el('progress');
  bar.max = 100;
  bar.setAttribute('aria-label', 'Tiến độ đọc');
  const links = heads.map((h, i) => {
    h.id = `muc-${i + 1}`;
    const a = el('a', h.textContent, h.tagName === 'H3' ? 'sub' : '');
    a.href = `#${h.id}`;
    a.onclick = () => { if (!wide.matches) toc.open = false; };
    return a;
  });
  const menu = el('nav');
  menu.setAttribute('aria-label', 'Mục lục');
  menu.append(...links);
  // toc.append(summary, bar, menu);
  toc.append(summary, menu);

  const layout = el('div', '', 'reader');
  article.before(layout);
  const column = el('div', '', 'toc-col');
  column.append(toc);
  layout.append(column, article);

  const update = () => {
    const rect = article.getBoundingClientRect();
    const total = rect.height - innerHeight;
    const done = total > 0 ? Math.min(1, Math.max(0, -rect.top / total)) : 1;
    // bar.value = Math.round(done * 100);
    // percent.textContent = `${bar.value}%`;
    let current = 0;
    heads.forEach((h, i) => { if (h.getBoundingClientRect().top <= 140) current = i; });
    if (total > 0 && done === 1) current = heads.length - 1;
    links.forEach((a, i) => {
      a.classList.toggle('done', i < current);
      if (i === current) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    });
  };
  addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  new ResizeObserver(update).observe(article); // ảnh tải xong làm đổi chiều cao
  update();
  // Mở link có sẵn #muc-n thì cuộn tới đúng chỗ
  if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
}

async function showPost(box) {
  const params = new URLSearchParams(location.search);
  const isWriteup = params.get('type') === 'writeup';
  const items = await (await load(isWriteup ? 'writeups.json' : 'posts.json')).json();
  // Chỉ mở bài có trong mục lục, chặn kiểu ?slug=../../
  const post = items.find(p => p.slug === params.get('slug'));
  if (!post) throw new Error('Không tìm thấy bài viết này.');
  const dir = isWriteup ? 'writeups' : 'posts';
  const body = await markdown(`${dir}/${encodeURIComponent(post.slug)}.md`);
  document.title = `${post.title} | Hunter Bee`;
  const time = el('time', formatDate(post.date));
  time.dateTime = post.date;
  box.replaceChildren(el('h1', post.title), time, body);
  buildToc(box);
}

function run(box, task) {
  task(box).catch(err => { box.textContent = `Không tải được nội dung. ${err.message}`; });
}
document.querySelectorAll('[data-list]').forEach(box => run(box, showList));
document.querySelectorAll('[data-md]').forEach(box =>
  run(box, async b => b.replaceChildren(await markdown(b.dataset.md))));
document.querySelectorAll('[data-sheet]').forEach(box => run(box, showSheet));
const post = document.getElementById('post');
if (post) run(post, showPost);