---
id: global-self
title: self
---

[`self`](https://developer.mozilla.org/en-US/docs/Web/API/Window/self) is an alias for [`globalThis`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/globalThis), as defined in Web specifications.

The use of `globalThis` is recommended over `self`.

`globalThis` (and therefore `self`) is an [`EventTarget`](https://developer.mozilla.org/en-US/docs/Web/API/EventTarget), so [`addEventListener()`](global-addEventListener), [`removeEventListener()`](global-removeEventListener), and [`dispatchEvent()`](global-dispatchEvent) are available as globals.
