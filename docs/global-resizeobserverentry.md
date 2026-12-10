---
id: global-resizeobserverentry
title: ResizeObserverEntry 🧪
---

import CanaryAPIWarning from './\_canary-channel-api-warning.mdx';

<CanaryAPIWarning />

The [`ResizeObserverEntry`](https://developer.mozilla.org/en-US/docs/Web/API/ResizeObserverEntry) interface, as defined in Web specifications. It describes the new dimensions of an observed element after its size has changed.

Instances of `ResizeObserverEntry` are delivered to a [`ResizeObserver`](global-resizeobserver) callback in its `entries` parameter. They cannot be constructed directly.

---

# Reference

## Instance properties

### `borderBoxSize`

See [documentation in MDN](https://developer.mozilla.org/en-US/docs/Web/API/ResizeObserverEntry/borderBoxSize).

An array of [`ResizeObserverSize`](global-resizeobserversize) objects containing the new border box size of the observed element. In React Native, this array always contains a single value.

### `contentBoxSize`

See [documentation in MDN](https://developer.mozilla.org/en-US/docs/Web/API/ResizeObserverEntry/contentBoxSize).

An array of [`ResizeObserverSize`](global-resizeobserversize) objects containing the new content box size of the observed element (its size without borders and padding). In React Native, this array always contains a single value.

### `contentRect`

See [documentation in MDN](https://developer.mozilla.org/en-US/docs/Web/API/ResizeObserverEntry/contentRect).

A `DOMRectReadOnly` with the new content box of the observed element. Its `x` and `y` values are the element's left and top padding.

### `devicePixelContentBoxSize`

See [documentation in MDN](https://developer.mozilla.org/en-US/docs/Web/API/ResizeObserverEntry/devicePixelContentBoxSize).

An array of [`ResizeObserverSize`](global-resizeobserversize) objects containing the new content box size of the observed element in device pixels. Values are rounded to the nearest integer. In React Native, this array always contains a single value.

### `target`

See [documentation in MDN](https://developer.mozilla.org/en-US/docs/Web/API/ResizeObserverEntry/target).

The [element](element-nodes) whose size changed.
