---
id: global-resizeobserversize
title: ResizeObserverSize 🧪
---

import CanaryAPIWarning from './\_canary-channel-api-warning.mdx';

<CanaryAPIWarning />

The [`ResizeObserverSize`](https://developer.mozilla.org/en-US/docs/Web/API/ResizeObserverSize) interface, as defined in Web specifications. It stores the size of a box as separate inline and block dimensions.

Instances of `ResizeObserverSize` are returned by the `borderBoxSize`, `contentBoxSize` and `devicePixelContentBoxSize` properties of [`ResizeObserverEntry`](global-resizeobserverentry). They cannot be constructed directly.

---

# Reference

## Instance properties

### `blockSize`

See [documentation in MDN](https://developer.mozilla.org/en-US/docs/Web/API/ResizeObserverSize/blockSize).

The size of the box in the block dimension. React Native always uses a horizontal writing mode, so this is the height of the box.

### `inlineSize`

See [documentation in MDN](https://developer.mozilla.org/en-US/docs/Web/API/ResizeObserverSize/inlineSize).

The size of the box in the inline dimension. React Native always uses a horizontal writing mode, so this is the width of the box.
