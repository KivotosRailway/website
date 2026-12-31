import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageBreadcrumb } from "@/components/layout/page-breadcrumb";
import { getStation, lines, neighbours, openingStatus, servicesFor, stationIds, stationPath } from "@/data/railway";
import { lineLabels } from "@/data/railway/shared/labels";
import { getLocaleMessages, isLocale, withLocale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo";
import { Badge, StationBadge } from "../../signage";
import styles from "./station.module.css";

type Props = { params: Promise<{ locale: string; id: string }> };

export function generateStaticParams() {
  return stationIds.map(id => ({ id }));
}

export async function generateMetadata({ params }: Props) {
  const { locale, id } = await params;
  if (!isLocale(locale) || !stationIds.includes(id)) notFound();
  return pageMetadata(locale, stationPath(id), { title: getStation(id).name[locale] });
}

export default async function StationPage({ params }: Props) {
  const { locale, id } = await params;
  if (!isLocale(locale) || !stationIds.includes(id)) notFound();
  const { common, header } = getLocaleMessages(locale);
  const labels = lineLabels(locale);
  const { name, photo, text } = getStation(id);
  const routes = lines.filter(line => line.stations.includes(id)).map(line => ({
    line, index: line.stations.indexOf(id), ...openingStatus(line),
  }));
  const subtitle = locale === "en" ? name["zh-Hans"] : name.en;
  return (
    <main className={styles.station}>
      <PageBreadcrumb ariaLabel={common.pagePosition} items={[
        { label: common.home, href: "/" }, { label: header.nav[2], href: "/railway" }, { label: name[locale] },
      ]} />
      <header className={styles.heading}>
        <div className={styles.numbers}>
          {routes.map(({ line, deferred }) => (
            <StationBadge key={line.id} line={line} id={id} size={62} deferred={deferred.has(id)} />
          ))}
        </div>
        <div>
          <h1>{name[locale]}</h1>
          {subtitle !== name[locale] && <span lang={locale === "en" ? "zh-Hans" : "en"}>{subtitle}</span>}
        </div>
        <details className={styles.picker}>
          <summary>{labels.otherStations}</summary>
          <div>
            {routes.map(({ line }) => (
              <section key={line.id}>
                <strong>{line.stories[locale].title}</strong>
                {line.stations.map(station => (
                  <Link key={station} prefetch={false} aria-current={station === id ? "page" : undefined}
                    href={withLocale(stationPath(station), locale)}>
                    <span>{line.stationNumbers[station]}</span>{getStation(station).name[locale]}
                  </Link>
                ))}
              </section>
            ))}
          </div>
        </details>
      </header>
      {routes.map(({ line, index, deferred, blocked }) => {
        const closed = deferred.has(id);
        const access = line.stationInfo(id).access;
        const calls = servicesFor(line.id).flatMap(service => service.segments
          .filter(segment => segment.line.id === line.id && segment.stops.includes(id))
          .map(segment => ({ type: segment.type, example: service.example })));
        const neighbour = (offset: number) => {
          const adjacent = neighbours(line, id, offset);
          if (!adjacent.length) return <span />;
          return <div className={styles.adjacent}>{adjacent.map(station => (
            <Link key={station} href={withLocale(stationPath(station), locale)} data-closed={deferred.has(station) || undefined}>
              <b aria-hidden="true">{offset < 0 ? "‹" : "›"}</b>
              <StationBadge line={line} id={station} deferred={deferred.has(station)} size={38} />
              <span>{getStation(station).name[locale]}{deferred.has(station) && <small>{labels.deferred}</small>}</span>
            </Link>
          ))}</div>;
        };
        return (
          <section key={line.id} className={styles.route} style={{ "--rail": line.color } as CSSProperties}>
            <div className={styles.bar}>
              <h2><Badge code={line.id} size={34} />{line.stories[locale].title}</h2>
              <Link href={withLocale(line.href + "#" + id, locale)}>{labels.diagram} →</Link>
            </div>
            <div className={styles.track}>
              {neighbour(-1)}
              <div className={styles.here}>
                <i data-blocked={blocked.has(index - 1) || undefined} hidden={!neighbours(line, id, -1).length} />
                <StationBadge line={line} id={id} deferred={closed} size={50} />
                <i data-blocked={blocked.has(index) || undefined} hidden={!neighbours(line, id, 1).length} />
              </div>
              {neighbour(1)}
            </div>
            <div className={styles.calls}>
              {closed ? labels.deferred : calls.length > 0 && <>
                {labels.call}
                {calls.map(({ type }, position) => <strong key={position} data-type={type}>{labels[type]}</strong>)}
              </>}
              {line.exampleNumbers && <small>{labels.sampleNumbers}</small>}
              {calls.some(service => service.example) && <small>{labels.example}</small>}
            </div>
            {access && <p><strong>{labels.access}</strong>　{access[locale]}</p>}
          </section>
        );
      })}
      {(photo || text) && <section className={styles.about}>
        <div><h2>{labels.aboutStation}</h2>{text && <p>{text[locale]}</p>}</div>
        {photo && <a href={photo}><Image src={photo} width={960} height={540} alt={name[locale]} unoptimized /></a>}
      </section>}
    </main>
  );
}
