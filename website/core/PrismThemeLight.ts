/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import type {ThemeConfig} from '@docusaurus/preset-classic';

const theme: ThemeConfig['prism']['theme'] = {
  plain: {
    color: 'var(--rn-prism-color)',
    backgroundColor: 'var(--rn-prism-background-color)',
  },
  styles: [
    {
      types: ['comment', 'prolog', 'doctype', 'cdata'],
      style: {
        color: 'var(--rn-prism-comment-color)',
      },
    },
    {
      types: ['punctuation'],
      style: {
        color: 'var(--rn-prism-punctuation-color)',
      },
    },
    {
      types: ['namespace'],
      style: {
        opacity: 0.7,
      },
    },
    {
      types: ['keyword', 'attr-name'],
      style: {
        color: 'var(--rn-prism-keyword-color)',
      },
    },
    {
      types: ['tag', 'operator'],
      style: {
        color: 'var(--rn-prism-tag-color)',
      },
    },
    {
      types: ['function', 'class-name'],
      style: {
        color: 'var(--rn-prism-function-color)',
      },
    },
    {
      types: ['property', 'selector', 'char', 'builtin', 'url', 'entity'],
      style: {
        color: 'var(--rn-prism-property-color)',
      },
    },
    {
      types: ['number', 'constant', 'symbol', 'boolean'],
      style: {
        color: 'var(--rn-prism-number-color)',
      },
    },
    {
      types: ['string', 'regex', 'attr-value'],
      style: {
        color: 'var(--rn-prism-string-color)',
      },
    },
    {
      types: ['atrule', 'inserted'],
      style: {
        color: 'var(--rn-prism-atrule-color)',
      },
    },
    {
      types: ['important', 'variable', 'deleted'],
      style: {
        color: 'var(--rn-prism-important-color)',
      },
    },
    {
      types: ['important', 'bold'],
      style: {
        fontWeight: 'bold',
      },
    },
    {
      types: ['italic'],
      style: {
        fontStyle: 'italic',
      },
    },
    {
      types: ['entity'],
      style: {
        cursor: 'help',
      },
    },
  ],
};

export default theme;
