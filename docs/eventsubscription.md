---
id: eventsubscription
title: EventSubscription Object Type
---

`EventSubscription` object is returned by methods that register an event listener, for example [`AppState.addEventListener()`](appstate#addeventlistener). It represents that one listener. Keep the object, and call its [`remove()`](#remove) method when you no longer need the listener.

The APIs that return an `EventSubscription` do not have a `removeEventListener()` method. Call `remove()` on the subscription instead.

## Example

Subscribe in an effect and remove the subscription in the cleanup function. This stops the listener when the component unmounts.

```tsx
useEffect(() => {
  const subscription = AppState.addEventListener(
    'change',
    nextAppState => {
      console.log('AppState', nextAppState);
    },
  );

  return () => {
    subscription.remove();
  };
}, []);
```

## Methods

### `remove()`

```tsx
remove(): void;
```

Removes the listener that this subscription was created for. The listener is not called for events emitted after the call. Calling `remove()` again has no effect.

## Used by

- [`AccessibilityInfo`](accessibilityinfo#addeventlistener)
- [`Appearance`](appearance#addchangelistener)
- [`AppState`](appstate#addeventlistener)
- [`BackHandler`](backhandler#addeventlistener)
- [`Dimensions`](dimensions#addeventlistener)
- [`Keyboard`](keyboard#addlistener)
- [`Linking`](linking#addeventlistener)
- [`CodegenTypes.EventEmitter`](the-new-architecture/native-modules-custom-events)
