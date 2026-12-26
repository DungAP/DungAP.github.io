// Favicon cho mọi trang (đường dẫn tương đối để chạy trên project site)
// (function () {
//   const favicon = document.createElement('link');
//   favicon.rel = 'icon';
//   favicon.type = 'image/png';
//   favicon.href = 'assets/beedrill.png';
//   document.head.appendChild(favicon);
// })();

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

async function showList(box) {
  const { list, type } = box.dataset;
  const items = await (await load(list)).json();
  items.sort((a, b) => b.date.localeCompare(a.date));
  box.textContent = items.length ? '' : 'Chưa có bài nào.';
  for (const p of items) {
    const card = el('a', '', 'card');
    card.href = `post.html?type=${type}&slug=${encodeURIComponent(p.slug)}`;
    const time = el('time', formatDate(p.date));
    time.dateTime = p.date;
    card.append(el('h2', p.title), time, el('p', p.excerpt));
    box.append(card);
  }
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
}

function run(box, task) {
  task(box).catch(err => { box.textContent = `Không tải được nội dung. ${err.message}`; });
}
document.querySelectorAll('[data-list]').forEach(box => run(box, showList));
document.querySelectorAll('[data-md]').forEach(box =>
  run(box, async b => b.replaceChildren(await markdown(b.dataset.md))));
const post = document.getElementById('post');
if (post) run(post, showPost);
