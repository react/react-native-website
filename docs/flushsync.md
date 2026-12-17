---
id: flushsync
title: flushSync 🧪
---

import CanaryAPIWarning from './\_canary-channel-api-warning.mdx';

<CanaryAPIWarning />

:::warning

Using `flushSync` is uncommon and can hurt the performance of your app. Prefer letting React schedule updates whenever possible.

:::

`flushSync` lets you force React to apply the updates inside a callback synchronously. It has the same behavior as [`flushSync` from `react-dom`](https://react.dev/reference/react-dom/flushSync).

```tsx
flushSync(callback);
```

---

## Usage

### Reading the layout right after an update

React normally batches state updates and processes them later. Most of the time this is what you want. Sometimes you need the result of an update to be committed right away, for example:

- You need to read the layout of the updated views synchronously, for example with [`getBoundingClientRect()`](element-nodes).
- You react to a size change in a [`ResizeObserver`](https://developer.mozilla.org/en-US/docs/Web/API/ResizeObserver) callback, and the update must be shown on the same frame as the size change, so users never see an intermediate state.
- You integrate with a native API that expects the UI to be updated by the time a callback returns.

Wrap the updates in `flushSync` so React commits them before the call returns:

```tsx
import {useRef, useState} from 'react';
import {Button, View, flushSync} from 'react-native';

function ExpandablePanel({children, onExpand}) {
  const ref = useRef(null);
  const [isExpanded, setIsExpanded] = useState(false);

  function handlePress() {
    flushSync(() => {
      setIsExpanded(true);
    });
    // The panel is already expanded here, so this reads its new size.
    onExpand(ref.current.getBoundingClientRect());
  }

  return (
    <View ref={ref}>
      <Button title="Expand" onPress={handlePress} />
      {isExpanded ? children : null}
    </View>
  );
}
```

### Updating the UI in response to a size change

`ResizeObserver` calls its callback after the layout is computed and before the UI is updated on screen. Updates scheduled in the callback are normally applied on a later frame, so users briefly see the old UI at the new size. Wrap them in `flushSync` to show them on the same frame as the size change:

```tsx
import {useEffect, useRef, useState} from 'react';
import {View, flushSync} from 'react-native';

function ResponsiveRow({children}) {
  const ref = useRef(null);
  const [isCompact, setIsCompact] = useState(false);

  useEffect(() => {
    const observer = new ResizeObserver(entries => {
      const {width} = entries[0].contentRect;
      flushSync(() => {
        setIsCompact(width < 400);
      });
    });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <View
      ref={ref}
      style={{flexDirection: isCompact ? 'column' : 'row'}}>
      {children}
    </View>
  );
}
```

---

## Reference

### `flushSync(callback?)`

Call `flushSync` to force React to process any pending work and update the UI synchronously.

```tsx
flushSync(() => {
  setSomething(123);
});
```

#### Parameters

**`callback`** (optional)

A function. React calls it immediately and processes any updates it schedules synchronously. React also processes any other pending synchronous work, for example updates scheduled in a discrete event handler, such as `onPress`.

If you don't pass a callback, React only processes the pending synchronous work.

#### Returns

The value returned by `callback`, or `undefined` if you don't pass a callback.

#### Caveats

- `flushSync` can significantly hurt performance. Use it sparingly.
- Updates inside `flushSync` always use the highest priority, even if you call it inside [`startTransition`](https://react.dev/reference/react/startTransition). Updates scheduled after `flushSync` returns keep their original priority.
- If you call `flushSync` while React is already rendering or committing (for example, from a component body, `useLayoutEffect` or `useEffect`), React can't apply the updates synchronously. It logs an error in development and applies them after the current render instead.
- `flushSync` may force pending [Suspense](https://react.dev/reference/react/Suspense) boundaries to show their fallback state.
- `flushSync` only applies to the React Native renderer. Updates to other React roots in the same JavaScript environment (for example, roots created with `react-test-renderer` in tests) aren't affected. In tests, use [`act`](https://react.dev/reference/react/act) instead.
