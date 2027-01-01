import Image from "next/image";
import Link from "next/link";
import { PageBreadcrumb } from "@/components/layout/page-breadcrumb";
import { lineLabels } from "@/data/railway/shared/labels";
import { Badge, StationBadge, Transfers } from "./signage";
import { openingStatus, getStation, linePaths, networkMap, type lines, servicesFor, stationPath } from "@/lib/railway";
import type { CSSProperties } from "react";
import { getLocaleMessages, type Locale, withLocale } from "@/lib/i18n";
import styles from "./line.module.css";
import { stationNumber } from "@/lib/railway";

const preview = (id = "railway-hero") => "/media/railway/preview/" + id + ".webp";

type Props = {
  locale: Locale;
  line: typeof lines[number];
};

export function RailwayLinePage({ locale, line }: Props) {
  const { common, header } = getLocaleMessages(locale);
  const { title } = line.stories[locale];
  const labels = lineLabels(locale);
  const stations = line.stations.map(getStation);
  const { deferred, blockedPaths, reason } = openingStatus(line);
  const active = stations.filter(station => !deferred.has(station.id));
  const endpoints = active.length ? active : stations;

  const paths = linePaths(line);
  const gallery = line.gallery.map(getStation);
  const services = servicesFor(line.id).filter(service => !service.example);
  const segments = services.flatMap(service => service.segments
    .filter(segment => segment.line.id === line.id)
    .map(segment => ({ service, segment })));
  const compareStops = new Set(segments.map(({ segment }) => segment.type)).size > 1;
  const columns = compareStops ? segments : [];
  const stats = [
    line.lengthKm && `${line.lengthKm} km`, line.vehicle, line.maxSpeed && `${line.maxSpeed} km/h`,
    !active.length && labels[reason(line.stations[0])],
  ].filter((stat): stat is string => typeof stat === "string" && stat.length > 0);
  const { history, routeCard, original, report } = line;
  return (
    <main className={`title-page ${styles.line}`} style={{ "--line-color": active.length ? line.color : "var(--muted)" } as CSSProperties}>
      <div className="masthead">
        <div className="masthead-media">
          <picture>
            <source media="(max-width: 720px)" srcSet={preview(line.coverStation)} />
            <Image src={line.coverStation ? getStation(line.coverStation).photo! : "/pages/railway-hero.webp"}
              fill alt="" unoptimized loading="eager" fetchPriority="high" style={{ objectPosition: "left top" }} />
          </picture>
        </div>
        <div className="masthead-copy">
          <PageBreadcrumb ariaLabel={common.pagePosition} items={[
            { label: common.home, href: "/" }, { label: header.nav[2], href: "/railway" }, { label: title },
          ]} />
          <h1><Badge code={line.id} deferred={!active.length} />{title}</h1>
          <p>{routeCard === networkMap ? line.stories[locale].description : <>{endpoints[0].name[locale]} {line.deferredSections.length || deferred.size ? "—" : "↔"} {endpoints[endpoints.length - 1].name[locale]}</>}</p>
          {stats.length > 0 && <div className={styles.stats}>{stats.map(stat => <span key={stat}>{stat}</span>)}</div>}
        </div>
      </div>
      <div className="guide">
        <section aria-labelledby="route-title">
          <div className="guide-heading">
            <h2 id="route-title">{labels.diagram}</h2>
            <a className="guide-link" href={routeCard} target="_blank" rel="noreferrer">{routeCard === networkMap ? labels.network : line.links?.diagramTitle?.[locale] ?? labels.card}{line.asOf && " · " + line.asOf.replaceAll("-", ".")} ↗</a>
          </div>
          {line.exampleNumbers && <p className={styles.note}>{labels.sampleNumbers}</p>}
          {paths.map((path, part) => (
            <table key={part} className={styles.route} aria-labelledby="route-title">
              {paths.length > 1 && <caption>{getStation(path[0]).name[locale]} — {getStation(path.at(-1)!).name[locale]}</caption>}
              <thead><tr>
                <th scope="col">{labels.stations}</th>
                {columns.map(({ service, segment }) => (
                  <th scope="col" key={service.id} data-service={service.id} data-type={segment.type}>
                    {labels[segment.type]}
                    {service.segments.length > 1 && <small>{labels.through}</small>}
                  </th>
                ))}
                <th scope="col">{labels.transfers}</th>
              </tr></thead>
              <tbody>{path.map((id, index) => (
                <tr key={index} id={part === paths.findIndex(items => items.includes(id)) && index === path.indexOf(id) ? id : undefined} data-station={stationNumber(line, id) ?? id} data-deferred={deferred.has(id) || undefined}>
                  <th scope="row">
                    <Link prefetch={false} href={withLocale(stationPath(id), locale)} className={styles.stop}>
                      <span className={styles.track}>
                        {index > 0 && <i data-blocked={blockedPaths[part].has(index - 1) || (routeCard === networkMap && deferred.has(id) && deferred.has(path[index - 1])) || undefined} />}
                        <StationBadge line={line} id={id} deferred={deferred.has(id)} size={38} />
                        {index + 1 < path.length && <i data-bottom data-blocked={blockedPaths[part].has(index) || (routeCard === networkMap && deferred.has(id) && deferred.has(path[index + 1])) || undefined} />}
                      </span>
                      <span>{getStation(id).name[locale]}{deferred.has(id) && <small>{labels[reason(id)]}</small>}</span>
                    </Link>
                  </th>
                  {columns.map(({ service, segment }) => {
                    const calls = segment.stops.includes(id);
                    return (
                      <td key={service.id} data-type={segment.type}>
                        {part === segment.part && index >= segment.low && index <= segment.high && <span className={styles.path} data-start={index === segment.low || undefined}
                          data-end={index === segment.high || undefined} role="img" aria-label={calls ? labels.call : labels.pass}>
                          {calls && <i />}
                        </span>}
                      </td>
                    );
                  })}
                  <td>{!deferred.has(id) && <Transfers line={line} id={id} locale={locale} />}</td>
                </tr>
              ))}</tbody>
            </table>
          ))}
          {services.filter(service => service.segments.length > 1).map(service => (
            <p key={service.id}>{service.segments.map(segment => segment.line.stories[locale].title + " · " + labels[segment.type]).join(" → ")}</p>
          ))}
        </section>
        {(gallery.length > 0 || history.length > 0 || (line.description && routeCard !== networkMap)) && <div className={styles.details}>
        {line.description && routeCard !== networkMap && <p>{line.description[locale]}</p>}
        {gallery.length > 0 && <section>
          <h2>{labels.photos}</h2>
          <div className={styles.gallery}>
            {gallery.map(({ id, name, photo }) => (
              <a key={name.en} href={photo} target="_blank" rel="noreferrer">
                <Image src={preview(id)} width={480} height={270} alt="" unoptimized loading="lazy" />{name[locale]} ↗
              </a>
            ))}
          </div>
        </section>}
        {history.length > 0 && <section className={styles.history}>
          <h2>{labels.history}</h2>
          <ol>{history.map(({ date, text }) => <li key={date}><time dateTime={date}>{date}</time>{text[locale]}</li>)}</ol>
          <div className="guide-heading">
            {original && <Link className="guide-link" href={withLocale(original, locale)}>{labels.original} →</Link>}
            {report && <Link className="guide-link" href={withLocale(report, locale)}>{labels.report} →</Link>}
          </div>
        </section>}
        </div>}
      </div>
    </main>
  );
}
