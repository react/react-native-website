/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import {
  RELEASES,
  getSupportStatusForRank,
  type ReleaseRecord,
  type ReleaseType,
  type SupportStatus,
} from './releasesData';

export type {ReleaseType, SupportStatus};

export type MilestoneKind = 'cut' | 'rc' | 'golden' | 'stable' | 'patch';

export interface ReleaseMilestone {
  kind: MilestoneKind;
  code: string;
  label: string;
  date: string;
  manualTest: boolean;
  /** Direct GitHub Releases URL when this tag has been published. */
  url?: string;
  /** True when the date comes from an actual published GitHub release. */
  isActual?: boolean;
}

export interface GitHubReleaseApiItem {
  tag_name: string;
  published_at?: string | null;
  created_at?: string | null;
  html_url: string;
  prerelease?: boolean;
  draft?: boolean;
}

export interface GitHubTagInfo {
  tag: string;
  code: string;
  date: string;
  url: string;
  rcNumber?: number;
  patchNumber?: number;
}

export interface GitHubSeriesData {
  rcs: GitHubTagInfo[];
  stable: GitHubTagInfo | null;
  patches: GitHubTagInfo[];
}

export interface ScheduledRelease {
  version: string;
  branchCut: string;
  goldenDate: string;
  releaseDate: string;
  eocDate: string | null;
  eolDate: string | null;
  blog: string;
  githubSearchUrl: string;
  latestRc: GitHubTagInfo | null;
  stableReleaseUrl: string | null;
  releaseType: ReleaseType;
  released: boolean;
  support: SupportStatus;
  inRC: boolean;
  isLatestStable: boolean;
  milestones: ReleaseMilestone[];
}

export interface IcsOptions {
  cut: boolean;
  rc: boolean;
  golden: boolean;
  stable: boolean;
  patch: boolean;
  upcomingOnly: boolean;
}

export interface ScheduleResult {
  allAsc: ScheduledRelease[];
  visibleAsc: ScheduledRelease[];
  visibleDesc: ScheduledRelease[];
  upcomingAsc: ScheduledRelease[];
}

export const GITHUB_RELEASES_API_URL =
  'https://api.github.com/repos/react/react-native/releases?per_page=100';

export const GITHUB_RELEASES_PAGE_URL =
  'https://github.com/react/react-native/releases';

/**
 * Deterministic SSR baseline date; updated to the visitor's local date on
 * client mount to avoid React hydration mismatches.
 */
export const SSR_DEFAULT_TODAY = '2026-12-03';

export const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

export const DOW_SHORT = [
  'Sun',
  'Mon',
  'Tue',
  'Wed',
  'Thu',
  'Fri',
  'Sat',
] as const;

export function parseISO(iso: string): Date {
  const [year, month, day] = iso.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

export function toISO(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDays(iso: string, days: number): string {
  const dt = parseISO(iso);
  dt.setUTCDate(dt.getUTCDate() + days);
  return toISO(dt);
}

export function diffDays(isoA: string, isoB: string): number {
  return Math.round(
    (parseISO(isoB).getTime() - parseISO(isoA).getTime()) / 86400000
  );
}

export function formatPrettyDate(
  iso: string | null,
  locale: string | undefined = 'en-US'
): string {
  if (!iso) {
    return '—';
  }
  const dt = parseISO(iso);
  return new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(dt);
}

export function formatShortDate(
  iso: string | null,
  locale: string | undefined = 'en-US'
): string {
  if (!iso) {
    return '—';
  }
  const dt = parseISO(iso);
  return new Intl.DateTimeFormat(locale, {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(dt);
}

export function getLocalTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Converts the build-time release dates (tag -> ISO date, provided by the
 * `release-dates` Docusaurus plugin) into GitHub API rows so they can be
 * merged with a live fetch.
 */
export function releaseDatesToGitHubReleases(
  dates: Readonly<Record<string, string>>
): GitHubReleaseApiItem[] {
  return Object.entries(dates).map(([tag, date]) => ({
    tag_name: tag,
    created_at: date,
    html_url: `${GITHUB_RELEASES_PAGE_URL}/tag/${tag}`,
  }));
}

/**
 * Merges build-time rows with live API rows; live rows win for the same tag.
 */
export function mergeGitHubReleases(
  buildTime: readonly GitHubReleaseApiItem[],
  live: readonly GitHubReleaseApiItem[]
): GitHubReleaseApiItem[] {
  const byTag = new Map<string, GitHubReleaseApiItem>();
  for (const item of buildTime) {
    byTag.set(item.tag_name, item);
  }
  for (const item of live) {
    byTag.set(item.tag_name, item);
  }
  return Array.from(byTag.values());
}

/**
 * Parses GitHub Releases API rows from `react/react-native` into per-series
 * RC, stable, and patch records sorted ascending by version number.
 */
export function parseGitHubReleases(
  items: readonly GitHubReleaseApiItem[]
): Map<string, GitHubSeriesData> {
  const map = new Map<string, GitHubSeriesData>();

  const getOrCreate = (series: string): GitHubSeriesData => {
    let entry = map.get(series);
    if (!entry) {
      entry = {rcs: [], stable: null, patches: []};
      map.set(series, entry);
    }
    return entry;
  };

  for (const item of items) {
    if (item.draft || !item.tag_name) {
      continue;
    }
    // `created_at` is the release commit date; `published_at` (when the GitHub
    // release page went public) can lag the actual release by days.
    const rawDate = item.created_at ?? item.published_at;
    if (!rawDate || rawDate.length < 10) {
      continue;
    }
    const date = rawDate.slice(0, 10);
    const url =
      item.html_url || `${GITHUB_RELEASES_PAGE_URL}/tag/${item.tag_name}`;

    const rcMatch = /^v(\d+\.\d+)\.0-rc\.(\d+)$/.exec(item.tag_name);
    if (rcMatch) {
      const series = rcMatch[1];
      const rcNumber = Number(rcMatch[2]);
      const entry = getOrCreate(series);
      entry.rcs.push({
        tag: item.tag_name,
        code: `${series}.0-rc.${rcNumber}`,
        date,
        url,
        rcNumber,
      });
      continue;
    }

    const stableMatch = /^v(\d+\.\d+)\.(\d+)$/.exec(item.tag_name);
    if (stableMatch) {
      const series = stableMatch[1];
      const patchNumber = Number(stableMatch[2]);
      const entry = getOrCreate(series);
      const info: GitHubTagInfo = {
        tag: item.tag_name,
        code: `${series}.${patchNumber}`,
        date,
        url,
        patchNumber,
      };
      if (patchNumber === 0) {
        entry.stable = info;
      } else {
        entry.patches.push(info);
      }
    }
  }

  for (const entry of map.values()) {
    entry.rcs.sort((a, b) => (a.rcNumber ?? 0) - (b.rcNumber ?? 0));
    entry.patches.sort((a, b) => (a.patchNumber ?? 0) - (b.patchNumber ?? 0));
  }

  return map;
}

function buildUpcomingMilestones(
  record: ReleaseRecord,
  ghSeries?: GitHubSeriesData
): ReleaseMilestone[] {
  const actualRcByIndex = new Map<number, GitHubTagInfo>();
  if (ghSeries) {
    for (const rc of ghSeries.rcs) {
      if (rc.rcNumber !== undefined) {
        actualRcByIndex.set(rc.rcNumber, rc);
      }
    }
  }

  const weeksBetween = Math.max(
    1,
    Math.round(diffDays(record.branchCut, record.releaseDate) / 7)
  );
  const maxActualRc =
    ghSeries && ghSeries.rcs.length > 0
      ? Math.max(...ghSeries.rcs.map(r => r.rcNumber ?? 0))
      : -1;
  const rcCount = Math.max(weeksBetween, maxActualRc + 1);
  const goldenIdx = weeksBetween - 1;

  const milestones: ReleaseMilestone[] = [];
  for (let w = 0; w < rcCount; w++) {
    const actual = actualRcByIndex.get(w);
    const dt = actual ? actual.date : addDays(record.branchCut, w * 7);
    const isCut = w === 0;
    const isGolden = w === goldenIdx;
    const manualTest = w === 0 || w === 1 || isGolden;
    const label = isCut
      ? 'RC0 (Branch Cut)'
      : isGolden
        ? `RC${w} (Golden RC)`
        : `RC${w}`;
    milestones.push({
      kind: isCut ? 'cut' : isGolden ? 'golden' : 'rc',
      code: `${record.version}.0-rc.${w}`,
      label,
      date: dt,
      manualTest,
      url: actual?.url,
      isActual: Boolean(actual),
    });
  }

  const actualStable = ghSeries?.stable ?? null;
  milestones.push({
    kind: 'stable',
    code: `${record.version}.0`,
    label: `${record.version}.0 (Stable)`,
    date: actualStable ? actualStable.date : record.releaseDate,
    manualTest: false,
    url: actualStable?.url,
    isActual: Boolean(actualStable),
  });

  if (ghSeries) {
    for (const patch of ghSeries.patches) {
      milestones.push({
        kind: 'patch',
        code: patch.code,
        label: `${patch.code} (Patch)`,
        date: patch.date,
        manualTest: false,
        url: patch.url,
        isActual: true,
      });
    }
  }

  return milestones;
}

function buildPublishedMilestones(
  record: ReleaseRecord,
  ghSeries?: GitHubSeriesData
): ReleaseMilestone[] {
  const defaultStableUrl = `${GITHUB_RELEASES_PAGE_URL}/tag/v${record.version}.0`;

  if (!ghSeries || (ghSeries.rcs.length === 0 && !ghSeries.stable)) {
    return [
      {
        kind: 'cut',
        code: `${record.version}.0-rc.0`,
        label: 'RC0 (Branch Cut)',
        date: record.branchCut,
        manualTest: true,
        url: `${GITHUB_RELEASES_PAGE_URL}/tag/v${record.version}.0-rc.0`,
        isActual: true,
      },
      {
        kind: 'stable',
        code: `${record.version}.0`,
        label: `${record.version}.0 (Stable)`,
        date: record.releaseDate,
        manualTest: false,
        url: defaultStableUrl,
        isActual: true,
      },
    ];
  }

  const milestones: ReleaseMilestone[] = [];
  const lastRcNumber =
    ghSeries.rcs.length > 0
      ? ghSeries.rcs[ghSeries.rcs.length - 1].rcNumber
      : undefined;

  for (const rc of ghSeries.rcs) {
    const n = rc.rcNumber ?? 0;
    const isCut = n === 0;
    const isGolden = !isCut && n === lastRcNumber;
    milestones.push({
      kind: isCut ? 'cut' : isGolden ? 'golden' : 'rc',
      code: rc.code,
      label: isCut
        ? 'RC0 (Branch Cut)'
        : isGolden
          ? `RC${n} (Final RC)`
          : `RC${n}`,
      date: rc.date,
      manualTest: n === 0 || n === 1 || isGolden,
      url: rc.url,
      isActual: true,
    });
  }

  milestones.push({
    kind: 'stable',
    code: `${record.version}.0`,
    label: `${record.version}.0 (Stable)`,
    date: ghSeries.stable?.date ?? record.releaseDate,
    manualTest: false,
    url: ghSeries.stable?.url ?? defaultStableUrl,
    isActual: true,
  });

  for (const patch of ghSeries.patches) {
    milestones.push({
      kind: 'patch',
      code: patch.code,
      label: `${patch.code} (Patch)`,
      date: patch.date,
      manualTest: false,
      url: patch.url,
      isActual: true,
    });
  }

  return milestones;
}

export function buildReleaseSchedule(
  todayIso: string,
  githubBySeries?: Map<string, GitHubSeriesData>,
  showUnsupported = true
): ScheduleResult {
  let releasedRank = 0;

  const allDesc: ScheduledRelease[] = RELEASES.map(record => {
    const released = Boolean(record.released);
    const support = getSupportStatusForRank(released, releasedRank);
    const isLatestStable = released && releasedRank === 0;
    if (released) {
      releasedRank += 1;
    }

    const ghSeries = githubBySeries?.get(record.version);
    const latestRc =
      ghSeries && ghSeries.rcs.length > 0
        ? ghSeries.rcs[ghSeries.rcs.length - 1]
        : null;
    const milestones = released
      ? buildPublishedMilestones(record, ghSeries)
      : buildUpcomingMilestones(record, ghSeries);

    const goldenMilestone = milestones.find(m => m.kind === 'golden');
    const effectiveReleaseDate = released
      ? record.releaseDate
      : (ghSeries?.stable?.date ?? record.releaseDate);

    return {
      version: record.version,
      branchCut: record.branchCut,
      goldenDate: goldenMilestone?.date ?? addDays(effectiveReleaseDate, -7),
      releaseDate: effectiveReleaseDate,
      eocDate: null,
      eolDate: null,
      blog: record.blog ?? '',
      githubSearchUrl: `${GITHUB_RELEASES_PAGE_URL}?q=v${record.version}`,
      latestRc,
      stableReleaseUrl: released
        ? (ghSeries?.stable?.url ??
          `${GITHUB_RELEASES_PAGE_URL}/tag/v${record.version}.0`)
        : (ghSeries?.stable?.url ?? null),
      releaseType: record.releaseType,
      released,
      support,
      inRC: !released && (record.branchCut <= todayIso || latestRc !== null),
      isLatestStable,
      milestones,
    };
  });

  const allAsc = [...allDesc].reverse();

  // Derive known EoC (2 releases later) and EOL (3 releases later) from
  // scheduled entries in RELEASES without extrapolating beyond the table.
  for (let i = 0; i < allAsc.length; i++) {
    allAsc[i].eocDate = allAsc[i + 2]?.releaseDate ?? null;
    allAsc[i].eolDate = allAsc[i + 3]?.releaseDate ?? null;
  }

  const visibleAsc = showUnsupported
    ? allAsc
    : allAsc.filter(r => r.support !== 'Unsupported');
  const visibleDesc = [...visibleAsc].reverse();
  const upcomingAsc = allAsc.filter(r => !r.released);

  return {
    allAsc,
    visibleAsc,
    visibleDesc,
    upcomingAsc,
  };
}

export function buildOverviewMarkdown(data: ScheduleResult): string {
  const lines = [
    '| Version | Branch cut date | Release date | Support | Blog post |',
    '| --- | --- | --- | --- | --- |',
  ];
  for (const r of data.visibleDesc) {
    const blog = r.blog ? `[Details](${r.blog})` : '';
    lines.push(
      `| ${r.version}.x | ${r.branchCut} | ${r.releaseDate} | ${r.support} | ${blog} |`
    );
  }
  return lines.join('\n');
}

export function buildRcMarkdown(
  data: ScheduleResult,
  upcomingOnly: boolean
): string {
  const rows = upcomingOnly ? data.upcomingAsc : data.visibleAsc;
  const lines = [
    '| Release Series | Type | Date | Event | Notes |',
    '| --- | --- | --- | --- | --- |',
  ];
  for (const r of rows) {
    r.milestones.forEach((m, idx) => {
      const seriesCell = idx === 0 ? `**${r.version}.x**` : '';
      const typeCell = idx === 0 ? r.releaseType : '';
      const eventCell = m.url ? `[${m.label}](${m.url})` : m.label;
      const notes: string[] = [];
      if (m.isActual) {
        notes.push('Published');
      }
      if (m.manualTest) {
        notes.push('Release Crew QA');
      }
      lines.push(
        `| ${seriesCell} | ${typeCell} | ${m.date} | ${eventCell} | ${notes.join('; ')} |`
      );
    });
  }
  return lines.join('\n');
}

export function buildICS(
  data: ScheduleResult,
  todayIso: string,
  icsOptions: IcsOptions
): string {
  const rows = icsOptions.upcomingOnly ? data.upcomingAsc : data.visibleAsc;
  const stamp = `${todayIso.replace(/-/g, '')}T000000Z`;
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//React Native//Release Schedule Calendar//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-WR-CALNAME:React Native Release Schedule',
  ];

  for (const r of rows) {
    for (const m of r.milestones) {
      if (!icsOptions[m.kind]) {
        continue;
      }
      const dtStart = m.date.replace(/-/g, '');
      const dtEnd = addDays(m.date, 1).replace(/-/g, '');
      const uid = `rn-${m.code.replace(/[^a-zA-Z0-9.-]/g, '')}-${dtStart}@reactnative.dev`;
      const summary = `React Native ${r.version} — ${m.label}`;
      const descParts = [
        `Series: ${r.version}.x`,
        `Type: ${r.releaseType}`,
        `Version: ${m.code}`,
        m.url ? `GitHub Release: ${m.url}` : '',
        m.manualTest ? 'Release Crew manual QA milestone.' : '',
        'Schedule reference: https://reactnative.dev/releases/overview',
      ].filter(Boolean);

      lines.push('BEGIN:VEVENT');
      lines.push(`UID:${uid}`);
      lines.push(`DTSTAMP:${stamp}`);
      lines.push(`DTSTART;VALUE=DATE:${dtStart}`);
      lines.push(`DTEND;VALUE=DATE:${dtEnd}`);
      lines.push(`SUMMARY:${summary}`);
      lines.push(`DESCRIPTION:${descParts.join('\\n')}`);
      if (m.url) {
        lines.push(`URL:${m.url}`);
      }
      lines.push('END:VEVENT');
    }
  }

  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}

export function buildCSV(data: ScheduleResult): string {
  const header = [
    'version',
    'release_type',
    'branch_cut',
    'latest_or_golden_rc',
    'release_date',
    'end_of_cycle',
    'unsupported',
    'support_status',
    'latest_rc_tag',
  ];
  const lines = [header.join(',')];
  for (const r of data.visibleDesc) {
    const cells = [
      `${r.version}.x`,
      r.releaseType,
      r.branchCut,
      r.latestRc?.date ?? (r.released ? '' : r.goldenDate),
      r.releaseDate,
      r.eocDate ?? '',
      r.eolDate ?? '',
      r.support,
      r.latestRc?.tag ?? '',
    ].map(value =>
      value.includes(',') ? `"${value.replace(/"/g, '""')}"` : value
    );
    lines.push(cells.join(','));
  }
  return lines.join('\n');
}

export function buildJSON(data: ScheduleResult): string {
  const payload = {
    source: 'https://reactnative.dev/releases/overview',
    githubReleases: GITHUB_RELEASES_PAGE_URL,
    releases: data.visibleDesc.map(r => ({
      version: `${r.version}.x`,
      releaseType: r.releaseType,
      branchCut: r.branchCut,
      releaseDate: r.releaseDate,
      endOfCycle: r.eocDate,
      unsupported: r.eolDate,
      support: r.support,
      latestRc: r.latestRc
        ? {tag: r.latestRc.tag, date: r.latestRc.date, url: r.latestRc.url}
        : undefined,
      milestones: r.milestones.map(m => ({
        code: m.code,
        label: m.label,
        date: m.date,
        manualTest: m.manualTest,
        isActual: Boolean(m.isActual),
        url: m.url,
      })),
    })),
  };
  return JSON.stringify(payload, null, 2);
}
