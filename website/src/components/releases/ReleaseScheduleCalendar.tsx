/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import Link from '@docusaurus/Link';
import {
  Fragment,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';

import {
  DOW_SHORT,
  GITHUB_RELEASES_API_URL,
  GITHUB_RELEASES_PAGE_URL,
  MONTH_NAMES,
  SSR_DEFAULT_AS_OF,
  addDays,
  buildCSV,
  buildICS,
  buildJSON,
  buildOverviewMarkdown,
  buildRcMarkdown,
  buildReleaseSchedule,
  diffDays,
  formatPrettyDate,
  formatShortDate,
  getLocalTodayISO,
  parseGitHubReleases,
  parseISO,
  type BreakingCadenceMode,
  type GitHubReleaseApiItem,
  type GitHubSeriesData,
  type IcsOptions,
  type MilestoneKind,
  type ReleaseMilestone,
  type ScheduleResult,
  type ScheduledRelease,
  type VersioningMode,
} from './releaseSchedule';
import styles from './ReleaseScheduleCalendar.module.css';

type ActiveTab = 'schedule' | 'calendar' | 'timeline' | 'export';
type CalendarMode = 'year' | 'month';
type ExportFormat = 'overview-md' | 'rc-md' | 'ics' | 'csv' | 'json';
type GitHubSyncState = 'idle' | 'loading' | 'synced' | 'error';

interface CalendarEvent {
  version: string;
  kind: MilestoneKind;
  label: string;
  code: string;
  date: string;
}

export interface ReleaseScheduleCalendarProps {
  /** Initial number of future releases to project (default: 6). */
  defaultFutureCount?: number;
  /** Whether to show published historical releases on load (default: true). */
  defaultShowHistory?: boolean;
}

const GITHUB_CACHE_KEY = 'rn-release-schedule-gh-v1';
const GITHUB_CACHE_TTL_MS = 15 * 60 * 1000;

function pillVariantClass(
  variant: 'success' | 'info' | 'primary' | 'warning' | 'danger' | 'secondary'
): string {
  switch (variant) {
    case 'success':
      return styles.pillSuccess;
    case 'info':
      return styles.pillInfo;
    case 'primary':
      return styles.pillPrimary;
    case 'warning':
      return styles.pillWarning;
    case 'danger':
      return styles.pillDanger;
    case 'secondary':
      return styles.pillSecondary;
  }
}

function supportBadge(r: ScheduledRelease): ReactNode {
  if (r.support === 'Future') {
    if (r.inRC) {
      return (
        <span className={`${styles.pill} ${styles.pillPrimary}`}>
          Future · In RC
        </span>
      );
    }
    return <span className={`${styles.pill} ${styles.pillInfo}`}>Future</span>;
  }
  if (r.support === 'Active') {
    return (
      <span className={`${styles.pill} ${styles.pillSuccess}`}>
        {r.isLatestStable ? 'Active · Latest' : 'Active'}
      </span>
    );
  }
  if (r.support === 'End of Cycle') {
    return (
      <span className={`${styles.pill} ${styles.pillWarning}`}>
        End of Cycle
      </span>
    );
  }
  return (
    <span className={`${styles.pill} ${styles.pillSecondary}`}>
      Unsupported
    </span>
  );
}

function typeBadge(releaseType: string): ReactNode {
  if (!releaseType) {
    return null;
  }
  if (releaseType.startsWith('Major')) {
    return (
      <span className={`${styles.pill} ${styles.pillDanger}`}>
        {releaseType}
      </span>
    );
  }
  if (releaseType === 'Breaking') {
    return (
      <span className={`${styles.pill} ${styles.pillWarning}`}>Breaking</span>
    );
  }
  return (
    <span className={`${styles.pill} ${styles.pillInfo}`}>Non-breaking</span>
  );
}

function dotClassForKind(kind: MilestoneKind): string {
  switch (kind) {
    case 'cut':
      return styles.dotCut;
    case 'rc':
      return styles.dotRc;
    case 'golden':
      return styles.dotGolden;
    case 'stable':
      return styles.dotStable;
    case 'patch':
      return styles.dotPatch;
  }
}

function eventShortLabel(ev: CalendarEvent): string {
  if (ev.kind === 'cut') {
    return `${ev.version} RC0 Cut`;
  }
  if (ev.kind === 'golden') {
    return `${ev.version} Golden`;
  }
  if (ev.kind === 'stable') {
    return `${ev.version}.0 Stable`;
  }
  if (ev.kind === 'patch') {
    return `${ev.version}.1 Patch`;
  }
  return `${ev.version} ${ev.label}`;
}

function SelectCaret() {
  return (
    <svg
      className={styles.selectCaret}
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true">
      <path
        d="M4 6l4 4 4-4"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ExternalArrowIcon() {
  return (
    <svg
      className={styles.externalIcon}
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true">
      <path
        d="M6 4h6v6M12 4L4 12"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ChevronIcon({direction = 'right'}: {direction?: 'left' | 'right'}) {
  return (
    <svg
      className={styles.navIcon}
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true">
      <path
        d={
          direction === 'left'
            ? 'M10 3.5L5.5 8 10 12.5'
            : 'M6 3.5L10.5 8 6 12.5'
        }
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const RELEASE_CREW_QA_TOOLTIP =
  'Release Crew runs manual verification on RC0, RC1, and the Golden RC before publishing.';

function TooltipBadge({
  tooltip,
  label,
  variant = 'secondary',
}: {
  tooltip: string;
  label?: string;
  variant?: 'warning' | 'secondary' | 'info' | 'success';
}) {
  const [tipPos, setTipPos] = useState<{x: number; y: number} | null>(null);

  function showTooltip(el: HTMLElement): void {
    const rect = el.getBoundingClientRect();
    setTipPos({x: rect.left + rect.width / 2, y: rect.top});
  }

  return (
    <>
      <span
        className={`${styles.pill} ${pillVariantClass(variant)} ${styles.infoPill}`}
        title={tooltip}
        aria-label={tooltip}
        tabIndex={0}
        onClick={e => e.stopPropagation()}
        onMouseEnter={e => showTooltip(e.currentTarget)}
        onMouseLeave={() => setTipPos(null)}
        onFocus={e => showTooltip(e.currentTarget)}
        onBlur={() => setTipPos(null)}>
        {label ?? tooltip}
      </span>
      {tipPos ? (
        <span
          role="tooltip"
          className={styles.tooltip}
          style={{left: tipPos.x, top: tipPos.y}}>
          {tooltip}
        </span>
      ) : null}
    </>
  );
}

function MilestoneStrip({
  version,
  milestones,
  locale,
  flush = false,
}: {
  version: string;
  milestones: ReleaseMilestone[];
  locale: string | undefined;
  flush?: boolean;
}) {
  const actualCount = milestones.filter(m => m.isActual).length;
  const projectedCount = milestones.length - actualCount;

  return (
    <div
      className={`${styles.detailInner} ${flush ? styles.detailInnerFlush : ''}`}>
      <div className={styles.detailSummary}>
        <span>
          <strong>{version}.x</strong> release timeline
        </span>
        <span>
          {actualCount > 0 && projectedCount > 0
            ? `${actualCount} published on GitHub · ${projectedCount} projected`
            : actualCount > 0
              ? `${actualCount} published on GitHub`
              : `${projectedCount} projected milestones`}
        </span>
      </div>

      <div className={styles.milestoneTimeline}>
        {milestones.map(m => (
          <div key={`${m.code}-${m.date}`} className={styles.milestoneRow}>
            <div className={styles.milestoneRail}>
              <span
                className={`${styles.milestoneDot} ${dotClassForKind(m.kind)}`}
              />
            </div>

            <div className={styles.milestoneLabel}>
              {m.url ? (
                <a href={m.url} target="_blank" rel="noopener noreferrer">
                  {m.label}
                  <ExternalArrowIcon />
                </a>
              ) : (
                <span>{m.label}</span>
              )}
            </div>

            <span className={styles.milestoneDate}>
              {formatPrettyDate(m.date, locale)}
            </span>

            <span className={styles.milestoneCode}>{m.code}</span>

            <div className={styles.milestoneMeta}>
              {m.isActual ? (
                <span className={`${styles.pill} ${styles.pillSuccess}`}>
                  Published
                </span>
              ) : null}
              {m.manualTest ? (
                <TooltipBadge
                  label="Release Crew QA"
                  tooltip={RELEASE_CREW_QA_TOOLTIP}
                  variant="secondary"
                />
              ) : null}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function DateCell({
  iso,
  locale,
  linkHref,
  linkLabel,
}: {
  iso: string | null;
  locale: string | undefined;
  linkHref?: string | null;
  linkLabel?: string;
}) {
  if (!iso) {
    return <span className={styles.kpiSub}>—</span>;
  }
  const formatted = formatPrettyDate(iso, locale);
  return (
    <div className={styles.dateCellStack}>
      {linkHref && !linkLabel ? (
        <a
          href={linkHref}
          target="_blank"
          rel="noopener noreferrer"
          onClick={e => e.stopPropagation()}>
          {formatted}
          <ExternalArrowIcon />
        </a>
      ) : (
        <span>{formatted}</span>
      )}
      {linkHref && linkLabel ? (
        <a
          href={linkHref}
          target="_blank"
          rel="noopener noreferrer"
          className={styles.mono}
          onClick={e => e.stopPropagation()}>
          {linkLabel}
          <ExternalArrowIcon />
        </a>
      ) : null}
    </div>
  );
}

export default function ReleaseScheduleCalendar({
  defaultFutureCount = 6,
  defaultShowHistory = true,
}: ReleaseScheduleCalendarProps): ReactNode {
  const [futureCount, setFutureCount] = useState<number>(defaultFutureCount);
  const [asOf, setAsOf] = useState<string>(SSR_DEFAULT_AS_OF);
  const [locale, setLocale] = useState<string | undefined>('en-US');
  const [versioning, setVersioning] = useState<VersioningMode>('zero-x');
  const [showHistory, setShowHistory] = useState<boolean>(defaultShowHistory);
  const [rcWeeks, setRcWeeks] = useState<number>(5);
  const [breakingMode, setBreakingMode] =
    useState<BreakingCadenceMode>('alternating');
  const [includePatch, setIncludePatch] = useState<boolean>(true);
  const [showAdvanced, setShowAdvanced] = useState<boolean>(false);

  const [activeTab, setActiveTab] = useState<ActiveTab>('schedule');
  const [expandedVersions, setExpandedVersions] = useState<
    Record<string, boolean>
  >({});

  const [calMode, setCalMode] = useState<CalendarMode>('year');
  const [calYear, setCalYear] = useState<number>(2027);
  const [calMonth, setCalMonth] = useState<number>(0);
  const [calFilters, setCalFilters] = useState<Record<MilestoneKind, boolean>>({
    cut: true,
    rc: true,
    golden: true,
    stable: true,
    patch: false,
  });
  const [selectedVersion, setSelectedVersion] = useState<string | null>(null);
  const [inspectSeq, setInspectSeq] = useState<number>(0);
  const inspectorRef = useRef<HTMLDivElement | null>(null);

  function handleInspectVersion(version: string): void {
    setSelectedVersion(version);
    setInspectSeq(n => n + 1);
  }

  useEffect(() => {
    if (selectedVersion && inspectSeq > 0) {
      inspectorRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
      });
    }
  }, [selectedVersion, inspectSeq]);

  const [exportFormat, setExportFormat] = useState<ExportFormat>('overview-md');
  const [icsOptions, setIcsOptions] = useState<IcsOptions>({
    cut: true,
    rc: false,
    golden: true,
    stable: true,
    patch: false,
    futureOnly: true,
  });
  const [copyToast, setCopyToast] = useState<string>('');
  const [githubBySeries, setGithubBySeries] = useState<
    Map<string, GitHubSeriesData> | undefined
  >(undefined);
  const [githubSync, setGithubSync] = useState<GitHubSyncState>('idle');
  const [githubTagCount, setGithubTagCount] = useState<number>(0);

  // Sync to the visitor's local date and locale after hydration to avoid SSR mismatch.
  useEffect(() => {
    setAsOf(getLocalTodayISO());
    setLocale(undefined);
  }, []);

  // Fetch actual RC, stable, and patch tags from GitHub Releases (cached 15m).
  useEffect(() => {
    const controller = new AbortController();

    const applyItems = (items: GitHubReleaseApiItem[]) => {
      const parsed = parseGitHubReleases(items);
      let count = 0;
      for (const s of parsed.values()) {
        count += s.rcs.length + (s.stable ? 1 : 0) + s.patches.length;
      }
      setGithubBySeries(parsed);
      setGithubTagCount(count);
      setGithubSync('synced');
    };

    try {
      const cachedRaw = window.sessionStorage.getItem(GITHUB_CACHE_KEY);
      if (cachedRaw) {
        const cached = JSON.parse(cachedRaw) as {
          ts: number;
          items: GitHubReleaseApiItem[];
        };
        if (
          Array.isArray(cached.items) &&
          Date.now() - cached.ts < GITHUB_CACHE_TTL_MS
        ) {
          applyItems(cached.items);
          return () => controller.abort();
        }
      }
    } catch {
      // Ignore storage access errors in restricted browser contexts.
    }

    setGithubSync('loading');
    fetch(GITHUB_RELEASES_API_URL, {
      signal: controller.signal,
      headers: {Accept: 'application/vnd.github+json'},
    })
      .then(res => {
        if (!res.ok) {
          throw new Error(`GitHub API ${res.status}`);
        }
        return res.json() as Promise<GitHubReleaseApiItem[]>;
      })
      .then(items => {
        if (!Array.isArray(items)) {
          throw new Error('Unexpected GitHub response');
        }
        try {
          window.sessionStorage.setItem(
            GITHUB_CACHE_KEY,
            JSON.stringify({ts: Date.now(), items})
          );
        } catch {
          // Ignore storage quota/privacy errors.
        }
        applyItems(items);
      })
      .catch(err => {
        if (err instanceof Error && err.name === 'AbortError') {
          return;
        }
        setGithubSync('error');
      });

    return () => controller.abort();
  }, []);

  const scheduleOptions = useMemo(
    () => ({
      futureCount,
      asOf,
      versioning,
      showHistory,
      rcWeeks,
      breakingMode,
      includePatch,
    }),
    [
      futureCount,
      asOf,
      versioning,
      showHistory,
      rcWeeks,
      breakingMode,
      includePatch,
    ]
  );

  const data: ScheduleResult = useMemo(
    () => buildReleaseSchedule(scheduleOptions, githubBySeries),
    [scheduleOptions, githubBySeries]
  );

  const kpis = useMemo(() => {
    const nextRelease = data.allAsc.find(r => r.releaseDate > asOf) ?? null;
    const nextCut = data.allAsc.find(r => r.branchCut > asOf) ?? null;
    const supported = data.allAsc
      .filter(r => r.support === 'Active' || r.support === 'End of Cycle')
      .reverse();
    const prevCut =
      data.allAsc.filter(r => r.branchCut <= asOf).slice(-1)[0] ?? null;

    return {
      nextRelease,
      nextCut,
      supported,
      prevCut,
      activeVersions: supported
        .filter(r => r.support === 'Active')
        .map(r => r.version),
      eocVersions: supported
        .filter(r => r.support === 'End of Cycle')
        .map(r => r.version),
    };
  }, [data.allAsc, asOf]);

  const eventsByDate = useMemo(() => {
    const byDate = new Map<string, CalendarEvent[]>();
    for (const r of data.visibleAsc) {
      for (const m of r.milestones) {
        if (!calFilters[m.kind]) {
          continue;
        }
        const existing = byDate.get(m.date) ?? [];
        existing.push({
          version: r.version,
          kind: m.kind,
          label: m.label,
          code: m.code,
          date: m.date,
        });
        byDate.set(m.date, existing);
      }
    }
    return byDate;
  }, [data.visibleAsc, calFilters]);

  const exportText = useMemo(() => {
    switch (exportFormat) {
      case 'overview-md':
        return buildOverviewMarkdown(data);
      case 'rc-md':
        return buildRcMarkdown(data, icsOptions.futureOnly);
      case 'ics':
        return buildICS(data, asOf, icsOptions);
      case 'csv':
        return buildCSV(data);
      case 'json':
        return buildJSON(data, scheduleOptions);
    }
  }, [exportFormat, data, scheduleOptions, asOf, icsOptions]);

  const inspectedRelease = useMemo(
    () =>
      selectedVersion
        ? (data.allAsc.find(r => r.version === selectedVersion) ?? null)
        : null,
    [data.allAsc, selectedVersion]
  );

  const calendarBounds = useMemo(() => {
    let minIso = '';
    let maxIso = '';
    for (const r of data.visibleAsc) {
      for (const m of r.milestones) {
        if (!minIso || m.date < minIso) {
          minIso = m.date;
        }
        if (!maxIso || m.date > maxIso) {
          maxIso = m.date;
        }
      }
    }
    const minDt = parseISO(minIso || asOf);
    const maxDt = parseISO(maxIso || asOf);
    const minYear = minDt.getUTCFullYear();
    const minMonth = minDt.getUTCMonth();
    const maxYear = maxDt.getUTCFullYear();
    const maxMonth = maxDt.getUTCMonth();
    return {
      minYear,
      minMonth,
      maxYear,
      maxMonth,
      minTotal: minYear * 12 + minMonth,
      maxTotal: maxYear * 12 + maxMonth,
    };
  }, [data.visibleAsc, asOf]);

  useEffect(() => {
    const currentTotal = calYear * 12 + calMonth;
    if (currentTotal < calendarBounds.minTotal) {
      setCalYear(calendarBounds.minYear);
      setCalMonth(calendarBounds.minMonth);
    } else if (currentTotal > calendarBounds.maxTotal) {
      setCalYear(calendarBounds.maxYear);
      setCalMonth(calendarBounds.maxMonth);
    }
  }, [calYear, calMonth, calendarBounds]);

  const canGoPrev =
    calMode === 'year'
      ? calYear > calendarBounds.minYear
      : calYear * 12 + calMonth > calendarBounds.minTotal;

  const canGoNext =
    calMode === 'year'
      ? calYear < calendarBounds.maxYear
      : calYear * 12 + calMonth < calendarBounds.maxTotal;

  function handleReset(): void {
    setFutureCount(defaultFutureCount);
    setAsOf(getLocalTodayISO());
    setVersioning('zero-x');
    setShowHistory(defaultShowHistory);
    setRcWeeks(5);
    setBreakingMode('alternating');
    setIncludePatch(true);
  }

  function toggleRow(version: string): void {
    setExpandedVersions(prev => ({...prev, [version]: !prev[version]}));
  }

  function toggleFilter(kind: MilestoneKind): void {
    setCalFilters(prev => ({...prev, [kind]: !prev[kind]}));
  }

  function stepCalendar(delta: number): void {
    if (calMode === 'year') {
      const nextYear = Math.max(
        calendarBounds.minYear,
        Math.min(calendarBounds.maxYear, calYear + delta)
      );
      setCalYear(nextYear);
      const nextTotal = nextYear * 12 + calMonth;
      if (nextTotal < calendarBounds.minTotal) {
        setCalMonth(calendarBounds.minMonth);
      } else if (nextTotal > calendarBounds.maxTotal) {
        setCalMonth(calendarBounds.maxMonth);
      }
      return;
    }
    const nextTotal = Math.max(
      calendarBounds.minTotal,
      Math.min(calendarBounds.maxTotal, calYear * 12 + calMonth + delta)
    );
    setCalYear(Math.floor(nextTotal / 12));
    setCalMonth(nextTotal % 12);
  }

  function jumpToAsOf(): void {
    const dt = parseISO(asOf);
    const targetTotal = Math.max(
      calendarBounds.minTotal,
      Math.min(
        calendarBounds.maxTotal,
        dt.getUTCFullYear() * 12 + dt.getUTCMonth()
      )
    );
    setCalYear(Math.floor(targetTotal / 12));
    setCalMonth(targetTotal % 12);
  }

  async function handleCopy(): Promise<void> {
    let copied = false;
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(exportText);
        copied = true;
      }
    } catch {
      copied = false;
    }
    if (!copied && typeof document !== 'undefined') {
      const ta = document.createElement('textarea');
      ta.value = exportText;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      try {
        copied = document.execCommand('copy');
      } catch {
        copied = false;
      }
      document.body.removeChild(ta);
    }
    setCopyToast(copied ? 'Copied to clipboard' : 'Select text below to copy');
    setTimeout(() => setCopyToast(''), 2200);
  }

  function handleDownload(): void {
    const metaByFormat: Record<ExportFormat, {ext: string; mime: string}> = {
      'overview-md': {ext: 'md', mime: 'text/markdown;charset=utf-8'},
      'rc-md': {ext: 'md', mime: 'text/markdown;charset=utf-8'},
      ics: {ext: 'ics', mime: 'text/calendar;charset=utf-8'},
      csv: {ext: 'csv', mime: 'text/csv;charset=utf-8'},
      json: {ext: 'json', mime: 'application/json;charset=utf-8'},
    };
    const meta = metaByFormat[exportFormat];
    const blob = new Blob([exportText], {type: meta.mime});
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `react-native-release-schedule.${meta.ext}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  const showTypeCol = breakingMode !== 'none';
  const tableColSpan = 5 + (showTypeCol ? 1 : 0);

  return (
    <div className={styles.root}>
      {/* Summary KPIs */}
      <section className={styles.kpiGrid} aria-label="Release summary">
        <div className="card">
          <div className={styles.kpiBody}>
            <span className={styles.kpiLabel}>Next Stable Release</span>
            <span className={styles.kpiValue}>
              {kpis.nextRelease ? `${kpis.nextRelease.version}.0` : '—'}
            </span>
            <span className={styles.kpiSub}>
              {kpis.nextRelease
                ? `${formatPrettyDate(kpis.nextRelease.releaseDate, locale)} (in ${diffDays(asOf, kpis.nextRelease.releaseDate)}d)`
                : '—'}
            </span>
            {kpis.nextRelease?.latestRc ? (
              <span className={styles.kpiSub}>
                Latest RC:{' '}
                <a
                  href={kpis.nextRelease.latestRc.url}
                  target="_blank"
                  rel="noopener noreferrer">
                  {kpis.nextRelease.latestRc.tag}
                  <ExternalArrowIcon />
                </a>{' '}
                ({formatPrettyDate(kpis.nextRelease.latestRc.date, locale)})
              </span>
            ) : null}
          </div>
        </div>

        <div className="card">
          <div className={styles.kpiBody}>
            <span className={styles.kpiLabel}>Next Branch Cut (RC0)</span>
            <span className={styles.kpiValue}>
              {kpis.nextCut ? `${kpis.nextCut.version}.0-rc.0` : '—'}
            </span>
            <span className={styles.kpiSub}>
              {kpis.nextCut
                ? `${formatPrettyDate(kpis.nextCut.branchCut, locale)} (in ${diffDays(asOf, kpis.nextCut.branchCut)}d)`
                : '—'}
            </span>
          </div>
        </div>

        <div className="card">
          <div className={styles.kpiBody}>
            <span className={styles.kpiLabel}>Supported Series (3)</span>
            <span className={styles.kpiValue}>
              {kpis.supported.length > 0
                ? kpis.supported.map(r => r.version).join(' · ')
                : '—'}
            </span>
            <span className={styles.kpiSub}>
              {kpis.activeVersions.length > 0
                ? `${kpis.activeVersions.join(', ')} Active`
                : ''}
              {kpis.eocVersions.length > 0
                ? ` · ${kpis.eocVersions.join(', ')} EoC`
                : ''}
            </span>
          </div>
        </div>

        <div className="card">
          <div className={styles.kpiBody}>
            <span className={styles.kpiLabel}>Current Window on main</span>
            <span className={styles.kpiValue}>
              {kpis.nextCut?.releaseType || 'Active development'}
            </span>
            <span className={styles.kpiSub}>
              {kpis.prevCut && kpis.nextCut
                ? `${formatShortDate(kpis.prevCut.branchCut, locale)} → ${formatShortDate(kpis.nextCut.branchCut, locale)} (for ${kpis.nextCut.version}.x)`
                : '—'}
            </span>
          </div>
        </div>
      </section>

      {/* Controls */}
      <section className="card" aria-label="Schedule generator controls">
        <div className="card__body">
          <div className={styles.controlsRow}>
            <div className={styles.field}>
              <label className={styles.fieldLabel} htmlFor="rn-cal-count">
                Future versions
              </label>
              <div className={styles.selectWrap}>
                <select
                  id="rn-cal-count"
                  className={styles.select}
                  value={futureCount}
                  onChange={e => setFutureCount(Number(e.target.value))}>
                  <option value={4}>4 releases (~8 months)</option>
                  <option value={6}>6 releases (1 year)</option>
                  <option value={12}>12 releases (2 years)</option>
                  <option value={18}>18 releases (3 years)</option>
                  <option value={24}>24 releases (4 years)</option>
                </select>
                <SelectCaret />
              </div>
            </div>

            <div className={styles.field}>
              <label className={styles.fieldLabel} htmlFor="rn-cal-asof">
                Support status as of
              </label>
              <input
                id="rn-cal-asof"
                type="date"
                className={styles.dateInput}
                value={asOf}
                onChange={e => {
                  if (e.target.value) {
                    setAsOf(e.target.value);
                  }
                }}
              />
            </div>

            <div className={styles.field}>
              <label className={styles.fieldLabel} htmlFor="rn-cal-versioning">
                Version numbering
              </label>
              <div className={styles.selectWrap}>
                <select
                  id="rn-cal-versioning"
                  className={styles.select}
                  value={versioning}
                  onChange={e =>
                    setVersioning(e.target.value as VersioningMode)
                  }>
                  <option value="zero-x">0.x series (0.89, 0.90, 0.91…)</option>
                  <option value="semver-1-2027">
                    Semver 1.0+ from Q2 2027 (RFC)
                  </option>
                </select>
                <SelectCaret />
              </div>
            </div>

            <div className={styles.field}>
              <span className={styles.fieldLabel}>History</span>
              <div className={styles.fieldInline}>
                <label className={styles.checkboxLabel}>
                  <input
                    type="checkbox"
                    checked={showHistory}
                    onChange={e => setShowHistory(e.target.checked)}
                  />
                  Show published (0.77–0.88)
                </label>
              </div>
            </div>

            <div className={styles.spacer} />

            <button
              type="button"
              className="button button--secondary button--outline"
              aria-expanded={showAdvanced}
              onClick={() => setShowAdvanced(prev => !prev)}>
              Cadence options
            </button>
          </div>

          {showAdvanced ? (
            <div className={styles.advancedPanel}>
              <div className={styles.field}>
                <label className={styles.fieldLabel} htmlFor="rn-cal-rc-weeks">
                  RC stabilization window
                </label>
                <div className={styles.selectWrap}>
                  <select
                    id="rn-cal-rc-weeks"
                    className={styles.select}
                    value={rcWeeks}
                    onChange={e => setRcWeeks(Number(e.target.value))}>
                    <option value={4}>4 weeks (RC0–RC3 → Stable)</option>
                    <option value={5}>5 weeks (RC0–RC4 Golden → Stable)</option>
                    <option value={6}>6 weeks (RC0–RC5 → Stable)</option>
                  </select>
                  <SelectCaret />
                </div>
              </div>

              <div className={styles.field}>
                <label
                  className={styles.fieldLabel}
                  htmlFor="rn-cal-breaking-mode">
                  Breaking cadence
                </label>
                <div className={styles.selectWrap}>
                  <select
                    id="rn-cal-breaking-mode"
                    className={styles.select}
                    value={breakingMode}
                    onChange={e =>
                      setBreakingMode(e.target.value as BreakingCadenceMode)
                    }>
                    <option value="alternating">
                      Alternating Breaking / Non-breaking
                    </option>
                    <option value="major-2x">
                      1 Breaking + 2 Non-breaking (2/yr)
                    </option>
                    <option value="none">Hide breaking labels</option>
                  </select>
                  <SelectCaret />
                </div>
              </div>

              <div className={styles.field}>
                <span className={styles.fieldLabel}>First patch (.1)</span>
                <div className={styles.fieldInline}>
                  <label className={styles.checkboxLabel}>
                    <input
                      type="checkbox"
                      checked={includePatch}
                      onChange={e => setIncludePatch(e.target.checked)}
                    />
                    Include .1 (+1 week)
                  </label>
                </div>
              </div>

              <button
                type="button"
                className="button button--secondary button--outline button--sm"
                onClick={handleReset}>
                Reset defaults
              </button>
            </div>
          ) : null}
        </div>
      </section>

      {/* Main Tabbed Surface */}
      <div>
        <div className={styles.tabsHeader}>
          <div
            className={`tabs ${styles.tabsList}`}
            role="tablist"
            aria-label="Schedule views">
            {(
              [
                ['schedule', 'Schedule Table'],
                ['calendar', 'Calendar'],
                ['timeline', 'Support Timeline'],
                ['export', 'Export / Copy'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={activeTab === id}
                className={`tabs__item ${styles.tabButton} ${activeTab === id ? 'tabs__item--active' : ''}`}
                onClick={() => setActiveTab(id)}>
                {label}
              </button>
            ))}
          </div>

          <div className={styles.syncBar}>
            <span
              className={`${styles.syncDot} ${
                githubSync === 'loading'
                  ? styles.syncDotPending
                  : githubSync === 'error'
                    ? styles.syncDotOffline
                    : ''
              }`}
            />
            {githubSync === 'synced' ? (
              <a
                href={GITHUB_RELEASES_PAGE_URL}
                target="_blank"
                rel="noopener noreferrer">
                GitHub Releases synced ({githubTagCount} tags)
                <ExternalArrowIcon />
              </a>
            ) : githubSync === 'loading' ? (
              <span>Syncing GitHub Releases…</span>
            ) : (
              <a
                href={GITHUB_RELEASES_PAGE_URL}
                target="_blank"
                rel="noopener noreferrer">
                GitHub Releases
                <ExternalArrowIcon />
              </a>
            )}
          </div>
        </div>

        {/* View 1: Schedule Table (reuses site's .releases-schedule-table + .table-wrapper) */}
        {activeTab === 'schedule' ? (
          <div className="releases-schedule-table">
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Version</th>
                    {showTypeCol ? <th>Type</th> : null}
                    <th>Branch Cut</th>
                    <th>Latest / Golden RC</th>
                    <th>Release (.0)</th>
                    <th>Support</th>
                  </tr>
                </thead>
                <tbody>
                  {data.visibleDesc.map(r => {
                    const isExpanded = Boolean(expandedVersions[r.version]);
                    return (
                      <Fragment key={r.version}>
                        <tr
                          className={styles.releaseRow}
                          onClick={() => toggleRow(r.version)}>
                          <td>
                            <div className={styles.versionCell}>
                              <span
                                className={`${styles.chevron} ${isExpanded ? styles.chevronOpen : ''}`}>
                                <ChevronIcon direction="right" />
                              </span>
                              <div className={styles.versionStack}>
                                <span className={styles.mono}>
                                  {r.version}.x
                                </span>
                                <span className={styles.inlineLinks}>
                                  {r.source === 'published' ? (
                                    <>
                                      {r.blog ? (
                                        <Link
                                          to={r.blog}
                                          onClick={e => e.stopPropagation()}>
                                          Blog
                                        </Link>
                                      ) : (
                                        <span>Published</span>
                                      )}
                                      <span>·</span>
                                      <a
                                        href={r.githubSearchUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        onClick={e => e.stopPropagation()}>
                                        GitHub
                                        <ExternalArrowIcon />
                                      </a>
                                    </>
                                  ) : r.inRC || r.latestRc ? (
                                    <a
                                      href={r.githubSearchUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      onClick={e => e.stopPropagation()}>
                                      GitHub RCs
                                      <ExternalArrowIcon />
                                    </a>
                                  ) : r.source === 'overview-future' ? (
                                    <span>Scheduled</span>
                                  ) : (
                                    <span>Projected</span>
                                  )}
                                </span>
                              </div>
                            </div>
                          </td>
                          {showTypeCol ? (
                            <td>{typeBadge(r.releaseType)}</td>
                          ) : null}
                          <td>
                            <DateCell
                              iso={r.branchCut}
                              locale={locale}
                              linkHref={
                                r.milestones.find(
                                  m => m.kind === 'cut' && m.isActual
                                )?.url
                              }
                            />
                          </td>
                          <td>
                            {r.latestRc ? (
                              <DateCell
                                iso={r.latestRc.date}
                                locale={locale}
                                linkHref={r.latestRc.url}
                                linkLabel={r.latestRc.tag}
                              />
                            ) : r.source === 'published' ? (
                              <span className={styles.kpiSub}>—</span>
                            ) : (
                              <DateCell iso={r.goldenDate} locale={locale} />
                            )}
                          </td>
                          <td>
                            <DateCell
                              iso={r.releaseDate}
                              locale={locale}
                              linkHref={r.stableReleaseUrl}
                            />
                          </td>
                          <td>
                            <div className={styles.supportCellStack}>
                              {supportBadge(r)}
                              {r.eocDate || r.eolDate ? (
                                <span className={styles.supportDates}>
                                  {r.eocDate
                                    ? `EoC ${formatPrettyDate(r.eocDate, locale)}`
                                    : ''}
                                  {r.eocDate && r.eolDate ? ' · ' : ''}
                                  {r.eolDate
                                    ? `EOL ${formatPrettyDate(r.eolDate, locale)}`
                                    : ''}
                                </span>
                              ) : null}
                            </div>
                          </td>
                        </tr>
                        {isExpanded ? (
                          <tr>
                            <td
                              colSpan={tableColSpan}
                              className={styles.detailCell}>
                              <MilestoneStrip
                                version={r.version}
                                milestones={r.milestones}
                                locale={locale}
                              />
                            </td>
                          </tr>
                        ) : null}
                      </Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ) : null}

        {/* View 2: Calendar */}
        {activeTab === 'calendar' ? (
          <div>
            <div className={styles.calToolbar}>
              <div className={styles.calNav}>
                <button
                  type="button"
                  className="button button--secondary button--outline button--sm"
                  aria-label="Previous"
                  disabled={!canGoPrev}
                  onClick={() => stepCalendar(-1)}>
                  <ChevronIcon direction="left" />
                </button>
                <span className={styles.calTitle}>
                  {calMode === 'month'
                    ? `${MONTH_NAMES[calMonth]} ${calYear}`
                    : String(calYear)}
                </span>
                <button
                  type="button"
                  className="button button--secondary button--outline button--sm"
                  aria-label="Next"
                  disabled={!canGoNext}
                  onClick={() => stepCalendar(1)}>
                  <ChevronIcon direction="right" />
                </button>
                <button
                  type="button"
                  className="button button--secondary button--outline button--sm"
                  onClick={jumpToAsOf}>
                  Today
                </button>
                <div className="button-group">
                  <button
                    type="button"
                    className={`button button--sm ${calMode === 'year' ? 'button--primary' : 'button--secondary button--outline'}`}
                    onClick={() => setCalMode('year')}>
                    Year
                  </button>
                  <button
                    type="button"
                    className={`button button--sm ${calMode === 'month' ? 'button--primary' : 'button--secondary button--outline'}`}
                    onClick={() => setCalMode('month')}>
                    Month
                  </button>
                </div>
              </div>

              <div className={styles.calFilters} aria-label="Event filters">
                {(
                  [
                    ['cut', 'Branch Cut (RC0)'],
                    ['rc', 'RC1–RC3'],
                    ['golden', 'Golden RC'],
                    ['stable', 'Stable (.0)'],
                    ['patch', 'Patch (.1)'],
                  ] as const
                ).map(([kind, label]) => (
                  <button
                    key={kind}
                    type="button"
                    aria-pressed={calFilters[kind]}
                    className={`button button--sm ${calFilters[kind] ? 'button--primary' : 'button--secondary button--outline'} ${styles.filterChip}`}
                    onClick={() => toggleFilter(kind)}>
                    <span
                      className={`${styles.dot} ${dotClassForKind(kind)}`}
                    />
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {calMode === 'year' ? (
              <YearGrid
                year={calYear}
                asOf={asOf}
                locale={locale}
                minTotal={calendarBounds.minTotal}
                maxTotal={calendarBounds.maxTotal}
                eventsByDate={eventsByDate}
                onOpenMonth={m => {
                  setCalMonth(m);
                  setCalMode('month');
                }}
                onInspectVersion={handleInspectVersion}
              />
            ) : (
              <MonthGrid
                year={calYear}
                month0={calMonth}
                asOf={asOf}
                eventsByDate={eventsByDate}
                onInspectVersion={handleInspectVersion}
              />
            )}

            {inspectedRelease ? (
              <div ref={inspectorRef} className={styles.inspector}>
                <div className={styles.inspectorHeader}>
                  <span className={styles.inspectorTitle}>
                    <span>React Native {inspectedRelease.version}.x</span>
                    {typeBadge(inspectedRelease.releaseType)}
                    {supportBadge(inspectedRelease)}
                  </span>
                  <button
                    type="button"
                    className="button button--secondary button--outline button--sm"
                    onClick={() => setSelectedVersion(null)}>
                    Close
                  </button>
                </div>
                <MilestoneStrip
                  version={inspectedRelease.version}
                  milestones={inspectedRelease.milestones}
                  locale={locale}
                  flush
                />
              </div>
            ) : null}
          </div>
        ) : null}

        {/* View 3: Support Timeline */}
        {activeTab === 'timeline' ? (
          <SupportTimeline rows={data.visibleAsc} asOf={asOf} locale={locale} />
        ) : null}

        {/* View 4: Export / Copy */}
        {activeTab === 'export' ? (
          <div>
            <div className={styles.exportToolbar}>
              <div className="button-group" role="tablist" aria-label="Formats">
                {(
                  [
                    ['overview-md', 'reactnative.dev MD'],
                    ['rc-md', 'Full RC Schedule MD'],
                    ['ics', 'iCalendar (.ics)'],
                    ['csv', 'CSV'],
                    ['json', 'JSON'],
                  ] as const
                ).map(([fmt, label]) => (
                  <button
                    key={fmt}
                    type="button"
                    role="tab"
                    aria-selected={exportFormat === fmt}
                    className={`button button--sm ${exportFormat === fmt ? 'button--primary' : 'button--secondary button--outline'}`}
                    onClick={() => setExportFormat(fmt)}>
                    {label}
                  </button>
                ))}
              </div>

              <div className={styles.exportActions}>
                {copyToast ? (
                  <span className={`${styles.pill} ${styles.pillSuccess}`}>
                    {copyToast}
                  </span>
                ) : null}
                <button
                  type="button"
                  className="button button--primary button--sm"
                  onClick={() => {
                    void handleCopy();
                  }}>
                  Copy
                </button>
                <button
                  type="button"
                  className="button button--secondary button--outline button--sm"
                  onClick={handleDownload}>
                  Download
                </button>
              </div>
            </div>

            {exportFormat === 'ics' || exportFormat === 'rc-md' ? (
              <div className={styles.exportOptions}>
                {exportFormat === 'ics' ? (
                  <>
                    {(
                      [
                        ['cut', 'Branch Cuts (RC0)'],
                        ['rc', 'Intermediate RCs'],
                        ['golden', 'Golden RC'],
                        ['stable', 'Stable Releases (.0)'],
                        ['patch', 'First Patch (.1)'],
                      ] as const
                    ).map(([key, label]) => (
                      <label key={key} className={styles.checkboxLabel}>
                        <input
                          type="checkbox"
                          checked={icsOptions[key]}
                          onChange={e =>
                            setIcsOptions(prev => ({
                              ...prev,
                              [key]: e.target.checked,
                            }))
                          }
                        />
                        {label}
                      </label>
                    ))}
                  </>
                ) : null}
                <label className={styles.checkboxLabel}>
                  <input
                    type="checkbox"
                    checked={icsOptions.futureOnly}
                    onChange={e =>
                      setIcsOptions(prev => ({
                        ...prev,
                        futureOnly: e.target.checked,
                      }))
                    }
                  />
                  Future releases only
                </label>
              </div>
            ) : null}

            <pre className={styles.exportPreview}>
              <code>{exportText}</code>
            </pre>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function YearGrid({
  year,
  asOf,
  locale,
  minTotal,
  maxTotal,
  eventsByDate,
  onOpenMonth,
  onInspectVersion,
}: {
  year: number;
  asOf: string;
  locale: string | undefined;
  minTotal: number;
  maxTotal: number;
  eventsByDate: Map<string, CalendarEvent[]>;
  onOpenMonth: (month0: number) => void;
  onInspectVersion: (version: string) => void;
}) {
  const priority: MilestoneKind[] = ['stable', 'cut', 'golden', 'rc', 'patch'];

  return (
    <div className={styles.yearGrid}>
      {MONTH_NAMES.map((monthName, month0) => {
        const monthTotal = year * 12 + month0;
        if (monthTotal < minTotal || monthTotal > maxTotal) {
          return null;
        }
        const firstDay = new Date(Date.UTC(year, month0, 1));
        const startDow = firstDay.getUTCDay();
        const daysInMonth = new Date(
          Date.UTC(year, month0 + 1, 0)
        ).getUTCDate();
        const monthEvents: CalendarEvent[] = [];

        const cells: ReactNode[] = [];
        for (const d of DOW_SHORT) {
          cells.push(
            <div key={`dow-${d}`} className={styles.miniDow}>
              {d.charAt(0)}
            </div>
          );
        }
        for (let i = 0; i < startDow; i++) {
          cells.push(
            <div
              key={`empty-${i}`}
              className={`${styles.miniDay} ${styles.miniDayEmpty}`}>
              .
            </div>
          );
        }

        for (let day = 1; day <= daysInMonth; day++) {
          const iso = `${year}-${String(month0 + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
          const evs = eventsByDate.get(iso) ?? [];
          const isToday = iso === asOf;

          if (evs.length > 0) {
            const top =
              priority
                .map(k => evs.find(e => e.kind === k))
                .find((x): x is CalendarEvent => Boolean(x)) ?? evs[0];
            monthEvents.push(...evs);
            cells.push(
              <button
                key={iso}
                type="button"
                className={`${styles.miniDay} ${styles.miniDayEv} ${isToday ? styles.miniDayToday : ''}`}
                title={evs.map(e => `${e.version} ${e.label}`).join(', ')}
                onClick={() => onInspectVersion(top.version)}>
                {day}
              </button>
            );
          } else {
            cells.push(
              <div
                key={iso}
                className={`${styles.miniDay} ${isToday ? styles.miniDayToday : ''}`}>
                {day}
              </div>
            );
          }
        }

        return (
          <div key={monthName} className={styles.miniMonth}>
            <div className={styles.miniMonthHeader}>
              <button
                type="button"
                className={styles.miniMonthTitle}
                onClick={() => onOpenMonth(month0)}>
                {monthName} {year}
              </button>
              {monthEvents.length > 0 ? (
                <span className={styles.kpiSub}>
                  {monthEvents.length} event
                  {monthEvents.length === 1 ? '' : 's'}
                </span>
              ) : null}
            </div>
            <div className={styles.miniGrid}>{cells}</div>
            {monthEvents.length > 0 ? (
              <div className={styles.miniEvents}>
                {monthEvents.map(ev => (
                  <button
                    key={`${ev.code}-${ev.date}`}
                    type="button"
                    className={styles.miniEvRow}
                    onClick={() => onInspectVersion(ev.version)}>
                    <span className={styles.miniEvLeft}>
                      <span
                        className={`${styles.dot} ${dotClassForKind(ev.kind)}`}
                      />
                      <span>{eventShortLabel(ev)}</span>
                    </span>
                    <span className={styles.mono}>
                      {formatShortDate(ev.date, locale)}
                    </span>
                  </button>
                ))}
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

function MonthGrid({
  year,
  month0,
  asOf,
  eventsByDate,
  onInspectVersion,
}: {
  year: number;
  month0: number;
  asOf: string;
  eventsByDate: Map<string, CalendarEvent[]>;
  onInspectVersion: (version: string) => void;
}) {
  const firstDay = new Date(Date.UTC(year, month0, 1));
  const startDow = firstDay.getUTCDay();
  const daysInMonth = new Date(Date.UTC(year, month0 + 1, 0)).getUTCDate();
  const prevMonthDays = new Date(Date.UTC(year, month0, 0)).getUTCDate();
  const totalCells = Math.ceil((startDow + daysInMonth) / 7) * 7;

  const cells: ReactNode[] = [];
  for (let c = 0; c < totalCells; c++) {
    let cellYear = year;
    let cellMonth0 = month0;
    let dayNum: number;
    let isOutside = false;

    if (c < startDow) {
      dayNum = prevMonthDays - startDow + 1 + c;
      cellMonth0 = month0 - 1;
      if (cellMonth0 < 0) {
        cellMonth0 = 11;
        cellYear -= 1;
      }
      isOutside = true;
    } else if (c >= startDow + daysInMonth) {
      dayNum = c - (startDow + daysInMonth) + 1;
      cellMonth0 = month0 + 1;
      if (cellMonth0 > 11) {
        cellMonth0 = 0;
        cellYear += 1;
      }
      isOutside = true;
    } else {
      dayNum = c - startDow + 1;
    }

    const iso = `${cellYear}-${String(cellMonth0 + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
    const isToday = iso === asOf;
    const evs = eventsByDate.get(iso) ?? [];

    cells.push(
      <div
        key={iso}
        className={`${styles.dayCell} ${isOutside ? styles.dayOutside : ''} ${isToday ? styles.dayToday : ''}`}>
        <div className={styles.dayHeader}>
          <span>{dayNum}</span>
          {isToday ? <span className={styles.todayPip}>As of</span> : null}
        </div>
        {evs.map(ev => (
          <button
            key={`${ev.code}-${ev.date}`}
            type="button"
            className={styles.evPill}
            title={`${ev.version} ${ev.label}`}
            onClick={() => onInspectVersion(ev.version)}>
            <span className={`${styles.dot} ${dotClassForKind(ev.kind)}`} />
            <span>{eventShortLabel(ev)}</span>
          </button>
        ))}
      </div>
    );
  }

  return (
    <div className={styles.monthGrid}>
      {DOW_SHORT.map(d => (
        <div key={d} className={styles.monthDow}>
          {d}
        </div>
      ))}
      {cells}
    </div>
  );
}

function SupportTimeline({
  rows,
  asOf,
  locale,
}: {
  rows: ScheduledRelease[];
  asOf: string;
  locale: string | undefined;
}) {
  if (rows.length === 0) {
    return <p className={styles.kpiSub}>No releases to display.</p>;
  }

  const minDate = rows[0].branchCut;
  const lastRow = rows[rows.length - 1];
  const maxDate = lastRow.eolDate ?? addDays(lastRow.releaseDate, 180);
  const totalSpan = Math.max(1, diffDays(minDate, maxDate));

  const pct = (iso: string): number => {
    const clamped = Math.max(0, Math.min(totalSpan, diffDays(minDate, iso)));
    return (clamped / totalSpan) * 100;
  };

  const startYear = parseISO(minDate).getUTCFullYear();
  const endYear = parseISO(maxDate).getUTCFullYear();
  const ticks: Array<{iso: string; label: string; left: number}> = [];
  for (let y = startYear; y <= endYear + 1; y++) {
    for (const m of [1, 4, 7, 10]) {
      const iso = `${y}-${String(m).padStart(2, '0')}-01`;
      if (iso >= minDate && iso <= maxDate) {
        ticks.push({
          iso,
          label:
            m === 1 ? String(y) : `Q${Math.ceil(m / 3)} '${String(y).slice(2)}`,
          left: pct(iso),
        });
      }
    }
  }

  const asOfLeft = pct(asOf);
  const showAsOf = asOf >= minDate && asOf <= maxDate;

  return (
    <div>
      <div className={styles.timelineLegend}>
        <span className={styles.legendItem}>
          <span className={`${styles.legendSwatch} ${styles.segRc}`} />
          RC Stabilization (Branch Cut → .0)
        </span>
        <span className={styles.legendItem}>
          <span className={`${styles.legendSwatch} ${styles.segActive}`} />
          Active Support (latest 2 minor series)
        </span>
        <span className={styles.legendItem}>
          <span className={`${styles.legendSwatch} ${styles.segEoc}`} />
          End of Cycle (3rd minor series)
        </span>
      </div>

      <div className={styles.timelineContainer}>
        <div className={styles.timelineInner}>
          <div className={styles.timelineAxis}>
            <div className={styles.kpiLabel}>Series</div>
            <div className={styles.timelineTicks}>
              {ticks.map(t => (
                <span
                  key={t.iso}
                  className={styles.timelineTick}
                  style={{left: `${t.left.toFixed(2)}%`}}>
                  {t.label}
                </span>
              ))}
              {showAsOf ? (
                <span
                  className={styles.timelineNowLabel}
                  style={{left: `${asOfLeft.toFixed(2)}%`}}>
                  As of {formatPrettyDate(asOf, locale)}
                </span>
              ) : null}
            </div>
          </div>

          {[...rows].reverse().map(r => {
            const rcStart = pct(r.branchCut);
            const relStart = pct(r.releaseDate);
            const eocStart = r.eocDate ? pct(r.eocDate) : relStart;
            const eolStart = r.eolDate ? pct(r.eolDate) : eocStart;

            const rcW = Math.max(0.8, relStart - rcStart);
            const activeW = Math.max(0.8, eocStart - relStart);
            const eocW = Math.max(0.8, eolStart - eocStart);

            return (
              <div key={r.version} className={styles.timelineRow}>
                <div className={styles.timelineLabel}>{r.version}.x</div>
                <div className={styles.timelineTrack}>
                  <div
                    className={`${styles.timelineSeg} ${styles.segRc}`}
                    style={{
                      left: `${rcStart.toFixed(2)}%`,
                      width: `${rcW.toFixed(2)}%`,
                    }}
                    title={`${r.version} RC: ${formatPrettyDate(r.branchCut, locale)} → ${formatPrettyDate(r.releaseDate, locale)}`}>
                    RC
                  </div>
                  <div
                    className={`${styles.timelineSeg} ${styles.segActive}`}
                    style={{
                      left: `${relStart.toFixed(2)}%`,
                      width: `${activeW.toFixed(2)}%`,
                    }}
                    title={`${r.version} Active: ${formatPrettyDate(r.releaseDate, locale)} → ${formatPrettyDate(r.eocDate, locale)}`}>
                    Active
                  </div>
                  <div
                    className={`${styles.timelineSeg} ${styles.segEoc}`}
                    style={{
                      left: `${eocStart.toFixed(2)}%`,
                      width: `${eocW.toFixed(2)}%`,
                    }}
                    title={`${r.version} End of Cycle: ${formatPrettyDate(r.eocDate, locale)} → ${formatPrettyDate(r.eolDate, locale)}`}>
                    EoC
                  </div>
                  {showAsOf ? (
                    <div
                      className={styles.timelineNow}
                      style={{left: `${asOfLeft.toFixed(2)}%`}}
                    />
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
