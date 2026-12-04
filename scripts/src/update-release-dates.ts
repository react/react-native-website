/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

// Snapshots React Native GitHub release dates (RCs, .0 and patches) into
// website/src/components/releases/githubReleaseDates.json so the Release
// Calendar shows accurate historical dates without depending on a runtime
// GitHub API call. Set GITHUB_TOKEN to avoid unauthenticated rate limits.
//
// Usage: yarn --cwd website update-release-dates

import fs from 'node:fs';
import path from 'node:path';

const RELEASES_DIR = path.resolve(
  import.meta.dirname,
  '../../website/src/components/releases'
);
const RELEASES_DATA_PATH = path.join(RELEASES_DIR, 'releasesData.ts');
const OUTPUT_PATH = path.join(RELEASES_DIR, 'githubReleaseDates.json');
const API_URL = 'https://api.github.com/repos/react/react-native/releases';
const TAG_PATTERN = /^v(\d+\.\d+)\.\d+(-rc\.\d+)?$/;

interface GitHubRelease {
  tag_name: string;
  created_at: string | null;
  draft: boolean;
}

const trackedSeries = new Set(
  Array.from(
    fs
      .readFileSync(RELEASES_DATA_PATH, 'utf8')
      .matchAll(/version:\s*'(\d+\.\d+)'/g),
    (match: RegExpMatchArray) => match[1]
  )
);

const headers: Record<string, string> = {
  Accept: 'application/vnd.github+json',
};
if (process.env.GITHUB_TOKEN) {
  headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
}

const dates: Record<string, string> = {};
for (let page = 1; ; page++) {
  const response = await fetch(`${API_URL}?per_page=100&page=${page}`, {
    headers,
  });
  if (!response.ok) {
    throw new Error(`GitHub API ${response.status} on page ${page}`);
  }
  const releases = (await response.json()) as GitHubRelease[];
  for (const release of releases) {
    const series = TAG_PATTERN.exec(release.tag_name)?.[1];
    if (
      release.draft ||
      !release.created_at ||
      !series ||
      !trackedSeries.has(series)
    ) {
      continue;
    }
    // `created_at` is the date of the release commit, which matches when the
    // version was cut and published more closely than `published_at`.
    dates[release.tag_name] = release.created_at.slice(0, 10);
  }
  if (releases.length < 100) {
    break;
  }
}

const sorted = Object.fromEntries(
  Object.entries(dates).sort(([a], [b]) =>
    a.localeCompare(b, 'en', {numeric: true})
  )
);
fs.writeFileSync(OUTPUT_PATH, `${JSON.stringify(sorted, null, 2)}\n`);
console.log(
  `Wrote ${Object.keys(sorted).length} release dates to ${path.relative(process.cwd(), OUTPUT_PATH)}`
);
