import Link from "next/link";
import { type Locale, withLocale } from "@/lib/i18n";
import { getStation, transfersFor, lines, railwayDirectory, stationNumber } from "@/data/railway";
import { lineLabels } from "@/data/railway/shared/labels";
import symbols from "@/data/railway/shared/symbols.json";
import styles from "./signage.module.css";

type Route = typeof lines[number];
type SymbolInfo = { color: string; shape?: string; text?: string; name?: Record<Locale, string> };
const catalog: Record<string, SymbolInfo> = symbols;

export function Badge({ code, number, deferred, size = 48 }: {
  code: string; number?: string; deferred?: boolean; size?: number;
}) {
  const icon: SymbolInfo = catalog[code] ?? railwayDirectory.find(item => item.id === code)!;
  if (!icon) throw new Error("Unknown railway symbol: " + code);
  const color = deferred ? "#85888e" : icon.color;
  const round = icon.shape === "circle";
  const prefix = icon.text ?? code;
  const digits = number?.replace(/^([A-Za-z]+)(?=\d)/, "");
  return (
    <svg className={styles.badge} data-code={number ?? code} width={size} height={size} viewBox="0 0 100 100"
      role="img" aria-label={number ?? prefix} textAnchor="middle" fill={round ? "white" : number ? color : "#292929"}>
      {round ? <circle cx="50" cy="50" r="50" fill={color} /> : <rect x="5" y="5" width="90" height="90" rx="14" strokeWidth="10" stroke={color} fill="white" />}
      {digits ? <>
        {round && <path stroke="white" strokeWidth="4" d="M6 50H94" />}
        <text x="50" y={round ? 42 : 39} fontSize={round ? 44 : 31}>{prefix}</text>
        <text x="50" y={round ? 89 : 81} fontSize={Math.min(round ? 44 : 48, 112 / digits.length)} fontWeight="500">{digits}</text>
      </> : <text x="50" y={round ? 77 : 67} fontSize={round ? 78 : 48} fontWeight="600">{prefix}</text>}
    </svg>
  );
}

export function StationBadge({ line, id, deferred, size = 44 }: { line: Route; id: string; deferred?: boolean; size?: number }) {
  const number = stationNumber(line, id);
  return <Badge code={line.id} number={number} deferred={deferred} size={size} />;
}

export function Transfers({ line, id, locale }: { line: Route; id: string; locale: Locale }) {
  const { direct, outside } = transfersFor(id, line.id);
  if (!direct.length && !outside.length) return null;
  const exit = lineLabels(locale).exitTransfer;
  const icon = ({ line: code, station, via, exit: walk }: typeof direct[number]) => {
    const destination = railwayDirectory.find(item => item.id === code);
    const name = destination?.stories[locale].title ?? catalog[code]?.name?.[locale] ?? code;
    const note = station ? getStation(station).name[locale] : via?.[locale] ?? (walk ? exit : undefined);
    const title = note ? [name, exit, note !== exit && note].filter(Boolean).join(" · ") : name;
    const content = <><Badge code={code} size={28} />{note && <small>{note}</small>}</>;
    if (!destination) return <span key={code} title={title}>{content}</span>;
    const anchor = station ?? (via ? undefined : id);
    return <Link key={code} href={withLocale(destination.href + (anchor ? "#" + anchor : ""), locale)}
      aria-label={title} title={title}>{content}</Link>;
  };
  return <span className={styles.icons}>
    {direct.length > 0 && <span>{direct.map(icon)}</span>}
    {outside.length > 0 && <span className={styles.outside} role="group" aria-label={exit}>{outside.map(icon)}</span>}
  </span>;
}
