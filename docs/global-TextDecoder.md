---
id: global-TextDecoder
title: TextDecoder
---

The global [`TextDecoder`](https://developer.mozilla.org/en-US/docs/Web/API/TextDecoder) class, as defined in Web specifications. It decodes bytes into strings.

```tsx
const decoder = new TextDecoder();
decoder.decode(new Uint8Array([104, 195, 169, 121])); // 'héy'
```

---

# Reference

## Constructor

```ts
new TextDecoder(label?: string, options?: {fatal?: boolean, ignoreBOM?: boolean});
```

`label` defaults to `'utf-8'`. Labels are matched as defined by the [Encoding Standard](https://encoding.spec.whatwg.org/#names-and-labels), so aliases such as `'utf8'`, `'latin1'` or `'ascii'` work.

Unlike in browsers, only these encodings are supported:

- `utf-8`
- `utf-16le`, `utf-16be`
- Single-byte encodings: `ibm866`, `iso-8859-2` to `iso-8859-8`, `iso-8859-8-i`, `iso-8859-10`, `iso-8859-13` to `iso-8859-16`, `koi8-r`, `koi8-u`, `macintosh`, `windows-874`, `windows-1250` to `windows-1258` and `x-mac-cyrillic`. The labels `'latin1'`, `'iso-8859-1'` and `'ascii'` resolve to `windows-1252`.

Multi-byte legacy encodings such as `shift_jis`, `euc-jp`, `euc-kr`, `gbk`, `gb18030` and `big5`, as well as `x-user-defined`, are not supported. Any label that is not supported throws a `RangeError`.

## Instance properties

### `encoding`

The normalized name of the encoding, for example `'windows-1252'` for the label `'latin1'`.

### `fatal`

`true` if invalid input throws a `TypeError`. By default (`false`), invalid bytes are replaced with U+FFFD.

### `ignoreBOM`

`true` if a leading byte order mark is kept in the output. By default (`false`), it is removed.

## Instance methods

### `decode()`

```ts
decode(
  input?: ArrayBuffer | ArrayBufferView,
  options?: {stream?: boolean},
): string;
```

Decodes `input` (an `ArrayBuffer`, typed array or `DataView`). With `{stream: true}`, an incomplete multi-byte sequence at the end is kept and completed by the next `decode()` call.
