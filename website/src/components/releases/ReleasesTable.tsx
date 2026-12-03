/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import Link from '@docusaurus/Link';
import type {ReactNode} from 'react';

import {RELEASES, type ReleaseRecord} from './releasesData';
import type {SupportStatus} from './releaseSchedule';

function getSupportStatus(
  release: ReleaseRecord,
  releasedRank: number
): SupportStatus {
  if (!release.released) {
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

export default function ReleasesTable(): ReactNode {
  let releasedRank = 0;

  return (
    <div className="table-wrapper">
      <table>
        <thead>
          <tr>
            <th>Version</th>
            <th>Branch cut date</th>
            <th>Release date</th>
            <th>Support</th>
            <th>Blog post</th>
          </tr>
        </thead>
        <tbody>
          {RELEASES.map(release => {
            const support = getSupportStatus(release, releasedRank);
            if (release.released) {
              releasedRank += 1;
            }
            return (
              <tr key={release.version}>
                <td>{release.version}.x</td>
                <td>{release.branchCut}</td>
                <td>{release.releaseDate}</td>
                <td>{support}</td>
                <td>
                  {release.blog ? <Link to={release.blog}>Details</Link> : null}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
