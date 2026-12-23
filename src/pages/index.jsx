// Главная learn.bimcore.one на трёх языках (макет согласован владельцем 22.12.2026, TG 25894).
// Тексты — src/data/home.js, свежие статьи — plugins/home-posts.mjs.
// Прежняя главная docs/intro.mdx из сборки исключена (docs.exclude в docusaurus.config.js).
import React from 'react';
import Layout from '@theme/Layout';
import Head from '@docusaurus/Head';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import {usePluginData} from '@docusaurus/useGlobalData';
import {HOME, SETS} from '@site/src/data/home';
import {сМеткой} from '@site/plugins/shop-utm.mjs';
import s from './index.module.css';

const обложки = require.context('@site/blog', true, /^\.\/[^/]+\/cover\.(png|jpe?g|webp)$/);
const обложкиПереводов = require.context(
  '@site/i18n',
  true,
  /docusaurus-plugin-content-blog\/[^/]+\/cover\.(png|jpe?g|webp)$/,
);

function адресКартинки(модуль) {
  return typeof модуль === 'string' ? модуль : модуль?.default;
}

/** Обложка статьи: сначала своя у перевода, затем английская. */
function обложка(folder, locale) {
  const перевод = обложкиПереводов
    .keys()
    .find((k) => k.startsWith(`./${locale}/docusaurus-plugin-content-blog/${folder}/`));
  if (перевод) return адресКартинки(обложкиПереводов(перевод));
  const своя = обложки.keys().find((k) => k.startsWith(`./${folder}/`));
  return своя ? адресКартинки(обложки(своя)) : null;
}

function Набор({slug, name}) {
  return (
    <Link to={`/guides/families/${slug}/`}>
      <img src={useBaseUrl(`/img/home/sets/${slug}.jpg`)} alt="" loading="lazy" width="280" height="280" />
      <span>{name}</span>
    </Link>
  );
}

function Список({title, text, items, allTo, allText}) {
  return (
    <section className={s.card}>
      <h2>{title}</h2>
      <p>{text}</p>
      <ul>
        {items.map(([to, label]) => (
          <li key={to}>
            <Link to={to}>{label}</Link>
          </li>
        ))}
      </ul>
      <Link className={s.more} to={allTo}>
        {allText}
      </Link>
    </section>
  );
}

export default function Home() {
  const {
    i18n: {currentLocale},
    siteConfig,
  } = useDocusaurusContext();
  const t = HOME[currentLocale] ?? HOME.en;
  const {posts} = usePluginData('home-posts');
  const вМагазин = (url) => сМеткой(url, {носитель: 'home', статья: `${currentLocale}/home`});
  const дата = new Intl.DateTimeFormat(currentLocale, {dateStyle: 'long', timeZone: 'UTC'});

  const адресСайта = siteConfig.url + useBaseUrl('/');
  const разметка = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'BIMCORE Learn',
    url: адресСайта,
    inLanguage: currentLocale,
    description: t.description,
    publisher: {'@type': 'Organization', name: 'BIMCORE', url: 'https://bimcore.one/'},
  };

  return (
    <Layout title={t.title} description={t.description}>
      <Head>
        <script type="application/ld+json">{JSON.stringify(разметка)}</script>
      </Head>
      <main className={s.page}>
        <section className={`${s.in} ${s.hero}`}>
          <div>
            <h1>
              {t.h1.replace(': ', ':\n').split('\n').map((часть, i) => (
                <React.Fragment key={часть}>
                  {i > 0 && ' '}
                  <span>{часть}</span>
                </React.Fragment>
              ))}
            </h1>
            <p className={s.lead}>{t.lead}</p>
            <div className={s.btns}>
              <Link className={`${s.btn} ${s.fill}`} to="/guides/families/">
                {t.openFamilies}
              </Link>
              <Link className={s.btn} to="/lessons/">
                {t.openLessons}
              </Link>
            </div>
          </div>
          <img src={useBaseUrl('/img/home/hero.jpg')} alt={t.heroAlt} fetchPriority="high" />
        </section>

        <div className={s.in}>
          <div className={s.two}>
            <Список title={t.lessonsTitle} text={t.lessonsText} items={t.lessons} allTo="/lessons/" allText={t.lessonsAll} />
            <Список title={t.guideTitle} text={t.guideText} items={t.guide} allTo="/guides/bimcore-plugin/" allText={t.guideAll} />
          </div>

          <section className={s.sec}>
            <h2>{t.setsTitle}</h2>
            <p>{t.setsText}</p>
            <div className={s.lib}>
              {SETS.map((set) => (
                <Набор key={set.slug} slug={set.slug} name={set[currentLocale] ?? set.en} />
              ))}
              <Link className={s.all} to={вМагазин(t.fullUrl)}>
                {t.fullText}
                <b>{t.fullLink}</b>
              </Link>
            </div>
          </section>

          <section className={s.plug}>
            <div className={s.pic}>
              <img
                src={useBaseUrl(t.panel.src)}
                alt={t.panelAlt}
                width={t.panel.width}
                height={t.panel.height}
                loading="lazy"
              />
            </div>
            <div>
              <h2>{t.doesTitle}</h2>
              <h3>{t.familiesTitle}</h3>
              <p>{t.familiesText}</p>
              <Link className={s.more} to="/guides/bimcore-plugin/sets/">
                {t.familiesLink}
              </Link>
              <h3>{t.aiTitle}</h3>
              <p>{t.aiText}</p>
              <Link className={s.more} to="/guides/bimcore-plugin/ai-connector/">
                {t.aiLink}
              </Link>
              <div className={s.btns}>
                <Link className={`${s.btn} ${s.fill}`} to="/guides/bimcore-plugin/installation/">
                  {t.getPlugin}
                </Link>
                <Link className={s.btn} to={вМагазин(t.pricingUrl)}>
                  {t.pricing}
                </Link>
              </div>
              <p className={s.fine}>{t.fine}</p>
            </div>
          </section>

          {posts.length > 0 && (
            <section className={s.sec}>
              <div className={s.head}>
                <h2>{t.blogTitle}</h2>
                <Link className={s.more} to="/blog/">
                  {t.blogAll}
                </Link>
              </div>
              <div className={s.posts}>
                {posts.map((post) => {
                  const cover = обложка(post.folder, currentLocale);
                  return (
                    <div className={s.post} key={post.permalink}>
                      <Link to={post.permalink}>
                        {cover && <img src={cover} alt="" loading="lazy" />}
                        <h3>{post.title}</h3>
                      </Link>
                      <p>
                        <time dateTime={post.date}>{дата.format(new Date(post.date))}</time>, {t.minutes(post.minutes)}
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          <p className={s.end}>
            {t.ask}{' '}
            <Link className={s.more} to="https://community.bimcore.one">
              {t.askLink}
            </Link>
          </p>
        </div>
      </main>
    </Layout>
  );
}
