---
id: pressable
title: Pressable
---

import RNRepoLink from '@site/core/RNRepoLink';

Pressable is a Core Component wrapper that can detect various stages of press interactions on any of its defined children.

```tsx
<Pressable onPress={onPressFunction}>
  <Text>I'm pressable!</Text>
</Pressable>
```

## How it works

On an element wrapped by `Pressable`:

- [`onPressIn`](#onpressin) is called when a press is activated.

  :::note
  A `Pressable` inside a `ScrollView` waits 130 milliseconds before calling `onPressIn`. This gives the scroll view time to take over the touch before press feedback appears. The delay does not apply outside a `ScrollView`.
  :::

- [`onPressOut`](#onpressout) is called when the press gesture is deactivated.

After pressing [`onPressIn`](#onpressin), one of two things will happen:

1. The person will remove their finger, triggering [`onPressOut`](#onpressout) and [`onPress`](#onpress). `onPressOut` is called no sooner than 130 milliseconds after `onPressIn`, so after a quick tap `onPress` is called first. After a longer press, `onPressOut` is called first. This minimum press duration applies to every `Pressable` and is separate from the `ScrollView` delay described above.
2. If the person leaves their finger longer than 500 milliseconds before removing it, [`onLongPress`](#onlongpress) is triggered. ([`onPressOut`](#onpressout) will still fire when they remove their finger, but [`onPress`](#onpress) will not be called if `onLongPress` is set.)

<img src="/docs/assets/d_pressable_pressing.svg" width="1000" alt="Diagram of the onPress events in sequence." />

Fingers are not the most precise instruments, and it is common for users to accidentally activate the wrong element or miss the activation area. To help, `Pressable` has an optional `HitRect` you can use to define how far a touch can register away from the wrapped element. Presses can start anywhere within a `HitRect`.

`PressRect` allows presses to move beyond the element and its `HitRect` while maintaining activation and being eligible for a "press"—think of sliding your finger slowly away from a button you're pressing down on.

:::note
The Z-index of sibling views always takes precedence if a touch hits two overlapping views.
:::

<figure>
  <img src="/docs/assets/d_pressable_anatomy.svg" width="1000" alt="Diagram of HitRect and PressRect and how they work." />
  <figcaption>
    You can set <code>HitRect</code> with <code>hitSlop</code> and set <code>PressRect</code> with <code>pressRetentionOffset</code>.
  </figcaption>
</figure>

:::info
`Pressable` uses React Native's `Pressability` API. To apply press handling to an
existing component without adding a `Pressable` wrapper, see
[`usePressability`](#usepressability). For more information about the
Pressability state machine, see its
<RNRepoLink href="/packages/react-native/Libraries/Pressability/Pressability.js#L342">implementation</RNRepoLink>.
:::

## Example

```SnackPlayer name=Pressable
import {useState} from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import {SafeAreaView, SafeAreaProvider} from 'react-native-safe-area-context';

const App = () => {
  const [timesPressed, setTimesPressed] = useState(0);

  let textLog = '';
  if (timesPressed > 1) {
    textLog = timesPressed + 'x onPress';
  } else if (timesPressed > 0) {
    textLog = 'onPress';
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>
        <Pressable
          onPress={() => {
            setTimesPressed(current => current + 1);
          }}
          style={({pressed}) => [
            {
              backgroundColor: pressed ? 'rgb(210, 230, 255)' : 'white',
            },
            styles.wrapperCustom,
          ]}>
          {({pressed}) => (
            <Text style={styles.text}>{pressed ? 'Pressed!' : 'Press Me'}</Text>
          )}
        </Pressable>
        <View style={styles.logBox}>
          <Text testID="pressable_press_console">{textLog}</Text>
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
  },
  text: {
    fontSize: 16,
  },
  wrapperCustom: {
    borderRadius: 8,
    padding: 6,
  },
  logBox: {
    padding: 20,
    margin: 10,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#f0f0f0',
    backgroundColor: '#f9f9f9',
  },
});

export default App;
```

## Replacing Touchable components

Use `Pressable` to replace the deprecated Touchable components. These examples show common equivalents, adjust the styles and interaction feedback to match your app.

### `TouchableOpacity`

Set the opacity based on the `pressed` state:

```tsx
<Pressable
  onPress={onPress}
  style={({pressed}) => [
    styles.button,
    {backgroundColor: '#61DAFB', opacity: pressed ? 0.2 : 1},
  ]}>
  <Text>Press me</Text>
</Pressable>
```

### `TouchableHighlight`

Change the background color while pressed to create an underlay effect:

```tsx
<Pressable
  onPress={onPress}
  style={({pressed}) => [
    styles.button,
    {backgroundColor: pressed ? '#087EA4' : '#61DAFB'},
  ]}>
  <Text>Press me</Text>
</Pressable>
```

### `TouchableNativeFeedback`

Use `android_ripple` to show a ripple effect on Android:

```tsx
<Pressable
  onPress={onPress}
  android_ripple={{color: '#61DAFB'}}
  style={styles.button}>
  <Text>Press me</Text>
</Pressable>
```

### `TouchableWithoutFeedback`

Use `Pressable` without a pressed style when you do not want visual feedback:

```tsx
<Pressable onPress={onPress}>
  <Text>Press me</Text>
</Pressable>
```

## Hooks

### `usePressability`

Use `usePressability` to add press handling directly to an existing host component, such as a `View`, without adding a `Pressable` wrapper.
For most use cases `Pressable` is sufficient, but sometime using pressability event handlers directly it may be helpful.

```tsx
import type {PropsWithChildren} from 'react';
import {usePressability, View} from 'react-native';

function CustomPressable({
  onPress,
  children,
}: PropsWithChildren<{onPress: () => void}>) {
  const eventHandlers = usePressability({onPress});
  return <View {...eventHandlers}>{children}</View>;
}
```

The hook accepts a [`PressabilityConfig`](pressable#pressabilityconfig) and returns `PressabilityEventHandlers` to spread onto the host component. Both types are exported from `react-native`.

```tsx
usePressability(config?: PressabilityConfig | null): PressabilityEventHandlers | null;
```

Pass `null` or `undefined` to defer initialization. The hook returns `null` until initialized. After initialization, it remains active until the component unmounts.

## Props

### [View Props](view.md#props)

Inherits [View Props](view#props). `onMouseEnter` and `onMouseLeave` are not supported, use [`onHoverIn`](#onhoverin) and [`onHoverOut`](#onhoverout) instead.

### `android_disableSound` <div className="label android">Android</div>

If true, doesn't play Android system sound on press.

| Type    | Default |
| ------- | ------- |
| boolean | `false` |

### `android_ripple` <div className="label android">Android</div>

Enables the Android ripple effect and configures its properties. The `color` field accepts both plain colors and [`PlatformColor`](platformcolor) values, so you can reference theme attributes like `?attr/colorAccent`. When a `PlatformColor` is used, the ripple is automatically updated when the system configuration changes (for example, when switching between light and dark mode). The ripple is shown only if `color`, `borderless` or `radius` is set. Setting only `foreground` or `alpha` has no effect.

| Type                                   |
| -------------------------------------- |
| [RippleConfig](pressable#rippleconfig) |

### `blockNativeResponder`

Whether to prevent any other native components from becoming responder while this `Pressable` is responder.

| Type    | Default |
| ------- | ------- |
| boolean | `false` |

### `cancelable`

Whether a press gesture can be interrupted by a parent gesture such as a scroll event.

| Type    | Default |
| ------- | ------- |
| boolean | `true`  |

### `children`

Either children or a function that receives a boolean reflecting whether the component is currently pressed.

| Type                                                                                |
| ----------------------------------------------------------------------------------- |
| [React Node](react-node) or `md ({ pressed: boolean }) => [React Node](react-node)` |

### `delayLongPress`

Duration (in milliseconds) from `onPressIn` before `onLongPress` is called. The minimum value is `10`. When not set, `onLongPress` is called 500 milliseconds after the touch starts, so the default is reduced by [`unstable_pressDelay`](#unstable_pressdelay).

| Type   | Default |
| ------ | ------- |
| number | `500`   |

### `disabled`

Whether the press behavior is disabled. When set, it also overrides `disabled` in `accessibilityState` and `aria-disabled`.

| Type    | Default |
| ------- | ------- |
| boolean | `false` |

### `hitSlop`

Sets additional distance outside of element in which a press can be detected.

| Type                   |
| ---------------------- |
| [Rect](rect) or number |

### `onHoverIn`

Called when the hover is activated to provide visual feedback.

| Type                                                                                                      |
| --------------------------------------------------------------------------------------------------------- |
| `md ({ nativeEvent: [MouseEvent](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent) }) => void` |

### `onHoverOut`

Called when the hover is deactivated to undo visual feedback.

| Type                                                                                                      |
| --------------------------------------------------------------------------------------------------------- |
| `md ({ nativeEvent: [MouseEvent](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent) }) => void` |

### `onLongPress`

Called if the time after `onPressIn` lasts longer than 500 milliseconds. This time period can be customized with [`delayLongPress`](#delaylongpress).

| Type                                                   |
| ------------------------------------------------------ |
| `md ({nativeEvent: [PressEvent](pressevent)}) => void` |

### `onPress`

Called when the touch is released. After a quick tap it is called before [`onPressOut`](#onpressout), see [How it works](#how-it-works).

| Type                                                   |
| ------------------------------------------------------ |
| `md ({nativeEvent: [PressEvent](pressevent)}) => void` |

### `onPressIn`

Called immediately when a touch is engaged, before `onPressOut` and `onPress`.

| Type                                                   |
| ------------------------------------------------------ |
| `md ({nativeEvent: [PressEvent](pressevent)}) => void` |

### `onPressMove`

Called when the press location moves.

| Type                                                   |
| ------------------------------------------------------ |
| `md ({nativeEvent: [PressEvent](pressevent)}) => void` |

### `onPressOut`

Called when a touch is released.

| Type                                                   |
| ------------------------------------------------------ |
| `md ({nativeEvent: [PressEvent](pressevent)}) => void` |

### `pressRetentionOffset`

Additional distance outside of this view in which a touch is considered a press before `onPressOut` is triggered.

| Type                   | Default                                      |
| ---------------------- | -------------------------------------------- |
| [Rect](rect) or number | `{bottom: 30, left: 20, right: 20, top: 20}` |

### `style`

Either view styles or a function that receives a boolean reflecting whether the component is currently pressed and returns view styles.

| Type                                                                                            |
| ----------------------------------------------------------------------------------------------- |
| [View Style](view-style-props) or `md ({ pressed: boolean }) => [View Style](view-style-props)` |

### `testOnly_pressed`

Used only for documentation or testing (e.g. snapshot testing).

| Type    | Default |
| ------- | ------- |
| boolean | `false` |

### `unstable_pressDelay`

Duration (in milliseconds) to wait after press down before calling `onPressIn`. This prop overrides the default 130-millisecond delay for a `Pressable` inside a `ScrollView` when the scroll view press delay is enabled. Set it to `0` to restore the previous behaviour.

| Type   |
| ------ |
| number |

## Type Definitions

### RippleConfig

Ripple effect configuration for the `android_ripple` property.

| Type   |
| ------ |
| object |

**Properties:**

| Name       | Type                                              | Description                                                                                                                                                                                                                                                  |
| ---------- | ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| color      | [color](colors) or [PlatformColor](platformcolor) | Defines the color of the ripple effect.                                                                                                                                                                                                                      |
| borderless | boolean                                           | Defines if ripple effect should not include border.                                                                                                                                                                                                          |
| radius     | number                                            | Defines the radius of the ripple effect.                                                                                                                                                                                                                     |
| foreground | boolean                                           | Set to true to add the ripple effect to the foreground of the view, instead of the background. This is useful if one of your child views has a background of its own, or you're e.g. displaying images, and you don't want the ripple to be covered by them. |
| alpha      | number                                            | Controls the opacity of the ripple. Accepts a value between `0.0` (fully transparent) and `1.0` (fully opaque). The value is applied on top of any alpha already present in the color.                                                                       |

### PressabilityConfig

Configuration for the [`usePressability`](#usepressability) hook.

| Type   |
| ------ |
| object |

**Properties:**

| Name                 | Type                                           | Description                                                                      |
| -------------------- | ---------------------------------------------- | -------------------------------------------------------------------------------- |
| android_disableSound | boolean                                        | Disables the Android system sound when `onPress` fires.                          |
| blockNativeResponder | boolean                                        | Prevents other components from becoming the responder while the press is active. |
| cancelable           | boolean                                        | Whether a parent gesture, such as a scroll event, can interrupt the press.       |
| delayHoverIn         | number                                         | Duration to wait after hover in before calling `onHoverIn`.                      |
| delayHoverOut        | number                                         | Duration to wait after hover out before calling `onHoverOut`.                    |
| delayLongPress       | number                                         | Duration after `delayPressIn` before a press is considered a long press.         |
| delayPressIn         | number                                         | Duration to wait after press down before calling `onPressIn`.                    |
| delayPressOut        | number                                         | Duration to wait after releasing before calling `onPressOut`.                    |
| disabled             | boolean                                        | Whether to disable initialization of the press gesture.                          |
| hitSlop              | [Rect](rect) or number                         | Additional distance outside the element where a press can start.                 |
| minPressDuration     | number                                         | Minimum duration between calling `onPressIn` and `onPressOut`.                   |
| onBlur               | `md (event: BlurEvent) => unknown`             | Called after the element loses focus.                                            |
| onFocus              | `md (event: FocusEvent) => unknown`            | Called after the element receives focus.                                         |
| onHoverIn            | `md (event: MouseEvent) => unknown`            | Called when the hover is activated to provide visual feedback.                   |
| onHoverOut           | `md (event: MouseEvent) => unknown`            | Called when the hover is deactivated to undo visual feedback.                    |
| onLongPress          | `md (event: GestureResponderEvent) => unknown` | Called when a long press gesture has been triggered.                             |
| onPress              | `md (event: GestureResponderEvent) => unknown` | Called when a press gesture has been triggered.                                  |
| onPressIn            | `md (event: GestureResponderEvent) => unknown` | Called when the press is activated to provide visual feedback.                   |
| onPressMove          | `md (event: GestureResponderEvent) => unknown` | Called when the press location moves.                                            |
| onPressOut           | `md (event: GestureResponderEvent) => unknown` | Called when the press is deactivated to undo visual feedback.                    |
| pressRectOffset      | [Rect](rect) or number                         | Additional distance outside the hit area where a press remains active.           |
