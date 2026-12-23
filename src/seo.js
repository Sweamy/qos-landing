// what search engines and link previews see, page by page
import { faqs } from './faqs'

const SITE = 'https://qos.plus'
const IMAGE = `${SITE}/_lp/og.png`

const organization = {
  '@context': 'https://schema.org',
  '@type': 'EducationalOrganization',
  '@id': `${SITE}/#organization`,
  name: 'QOS Education',
  url: `${SITE}/`,
  logo: `${SITE}/_lp/favicon.png`,
  description: 'Онлайн-подготовка к SAT и поступлению в зарубежные вузы.',
  areaServed: 'KZ',
}

export const PAGES = {
  '/': {
    title: 'Подготовка к SAT онлайн с ИИ-тьютором | QOS',
    description:
      'Пройди бесплатный тест за 5 минут: найдём пробелы в знаниях и построим персональный план подготовки к SAT.',
    jsonLd: [
      organization,
      {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: 'QOS PLUS',
        alternateName: 'QOS Education',
        url: `${SITE}/`,
        inLanguage: 'ru',
        publisher: { '@id': organization['@id'] },
      },
    ],
  },
  '/landing': {
    title: 'QOS PLUS: платформа для подготовки к Digital SAT',
    description:
      'Диагностика, ежедневный план, разбор ошибок с ИИ-тьютором и пробные экзамены в формате Digital SAT.',
    jsonLd: [
      organization,
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: faqs.map(({ q, a }) => ({
          '@type': 'Question',
          name: q,
          acceptedAnswer: { '@type': 'Answer', text: a },
        })),
      },
    ],
  },
  '/privacy': {
    title: 'Политика конфиденциальности | QOS PLUS',
    description: 'Какие данные собирает платформа QOS PLUS и как мы их защищаем.',
    jsonLd: [],
  },
  '/terms': {
    title: 'Условия использования | QOS PLUS',
    description: 'Правила использования платформы QOS PLUS.',
    jsonLd: [],
  },
}

const escape = (text) =>
  text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

export function headHtml(path) {
  const page = PAGES[path]
  const title = escape(page.title)
  const description = escape(page.description)
  return [
    `<title>${title}</title>`,
    `<meta name="description" content="${description}" />`,
    `<link rel="canonical" href="${SITE}${path}" />`,
    `<meta property="og:site_name" content="QOS Education" />`,
    `<meta property="og:locale" content="ru_RU" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:title" content="${title}" />`,
    `<meta property="og:description" content="${description}" />`,
    `<meta property="og:url" content="${SITE}${path}" />`,
    `<meta property="og:image" content="${IMAGE}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    ...page.jsonLd.map(
      (data) =>
        `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`,
    ),
  ].join('\n    ')
}

// moving between pages in the browser
export function applySeo(path) {
  const page = PAGES[path]
  if (!page) return
  document.title = page.title
  document.querySelector('meta[name="description"]')?.setAttribute('content', page.description)
  document.querySelector('link[rel="canonical"]')?.setAttribute('href', SITE + path)
}
