const { slugify } = require('./slugify');

function postUrl(date, title) {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  return `/posts/${year}/${month}/${slugify(title)}`;
}

module.exports = { postUrl };
