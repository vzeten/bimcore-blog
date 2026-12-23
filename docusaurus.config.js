// @ts-check
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {themes as prismThemes} from 'prism-react-renderer';
import {config as loadEnv} from 'dotenv';
import {
  buildTranslationMap,
  llmsExcludeRoutePatterns,
} from './plugins/translation-map/map.mjs';
import {defaultLocale, locales} from './plugins/translation-map/locales.mjs';
import {собратьСсылкиЛокали} from './plugins/llms-locale-links.mjs';
import shopUtm from './plugins/shop-utm.mjs';
import faqSchema from './plugins/faq-schema.mjs';

// Локально читаем токены из .env.local (в git не коммитится).
// На GitHub Actions переменные приходят из секретов репозитория (process.env).
loadEnv({path: '.env.local'});

const siteDir = path.dirname(fileURLToPath(import.meta.url));

// Языки берём из общего модуля: тот же список читают карта переводов и
// проверка сборки. Здесь остаётся только вычисление префикса адреса.
const localePrefix = (locale) => (locale === defaultLocale ? '' : `/${locale}`);

// Служебные страницы, которым не место в sitemap и llms.txt (все локали).
const serviceRoutePatterns = locales.flatMap((locale) =>
  ['blog/tags', 'blog/archive', 'blog/authors', 'search'].flatMap((p) => [
    `${localePrefix(locale)}/${p}`,
    `${localePrefix(locale)}/${p}/`,
    `${localePrefix(locale)}/${p}/**`,
  ]),
);

// Карта доступности переводов — общий источник для страницы (через globalData
// плагина translation-map), для llms.txt и для проверки готовой сборки.
// Строится по файлам при каждой сборке: новый перевод или снятие unlisted
// учитываются сами, без правки конфига.
const translationMap = buildTranslationMap({siteDir, locales, defaultLocale});

// llms.txt не показывает ИИ-агентам ни заглушки («coming soon»), ни адреса,
// где лежит текст чужой локали. Исключение убирает и строку индекса, и
// markdown-копию страницы. Sitemap фильтруется сам — по noindex, который
// ставит src/theme/SiteMetadata; аудит после сборки это подтверждает.
const llmsExcludePatterns = llmsExcludeRoutePatterns(translationMap);

// Локаль текущего прохода сборки: её префикс снимается со ссылок markdown-копий для ИИ-агентов,
// иначе плагин llms-txt приписывает его второй раз (`/ru/ru/...`, карточка #73).
const текущаяЛокаль = process.env.DOCUSAURUS_CURRENT_LOCALE ?? defaultLocale;

// Адрес сайта нужен и самому Docusaurus, и шагу ссылок: одно значение на оба места.
const адресСайта = 'https://learn.bimcore.one';

/** @type {import('@docusaurus/types').Config} */
const config = {
  // Токен Ecwid здесь не лежит: customFields уезжают в бандл сайта, то есть в браузер каждого
  // читателя. Плагин цен берёт его прямо из среды сборки (ECWID_PUBLIC_TOKEN).
  title: 'BIMCORE Learn',
  tagline: 'Revit courses, guides & resources',
  favicon: 'img/favicon.ico',
  future: { v4: true },
  url: адресСайта,
  baseUrl: '/',
  // Хостинг 301-редиректит URL без «/» на вариант со «/» (статика из папок).
  // true выравнивает sitemap/canonical/hreflang с реальными URL — без цепочки 301.
  trailingSlash: true,
  organizationName: 'vzeten',
  projectName: 'bimcore-blog',
  onBrokenLinks: 'throw',
  markdown: {
    hooks: {
      onBrokenMarkdownLinks: 'throw',
    },
  },
  i18n: {
    defaultLocale,
    locales,
    // EN — основной язык сайта (без префикса в URL). RU — перевод (под /ru/...).
    // Структура файлов перевода: i18n/ru/docusaurus-plugin-content-{docs|blog}/current/...
    // (см. decisions.md «Дефолтный язык сайта — EN»).
  },
  presets: [
    [
      'classic',
      /** @type {import('@docusaurus/preset-classic').Options} */
      ({
        docs: {
          sidebarPath: './sidebars.js',
          routeBasePath: '/',
          // Главная — src/pages/index.jsx. Прежний docs/intro.mdx остаётся файлом (по нему карта переводов знает
          // языки адреса «/»), но страницей не собирается. Остальные шаблоны — штатные значения Docusaurus.
          exclude: ['intro.mdx', '**/_*.{js,jsx,ts,tsx,md,mdx}', '**/_*/**', '**/*.test.{js,jsx,ts,tsx}', '**/__tests__/**'],
          // Дата последнего изменения из истории Git файла статьи: строка под статьёй,
          // dateModified в разметке и lastmod в sitemap. Ручной ввод не нужен
          // (решение владельца 2026-09-15). На GitHub нужна полная история — deploy.yml.
          showLastUpdateTime: true,
          // Ссылки из статей в магазин — с меткой learn: раздел «Продажи» редактора видит заказы с learn (ED-054).
          // Раздел «Вопросы и ответы» → JSON-LD FAQPage без JSX в статье (ED-029).
          remarkPlugins: [shopUtm, faqSchema],
        },
        blog: {
          showReadingTime: true,
          // Дата изменения — автоматически из Git (строка на странице статьи, dateModified
          // в BlogPosting, lastmod в sitemap). Лента по-прежнему сортируется по date —
          // дате первой публикации, которую изменения не трогают.
          showLastUpdateTime: true,
          // Meta description ленты /blog/ (дефолт — бесполезное «Blog»).
          // Переводы — i18n/<l>/docusaurus-plugin-content-blog/options.json.
          blogDescription:
            'What we learn about Revit on real interior projects: practical tips, workflows and family guides for interior designers.',
          // Оба формата отметки конца анонса, которые используют редакторы.
          truncateMarker: /<truncate\s*\/>|\{\/\*\s*truncate\s*\*\/\}/,
          remarkPlugins: [shopUtm, faqSchema],
        },
        theme: {
          customCss: './src/css/custom.css',
        },
        sitemap: {
          // Страницы тегов/архива/авторов блога дополнительно получают noindex
          // в src/theme/ — sitemap-плагин сам выкидывает noindex-маршруты;
          // паттерны здесь — явная страховка. /search задаёт noindex
          // неправильным тегом (property= вместо name=), поэтому для него
          // ignorePatterns обязателен.
          ignorePatterns: serviceRoutePatterns,
          // lastmod берётся из той же даты изменения статьи (Git).
          lastmod: 'date',
        },
      }),
    ],
  ],
  plugins: [
    // Только анонсы блога, до обрезки текста встроенным загрузчиком.
    () => ({
      name: 'blog-preview-image',
      configureWebpack: () => ({
        module: {rules: [{
          test: /\.mdx?$/,
          include: [path.join(siteDir, 'blog'), path.join(siteDir, 'i18n')],
          resourceQuery: /[?&]truncated=true(?:&|$)/,
          enforce: 'pre',
          loader: path.join(siteDir, 'plugins/blog-preview-image.cjs'),
        }]},
      }),
    }),
    // Кладёт карту доступности переводов в globalData: по ней
    // src/theme/SiteMetadata решает, ставить ли noindex и какие языковые
    // ссылки (hreflang, og:locale:alternate) обещать поиску.
    './plugins/translation-map/index.mjs',
    // Тянет цены товаров из Ecwid при СБОРКЕ и кладёт в globalData, чтобы
    // ProductCard впечатал schema.org price/priceCurrency/availability в
    // статический HTML (иначе микроразметка появлялась только после fetch
    // в браузере — Google её не видел, GSC ругался «Укажите price»).
    './plugins/ecwid-prices',
    // Название, описание и картинка набора для ProductCard — из карточки в его инструкции на языке
    // страницы: в статье блога достаточно кода товара (src/data/products.json).
    './plugins/product-cards/index.mjs',
    // Три свежие статьи блога для главной.
    './plugins/home-posts.mjs',
    [
      '@docusaurus/plugin-google-gtag',
      {
        trackingID: 'G-7CETNM0WVL',
        anonymizeIP: true,
      },
    ],
    [
      // Генерирует llms.txt (индекс для ИИ-ассистентов) + markdown-копии страниц
      // при build. postBuild выполняется для каждой локали: EN → /llms.txt,
      // RU → /ru/llms.txt, ES → /es/llms.txt. Локали исключать нельзя —
      // локаль без единого маршрута валит сборку.
      '@signalwire/docusaurus-plugin-llms-txt',
      {
        siteTitle: 'BIMCORE Learn',
        // Паспорт сайта для ИИ-ассистентов: явные сущности и категории
        // (по ним ассистент сопоставляет запрос клиента с сайтом),
        // что бесплатно/платно и граница охвата («не конструктив/не MEP» —
        // отсекает нерелевантные рекомендации).
        siteDescription:
          'Free Autodesk Revit lessons and an interior design toolkit by BIMCORE. ' +
          'For interior designers first, architects second: step-by-step Revit lessons for real interior projects, ' +
          'guides to parametric Revit family sets (furniture, kitchens, bathrooms, doors, windows, curtains), ' +
          'interior project templates and the BIMCORE plugin. ' +
          'Lessons, guides and the BIMCORE plugin are free; family sets, templates and the BIMCORE Pro subscription are sold at bimcore.one. ' +
          'Scope: interiors and interior documentation in Revit, not structural or MEP engineering.',
        depth: 2,
        optionalLinks: [
          {
            title: 'BIMCORE Shop',
            url: 'https://bimcore.one',
            description:
              'Paid products: parametric Revit family sets, interior project templates and the BIMCORE Pro subscription.',
          },
          {
            title: 'BIMCORE Community',
            url: 'https://community.bimcore.one',
            description: 'Questions and answers about Revit for interior design.',
          },
          {
            title: 'YouTube',
            url: 'https://www.youtube.com/@int_lines',
            description: 'Video lessons and Revit family overviews.',
          },
        ],
        content: {
          includeBlog: true,
          // false → полные URL: иначе ссылки в /ru/llms.txt теряют /ru/
          // и ведут на EN-копии (у RU-only статей это 404). Аудит #63.
          relativePaths: false,
          // Плагин прибавляет baseUrl локали к пути, где префикс уже есть; шаг по готовому
          // markdown схлопывает удвоенный `/ru/ru/` (#73).
          remarkPlugins: [[собратьСсылкиЛокали, {локаль: текущаяЛокаль === defaultLocale ? '' : текущаяЛокаль, адресСайта}]],
          excludeRoutes: [...serviceRoutePatterns, ...llmsExcludePatterns],
        },
      },
    ],
  ],
  themes: [
    [
      // Локальный (оффлайн) поиск по статьям. Индекс строится при build,
      // в dev НЕ работает — проверять через build + serve.
      // docsRouteBasePath: '/' обязателен (docs в корне сайта).
      '@easyops-cn/docusaurus-search-local',
      /** @type {import('@easyops-cn/docusaurus-search-local').PluginOptions} */
      ({
        hashed: true,
        language: ['en', 'ru', 'es'],
        docsRouteBasePath: '/',
        highlightSearchTermsOnTargetPage: true,
      }),
    ],
  ],
  themeConfig:
    /** @type {import('@docusaurus/preset-classic').ThemeConfig} */
    ({
      image: 'img/social-card.jpg',
	  docs: {
        sidebar: {
          hideable: true,
        },
      },
      colorMode: { respectPrefersColorScheme: true },
      navbar: {
        title: 'BIMCORE Learn',
        logo: {
          alt: 'BIMCORE Logo',
          src: 'img/logo.png',
        },
        items: [
          // Порядок и названия одинаковы на learn и в магазинах: сначала продукты, потом знания (владелец 25958–25961).
          {to: '/guides/families', label: 'Families', position: 'left'},
          {to: '/guides/templates', label: 'Templates', position: 'left'},
          {to: '/guides/bimcore-plugin', label: 'Plugin', position: 'left'},
          // Тарифы и магазин: русская версия — int-lines.com, остальные — bimcore.one.
          {
            href: текущаяЛокаль === 'ru' ? 'https://int-lines.com/podpiska-bimcore/' : 'https://bimcore.one/pricing',
            label: 'Pricing',
            position: 'left',
            target: '_blank',
          },
          {to: '/lessons', label: 'Lessons', position: 'left'},
          {to: '/blog', label: 'Blog', position: 'left'},
          {href: 'https://community.bimcore.one', label: 'Community', position: 'left', target: '_blank'},
          {href: текущаяЛокаль === 'ru' ? 'https://int-lines.com/' : 'https://bimcore.one', label: 'Shop', position: 'left', target: '_blank'},
          {type: 'localeDropdown', position: 'right'},
        ],
      },
      footer: {
        style: 'dark',
        links: [
          {
            title: 'Community',
            items: [
              {label: 'Ask about Revit', href: 'https://community.bimcore.one'},
              {label: 'Telegram', href: 'https://t.me/bimcore_one'},
            ],
          },
          {
            title: 'Social',
            items: [
              {label: 'YouTube', href: 'https://www.youtube.com/@int_lines'},
              {label: 'Instagram', href: 'https://www.instagram.com/bimcore.one'},
              {label: 'Threads', href: 'https://www.threads.com/@bimcore.one'},
              {label: 'Pinterest', href: 'https://pin.it/3hlU51KaD'},
            ],
          },
          {
            title: 'Contact',
            items: [
              {label: 'Ivan Zylev — LinkedIn', href: 'https://www.linkedin.com/in/ivan-zylev/'},
            ],
          },
        ],
        copyright: '© ' + new Date().getFullYear() + ' BIMCORE LTD',
      },
      prism: {
        theme: prismThemes.github,
        darkTheme: prismThemes.dracula,
      },
    }),
};
export default config;
