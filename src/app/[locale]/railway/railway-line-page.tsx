import { RouteExplorer } from "./route-explorer";
import Image from "next/image";
import Link from "next/link";
import { PageBreadcrumb } from "@/components/layout/page-breadcrumb";
import { lineLabels } from "@/data/railway/shared/labels";
import { Badge, StationBadge, Transfers } from "./signage";
import { openingStatus, getStation, type lines, servicesFor } from "@/data/railway";
import type { CSSProperties, ReactNode } from "react";
import { getLocaleMessages, type Locale, withLocale } from "@/lib/i18n";
import styles from "./line.module.css";

type Props = {
  locale: Locale;
  line: typeof lines[number];
  diagramTitle?: string;
  stationInfo?: (id: string) => ReactNode;
  comparison?: ReactNode;
};

export function RailwayLinePage({ locale, line, diagramTitle, stationInfo, comparison }: Props) {
  const { common, header } = getLocaleMessages(locale);
  const { title } = line.stories[locale];
  const labels = lineLabels(locale);
  const stations = line.stations.map(getStation);
  const { deferred, blocked } = openingStatus(line);
  const active = stations.filter(station => !deferred.has(station.id));
  const endpoints = active.length ? active : stations;

  const gallery = line.gallery.map(getStation);
  const services = servicesFor(line.id);
  const stats = [
    line.lengthKm && `${line.lengthKm} km`, line.vehicle, line.maxSpeed && `${line.maxSpeed} km/h`,
    ...services.flatMap(service => service.segments.filter(segment => segment.line.id === line.id && !service.example)
      .map(segment => `${labels[segment.type]} · ${segment.stops.length}${labels.count}`)),
  ].filter(Boolean);
  const { history, routeCard, original, report } = line;
  return (
    <main className={`title-page ${styles.line}`} style={{ "--line-color": line.color } as CSSProperties}>
      <div className="masthead">
        <div className="masthead-media" style={{ backgroundImage: `url("${getStation(line.coverStation).photo}")` }} />
        <div className="masthead-copy">
          <PageBreadcrumb ariaLabel={common.pagePosition} items={[
            { label: common.home, href: "/" }, { label: header.nav[2], href: "/railway" }, { label: title },
          ]} />
          <h1><Badge code={line.id} />{title}</h1>
          <p>{endpoints[0].name[locale]} {blocked.size || deferred.size ? "—" : "↔"} {endpoints[endpoints.length - 1].name[locale]}</p>
          <div className={styles.stats}>{line.lengthKm && <span>{stations.length}{labels.count}</span>}{stats.map((stat, index) => <span key={index}>{stat}</span>)}</div>
        </div>
      </div>
      <div className="guide">
        <section aria-labelledby="route-title">
          <div className="guide-heading">
            <h2 id="route-title">{labels.diagram}</h2>
            <a className="guide-link" href={routeCard} target="_blank" rel="noreferrer">{diagramTitle ?? labels.card}{line.asOf && " · " + line.asOf.replaceAll("-", ".")} ↗</a>
          </div>
          {line.exampleNumbers && <p className={styles.note}>{labels.sampleNumbers}</p>}
          <RouteExplorer
            names={stations.map(({ id, name }) => [line.stationNumbers[id], name[locale]].filter(Boolean).join(" · "))}
            initial={stations.indexOf(endpoints[0])}
            labels={{ stations: labels.stations, services: labels.services, previous: labels.previous, next: labels.next }}
            services={services.length > 0 && <>
                {comparison}
                {services.map(service => (
                  <details className={styles.service} key={service.id} data-service={service.id}>
                    <summary>
                      {labels[service.segments[0].type]} · {getStation(service.segments[0].stops[0]).name[locale]} → {getStation(service.segments.at(-1)!.stops.at(-1)!).name[locale]}
                      {service.example && <small>（{labels.example}）</small>}
                    </summary>
                    <section>
                    {service.segments.map((segment, index) => (
                      <div key={index} style={{ borderColor: segment.line.color }}>
                        <strong>{index > 0 && labels.through + " "}{segment.line.stories[locale].title} · {labels[segment.type]}</strong>
                        <p>{segment.stops.map((id, position) => (
                          <span key={id}>{position > 0 && " → "}<StationBadge line={segment.line} id={id} size={34} /> {getStation(id).name[locale]}</span>
                        ))}</p>
                      </div>
                    ))}
                    </section>
                  </details>
                ))}
                  </>}
          >
            {stations.map(({ id, name, text, photo }, index) => (
              <div className={styles.stop} key={id} data-deferred={deferred.has(id) || undefined}>
                <div className={styles.row}>
                  <label>
                    <input type="radio" name="station" defaultChecked={id === endpoints[0].id} aria-describedby={`stop-${index}`} />
                    <svg className={styles.track} style={{ color: deferred.has(id) ? "var(--muted)" : "var(--line-color)" }} width="24" height="48" aria-hidden="true">
                      {index > 0 && <line x1="12" x2="12" y1="0" y2="50%" stroke={blocked.has(index - 1) ? "var(--muted)" : "var(--line-color)"} strokeWidth="5" strokeDasharray={blocked.has(index - 1) ? "4 4" : undefined} />}
                      {index < stations.length - 1 && <line x1="12" x2="12" y1="50%" y2="100%" stroke={blocked.has(index) ? "var(--muted)" : "var(--line-color)"} strokeWidth="5" strokeDasharray={blocked.has(index) ? "4 4" : undefined} />}
                      <circle cx="12" cy="50%" r="7" stroke="currentColor" strokeWidth="3" />
                    </svg>
                    <StationBadge line={line} id={id} deferred={deferred.has(id)} />
                    <span>{name[locale]}</span>
                    {deferred.has(id) && <small>{labels.deferred}</small>}
                  </label>
                  {!deferred.has(id) && <Transfers line={line} id={id} locale={locale} compact />}
                </div>
                <article className={styles.detail} id={`stop-${index}`}>
                  {photo && <a href={photo} target="_blank" rel="noreferrer"><Image src={photo} width={960} height={540} alt={name[locale]} unoptimized /></a>}
                  <h3><StationBadge line={line} id={id} deferred={deferred.has(id)} size={56} />{name[locale]}{deferred.has(id) && ` · ${labels.deferred}`}</h3>
                  {text && <p>{text[locale]}</p>}
                  {!deferred.has(id) && <Transfers line={line} id={id} locale={locale} />}
                  {stationInfo?.(id)}
                  <div className={styles.neighbours}>
                    <span>{index > 0 && `← ${stations[index - 1].name[locale]}`}</span>
                    <span>{index + 1 < stations.length && `${stations[index + 1].name[locale]} →`}</span>
                  </div>
                </article>
              </div>
            ))}
          </RouteExplorer>
        </section>
        <section>
          <h2>{labels.photos}</h2>
          <div className={styles.gallery}>
            {gallery.map(({ name, photo }) => (
              <a key={name.en} href={photo} target="_blank" rel="noreferrer">
                <Image src={photo!} width={480} height={270} alt="" unoptimized />{name[locale]} ↗
              </a>
            ))}
          </div>
        </section>
        <section className={styles.history}>
          <h2>{labels.history}</h2>
          <ol>{history.map(({ date, text }) => <li key={date}><time dateTime={date}>{date}</time>{text[locale]}</li>)}</ol>
          <div className="guide-heading">
            {original && <Link className="guide-link" href={withLocale(original, locale)}>{labels.original} →</Link>}
            <Link className="guide-link" href={withLocale(report, locale)}>{labels.report} →</Link>
          </div>
        </section>
      </div>
    </main>
  );
}
