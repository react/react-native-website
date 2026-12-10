---
id: global-resizeobserver
title: ResizeObserver 🧪
---

import CanaryAPIWarning from './\_canary-channel-api-warning.mdx';

<CanaryAPIWarning />

The global [`ResizeObserver`](https://developer.mozilla.org/en-US/docs/Web/API/ResizeObserver) interface, as defined in Web specifications. It reports changes to the dimensions of an element's content box or border box.

Unlike the `onLayout` prop, `ResizeObserver` lets you observe any [element](element-nodes) from outside the component that renders it, choose which box to observe, and observe multiple elements with a single observer.

Notifications are delivered asynchronously, after the task that changed the layout and its microtasks have finished. Callbacks run before that layout change is painted on screen.

```tsx
function MyComponent() {
  const ref = useRef(null);

  useEffect(() => {
    const element = ref.current;
    if (element == null) {
      return;
    }

    const observer = new ResizeObserver(entries => {
      for (const entry of entries) {
        const {inlineSize, blockSize} = entry.borderBoxSize[0];
        console.log(`New size: ${inlineSize}x${blockSize}`);
      }
    });

    observer.observe(element, {box: 'border-box'});

    return () => observer.disconnect();
  }, []);

  return <View ref={ref} />;
}
```

---

# Reference

## Constructor

### `ResizeObserver()`

See [documentation in MDN](https://developer.mozilla.org/en-US/docs/Web/API/ResizeObserver/ResizeObserver).

Creates a new `ResizeObserver` object which will execute a specified callback function when the size of any of the observed elements changes.

```ts
new ResizeObserver(callback);
```

#### Parameters

**`callback`**

A function which is called when the size of an observed element changes. It is also called with the initial size of each element you start observing, and with a size of 0 when an observed element is removed or hidden with `display: 'none'`. The callback receives two parameters:

- `entries`: An array of [`ResizeObserverEntry`](global-resizeobserverentry) objects, one for each observed element whose size changed.
- `observer`: The `ResizeObserver` instance which invoked the callback.

## Instance methods

### `disconnect()`

See [documentation in MDN](https://developer.mozilla.org/en-US/docs/Web/API/ResizeObserver/disconnect).

Stops the `ResizeObserver` object from observing any target.

### `observe()`

See [documentation in MDN](https://developer.mozilla.org/en-US/docs/Web/API/ResizeObserver/observe).

Tells the `ResizeObserver` to begin observing a target [element](element-nodes).

```ts
observe(target, options?)
```

Calling `observe()` again for the same target with the same `box` option has no effect. Calling it with a different `box` option replaces the previous observation.

#### Parameters

**`target`**

The [element](element-nodes) to observe.

**`options`** (optional)

An optional object with the following properties:

| Name  | Type   | Description                                                                                                                                                             |
| ----- | ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `box` | string | Which box model changes to observe. Possible values are `"content-box"`, `"border-box"` and `"device-pixel-content-box"`. Defaults to `"content-box"` if not specified. |

### `unobserve()`

See [documentation in MDN](https://developer.mozilla.org/en-US/docs/Web/API/ResizeObserver/unobserve).

Tells the `ResizeObserver` to stop observing a particular target element.
