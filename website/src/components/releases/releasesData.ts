/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

export type ReleaseType = 'Breaking' | 'Non-breaking';

export type SupportStatus =
  'Future' | 'Active' | 'End of Cycle' | 'Unsupported';

export interface ReleaseRecord {
  /** Minor series version, e.g. '0.89' (rendered as '0.89.x'). */
  version: string;
  /** ISO date (YYYY-MM-DD) when the release branch was or will be cut. */
  branchCut: string;
  /** ISO date (YYYY-MM-DD) when the .0 release was or will be published. */
  releaseDate: string;
  /** True once .0 has shipped; omit or false for upcoming Future releases. */
  released?: boolean;
  /** Path to the release announcement blog post once published. */
  blog?: string;
  /** Breaking vs. non-breaking classification for the release cadence. */
  releaseType: ReleaseType;
}

/**
 * Single source of truth for React Native release dates used by both
 * `/releases/overview` (`ReleasesTable`) and `/releases/schedule`
 * (`ReleaseScheduleCalendar`).
 *
 * Keep entries ordered newest-first. Support status (`Future`, `Active`,
 * `End of Cycle`, `Unsupported`) is derived automatically from `released`
 * (the latest 2 released series are Active, the 3rd is End of Cycle, and
 * older series are Unsupported).
 */
export const RELEASES: readonly ReleaseRecord[] = [
  {
    version: '0.90',
    branchCut: '2027-01-04',
    releaseDate: '2027-02-08',
    releaseType: 'Non-breaking',
  },
  {
    version: '0.89',
    branchCut: '2026-11-02',
    releaseDate: '2026-12-07',
    releaseType: 'Breaking',
  },
  {
    version: '0.88',
    branchCut: '2026-09-07',
    releaseDate: '2026-10-15',
    released: true,
    blog: '/blog/2026/10/19/react-native-0.88',
    releaseType: 'Non-breaking',
  },
  {
    version: '0.87',
    branchCut: '2026-07-06',
    releaseDate: '2026-08-11',
    released: true,
    blog: '/blog/2026/08/11/react-native-0.87',
    releaseType: 'Breaking',
  },
  {
    version: '0.86',
    branchCut: '2026-05-04',
    releaseDate: '2026-06-09',
    released: true,
    blog: '/blog/2026/06/11/react-native-0.86',
    releaseType: 'Non-breaking',
  },
  {
    version: '0.85',
    branchCut: '2026-03-02',
    releaseDate: '2026-04-06',
    released: true,
    blog: '/blog/2026/04/07/react-native-0.85',
    releaseType: 'Breaking',
  },
  {
    version: '0.84',
    branchCut: '2026-01-05',
    releaseDate: '2026-02-09',
    released: true,
    blog: '/blog/2026/02/11/react-native-0.84',
    releaseType: 'Breaking',
  },
  {
    version: '0.83',
    branchCut: '2025-11-03',
    releaseDate: '2025-12-10',
    released: true,
    blog: '/blog/2025/12/10/react-native-0.83',
    releaseType: 'Non-breaking',
  },
  {
    version: '0.82',
    branchCut: '2025-09-01',
    releaseDate: '2025-10-06',
    released: true,
    blog: '/blog/2025/10/08/react-native-0.82',
    releaseType: 'Breaking',
  },
  {
    version: '0.81',
    branchCut: '2025-07-10',
    releaseDate: '2025-08-12',
    released: true,
    blog: '/blog/2025/08/12/react-native-0.81',
    releaseType: 'Breaking',
  },
  {
    version: '0.80',
    branchCut: '2025-05-07',
    releaseDate: '2025-06-12',
    released: true,
    blog: '/blog/2025/06/12/react-native-0.80',
    releaseType: 'Breaking',
  },
  {
    version: '0.79',
    branchCut: '2025-03-04',
    releaseDate: '2025-04-08',
    released: true,
    blog: '/blog/2025/04/08/react-native-0.79',
    releaseType: 'Breaking',
  },
  {
    version: '0.78',
    branchCut: '2025-01-15',
    releaseDate: '2025-02-19',
    released: true,
    blog: '/blog/2025/02/19/react-native-0.78',
    releaseType: 'Breaking',
  },
  {
    version: '0.77',
    branchCut: '2024-11-26',
    releaseDate: '2025-01-21',
    released: true,
    blog: '/blog/2025/01/21/version-0.77',
    releaseType: 'Breaking',
  },
];

export function getSupportStatusForRank(
  released: boolean | undefined,
  releasedRank: number
): SupportStatus {
  if (!released) {
    return 'Future';
  }
  if (releasedRank === 0 || releasedRank === 1) {
    return 'Active';
  }
  if (releasedRank === 2) {
    return 'End of Cycle';
  }
  return 'Unsupported';
}
