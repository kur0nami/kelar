import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle } from '@phosphor-icons/react';
import { LEARN_GUIDES } from '../data/learnGuides';

interface LearnPageProps {
  initialTopicSlug?: string | null;
  completedModuleIds: string[];
  onNavigate: (to: string) => void;
}

export function LearnPage({
  initialTopicSlug,
  completedModuleIds,
  onNavigate,
}: LearnPageProps) {
  const [selectedSlug, setSelectedSlug] = useState<string>(() => {
    const match = LEARN_GUIDES.find((g) => g.slug === initialTopicSlug);
    return match ? match.slug : LEARN_GUIDES[0].slug;
  });

  useEffect(() => {
    if (initialTopicSlug && LEARN_GUIDES.some((g) => g.slug === initialTopicSlug)) {
      setSelectedSlug(initialTopicSlug);
    }
  }, [initialTopicSlug]);

  const activeIndex = Math.max(
    0,
    LEARN_GUIDES.findIndex((g) => g.slug === selectedSlug),
  );
  const guide = LEARN_GUIDES[activeIndex];
  const prevGuide = activeIndex > 0 ? LEARN_GUIDES[activeIndex - 1] : null;
  const nextGuide = activeIndex < LEARN_GUIDES.length - 1 ? LEARN_GUIDES[activeIndex + 1] : null;

  const groupedGuides = useMemo(() => {
    const groups: { label: string; items: typeof LEARN_GUIDES }[] = [];
    for (const g of LEARN_GUIDES) {
      const existing = groups.find((grp) => grp.label === g.levelGroup);
      if (existing) existing.items.push(g);
      else groups.push({ label: g.levelGroup, items: [g] });
    }
    return groups;
  }, []);

  return (
    <section aria-labelledby="learn-heading" className="py-10 sm:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Breadcrumb Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-6 mb-8 border-b hairline">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="min-h-[44px] inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] rounded-md hover:bg-[var(--tone-2)] transition-colors"
          >
            <ArrowLeft size={15} weight="bold" aria-hidden="true" />
            <span>Kembali ke Beranda</span>
          </button>

          <div className="flex items-center gap-2">
            <span className="font-mono-excel text-xs text-[var(--text-muted)]">
              Panduan Konsep &amp; Sintaks
            </span>
          </div>
        </div>

        {/* 2-Column Documentation Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Rail: Progressive Level Topics */}
          <aside aria-label="Daftar Topik Materi" className="lg:col-span-4 space-y-5">
            <p className="font-mono-excel text-xs font-semibold uppercase tracking-wider text-[var(--accent-amber)]">
              {LEARN_GUIDES.length} Topik Berjenjang (Basic - Pivot)
            </p>
            <div className="space-y-5">
              {groupedGuides.map((grp) => (
                <div key={grp.label} className="space-y-2">
                  <p className="font-mono-excel text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    {grp.label}
                  </p>
                  <ul className="space-y-2">
                    {grp.items.map((item) => {
                      const selected = item.slug === guide.slug;
                      const done = completedModuleIds.includes(item.moduleId);
                      const orderLabel = String(item.order).padStart(2, '0');
                      return (
                        <li key={item.id}>
                          <button
                            type="button"
                            onClick={() => setSelectedSlug(item.slug)}
                            aria-current={selected ? 'page' : undefined}
                            className={`pressable w-full min-h-[54px] text-left p-3.5 rounded-xl border transition-[background-color,border-color,box-shadow,transform] duration-150 ease-[var(--ease-out)] flex items-start justify-between gap-3 ${
                              selected
                                ? 'border-[var(--brand-primary)] bg-[var(--tone-1)] card-surface'
                                : 'hairline bg-[var(--tone-2)]/50 hover:bg-[var(--tone-1)]'
                            }`}
                          >
                            <div>
                              <span className="font-mono-excel text-[11px] text-[var(--text-muted)] block">
                                {orderLabel} · {item.datasetTag}
                              </span>
                              <span className="text-sm font-semibold text-[var(--text-primary)] mt-0.5 block">
                                {item.title}
                              </span>
                            </div>
                            {done && (
                              <CheckCircle
                                size={16}
                                weight="fill"
                                className="text-[var(--brand-primary)] shrink-0 mt-1"
                                aria-label="Sudah lulus di Studio"
                              />
                            )}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          </aside>

          {/* Right Main Reading Canvas */}
          <article className="lg:col-span-8 space-y-8">
            <header className="space-y-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="font-mono-excel text-xs font-semibold text-[var(--accent-amber)] uppercase tracking-wider">
                  TOPIK {String(guide.order).padStart(2, '0')} / MATERI
                </span>
                <span className="font-mono-excel text-xs px-2.5 py-0.5 rounded-full bg-[var(--accent-amber-soft)] text-[var(--on-accent-soft)]">
                  {guide.datasetTag}
                </span>
              </div>
              <h1
                id="learn-heading"
                className="font-display text-3xl sm:text-5xl font-semibold tracking-tight text-[var(--text-primary)]"
              >
                {guide.title}
              </h1>
              <p className="text-base sm:text-lg text-[var(--text-secondary)] max-w-[65ch] leading-relaxed">
                {guide.summary}
              </p>
            </header>

            {/* When to use */}
            <div className="rounded-xl border hairline bg-[var(--tone-2)]/70 p-5 sm:p-6 space-y-1.5">
              <h2 className="text-xs font-mono-excel font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Kapan Dipakai di Kantor
              </h2>
              <p className="text-sm sm:text-base text-[var(--text-primary)] max-w-[65ch] leading-relaxed">
                {guide.whenToUse}
              </p>
            </div>

            {/* Visual Formula Blueprint */}
            <div className="border hairline rounded-xl bg-[var(--tone-1)] p-6 sm:p-7 studio-shell space-y-5">
              <div className="pb-4 border-b hairline">
                <span className="font-mono-excel text-[11px] uppercase tracking-wider text-[var(--text-muted)] block mb-2">
                  Anatomi Rumus
                </span>
                <div className="font-mono-excel text-sm sm:text-base font-medium overflow-x-auto">
                  {guide.tokens.map((tok, i) => {
                    const cls =
                      tok.role === 'key'
                        ? 'text-[var(--accent-amber)] font-semibold'
                        : tok.role === 'range'
                          ? 'text-[var(--text-primary)] underline decoration-[var(--border-strong)]/40 underline-offset-4'
                          : tok.role === 'return'
                            ? 'text-[var(--brand-primary)] font-semibold'
                            : tok.role === 'fn'
                              ? 'text-[var(--text-primary)] font-semibold'
                              : 'text-[var(--text-muted)]';
                    return (
                      <span key={i} className={cls}>
                        {tok.text}
                      </span>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs font-mono-excel">
                <span className="px-2.5 py-1 rounded-md bg-[var(--accent-amber-soft)] text-[var(--on-accent-soft)] font-medium">
                  {guide.stepOne}
                </span>
                <ArrowRight size={14} weight="bold" className="text-[var(--text-muted)] shrink-0" aria-hidden="true" />
                <span className="px-2.5 py-1 rounded-md bg-[var(--bg-cell-target)] text-[var(--brand-primary)] font-semibold">
                  {guide.stepTwo}
                </span>
              </div>

              <div className="border hairline rounded-lg overflow-hidden bg-[var(--tone-1)]">
                <table className="w-full table-fixed border-collapse text-xs sm:text-sm font-mono-excel">
                  <tbody>
                    {guide.gridCells.map((row, rIdx) => (
                      <tr key={rIdx} className="border-b hairline last:border-b-0">
                        {row.map((cell, cIdx) => {
                          let cellClasses = 'bg-[var(--tone-1)] text-[var(--text-secondary)]';
                          if (cell.role === 'header') {
                            cellClasses = 'bg-[var(--tone-2)] text-[var(--text-primary)] font-semibold text-xs';
                          } else if (cell.role === 'search') {
                            cellClasses = 'bg-[var(--tone-2)]/60 text-[var(--text-primary)]';
                          } else if (cell.role === 'key') {
                            cellClasses =
                              'bg-[var(--accent-amber-soft)] text-[var(--on-accent-soft)] font-semibold ring-2 ring-inset ring-[var(--accent-amber)]';
                          } else if (cell.role === 'return') {
                            cellClasses =
                              'bg-[var(--bg-cell-active)] text-[var(--brand-primary)] font-semibold ring-2 ring-inset ring-[var(--brand-primary)]';
                          }
                          return (
                            <td
                              key={cIdx}
                              className={`h-11 px-3 text-center border-r hairline last:border-r-0 truncate ${cellClasses}`}
                            >
                              {cell.label}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Before / After mini strip */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono-excel pt-1">
                <div className="p-3 rounded-lg bg-[var(--danger-soft)] text-[var(--danger)]">
                  <span className="block font-semibold uppercase text-[10px] mb-1">Sebelum Rumus</span>
                  {guide.beforeSample}
                </div>
                <div className="p-3 rounded-lg bg-[var(--bg-cell-target)] text-[var(--brand-primary)]">
                  <span className="block font-semibold uppercase text-[10px] mb-1">Setelah Rumus</span>
                  {guide.afterSample}
                </div>
              </div>
            </div>

            {/* Arguments & Office Trap */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              <div className="md:col-span-7 space-y-3">
                <h2 className="font-display text-2xl font-semibold text-[var(--text-primary)]">
                  Arti Tiap Argumen
                </h2>
                <dl className="divide-y hairline border-t border-b hairline">
                  {guide.arguments.map((arg) => (
                    <div key={arg.name} className="py-3">
                      <dt className="font-mono-excel text-xs font-semibold text-[var(--text-primary)]">
                        {arg.name}
                      </dt>
                      <dd className="text-sm text-[var(--text-secondary)] mt-0.5">
                        {arg.desc}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="md:col-span-5">
                <div className="rounded-xl p-5 bg-[var(--accent-amber-soft)] text-[var(--on-accent-soft)] space-y-2">
                  <h2 className="font-mono-excel text-xs font-semibold uppercase tracking-wider">
                    Jebakan Kantor
                  </h2>
                  <p className="text-sm leading-relaxed">{guide.officeTrap}</p>
                </div>
              </div>
            </div>

            {/* Bottom Action Bar: Topic Navigation + CTA to Studio Practice */}
            <div className="pt-6 border-t hairline flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                {prevGuide && (
                  <button
                    type="button"
                    onClick={() => setSelectedSlug(prevGuide.slug)}
                    className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border hairline rounded-md bg-[var(--tone-1)] text-[var(--text-primary)] hover:bg-[var(--tone-2)]"
                  >
                    <ArrowLeft size={14} weight="bold" aria-hidden="true" />
                    <span>{String(prevGuide.order).padStart(2, '0')}. {prevGuide.title.split(' ')[0]}</span>
                  </button>
                )}
                {nextGuide && (
                  <button
                    type="button"
                    onClick={() => setSelectedSlug(nextGuide.slug)}
                    className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border hairline rounded-md bg-[var(--tone-1)] text-[var(--text-primary)] hover:bg-[var(--tone-2)]"
                  >
                    <span>{String(nextGuide.order).padStart(2, '0')}. {nextGuide.title.split(' ')[0]}</span>
                    <ArrowRight size={14} weight="bold" aria-hidden="true" />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => onNavigate(`/latihan?modul=${guide.slug}`)}
                className="btn-tactile min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-md bg-[var(--brand-primary)] text-[var(--on-brand-primary)] hover:bg-[var(--brand-primary-hover)]"
              >
                <span>Praktek Topik Ini di Studio</span>
                <ArrowRight size={16} weight="bold" aria-hidden="true" />
              </button>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
