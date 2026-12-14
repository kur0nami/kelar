import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Copy } from '@phosphor-icons/react';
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
  const [copiedFormula, setCopiedFormula] = useState(false);

  useEffect(() => {
    if (initialTopicSlug && LEARN_GUIDES.some((g) => g.slug === initialTopicSlug)) {
      setSelectedSlug(initialTopicSlug);
    }
  }, [initialTopicSlug]);

  useEffect(() => {
    setCopiedFormula(false);
  }, [selectedSlug]);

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
      const existing = groups.find((grp) => grp.label === g.shortGroup);
      if (existing) existing.items.push(g);
      else groups.push({ label: g.shortGroup, items: [g] });
    }
    return groups;
  }, []);

  const orderLabel = String(guide.order).padStart(2, '0');
  const isCompleted = completedModuleIds.includes(guide.moduleId);
  const fullFormulaText = guide.tokens.map((t) => t.text).join('');

  const handleCopyFormula = async () => {
    try {
      await navigator.clipboard.writeText(fullFormulaText);
      setCopiedFormula(true);
      window.setTimeout(() => setCopiedFormula(false), 1500);
    } catch {
      // Clipboard unavailable in restricted context
    }
  };

  return (
    <section aria-labelledby="learn-heading" className="bg-[var(--bg-canvas)]">
      {/* Mobile / Tablet Compact Chapter Switcher */}
      <div className="lg:hidden border-b hairline bg-[var(--tone-2)] px-4 py-2.5 flex items-center justify-between gap-3">
        <label htmlFor="mobile-topic-select" className="font-mono-excel text-[11px] font-semibold text-[var(--text-muted)] shrink-0">
          Bab ({orderLabel}/{String(LEARN_GUIDES.length).padStart(2, '0')})
        </label>
        <select
          id="mobile-topic-select"
          value={guide.slug}
          onChange={(e) => setSelectedSlug(e.target.value)}
          className="flex-1 min-w-0 min-h-[38px] px-2.5 py-1.5 text-xs font-medium rounded-md border hairline bg-[var(--bg-surface)] text-[var(--text-primary)]"
        >
          {groupedGuides.map((grp) => (
            <optgroup key={grp.label} label={grp.label}>
              {grp.items.map((item) => (
                <option key={item.id} value={item.slug}>
                  {String(item.order).padStart(2, '0')}. {item.shortTitle}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
      </div>

      {/* 3-Column Stripe Docs / Editorial Layout */}
      <div className="max-w-[1340px] mx-auto px-4 sm:px-7 grid grid-cols-1 lg:grid-cols-[236px_minmax(0,1fr)] xl:grid-cols-[236px_minmax(0,1fr)_210px] gap-8 lg:gap-11 items-start">
        {/* Left Borderless Sticky Tree Index */}
        <aside
          aria-label="Daftar Bab Materi"
          className="hidden lg:block sticky top-12 py-7 max-h-[calc(100dvh-48px)] overflow-y-auto thin-scroll"
        >
          {groupedGuides.map((grp) => (
            <div key={grp.label} className="mb-5 last:mb-0">
              <p className="text-[11.5px] font-semibold text-[var(--text-primary)] mb-1.5 pl-2.5">
                {grp.label}
              </p>
              <ul className="border-l hairline pl-2.5 space-y-0.5">
                {grp.items.map((item) => {
                  const selected = item.slug === guide.slug;
                  const done = completedModuleIds.includes(item.moduleId);
                  const idxStr = String(item.order).padStart(2, '0');
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => setSelectedSlug(item.slug)}
                        aria-current={selected ? 'page' : undefined}
                        className={`w-full -ml-[11px] pl-3 pr-2 py-1.5 border-l-2 text-left text-[12.75px] flex items-center justify-between gap-2 transition-colors ${
                          selected
                            ? 'border-[var(--brand-primary)] text-[var(--text-primary)] font-semibold'
                            : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        <span className="flex items-baseline gap-2 min-w-0">
                          <span
                            className={`font-mono-excel tabular-nums text-[11px] shrink-0 ${
                              selected ? 'text-[var(--brand-primary)]' : 'text-[var(--text-muted)]'
                            }`}
                          >
                            {idxStr}
                          </span>
                          <span className="truncate">{item.shortTitle}</span>
                        </span>
                        {done && (
                          <span
                            className="w-1.5 h-1.5 rounded-full bg-[var(--brand-primary)] shrink-0"
                            title="Lulus di Studio"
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
        </aside>

        {/* Center Editorial Reading Column */}
        <article className="max-w-[688px] w-full py-6 sm:py-8 min-w-0">
          <div className="flex items-center gap-2 text-[12.5px] text-[var(--text-muted)] mb-3">
            <span>{guide.shortGroup}</span>
            <span className="text-[var(--border-line)]">/</span>
            <strong className="font-semibold text-[var(--brand-primary)]">Bab {orderLabel}</strong>
          </div>

          <h1
            id="learn-heading"
            className="font-display text-3xl sm:text-[38px] font-semibold leading-[1.12] tracking-[-0.025em] text-[var(--text-primary)] mb-3"
          >
            {guide.title}
          </h1>

          <p className="text-[15.5px] leading-[1.62] text-[var(--text-secondary)] max-w-[62ch] mb-7">
            {guide.summary} {guide.whenToUse}
          </p>

          {/* Authentic Excel Worksheet Specimen */}
          <div
            id="contoh-worksheet"
            className="border hairline rounded-lg bg-[var(--bg-surface)] overflow-hidden mb-7"
          >
            <div className="px-3 py-2 bg-[var(--tone-2)] border-b hairline flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono-excel text-[11.5px] text-[var(--text-secondary)]">
                {guide.fileName}
              </span>
              <button
                type="button"
                onClick={handleCopyFormula}
                className="active:scale-[0.97] transition-transform min-h-[28px] inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-mono-excel font-medium rounded border hairline bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--tone-3)]"
              >
                {copiedFormula ? (
                  <>
                    <Check size={12} weight="bold" className="text-[var(--brand-primary)]" aria-hidden="true" />
                    <span className="text-[var(--brand-primary)]">Tersalin</span>
                  </>
                ) : (
                  <>
                    <Copy size={12} weight="bold" aria-hidden="true" />
                    <span>Salin Rumus</span>
                  </>
                )}
              </button>
            </div>

            <div className="px-3 py-2 border-b hairline bg-[var(--bg-surface)] flex items-center gap-2.5 font-mono-excel text-xs overflow-x-auto thin-scroll">
              <span className="px-2 py-0.5 rounded bg-[var(--tone-2)] border hairline text-[11.5px] font-semibold text-[var(--text-primary)] shrink-0">
                {guide.activeCellRef}
              </span>
              <span className="italic font-semibold text-[var(--accent-amber)] shrink-0">fx</span>
              <span className="whitespace-nowrap">
                {guide.tokens.map((tok, i) => {
                  const cls =
                    tok.role === 'fn' || tok.role === 'return'
                      ? 'text-[var(--brand-primary)] font-semibold'
                      : tok.role === 'key'
                        ? 'text-[var(--accent-amber)] font-semibold'
                        : tok.role === 'range'
                          ? 'text-[var(--text-primary)] font-medium'
                          : 'text-[var(--text-muted)]';
                  return (
                    <span key={i} className={cls}>
                      {tok.text}
                    </span>
                  );
                })}
              </span>
            </div>

            <div className="overflow-x-auto thin-scroll">
              <table className="w-full min-w-[520px] border-collapse font-mono-excel text-[11.5px] tabular-nums">
                <thead>
                  <tr className="bg-[var(--tone-2)] border-b hairline text-[var(--text-muted)] text-[10.5px]">
                    <th className="w-8 py-1 px-1.5 text-center border-r hairline font-medium">#</th>
                    {guide.specimenCols.map((colLetter) => (
                      <th key={colLetter} className="py-1 px-2.5 text-center border-r hairline last:border-r-0 font-medium">
                        {colLetter}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {guide.gridCells.map((row, rIdx) => (
                    <tr key={rIdx} className="border-b hairline last:border-b-0">
                      <td className="w-8 py-1.5 px-1.5 text-center border-r hairline bg-[var(--tone-2)] text-[var(--text-muted)] text-[10.5px]">
                        {rIdx + 1}
                      </td>
                      {row.map((cell, cIdx) => {
                        let cellCls = 'bg-[var(--bg-surface)] text-[var(--text-secondary)]';
                        if (cell.role === 'header') {
                          cellCls = 'bg-[var(--bg-canvas)] text-[var(--text-primary)] font-sans font-semibold';
                        } else if (cell.role === 'search') {
                          cellCls = 'bg-[var(--bg-cell-target)]/45 text-[var(--text-primary)]';
                        } else if (cell.role === 'key') {
                          cellCls = 'bg-[var(--accent-amber-soft)] text-[var(--on-accent-soft)] font-sans font-medium';
                        } else if (cell.role === 'return') {
                          cellCls =
                            'bg-[var(--bg-cell-target)] text-[var(--brand-primary)] font-semibold ring-[1.5px] ring-inset ring-[var(--brand-primary)]';
                        }
                        return (
                          <td
                            key={cIdx}
                            className={`py-1.5 px-2.5 border-r hairline last:border-r-0 whitespace-nowrap ${cellCls}`}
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

            <div className="px-3 py-2 bg-[var(--bg-canvas)] border-t hairline text-xs text-[var(--text-secondary)] flex flex-wrap items-center justify-between gap-2">
              <span>
                {guide.stepOne} &rarr; {guide.stepTwo}
              </span>
              <span className="font-mono-excel font-semibold text-[var(--brand-primary)]">
                {guide.datasetTag}
              </span>
            </div>
          </div>

          {/* Hairline Argumen Specification Table */}
          <div id="fungsi-argumen" className="mb-6">
            <h2 className="font-display text-[21px] font-semibold tracking-tight text-[var(--text-primary)] mb-2.5">
              Fungsi &amp; Perilaku Data
            </h2>
            <table className="w-full border-collapse border-t hairline">
              <tbody>
                {guide.arguments.map((arg) => (
                  <tr key={arg.name} className="border-b hairline">
                    <td className="block sm:table-cell sm:w-[190px] pt-2.5 sm:py-2.5 sm:pr-4 align-top font-mono-excel text-xs font-semibold text-[var(--text-primary)]">
                      {arg.name}
                    </td>
                    <td className="block sm:table-cell pb-2.5 sm:py-2.5 align-top text-[13.5px] text-[var(--text-secondary)] leading-relaxed">
                      {arg.desc}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Left-Rule Field Note */}
          <div
            id="catatan-lapangan"
            className="border-l-2 border-[var(--accent-amber)] pl-3.5 py-0.5 mb-7 text-[13.5px] text-[var(--text-secondary)] leading-relaxed"
          >
            <strong className="text-[var(--text-primary)] font-semibold">Catatan lapangan: </strong>
            {guide.officeTrap}
          </div>

          {/* Prev / Next + Direct Studio Launch */}
          <div className="pt-5 border-t hairline flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {prevGuide && (
                <button
                  type="button"
                  onClick={() => setSelectedSlug(prevGuide.slug)}
                  className="active:scale-[0.98] transition-transform min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border hairline rounded-md bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--tone-2)]"
                >
                  <ArrowLeft size={13} weight="bold" aria-hidden="true" />
                  <span>Bab {String(prevGuide.order).padStart(2, '0')}</span>
                </button>
              )}
              {nextGuide && (
                <button
                  type="button"
                  onClick={() => setSelectedSlug(nextGuide.slug)}
                  className="active:scale-[0.98] transition-transform min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border hairline rounded-md bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--tone-2)]"
                >
                  <span>
                    Bab {String(nextGuide.order).padStart(2, '0')}: {nextGuide.shortTitle}
                  </span>
                  <ArrowRight size={13} weight="bold" aria-hidden="true" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => onNavigate(`/latihan?modul=${guide.slug}`)}
              className="active:scale-[0.98] transition-transform min-h-[40px] inline-flex items-center gap-2 px-4 py-2 text-[13px] font-semibold rounded-md bg-[var(--brand-primary)] text-[var(--on-brand-primary)] hover:bg-[var(--brand-primary-hover)]"
            >
              <span>Buka di Studio Latihan</span>
              <ArrowRight size={14} weight="bold" aria-hidden="true" />
            </button>
          </div>
        </article>

        {/* Right Metadata & Anchor Rail */}
        <aside aria-label="Ringkasan bab" className="hidden xl:block sticky top-12 py-8 text-xs">
          <p className="text-[11px] font-semibold text-[var(--text-primary)] mb-2">Di bab ini</p>
          <ul className="border-l hairline mb-6 space-y-1">
            <li>
              <a
                href="#contoh-worksheet"
                className="block -ml-px pl-3 py-1 border-l-2 border-[var(--text-primary)] text-[var(--text-primary)] font-semibold"
              >
                Contoh Worksheet
              </a>
            </li>
            <li>
              <a
                href="#fungsi-argumen"
                className="block -ml-px pl-3 py-1 border-l-2 border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                Fungsi &amp; Perilaku Data
              </a>
            </li>
            <li>
              <a
                href="#catatan-lapangan"
                className="block -ml-px pl-3 py-1 border-l-2 border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                Catatan Lapangan
              </a>
            </li>
          </ul>

          <div className="border-t hairline pt-3.5 space-y-2 text-[11.5px]">
            <div className="flex justify-between gap-2">
              <span className="text-[var(--text-muted)]">File</span>
              <span className="font-mono-excel text-[var(--text-primary)] font-medium truncate">
                {guide.fileName}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[var(--text-muted)]">Dataset</span>
              <span className="font-mono-excel text-[var(--text-primary)] font-medium">
                {guide.datasetTag.replace('Latihan ', '')}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[var(--text-muted)]">Status</span>
              <span
                className={`font-mono-excel font-semibold ${
                  isCompleted ? 'text-[var(--brand-primary)]' : 'text-[var(--text-secondary)]'
                }`}
              >
                {isCompleted ? 'Lulus' : 'Belum diuji'}
              </span>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
