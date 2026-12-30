import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SimpleTitlePage } from "@/components/pages/simple-title-page";
import { cityPhotos, greenBridgePhoto, guides } from "@/data/guides";
import { getLocaleMessages, isLocale, withLocale } from "@/lib/i18n";
import { imageMap } from "@/lib/image-map.generated";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return pageMetadata(locale, "/city", {
    title: getLocaleMessages(locale).header.nav[3], description: guides[locale].city.description,
  });
}

export default async function CityPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { city, serverTour } = guides[locale];
  return (
    <SimpleTitlePage
      locale={locale}
      title={getLocaleMessages(locale).header.nav[3]}
      variant="city"
      image={greenBridgePhoto}
      description={<p>{city.description}</p>}
    >
      <section aria-labelledby="city-places">
        <div className="guide-heading">
          <div>
            <h2 id="city-places">{city.title}</h2>
          </div>
          <Link className="guide-link" href={withLocale("/news/mc-intro", locale)}>{serverTour} <span aria-hidden="true">→</span></Link>
        </div>
        <div className="city-gallery">
          {Object.entries(city.places).map(([key, place]) => {
            const file = cityPhotos[key as keyof typeof cityPhotos];
            const photo = imageMap[`https://assets.kivotos.cc/image/2025/05/01/${file}`];
            return (
              <figure key={key}>
                <a href={photo} target="_blank" rel="noreferrer">
                  <Image src={photo} alt={place.title} width={640} height={360} unoptimized />
                  <span aria-hidden="true">↗</span>
                </a>
                <figcaption>
                  <h3>{place.title}</h3>
                  <p>{place.description}</p>
                </figcaption>
              </figure>
            );
          })}
        </div>
      </section>
    </SimpleTitlePage>
  );
}
