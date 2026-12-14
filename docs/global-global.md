---
id: global-global
title: global
---

[`global`](https://nodejs.org/api/globals.html#global) is a legacy alias for [`globalThis`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/globalThis), as defined in Node.js.

The use of `globalThis` is recommended over `global`.

`globalThis` (and therefore `global`) is an [`EventTarget`](https://developer.mozilla.org/en-US/docs/Web/API/EventTarget), so [`addEventListener()`](global-addEventListener), [`removeEventListener()`](global-removeEventListener), and [`dispatchEvent()`](global-dispatchEvent) are available as globals.
