import { getTranslations } from 'next-intl/server';

const faqKeys = ['what', 'install', 'agents', 'workflow'] as const;

export default async function FaqSection() {
  const t = await getTranslations('Landing.Faq');

  return (
    <section id="faq" className="kit-section" aria-labelledby="faq-heading">
      <div className="kit-container">
        <div className="kit-section-heading">
          <div>
            <p className="kit-kicker">{t('eyebrow')}</p>
            <h2 id="faq-heading">{t('title')}</h2>
          </div>
        </div>
        <div className="kit-feature-grid kit-faq-grid">
          {faqKeys.map((key) => (
            <article key={key} className="kit-card">
              <h3>{t(`items.${key}.question`)}</h3>
              <p>{t(`items.${key}.answer`)}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
