// Свежие статьи блога для главной (src/pages/index.jsx): три последние открытые записи на языке страницы.
// Список собирается при каждой сборке, поэтому новая статья появляется на главной сама.
// Запись без перевода в этой локали пропускаем: её адрес закрыт от поиска и показывает английский текст.

export const СКОЛЬКО = 3;

/** Записи для главной из содержимого штатного плагина блога. */
export function свежиеСтатьи(blogPosts, {locale, defaultLocale}) {
  return blogPosts
    .map(({metadata}) => metadata)
    .filter((m) => !m.unlisted && !m.frontMatter?.draft)
    .filter((m) => locale === defaultLocale || m.source.startsWith('@site/i18n/'))
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, СКОЛЬКО)
    .map((m) => ({
      title: m.title,
      permalink: m.permalink,
      date: new Date(m.date).toISOString(),
      minutes: Math.max(1, Math.ceil(m.readingTime ?? 1)),
      // Папка статьи: по ней страница находит обложку cover.* этой же статьи.
      folder: m.source.split('/').at(-2),
    }));
}

/** @type {import('@docusaurus/types').PluginModule} */
export default function homePosts(context) {
  const {currentLocale, defaultLocale} = context.i18n;
  return {
    name: 'home-posts',
    async allContentLoaded({allContent, actions}) {
      const blog = allContent['docusaurus-plugin-content-blog']?.default;
      actions.setGlobalData({
        posts: свежиеСтатьи(blog?.blogPosts ?? [], {locale: currentLocale, defaultLocale}),
      });
    },
  };
}
