import { z } from "zod";

const text = z.string().trim().min(1);
const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const code = z.string().regex(/^[A-Z][A-Z0-9]*$/);
const translation = z.strictObject({
  "zh-Hans": text, "zh-Hant": text.optional(), en: text.optional(), jp: text.optional(),
}).transform(value => ({ "zh-Hans": value["zh-Hans"], "zh-Hant": value["zh-Hant"] ?? value["zh-Hans"],
  en: value.en ?? value["zh-Hans"], jp: value.jp ?? value["zh-Hans"] }));
const color = z.string().regex(/^#[0-9a-fA-F]{6}$/);
const shape = z.enum(["square", "circle"]);
const status = z.enum(["open", "deferred", "suspended", "planned", "closed"]);
const header = { $schema: text.optional() };
const endpoints = { from: slug, to: slug, path: z.number().int().nonnegative().optional().describe("多路径时指定路径序号，从 0 开始") };
const service = z.strictObject({
  id: text, example: z.boolean().default(false),
  segments: z.array(z.strictObject({
    ...endpoints, line: code, type: z.enum(["local", "rapid"]),
    stops: z.union([z.literal("all"), z.array(slug).min(2), z.strictObject({ mode: z.literal("except"), stations: z.array(slug) })]),
  })).min(1),
});
export type Service = z.output<typeof service>;

export const schemas = {
  operator: z.strictObject({ ...header, id: slug, name: translation, logo: text.optional() }),
  station: z.strictObject({ ...header, id: slug, name: translation, text: translation.optional(), access: translation.optional(), photo: text.optional() }),
  line: z.strictObject({
    ...header, id: code.describe("内部线路标识，与目录名一致"), code: code.describe("图标显示编号"),
    slug: slug.describe("网址中的线路标识，改名时保持不变"), operator: slug, name: translation,
    description: translation.optional(), badge: z.strictObject({ color, shape }),
    lengthKm: z.number().positive().optional(), maxSpeed: z.number().positive().optional(), vehicle: text.optional(),
    asOf: text.optional(), coverStation: slug.optional(), exampleNumbers: z.boolean().default(false),
    links: z.strictObject({ diagram: text.optional(), diagramTitle: translation.optional(),
      report: text.optional(), original: text.optional() }).optional(),
  }),
  stations: z.strictObject({
    ...header, stations: z.array(z.strictObject({ id: slug, number: text.optional(),
      status: status.default("open").describe("车站状态，不影响列车通过") })).min(2),
    paths: z.array(z.array(slug).min(2)).min(1).optional().describe("支线、独立区段或环线的站序"),
    sections: z.array(z.strictObject({ ...endpoints, status })).default([]).describe("区间状态，双向生效"),
  }),
  history: z.strictObject({ ...header, history: z.array(z.strictObject({ date: text, text: translation })) }),
  gallery: z.strictObject({ ...header, stations: z.array(slug).describe("相册引用的本站线路车站 ID") }),
  services: z.strictObject({ ...header, services: z.array(service) }),
  external: z.strictObject({ ...header, id: code, color, text: text.optional(), name: translation.optional(), shape: shape.optional() }),
  transfers: z.strictObject({ ...header, station: slug, connections: z.array(z.strictObject({
    type: z.enum(["walk", "exit", "external"]), to: slug.optional(), lines: z.array(code).min(1),
    fromLines: z.array(code).min(1).optional(), reverseLines: z.array(code).min(1).optional(),
    oneWay: z.boolean().optional(),
  })) }),
};
export type Config<Key extends keyof typeof schemas> = z.output<(typeof schemas)[Key]>;
