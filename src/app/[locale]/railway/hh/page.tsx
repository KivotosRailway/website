import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo";
import { RailwayLinePage } from "../railway-line-page";
import { hoshino as line } from "@/data/railway";
import Image from "next/image";
import { StationBadge, Transfers } from "../signage";
import { getStation, openingStatus, servicesFor, stationNumber } from "@/data/railway";
import { hoshinoLabels } from "@/data/railway/HH/labels";
import { lineLabels } from "@/data/railway/shared/labels";
import styles from "./hoshino.module.css";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return pageMetadata(locale, line.href, line.stories[locale]);
}

export default async function LinePage({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const labels = lineLabels(locale);
  const copy = hoshinoLabels(locale);
  const { deferred } = openingStatus(line);
  const active = line.stations.filter(id => !deferred.has(id));
  const services = servicesFor(line.id).flatMap(service => service.segments.filter(segment => segment.line.id === line.id));
  const station = (id: string) => getStation(id).name[locale];
  const stationInfo = (id: string) => (
    <>
      {!getStation(id).photo && <a className={styles.diagram} href={line.routeCard} target="_blank" rel="noreferrer">
        <Image src={line.routeCard} width={5100} height={1700} alt={copy.diagram} unoptimized />
      </a>}
      {line.stationInfo(id).access && <p>{line.stationInfo(id).access?.[locale]}</p>}
      {!deferred.has(id) && <p>{services.filter(service => service.stops.includes(id)).map(service => labels[service.type]).join(" · ")} · {copy.call}</p>}
    </>
  );
  const comparison = (
    <details className={styles.stops}>
      <summary id="stops">{copy.stops}</summary>
      <p>{copy.note}</p>
      <div className={styles.scroll}>
      <table aria-labelledby="stops">
        <thead><tr><th>{copy.station}</th>{services.map(({ type }) => <th key={type}>{labels[type]}</th>)}</tr></thead>
        <tbody>{active.map(id => (
          <tr key={id} data-station={stationNumber(line, id)}>
            <th scope="row"><div className={styles.station}><StationBadge line={line} id={id} size={40} /><div>{station(id)}<Transfers line={line} id={id} locale={locale} compact /></div></div></th>
            {services.map(({ type, stops }) => (
              <td key={type} data-type={type}>
                <span role="img" aria-label={stops.includes(id) ? copy.call : copy.pass}>{stops.includes(id) ? "●" : "│"}</span>
              </td>
            ))}
          </tr>
        ))}</tbody>
      </table>
      </div>
    </details>
  );
  return <RailwayLinePage locale={locale} line={line} diagramTitle={copy.diagram}
    stationInfo={stationInfo} comparison={comparison} />;
}
