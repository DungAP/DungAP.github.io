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
  const posts = await (await load('posts.json')).json();
  posts.sort((a, b) => b.date.localeCompare(a.date));
  box.textContent = posts.length ? '' : 'Chưa có bài viết nào.';
  for (const p of posts) {
    const card = el('a', '', 'card');
    card.href = `post.html?slug=${encodeURIComponent(p.slug)}`;
    const time = el('time', formatDate(p.date));
    time.dateTime = p.date;
    card.append(el('h2', p.title), time, el('p', p.excerpt));
    box.append(card);
  }
}

async function showPost(box) {
  const slug = new URLSearchParams(location.search).get('slug');
  const posts = await (await load('posts.json')).json();
  // Chỉ mở bài có trong mục lục, chặn kiểu ?slug=../../
  const post = posts.find(p => p.slug === slug);
  if (!post) throw new Error('Không tìm thấy bài viết này.');
  const md = await (await load(`posts/${encodeURIComponent(post.slug)}.md`)).text();
  document.title = `${post.title} | 0xBEE`;
  const time = el('time', formatDate(post.date));
  time.dateTime = post.date;
  const body = el('div');
  body.innerHTML = DOMPurify.sanitize(marked.parse(md));
  box.replaceChildren(el('h1', post.title), time, body);
}

const list = document.getElementById('list');
const box = list || document.getElementById('post');
(list ? showList(box) : showPost(box)).catch(err => {
  box.textContent = `Không tải được nội dung. ${err.message}`;
});
