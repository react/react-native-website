/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

export type SupportStatus =
  'Future' | 'Active' | 'End of Cycle' | 'Unsupported';

export type MilestoneKind = 'cut' | 'rc' | 'golden' | 'stable' | 'patch';

export type VersioningMode = 'zero-x' | 'semver-1-2027';

export type BreakingCadenceMode = 'alternating' | 'major-2x' | 'none';

export type ReleaseSource = 'published' | 'overview-future' | 'projected';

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

export interface PublishedReleaseAnchor {
  minorNum: number;
  version: string;
  branchCut: string;
  releaseDate: string;
  blog: string;
  releaseType: 'Breaking' | 'Non-breaking';
}

export interface ScheduledRelease {
  minorNum: number;
  version: string;
  branchCut: string;
  goldenDate: string;
  releaseDate: string;
  patchDate: string;
  eocDate: string | null;
  eolDate: string | null;
  blog: string;
  githubSearchUrl: string;
  latestRc: GitHubTagInfo | null;
  stableReleaseUrl: string | null;
  releaseType: string;
  source: ReleaseSource;
  support: SupportStatus;
  inRC: boolean;
  isLatestStable: boolean;
  milestones: ReleaseMilestone[];
}

export interface ScheduleOptions {
  futureCount: number;
  asOf: string;
  versioning: VersioningMode;
  showHistory: boolean;
  rcWeeks: number;
  breakingMode: BreakingCadenceMode;
  includePatch: boolean;
}

export interface IcsOptions {
  cut: boolean;
  rc: boolean;
  golden: boolean;
  stable: boolean;
  patch: boolean;
  futureOnly: boolean;
}

export interface ScheduleResult {
  allAsc: ScheduledRelease[];
  visibleAsc: ScheduledRelease[];
  visibleDesc: ScheduledRelease[];
  futureOnlyAsc: ScheduledRelease[];
}

export const GITHUB_RELEASES_API_URL =
  'https://api.github.com/repos/react/react-native/releases?per_page=100';

export const GITHUB_RELEASES_PAGE_URL =
  'https://github.com/react/react-native/releases';

/**
 * Published release history synced with
 * `website/src/components/releases/_releases-table.md`.
 */
export const HISTORICAL_RELEASES: readonly PublishedReleaseAnchor[] = [
  {
    minorNum: 77,
    version: '0.77',
    branchCut: '2024-11-26',
    releaseDate: '2025-01-21',
    blog: '/blog/2025/01/21/version-0.77',
    releaseType: 'Breaking',
  },
  {
    minorNum: 78,
    version: '0.78',
    branchCut: '2025-01-15',
    releaseDate: '2025-02-19',
    blog: '/blog/2025/02/19/react-native-0.78',
    releaseType: 'Breaking',
  },
  {
    minorNum: 79,
    version: '0.79',
    branchCut: '2025-03-04',
    releaseDate: '2025-04-08',
    blog: '/blog/2025/04/08/react-native-0.79',
    releaseType: 'Breaking',
  },
  {
    minorNum: 80,
    version: '0.80',
    branchCut: '2025-05-07',
    releaseDate: '2025-06-12',
    blog: '/blog/2025/06/12/react-native-0.80',
    releaseType: 'Breaking',
  },
  {
    minorNum: 81,
    version: '0.81',
    branchCut: '2025-07-10',
    releaseDate: '2025-08-12',
    blog: '/blog/2025/08/12/react-native-0.81',
    releaseType: 'Breaking',
  },
  {
    minorNum: 82,
    version: '0.82',
    branchCut: '2025-09-01',
    releaseDate: '2025-10-06',
    blog: '/blog/2025/10/08/react-native-0.82',
    releaseType: 'Breaking',
  },
  {
    minorNum: 83,
    version: '0.83',
    branchCut: '2025-11-03',
    releaseDate: '2025-12-10',
    blog: '/blog/2025/12/10/react-native-0.83',
    releaseType: 'Non-breaking',
  },
  {
    minorNum: 84,
    version: '0.84',
    branchCut: '2026-01-05',
    releaseDate: '2026-02-09',
    blog: '/blog/2026/02/11/react-native-0.84',
    releaseType: 'Breaking',
  },
  {
    minorNum: 85,
    version: '0.85',
    branchCut: '2026-03-02',
    releaseDate: '2026-04-06',
    blog: '/blog/2026/04/07/react-native-0.85',
    releaseType: 'Breaking',
  },
  {
    minorNum: 86,
    version: '0.86',
    branchCut: '2026-05-04',
    releaseDate: '2026-06-09',
    blog: '/blog/2026/06/11/react-native-0.86',
    releaseType: 'Non-breaking',
  },
  {
    minorNum: 87,
    version: '0.87',
    branchCut: '2026-07-06',
    releaseDate: '2026-08-11',
    blog: '/blog/2026/08/11/react-native-0.87',
    releaseType: 'Breaking',
  },
  {
    minorNum: 88,
    version: '0.88',
    branchCut: '2026-09-07',
    releaseDate: '2026-10-15',
    blog: '/blog/2026/10/19/react-native-0.88',
    releaseType: 'Non-breaking',
  },
];

/**
 * First upcoming release slot (0.89 begins Nov 2026).
 * 0.89 and 0.90 are published as Future rows in `_releases-table.md`.
 */
export const ANCHOR_START = {
  year: 2026,
  month: 11,
  minorNum: 89,
} as const;

export const PUBLISHED_FUTURE_SLOTS = 2;

/**
 * Deterministic SSR baseline date; updated to the visitor's local date on
 * client mount to avoid React hydration mismatches.
 */
export const SSR_DEFAULT_AS_OF = '2026-12-03';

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

export const MONTH_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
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

export function firstMondayOfMonth(year: number, month1Based: number): string {
  const first = new Date(Date.UTC(year, month1Based - 1, 1));
  const dow = first.getUTCDay();
  const offset = (8 - dow) % 7;
  first.setUTCDate(1 + offset);
  return toISO(first);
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
    const rawDate = item.published_at ?? item.created_at;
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

function buildFutureMilestones(
  version: string,
  branchCut: string,
  releaseDate: string,
  patchDate: string,
  options: ScheduleOptions,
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

  const maxActualRc =
    ghSeries && ghSeries.rcs.length > 0
      ? Math.max(...ghSeries.rcs.map(r => r.rcNumber ?? 0))
      : -1;
  const rcCount = Math.max(options.rcWeeks, maxActualRc + 1);
  const goldenIdx = options.rcWeeks - 1;

  const milestones: ReleaseMilestone[] = [];
  for (let w = 0; w < rcCount; w++) {
    const actual = actualRcByIndex.get(w);
    const dt = actual ? actual.date : addDays(branchCut, w * 7);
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
      code: `${version}.0-rc.${w}`,
      label,
      date: dt,
      manualTest,
      url: actual?.url,
      isActual: Boolean(actual),
    });
  }

  const actualStable = ghSeries?.stable ?? null;
  const stableDate = actualStable ? actualStable.date : releaseDate;
  milestones.push({
    kind: 'stable',
    code: `${version}.0`,
    label: `${version}.0 (Stable)`,
    date: stableDate,
    manualTest: false,
    url: actualStable?.url,
    isActual: Boolean(actualStable),
  });

  if (ghSeries && ghSeries.patches.length > 0) {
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
  } else if (options.includePatch) {
    milestones.push({
      kind: 'patch',
      code: `${version}.1`,
      label: `${version}.1 (First Patch)`,
      date: patchDate,
      manualTest: false,
      isActual: false,
    });
  }

  return milestones;
}

function buildHistoricalMilestones(
  h: PublishedReleaseAnchor,
  ghSeries?: GitHubSeriesData
): ReleaseMilestone[] {
  const defaultStableUrl = `${GITHUB_RELEASES_PAGE_URL}/tag/v${h.version}.0`;

  if (!ghSeries || (ghSeries.rcs.length === 0 && !ghSeries.stable)) {
    return [
      {
        kind: 'cut',
        code: `${h.version}.0-rc.0`,
        label: 'RC0 (Branch Cut)',
        date: h.branchCut,
        manualTest: true,
        url: `${GITHUB_RELEASES_PAGE_URL}/tag/v${h.version}.0-rc.0`,
        isActual: true,
      },
      {
        kind: 'stable',
        code: `${h.version}.0`,
        label: `${h.version}.0 (Stable)`,
        date: h.releaseDate,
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
    code: `${h.version}.0`,
    label: `${h.version}.0 (Stable)`,
    date: ghSeries.stable?.date ?? h.releaseDate,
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

function generateFutureSeries(
  count: number,
  options: ScheduleOptions,
  githubBySeries?: Map<string, GitHubSeriesData>
): ScheduledRelease[] {
  const result: ScheduledRelease[] = [];
  let year: number = ANCHOR_START.year;
  let month: number = ANCHOR_START.month;

  for (let i = 0; i < count; i++) {
    const minorNum = ANCHOR_START.minorNum + i;
    const branchCut = firstMondayOfMonth(year, month);
    const releaseDate = addDays(branchCut, options.rcWeeks * 7);
    const patchDate = addDays(releaseDate, 7);
    const goldenDate = addDays(branchCut, (options.rcWeeks - 1) * 7);

    let version = `0.${minorNum}`;
    let releaseType = 'Breaking';

    if (options.versioning === 'semver-1-2027' && i >= 3) {
      const semverIdx = i - 3;
      const major = Math.floor(semverIdx / 3) + 1;
      const minor = semverIdx % 3;
      version = `${major}.${minor}`;
      releaseType = minor === 0 ? 'Major (Breaking)' : 'Non-breaking';
    } else if (options.breakingMode === 'alternating') {
      releaseType = i % 2 === 0 ? 'Breaking' : 'Non-breaking';
    } else if (options.breakingMode === 'major-2x') {
      if (i === 0) {
        releaseType = 'Breaking';
      } else if (i === 1) {
        releaseType = 'Non-breaking';
      } else {
        releaseType = (i - 2) % 3 === 0 ? 'Breaking' : 'Non-breaking';
      }
    } else {
      releaseType = '';
    }

    const ghSeries = githubBySeries?.get(version);
    const milestones = buildFutureMilestones(
      version,
      branchCut,
      releaseDate,
      patchDate,
      options,
      ghSeries
    );
    const latestRc =
      ghSeries && ghSeries.rcs.length > 0
        ? ghSeries.rcs[ghSeries.rcs.length - 1]
        : null;
    const effectiveReleaseDate = ghSeries?.stable?.date ?? releaseDate;
    const effectiveGoldenDate =
      ghSeries?.rcs.find(r => r.rcNumber === options.rcWeeks - 1)?.date ??
      goldenDate;
    const effectivePatchDate = ghSeries?.patches[0]?.date ?? patchDate;

    const isPublishedFuture =
      i < PUBLISHED_FUTURE_SLOTS &&
      options.rcWeeks === 5 &&
      options.versioning === 'zero-x';

    result.push({
      minorNum,
      version,
      branchCut,
      goldenDate: effectiveGoldenDate,
      releaseDate: effectiveReleaseDate,
      patchDate: effectivePatchDate,
      eocDate: null,
      eolDate: null,
      blog: '',
      githubSearchUrl: `${GITHUB_RELEASES_PAGE_URL}?q=v${version}`,
      latestRc,
      stableReleaseUrl: ghSeries?.stable?.url ?? null,
      releaseType,
      source: isPublishedFuture ? 'overview-future' : 'projected',
      support: 'Future',
      inRC: false,
      isLatestStable: false,
      milestones,
    });

    month += 2;
    if (month > 12) {
      month -= 12;
      year += 1;
    }
  }

  return result;
}

export function buildReleaseSchedule(
  options: ScheduleOptions,
  githubBySeries?: Map<string, GitHubSeriesData>
): ScheduleResult {
  // Generate 3 extra lookahead releases so End of Cycle and Unsupported dates
  // are available for every visible row.
  const futureWithLookahead = generateFutureSeries(
    options.futureCount + 3,
    options,
    githubBySeries
  );

  const history: ScheduledRelease[] = HISTORICAL_RELEASES.map(h => {
    const ghSeries = githubBySeries?.get(h.version);
    const latestRc =
      ghSeries && ghSeries.rcs.length > 0
        ? ghSeries.rcs[ghSeries.rcs.length - 1]
        : null;
    const firstPatch = ghSeries?.patches[0] ?? null;

    return {
      minorNum: h.minorNum,
      version: h.version,
      branchCut: h.branchCut,
      goldenDate: latestRc ? latestRc.date : addDays(h.releaseDate, -7),
      releaseDate: h.releaseDate,
      patchDate: firstPatch ? firstPatch.date : addDays(h.releaseDate, 7),
      eocDate: null,
      eolDate: null,
      blog: h.blog,
      githubSearchUrl: `${GITHUB_RELEASES_PAGE_URL}?q=v${h.version}`,
      latestRc,
      stableReleaseUrl:
        ghSeries?.stable?.url ??
        `${GITHUB_RELEASES_PAGE_URL}/tag/v${h.version}.0`,
      releaseType: options.breakingMode === 'none' ? '' : h.releaseType,
      source: 'published',
      support: 'Unsupported',
      inRC: false,
      isLatestStable: false,
      milestones: buildHistoricalMilestones(h, ghSeries),
    };
  });

  const allAsc = [...history, ...futureWithLookahead];

  for (let i = 0; i < allAsc.length; i++) {
    allAsc[i].eocDate = allAsc[i + 2]?.releaseDate ?? null;
    allAsc[i].eolDate = allAsc[i + 3]?.releaseDate ?? null;
  }

  const releasedAsc = allAsc.filter(r => r.releaseDate <= options.asOf);
  const rankByVersion = new Map<string, number>();
  releasedAsc.forEach((r, idx) => {
    rankByVersion.set(r.version, releasedAsc.length - 1 - idx);
  });

  for (const r of allAsc) {
    if (r.releaseDate > options.asOf) {
      r.support = 'Future';
      r.inRC = r.branchCut <= options.asOf || r.latestRc !== null;
      r.isLatestStable = false;
    } else {
      const rank = rankByVersion.get(r.version) ?? 99;
      r.inRC = false;
      r.isLatestStable = rank === 0;
      if (rank === 0 || rank === 1) {
        r.support = 'Active';
      } else if (rank === 2) {
        r.support = 'End of Cycle';
      } else {
        r.support = 'Unsupported';
      }
    }
  }

  const futureOnlyAsc = futureWithLookahead.slice(0, options.futureCount);
  const visibleAsc = options.showHistory
    ? [...history, ...futureOnlyAsc]
    : futureOnlyAsc;
  const visibleDesc = [...visibleAsc].reverse();

  return {
    allAsc,
    visibleAsc,
    visibleDesc,
    futureOnlyAsc,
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
  futureOnly: boolean
): string {
  const rows = futureOnly ? data.futureOnlyAsc : data.visibleAsc;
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
  asOf: string,
  icsOptions: IcsOptions
): string {
  const rows = icsOptions.futureOnly ? data.futureOnlyAsc : data.visibleAsc;
  const stamp = `${asOf.replace(/-/g, '')}T000000Z`;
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
        r.releaseType ? `Type: ${r.releaseType}` : '',
        `Target version: ${m.code}`,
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
    'golden_rc',
    'release_date',
    'first_patch',
    'end_of_cycle',
    'unsupported',
    'support_status',
    'latest_rc',
    'source',
  ];
  const lines = [header.join(',')];
  for (const r of data.visibleDesc) {
    const cells = [
      `${r.version}.x`,
      r.releaseType,
      r.branchCut,
      r.source === 'published' && !r.latestRc ? '' : r.goldenDate,
      r.releaseDate,
      r.source === 'published' && !r.milestones.some(m => m.kind === 'patch')
        ? ''
        : r.patchDate,
      r.eocDate ?? '',
      r.eolDate ?? '',
      r.support,
      r.latestRc?.tag ?? '',
      r.source,
    ].map(value =>
      value.includes(',') ? `"${value.replace(/"/g, '""')}"` : value
    );
    lines.push(cells.join(','));
  }
  return lines.join('\n');
}

export function buildJSON(
  data: ScheduleResult,
  options: ScheduleOptions
): string {
  const payload = {
    generatedAsOf: options.asOf,
    source: 'https://reactnative.dev/releases/overview',
    githubReleases: GITHUB_RELEASES_PAGE_URL,
    cadence: {
      branchCutRule: 'First Monday of every odd-numbered month',
      stabilizationWeeks: options.rcWeeks,
      supportedMinorSeries: 3,
    },
    releases: data.visibleDesc.map(r => ({
      version: `${r.version}.x`,
      releaseType: r.releaseType || undefined,
      branchCut: r.branchCut,
      goldenRc: r.goldenDate,
      releaseDate: r.releaseDate,
      firstPatch: r.patchDate,
      endOfCycle: r.eocDate,
      unsupported: r.eolDate,
      support: r.support,
      latestRc: r.latestRc
        ? {tag: r.latestRc.tag, date: r.latestRc.date, url: r.latestRc.url}
        : undefined,
      source: r.source,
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
