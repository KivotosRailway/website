import { marked, Renderer } from "marked";
import { imageMap } from "@/lib/image-map.generated";

export type ArticleHeading = { id: string; label: string };

export function markdownToHtml(markdown: string, headings?: ArticleHeading[]): string {
  const localizedMarkdown = markdown.replace(/https?:\/\/[^\s)>'"]+/g, (url) => imageMap[url.replace(/[.,;:!?]+$/, "")] ?? url);
  const renderer = new Renderer();
  const renderImage = renderer.image.bind(renderer);
  renderer.image = (token) => renderImage(token).replace("<img ", '<img loading="lazy" decoding="async" ');
  if (headings) {
    const renderHeading = renderer.heading.bind(renderer);
    renderer.heading = (token) => {
      const result = renderHeading(token);
      if (token.depth > 2) return result;
      const id = "section-" + (headings.length + 1);
      headings.push({ id, label: token.text });
      return result.replace(">", ' id="' + id + '">');
    };
  }
  return marked.parse(localizedMarkdown, { gfm: true, breaks: false, renderer }) as string;
}
