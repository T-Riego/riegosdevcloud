'use client'

import Image from 'next/image'
import { useLocale } from '@/context/LocaleContext'
import { ServiceVideo } from '@/components/ui/ServiceVideo'

const serviceImages = {
  whatsapp: '/Imagens/Whatsapp3.png',
  sites: '/Imagens/AtualEpi.png',
}

export function ServicesSection() {
  const { content } = useLocale()

  return (
    <section id="servicos" data-section-id="servicos" className="section-space services-chapters">
      <div className="site-container">
        <div className="services-intro">
          <p className="text-label-sm mb-3 uppercase text-primary">{content.services.sectionTitle}</p>
          <h2 className="text-h2 max-w-4xl">{content.services.headline}</h2>
        </div>
        <div className="service-story">
          {content.services.items.map((item, index) => (
            <article key={item.id} id={`servico-${item.id}`} aria-labelledby={`service-title-${item.id}`} className="service-chapter">
              <div className="service-copy">
                <p className="service-detail">{content.experience.chapters[index].detail}</p>
                <h3 id={`service-title-${item.id}`} className="service-title">{item.title}</h3>
                <p className="text-secondary">{item.description}</p>
              </div>
              <div className={`service-visual service-visual-${item.id}`}>
                <div className="service-media">
                {item.id === 'videos' ? (
                  <ServiceVideo
                    label={item.title}
                    playLabel={content.services.playVideo}
                    pauseLabel={content.services.pauseVideo}
                  />
                ) : (
                  <Image
                    alt=""
                    className="object-cover"
                    src={serviceImages[item.id]}
                    fill
                    sizes="(max-width: 767px) 90vw, 50vw"
                  />
                )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
