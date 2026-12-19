const {DEFAULT_PARSE_FRONT_MATTER} = require('@docusaurus/utils');

// Старые анонсы с <truncate /> уже оформлены вручную.
module.exports = async function blogPreviewImage(source) {
  const marker = /\{\/\*\s*truncate\s*\*\/\}/.exec(source);
  if (!marker) return source;
  const intro = source.slice(0, marker.index);
  if (/!\[|<(?:img|Image)\b/.test(intro)) return source;

  const {frontMatter} = await DEFAULT_PARSE_FRONT_MATTER({fileContent: source});
  const firstImage = source.slice(marker.index).match(/^!\[.*?\]\(\.\/[^)\r\n]+\)$/m);
  const image = frontMatter.image
    ? '![](' + frontMatter.image + ')'
    : firstImage?.[0];
  return image ? intro + '\n\n' + image + '\n\n' + source.slice(marker.index) : source;
};
