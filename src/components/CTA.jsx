import React from 'react';
import Translate, {translate} from '@docusaurus/Translate';
import useBaseUrl from '@docusaurus/useBaseUrl';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import styles from '../css/cta.module.css';
import {сМеткой} from '@site/plugins/shop-utm.mjs';

const ctaData = {
  blog: {
    title: translate({id: 'cta.blog.title', message: 'Still figuring things out?'}),
    text: translate({
      id: 'cta.blog.text',
      message: 'Join our community — get answers from real Revit users and download free families for interior and architectural design.',
    }),
    link: 'https://community.bimcore.one/',
    button: translate({id: 'cta.blog.button', message: 'Join the Community'}),
  },
  // ВРЕМЕННО: курса пока нет — lesson CTA уводит в сообщество (поддержка + бесплатные семейства).
  // Вернуть link на '/courses/revit-interior-free' и copy про курс при готовности курса (#45).
  lesson: {
    title: translate({id: 'cta.lesson.title', message: 'Just starting out?'}),
    text: translate({
      id: 'cta.lesson.text',
      message: 'You don\'t have to learn Revit alone. Join the BIMCORE community — ask questions, get answers from real Revit users, and download free families to practice with.',
    }),
    link: 'https://community.bimcore.one/',
    button: translate({id: 'cta.lesson.button', message: 'Join the Community'}),
  },
  course: {
    title: translate({id: 'cta.course.title', message: 'Need help or feedback?'}),
    text: translate({
      id: 'cta.course.text',
      message: 'Join the community — ask questions, share your progress, and get support from other Revit users.',
    }),
    link: 'https://community.bimcore.one/',
    button: translate({id: 'cta.course.button', message: 'Join the Community'}),
  },
  guide: {
    title: translate({id: 'cta.guide.title', message: 'Like these families?'}),
    text: translate({
      id: 'cta.guide.text',
      message: 'These families are part of the Revit Family Set for Interior Designers — everything you need to model interiors in Revit, in one package.',
    }),
    link: 'https://bimcore.one/',
    // Русский читатель идёт в русский магазин, сразу на страницу полного набора.
    ссылкаПоЯзыку: {ru: 'https://int-lines.com/kollekcii/nabor-vse-semeystva-22/'},
    button: translate({id: 'cta.guide.button', message: 'View the Full Set'}),
  },
  // BIMCORE plugin docs. ВРЕМЕННО → сообщество (отдельной страницы продукта плагина пока нет).
  // Вернуть на страницу плагина, когда появится (аналог guide → продукт).
  plugin: {
    title: translate({id: 'cta.plugin.title', message: 'Have a question about the BIMCORE plugin?'}),
    text: translate({
      id: 'cta.plugin.text',
      message: 'Ask it in the BIMCORE community and get help with the plugin.',
    }),
    link: 'https://community.bimcore.one/',
    button: translate({id: 'cta.plugin.button', message: 'Visit the Community'}),
  },
  // Статьи-инструкции к листам интерьерного шаблона. Ведёт на страницу раздела
  // «О шаблоне» — внутренняя ссылка, там же карточка товара с ценой и описанием.
  template: {
    title: translate({id: 'cta.template.title', message: 'Want to make your work in Revit easier?'}),
    text: translate({
      id: 'cta.template.text',
      message: 'Use our template for interior design in Revit.',
    }),
    link: '/guides/templates/',
    button: translate({id: 'cta.template.button', message: 'Learn more about the template'}),
  },
  help: {
    title: translate({id: 'cta.help.title', message: "Can't find what you need?"}),
    text: translate({
      id: 'cta.help.text',
      message: 'Ask the community — someone has probably solved this already.',
    }),
    link: 'https://community.bimcore.one/',
    button: translate({id: 'cta.help.button', message: 'Ask a Question'}),
  },
};

export default function CTA({type = 'blog'}) {
  const data = ctaData[type];
  const {i18n: {currentLocale}} = useDocusaurusContext();
  const адрес = data?.ссылкаПоЯзыку?.[currentLocale] ?? data?.link ?? '/';
  // Внутренняя ссылка обязана получить префикс локали (/ru/, /es/) — иначе
  // с русской страницы уводит на английскую. Внешние (с протоколом) хук не трогает.
  // Ссылка в магазин — с меткой learn и видом блока: заказ по ней виден в «Продажах» редактора (ED-054).
  const link = сМеткой(useBaseUrl(адрес), {носитель: 'cta', статья: `cta-${type}`});
  if (!data) return null;

  return (
    <div className={styles.ctaBlock}>
      <p className={styles.ctaTitle}>{data.title}</p>
      <p className={styles.ctaText}>{data.text}</p>
      <a href={link} className={styles.ctaButton} target={адрес.startsWith('http') ? '_blank' : '_self'} rel="noopener noreferrer">
        {data.button} →
      </a>
    </div>
  );
}
