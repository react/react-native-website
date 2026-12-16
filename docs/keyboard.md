---
id: keyboard
title: Keyboard
---

`Keyboard` module to control keyboard events.

### Usage

The Keyboard module allows you to listen for native events and react to them, as well as make changes to the keyboard, like dismissing it.

```SnackPlayer name=Keyboard%20Example&supportedPlatforms=ios,android
import {useState, useEffect} from 'react';
import {Keyboard, Text, TextInput, StyleSheet} from 'react-native';
import {SafeAreaView, SafeAreaProvider} from 'react-native-safe-area-context';

const Example = () => {
  const [keyboardStatus, setKeyboardStatus] = useState('Keyboard Hidden');

  useEffect(() => {
    const showSubscription = Keyboard.addListener('keyboardDidShow', () => {
      setKeyboardStatus('Keyboard Shown');
    });
    const hideSubscription = Keyboard.addListener('keyboardDidHide', () => {
      setKeyboardStatus('Keyboard Hidden');
    });

    return () => {
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, []);

  return (
    <SafeAreaProvider>
      <SafeAreaView style={style.container}>
        <TextInput
          style={style.input}
          placeholder="Click here…"
          onSubmitEditing={Keyboard.dismiss}
        />
        <Text style={style.status}>{keyboardStatus}</Text>
      </SafeAreaView>
    </SafeAreaProvider>
  );
};

const style = StyleSheet.create({
  container: {
    flex: 1,
    padding: 36,
  },
  input: {
    padding: 10,
    borderWidth: 0.5,
    borderRadius: 4,
  },
  status: {
    padding: 16,
    textAlign: 'center',
  },
});

export default Example;
```

---

# Reference

## Methods

### `addListener()`

```tsx
static addListener: (
  eventType: KeyboardEventName,
  listener: KeyboardEventListener,
) => EventSubscription;
```

The `addListener` function connects a JavaScript function to an identified native keyboard notification event.

This function returns an `EventSubscription`. Call its `remove()` method to stop listening.

**Parameters:**

| Name                                                                     | Type     | Description                                                                    |
| ------------------------------------------------------------------------ | -------- | ------------------------------------------------------------------------------ |
| eventName <div className="label basic two-lines required">Required</div> | string   | The string that identifies the event you're listening for. See the list below. |
| callback <div className="label basic two-lines required">Required</div>  | function | The function to be called when the event fires                                 |

**`eventName`**

This can be any of the following:

- `keyboardWillShow`
- `keyboardDidShow`
- `keyboardWillHide`
- `keyboardDidHide`
- `keyboardWillChangeFrame`
- `keyboardDidChangeFrame`

:::note
Only `keyboardDidShow` and `keyboardDidHide` events are available on Android. The events will not be fired when using Android 10 or below if your activity has `android:windowSoftInputMode` set to `adjustResize` or `adjustNothing`.

On Android, `keyboardDidShow` is fired again when the keyboard height changes while it is visible, for example when an emoji panel is opened.
:::

The listener receives a [`KeyboardEvent`](#keyboardevent) object.

---

### `dismiss()`

```tsx
static dismiss();
```

Dismisses the active keyboard and removes focus.

---

### `scheduleLayoutAnimation()`

```tsx
static scheduleLayoutAnimation(event: KeyboardEvent);
```

Useful for syncing TextInput (or other keyboard accessory view) size or position changes with keyboard movements.

It does nothing when `event.duration` is `0`, which is always the case on Android.

---

### `isVisible()`

```tsx
static isVisible(): boolean;
```

Whether the keyboard is last known to be visible.

---

### `metrics()`

```tsx
static metrics(): KeyboardMetrics | undefined;
```

Return the [metrics](#keyboardmetrics) of the soft-keyboard if visible.

---

## Type Definitions

### KeyboardEvent

The object passed to `addListener()` listeners and to `scheduleLayoutAnimation()`.

**Properties:**

| Name                                                                    | Type                                                                 | Description                                                                 |
| ----------------------------------------------------------------------- | -------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| duration                                                                | number                                                               | Duration of the keyboard animation, in milliseconds. Always `0` on Android. |
| easing                                                                  | `'easeIn'`, `'easeInEaseOut'`, `'easeOut'`, `'linear'`, `'keyboard'` | Easing curve of the keyboard animation. Always `'keyboard'` on Android.     |
| endCoordinates                                                          | `KeyboardMetrics`                                                    | Frame of the keyboard when the animation ends.                              |
| startCoordinates <div className="label basic ios">iOS</div>             | `KeyboardMetrics`                                                    | Frame of the keyboard when the animation starts.                            |
| isEventFromThisApp <div className="label basic two-lines ios">iOS</div> | boolean                                                              | Whether the event originated in this app.                                   |

### KeyboardMetrics

A frame of the keyboard.

**Properties:**

| Name    | Type   | Description                         |
| ------- | ------ | ----------------------------------- |
| screenX | number | X coordinate of the keyboard frame. |
| screenY | number | Y coordinate of the keyboard frame. |
| width   | number | Width of the keyboard frame.        |
| height  | number | Height of the keyboard frame.       |
