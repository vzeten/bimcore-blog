import React from 'react';
import Head from '@docusaurus/Head';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';

// Страница плагина живёт в магазинах, здесь остаётся только переход на неё.
// GitHub Pages не умеет серверную переадресацию, поэтому переход делает сама страница.
const TEXT = {
  ru: {url: 'https://int-lines.com/plugin/', title: 'Плагин BIMCORE для Revit', link: 'Открыть страницу плагина'},
  en: {url: 'https://bimcore.one/plugin', title: 'BIMCORE plugin for Revit', link: 'Open the plugin page'},
  es: {url: 'https://bimcore.one/plugin', title: 'Plugin BIMCORE para Revit', link: 'Abrir la página del plugin'},
};

export default function PluginMoved() {
  const {i18n} = useDocusaurusContext();
  const t = TEXT[i18n.currentLocale] ?? TEXT.en;
  return (
    <main style={{padding: '48px 24px', textAlign: 'center'}}>
      <Head>
        <title>{t.title}</title>
        <meta name="robots" content="noindex, follow" />
        <meta httpEquiv="refresh" content={`0; url=${t.url}`} />
      </Head>
      <h1>{t.title}</h1>
      <a href={t.url}>{t.link}</a>
    </main>
  );
}
