"use client";

import { useRouteLocale } from "@/components/layout/locale-context";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import type { NewsSummary } from "@/data/news";
import { toDateTimeAttribute } from "@/lib/format";
import { getInitialLocale, withLocale, getLocaleMessages, type Locale } from "@/lib/i18n";

const ITEMS_PER_PAGE = 6;

export function NewsList({ news }: { news: NewsSummary[] }) {
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [locale, setLocale] = useState<Locale>(useRouteLocale());
  const [currentPage, setCurrentPage] = useState(1);
  const [listView, setListView] = useState(true);
  const messages = getLocaleMessages(locale);

  useEffect(() => {
    const syncLocale = () => setLocale(getInitialLocale());
    syncLocale();
    window.addEventListener("kr-locale-change", syncLocale);
    window.addEventListener("storage", syncLocale);
    return () => {
      window.removeEventListener("kr-locale-change", syncLocale);
      window.removeEventListener("storage", syncLocale);
    };
  }, []);

  const categories = Array.from(new Set(news.map((item) => item.category).filter(Boolean)));
  const visibleNews = activeCategory
    ? news.filter((item) => item.category === activeCategory)
    : news;

  const totalPages = Math.ceil(visibleNews.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const paginatedNews = visibleNews.slice(startIndex, endIndex);

  const handlePrevious = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleCategoryChange = (category: string | null) => {
    setActiveCategory(category);
    setCurrentPage(1);
  };

  const handleNext = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handlePageClick = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <>
      <div className="news-toolbar" aria-label={messages.common.newsToolbar}>
        <div className="news-toolbar-actions">
          <button
            type="button"
            aria-pressed={activeCategory === null}
            className={`news-filter-button${activeCategory === null ? " active" : ""}`}
            onClick={() => handleCategoryChange(null)}
          >
            {messages.common.all}
          </button>
          {categories.map((category) => (
            <button
              key={category}
              aria-pressed={activeCategory === category}
              type="button"
              className={`news-filter-button${activeCategory === category ? " active" : ""}`}
              onClick={() => handleCategoryChange(category)}
            >
              {category}
            </button>
          ))}
        </div>
        <div className="news-toolbar-right">
          <button
            type="button"
            className="news-view-toggle"
            aria-label={listView ? messages.common.gridView : messages.common.listView}
            aria-pressed={listView}
            title={listView ? messages.common.gridView : messages.common.listView}
            onClick={() => setListView((current) => !current)}
          >
            {listView ? "▦" : "☰"}
          </button>
        </div>
      </div>

      {paginatedNews.length === 0 ? (
        <p className="news-empty">{activeCategory ? messages.common.noMatchingNews : messages.common.emptyNews}</p>
      ) : (
        <div className={`news-list-grid${listView ? " news-list-grid--list" : ""}`}>
          {paginatedNews.map((item, index) => listView && index > 0 ? (
            <Link key={item.id} className="news-row" href={withLocale(item.href, locale)} prefetch={false}>
              <time dateTime={toDateTimeAttribute(item.date)}>{item.date.split(" ")[0]}</time>
              <span>{item.title}</span><span aria-hidden="true">›</span>
            </Link>
          ) : (
            <article key={item.id} className="news-list-card">
              <Link href={withLocale(item.href, locale)} className="news-list-link" prefetch={false}>
                <div className="news-list-cover"><Image src={item.cover} alt="" fill sizes="(max-width: 768px) 100vw, 560px" loading="lazy" unoptimized /></div>
                <div className="news-list-meta">
                  <span className="news-list-tag">{item.category}</span>
                  <h2>{item.title}</h2>
                  <time dateTime={toDateTimeAttribute(item.date)}>{item.date}</time>
                </div>
              </Link>
            </article>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="news-pagination">
          <button
            type="button"
            className="news-pagination-button"
            onClick={handlePrevious}
            disabled={currentPage === 1}
            aria-label={messages.common.previousPage}
          >
            ←
          </button>

          {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
            <button
              key={page}
              type="button"
              className={`news-pagination-button${currentPage === page ? " active" : ""}`}
              onClick={() => handlePageClick(page)}
              aria-label={messages.common.pageNumber.replace("{page}", String(page))}
              aria-current={currentPage === page ? "page" : undefined}
            >
              {page}
            </button>
          ))}

          <button
            type="button"
            className="news-pagination-button"
            onClick={handleNext}
            disabled={currentPage === totalPages}
            aria-label={messages.common.nextPage}
          >
            →
          </button>
        </div>
      )}
    </>
  );
}

