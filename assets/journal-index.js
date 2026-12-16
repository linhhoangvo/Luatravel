(() => {
  'use strict';

  const articles = window.LUA_BLOG_ARCHIVE || [];
  const list = document.getElementById('articles');
  const filters = document.getElementById('categories');
  const search = document.getElementById('search');
  const count = document.getElementById('count');
  const pager = document.getElementById('pager');
  const topics = [
    'All', 'Hoi An & Central', 'Northern Vietnam', 'Southern & Beaches',
    'Wellness', 'Honeymoon & Couples', 'Planning & Practical', 'Food & Culture',
  ];
  const pageSize = 9;
  const featuredIds = [174, 173, 172, 171, 170, 169, 168, 167, 166];
  const priority = new Map(featuredIds.map((id, index) => [id, index]));
  function showFeaturedFirst() {
    articles.sort((a, b) => (priority.get(a.id) ?? featuredIds.length) - (priority.get(b.id) ?? featuredIds.length));
  }
  showFeaturedFirst();
  const dateFormat = new Intl.DateTimeFormat('en-GB', {
    day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
  });
  let topic = 'All';
  let page = 1;

  function element(tag, className, value) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (value !== undefined) node.textContent = value;
    return node;
  }

  function normalise(value) {
    return value.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '').replace(/đ/g, 'd');
  }

  function articleDate(article) {
    const updated = article.updated !== article.published;
    const isoDate = updated ? article.updated : article.published;
    const time = element('time', 'meta', (updated ? 'Updated ' : 'Published ')
      + dateFormat.format(new Date(isoDate)));
    time.dateTime = isoDate;
    return time;
  }

  function cardFor(article) {
    const card = element('a', 'article');
    card.href = article.url;
    const cover = element('img', 'thumb');
    cover.alt = '';
    cover.loading = 'lazy';
    cover.decoding = 'async';
    cover.addEventListener('error', () => { cover.src = 'hoi%20an%205.jpg'; }, { once: true });
    cover.src = article.image;
    const body = element('div', 'card-body');
    body.append(element('span', 'category', article.topic), element('h3', '', article.title),
      element('p', 'excerpt', article.excerpt), articleDate(article), element('div', 'read', 'Read story'));
    card.append(cover, body);
    return card;
  }

  function pageButton(label, delta, disabled) {
    const button = element('button', '', label);
    button.type = 'button';
    button.disabled = disabled;
    button.addEventListener('click', () => {
      page += delta;
      render();
      document.getElementById('journal-posts-heading').scrollIntoView({ block: 'start' });
    });
    return button;
  }

  function render() {
    for (const button of filters.children) {
      button.setAttribute('aria-pressed', String(button.textContent === topic));
    }
    const terms = normalise(search.value.trim()).split(/\s+/).filter(Boolean);
    const matching = articles.filter(article => {
      if (topic !== 'All' && !article.categories.includes(topic)) return false;
      const searchable = normalise([article.title, article.excerpt, article.author, ...article.categories].join(' '));
      return terms.every(term => searchable.includes(term));
    });
    const pageCount = Math.max(1, Math.ceil(matching.length / pageSize));
    const visible = matching.slice((page - 1) * pageSize, page * pageSize);
    count.textContent = matching.length + (matching.length === 1 ? ' article' : ' articles');
    list.replaceChildren(...visible.map(cardFor));
    if (!matching.length) list.append(element('p', 'empty', 'No articles match your search.'));
    pager.replaceChildren();
    if (pageCount > 1) {
      pager.append(pageButton('Previous', -1, page === 1),
        element('span', '', page + ' of ' + pageCount), pageButton('Next', 1, page === pageCount));
    }
  }

  for (const label of topics) {
    const button = element('button', 'filter', label);
    button.type = 'button';
    button.addEventListener('click', () => {
      topic = label;
      page = 1;
      render();
    });
    filters.append(button);
  }
  search.addEventListener('input', () => {
    page = 1;
    render();
  });
  render();

  // The production publishing service adds staff articles to the existing archive.
  if (['luawellnesstravel.com', 'www.luawellnesstravel.com'].includes(location.hostname)) {
    fetch('/journal-live/index.json', { cache: 'no-store' })
      .then(response => response.ok ? response.json() : [])
      .then(published => {
        if (!Array.isArray(published) || !published.length) return;
        articles.push(...published.map(article => ({ ...article, categories: [article.topic] })));
        articles.sort((a, b) => String(b.published || b.date).localeCompare(String(a.published || a.date)));
        showFeaturedFirst();
        render();
      })
      .catch(() => { /* Keep the existing archive available. */ });
  }
})();
