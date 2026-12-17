---
id: global-structuredClone
title: structuredClone
---

The global [`structuredClone()`](https://developer.mozilla.org/en-US/docs/Web/API/Window/structuredClone) function, as defined in Web specifications. It creates a deep copy of a value, including circular references.

```ts
structuredClone(value: unknown, options?: {transfer?: Array<unknown>}): unknown;
```

```tsx
const original = {date: new Date(), tags: new Set(['a', 'b'])};
original.self = original;

const copy = structuredClone(original);
copy.date instanceof Date; // true
copy.self === copy; // true
```

---

# Reference

## Supported values

- Primitives, including `bigint` (but not `symbol`).
- `Boolean`, `Number` and `String` wrapper objects, and `Date`.
- Plain objects and arrays. Only own enumerable string-keyed properties are copied, and getters are copied as plain values. Symbol keys, prototypes and class methods are dropped.
- `Map`, `Set` and `RegExp`.
- `ArrayBuffer`, typed arrays and `DataView`.
- `Error` and its built-in subclasses.

Passing a function, a `symbol`, or an object such as a `Promise` or a `WeakMap` throws a `DataCloneError` [`DOMException`](https://developer.mozilla.org/en-US/docs/Web/API/DOMException).

## Differences from the Web specification

:::note
The `transfer` option is accepted but ignored: transferable objects such as `ArrayBuffer` are copied, not moved, and the original is not detached.
:::
