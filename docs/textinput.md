---
id: textinput
title: TextInput
---

A foundational component for inputting text into the app via a keyboard. Props provide configurability for several features, such as auto-correction, auto-capitalization, placeholder text, and different keyboard types, such as a numeric keypad.

The most basic use case is to plop down a `TextInput` and subscribe to the `onChangeText` events to read the user input. There are also other events, such as `onSubmitEditing` and `onFocus` that can be subscribed to. A minimal example:

```SnackPlayer name=TextInput%20Example
import {useState} from 'react';
import {StyleSheet, TextInput} from 'react-native';
import {SafeAreaView, SafeAreaProvider} from 'react-native-safe-area-context';

const TextInputExample = () => {
  const [text, onChangeText] = useState('Useless Text');
  const [number, onChangeNumber] = useState('');

  return (
    <SafeAreaProvider>
      <SafeAreaView>
        <TextInput
          style={styles.input}
          onChangeText={onChangeText}
          value={text}
        />
        <TextInput
          style={styles.input}
          onChangeText={onChangeNumber}
          value={number}
          placeholder="useless placeholder"
          keyboardType="numeric"
        />
      </SafeAreaView>
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  input: {
    height: 40,
    margin: 12,
    borderWidth: 1,
    padding: 10,
  },
});

export default TextInputExample;
```

Two methods exposed via the native element are `.focus()` and `.blur()` that will focus or blur the TextInput programmatically.

Note that some props are only available with `multiline={true/false}`:

```SnackPlayer name=Multiline%20TextInput%20Example
import {useState} from 'react';
import {TextInput, StyleSheet} from 'react-native';
import {SafeAreaView, SafeAreaProvider} from 'react-native-safe-area-context';

const MultilineTextInputExample = () => {
  const [value, onChangeText] = useState('Useless Multiline Placeholder');

  // If you type something in the text box that is a color,
  // the background will change to that color.
  return (
    <SafeAreaProvider>
      <SafeAreaView
        style={{
          flex: 1,
          backgroundColor: value.toLowerCase(),
        }}>
        <TextInput
          editable
          multiline
          numberOfLines={4}
          maxLength={40}
          onChangeText={text => onChangeText(text)}
          value={value}
          style={styles.textInput}
        />
      </SafeAreaView>
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  textInput: {
    padding: 10,
    borderColor: '#000',
    borderWidth: 1,
    margin: 12,
  },
});

export default MultilineTextInputExample;
```

`TextInput` has a border at the bottom of its view by default. This border has its padding set by the background image provided by the system, and it cannot be changed. Solutions to avoid this are to either not set height explicitly, in which case the system will take care of displaying the border in the correct position, or to not display the border by setting `underlineColorAndroid` to transparent.

Note that on Android performing text selection in an input can change the app's activity `windowSoftInputMode` param to `adjustResize`. This may cause issues with components that have position: 'absolute' while the keyboard is active. To avoid this behavior either specify `windowSoftInputMode` in AndroidManifest.xml ( https://developer.android.com/guide/topics/manifest/activity-element.html ) or control this param programmatically with native code.

---

# Reference

## Props

### [View Props](view.md#props)

Inherits [View Props](view.md#props).

---

### `allowFontScaling`

Specifies whether fonts should scale to respect Text Size accessibility settings. The default is `true`.

| Type |
| ---- |
| bool |

---

### `autoCapitalize`

Tells `TextInput` to automatically capitalize certain characters. This property is not supported by some keyboard types such as `name-phone-pad`.

- `characters`: all characters.
- `words`: first letter of each word.
- `sentences`: first letter of each sentence (_default_).
- `none`: don't auto capitalize anything.

| Type                                             |
| ------------------------------------------------ |
| enum('none', 'sentences', 'words', 'characters') |

---

### `autoComplete`

Specifies autocomplete hints for the system, so it can provide autofill. On Android, the system will always attempt to offer autofill by using heuristics to identify the type of content. To disable autocomplete, set `autoComplete` to `off`.

The following values work across platforms:

- `additional-name`
- `address-line1`
- `address-line2`
- `birthdate-day` (iOS 17+)
- `birthdate-full` (iOS 17+)
- `birthdate-month` (iOS 17+)
- `birthdate-year` (iOS 17+)
- `cc-csc` (iOS 17+)
- `cc-exp` (iOS 17+)
- `cc-exp-day` (iOS 17+)
- `cc-exp-month` (iOS 17+)
- `cc-exp-year` (iOS 17+)
- `cc-number`
- `country`
- `current-password`
- `email`
- `family-name`
- `given-name`
- `honorific-prefix`
- `honorific-suffix`
- `name`
- `new-password`
- `off`
- `one-time-code`
- `postal-code`
- `street-address`
- `tel`
- `username`

<div className="label basic ios">iOS</div>

The following values work on iOS only:

- `cc-family-name` (iOS 17+)
- `cc-given-name` (iOS 17+)
- `cc-middle-name` (iOS 17+)
- `cc-name` (iOS 17+)
- `cc-type` (iOS 17+)
- `nickname`
- `organization`
- `organization-title`
- `url`

<div className="label basic android">Android</div>

The following values work on Android only:

- `2fa-app-otp`
- `email-otp`
- `flight-confirmation-code`
- `flight-number`
- `gift-card-number`
- `gift-card-pin`
- `gender`
- `loyalty-account-number`
- `name-family`
- `name-given`
- `name-middle`
- `name-middle-initial`
- `name-prefix`
- `name-suffix`
- `password`
- `password-new`
- `postal-address`
- `postal-address-country`
- `postal-address-dependent-locality`
- `postal-address-extended`
- `postal-address-extended-postal-code`
- `postal-address-locality`
- `postal-address-region`
- `postal-address-unit`
- `promo-code`
- `sms-otp`
- `tel-country-code`
- `tel-device`
- `tel-national`
- `upi-vpa`
- `username-new`
- `wifi-password`

| Type                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| enum('additional-name', 'address-line1', 'address-line2', 'birthdate-day', 'birthdate-full', 'birthdate-month', 'birthdate-year', 'cc-csc', 'cc-exp', 'cc-exp-day', 'cc-exp-month', 'cc-exp-year', 'cc-number', 'country', 'current-password', 'email', 'family-name', 'given-name', 'honorific-prefix', 'honorific-suffix', 'name', 'new-password', 'off', 'one-time-code', 'postal-code', 'street-address', 'tel', 'username', 'cc-family-name', 'cc-given-name', 'cc-middle-name', 'cc-name', 'cc-type', 'nickname', 'organization', 'organization-title', 'url', 'gender', 'name-family', 'name-given', 'name-middle', 'name-middle-initial', 'name-prefix', 'name-suffix', 'password', 'password-new', 'postal-address', 'postal-address-country', 'postal-address-extended', 'postal-address-extended-postal-code', 'postal-address-locality', 'postal-address-region', 'sms-otp', 'tel-country-code', 'tel-device', 'tel-national', 'username-new', '2fa-app-otp', 'email-otp', 'flight-confirmation-code', 'flight-number', 'gift-card-number', 'gift-card-pin', 'loyalty-account-number', 'postal-address-dependent-locality', 'postal-address-unit', 'promo-code', 'upi-vpa', 'wifi-password') |

---

### `autoCorrect`

If `false`, disables auto-correct. The default value is `true`.

| Type |
| ---- |
| bool |

---

### `autoFocus`

If `true`, focuses the input. The default value is `false`.

| Type |
| ---- |
| bool |

---

### `caretHidden`

If `true`, caret is hidden. The default value is `false`.

| Type |
| ---- |
| bool |

---

### `clearButtonMode` <div className="label ios">iOS</div>

When the clear button should appear on the right side of the text view. This property is supported only for single-line TextInput component. The default value is `never`.

| Type                                                       |
| ---------------------------------------------------------- |
| enum('never', 'while-editing', 'unless-editing', 'always') |

---

### `clearTextOnFocus` <div className="label ios">iOS</div>

If `true`, clears the text field automatically when editing begins.

| Type |
| ---- |
| bool |

---

### `contextMenuHidden`

If `true`, context menu is hidden. The default value is `false`.

| Type |
| ---- |
| bool |

---

### `conversationContext` <div className="label ios">iOS</div>

Describes the message or email thread that the user is replying to. The iOS keyboard uses it to suggest Smart Replies with Apple Intelligence. Requires iOS 18.4 or later. On earlier versions, this prop has no effect.

Set it before the keyboard appears. When the app sends or receives a message, pass a new object. Pass `null` to clear it.

The `kind` field selects the type of conversation:

- `'message'`: a chat thread. When the user taps a Smart Reply, the keyboard types it into the input, and `onChange` and `onChangeText` are called as usual.
- `'mail'`: an email thread. The keyboard does not type the Smart Reply into the input. Use [`onInsertInputSuggestion`](#oninsertinputsuggestion-ios) to receive it, for example to write a longer reply.
- `'base'`: a general conversation.

```tsx
<TextInput
  conversationContext={{
    kind: 'message',
    threadIdentifier: 'thread-1',
    selfIdentifiers: ['me'],
    responsePrimaryRecipientIdentifiers: ['maya'],
    participantNameByIdentifier: {maya: {givenName: 'Maya'}},
    entries: [
      {
        entryIdentifier: 'm1',
        senderIdentifier: 'maya',
        primaryRecipientIdentifiers: ['me'],
        sentDate: Date.now(),
        text: 'How about 7:30, or should we do 8?',
        dataKind: 'text',
        wasSentBySelf: false,
      },
    ],
  }}
/>
```

Fields for every `kind`:

| Name                                | Type            | Description                                                                                                                                                                                 |
| ----------------------------------- | --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| threadIdentifier                    | string          | A unique ID for the thread. It stays the same for the life of the thread.                                                                                                                   |
| selfIdentifiers                     | array of string | The IDs of the user of the app.                                                                                                                                                             |
| responsePrimaryRecipientIdentifiers | array of string | The IDs of the people who receive the reply.                                                                                                                                                |
| participantNameByIdentifier         | object          | Maps each participant ID to a name object. The name fields are all optional: `namePrefix`, `givenName`, `middleName`, `familyName`, `nameSuffix`, `nickname`, and `phoneticRepresentation`. |
| entries                             | array of object | The messages in the thread. See the entry fields below.                                                                                                                                     |

Extra fields for `kind: 'message'`:

| Name   | Type | Description                                           |
| ------ | ---- | ----------------------------------------------------- |
| isJunk | bool | Optional. `true` if the thread is junk, such as spam. |

Extra fields for `kind: 'mail'`:

| Name                                  | Type            | Description                                           |
| ------------------------------------- | --------------- | ----------------------------------------------------- |
| responseSubject                       | string          | The subject line of the reply.                        |
| responseHasCustomSignature            | bool            | Optional. `true` if the reply has a custom signature. |
| responseSecondaryRecipientIdentifiers | array of string | The IDs of the CC and BCC recipients of the reply.    |

Fields for each entry:

| Name                                  | Type                                                                   | Description                                                                                                                                         |
| ------------------------------------- | ---------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| entryIdentifier                       | string                                                                 | A unique ID for the entry.                                                                                                                          |
| senderIdentifier                      | string                                                                 | The ID of the sender.                                                                                                                               |
| primaryRecipientIdentifiers           | array of string                                                        | The IDs of the recipients.                                                                                                                          |
| sentDate                              | number                                                                 | When the entry was sent, as a Unix timestamp in milliseconds, for example `Date.now()`. An entry without a valid number is skipped, with a warning. |
| text                                  | string                                                                 | The text of the entry.                                                                                                                              |
| replyThreadIdentifier                 | string                                                                 | Optional. The `entryIdentifier` of the entry that this entry replies to.                                                                            |
| dataKind                              | enum('text', 'attachment', 'other')                                    | `kind: 'message'` only. The type of content in the entry.                                                                                           |
| wasSentBySelf                         | bool                                                                   | `kind: 'message'` only. `true` if the user of the app sent the entry.                                                                               |
| kind                                  | enum('none', 'personal', 'promotion', 'social', 'transaction', 'news') | `kind: 'mail'` only. The category of the email.                                                                                                     |
| responseSecondaryRecipientIdentifiers | array of string                                                        | `kind: 'mail'` only. The IDs of the CC and BCC recipients of the entry.                                                                             |

The keyboard does not always show Smart Replies. For example, in a chat thread, the input must be empty and the last entry must come from another person. See Apple's guide [Adopting Smart Reply in your messaging or email app](https://developer.apple.com/documentation/uikit/adopting-smart-reply-in-your-messaging-or-email-app) for the full list.

| Type           |
| -------------- |
| object, `null` |

---

### `dataDetectorTypes` <div className="label ios">iOS</div>

Determines the types of data converted to clickable URLs in the text input. Only valid if `multiline={true}` and `editable={false}`. By default no data types are detected.

You can provide one type or an array of many types.

Possible values for `dataDetectorTypes` are:

- `'phoneNumber'`
- `'link'`
- `'address'`
- `'calendarEvent'`
- `'none'`
- `'all'`

| Type                                                                                                                                                     |
| -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| enum('phoneNumber', 'link', 'address', 'calendarEvent', 'none', 'all'), ,array of enum('phoneNumber', 'link', 'address', 'calendarEvent', 'none', 'all') |

---

### `defaultValue`

Provides an initial value that will change when the user starts typing. Useful for use-cases where you do not want to deal with listening to events and updating the value prop to keep the controlled state in sync.

| Type   |
| ------ |
| string |

---

### `disableKeyboardShortcuts` <div className="label ios">iOS</div>

If `true`, the keyboard shortcuts (undo/redo and copy buttons) are disabled.

| Type | Default |
| ---- | ------- |
| bool | `false` |

---

### `cursorColor` <div className="label android">Android</div>

When provided it will set the color of the cursor (or "caret") in the component. Unlike the behavior of `selectionColor` the cursor color will be set independently from the color of the text selection box.

| Type               |
| ------------------ |
| [color](colors.md) |

---

### `disableFullscreenUI` <div className="label android">Android</div>

When `false`, if there is a small amount of space available around a text input (e.g. landscape orientation on a phone), the OS may choose to have the user edit the text inside of a full screen text input mode. When `true`, this feature is disabled and users will always edit the text directly inside of the text input. Defaults to `false`.

| Type |
| ---- |
| bool |

---

### `editable`

If `false`, text is not editable. The default value is `true`.

| Type |
| ---- |
| bool |

---

### `enablesReturnKeyAutomatically` <div className="label ios">iOS</div>

If `true`, the keyboard disables the return key when there is no text and automatically enables it when there is text. The default value is `false`.

| Type |
| ---- |
| bool |

---

### `enterKeyHint`

Determines what text should be shown to the return key. Has precedence over the `returnKeyType` prop.

The following values work across platforms:

- `done`
- `next`
- `search`
- `send`
- `go`

_Android Only_

The following values work on Android only:

- `previous`

_iOS Only_

The following values work on iOS only:

- `enter`

| Type                                                              |
| ----------------------------------------------------------------- |
| enum('enter', 'done', 'next', 'previous', 'search', 'send', 'go') |

---

### `importantForAutofill` <div className="label android">Android</div>

Tells the operating system whether the individual fields in your app should be included in a view structure for autofill purposes on Android API Level 26+. Possible values are `auto`, `no`, `noExcludeDescendants`, `yes`, and `yesExcludeDescendants`. The default value is `auto`.

- `auto`: Let the Android System use its heuristics to determine if the view is important for autofill.
- `no`: This view isn't important for autofill.
- `noExcludeDescendants`: This view and its children aren't important for autofill.
- `yes`: This view is important for autofill.
- `yesExcludeDescendants`: This view is important for autofill, but its children aren't important for autofill.

| Type                                                                       |
| -------------------------------------------------------------------------- |
| enum('auto', 'no', 'noExcludeDescendants', 'yes', 'yesExcludeDescendants') |

---

### `inlineImageLeft` <div className="label android">Android</div>

If defined, the provided image resource will be rendered on the left. The image resource must be inside `/android/app/src/main/res/drawable` and referenced like

```
<TextInput
 inlineImageLeft='search_icon'
/>
```

| Type   |
| ------ |
| string |

---

### `inlineImagePadding` <div className="label android">Android</div>

Padding between the inline image, if any, and the text input itself.

| Type   |
| ------ |
| number |

---

### `inputAccessoryViewID` <div className="label ios">iOS</div>

An optional identifier which links a custom [InputAccessoryView](inputaccessoryview.md) to this text input. The InputAccessoryView is rendered above the keyboard when this text input is focused.

| Type   |
| ------ |
| string |

---

### `inputAccessoryViewButtonLabel` <div className="label ios">iOS</div>

An optional label that overrides the default [InputAccessoryView](inputaccessoryview.md) button label.

By default, the default button label is not localized. Use this property to provide a localized version.

| Type   |
| ------ |
| string |

---

### `inputMode`

Works like the `inputmode` attribute in HTML, it determines which keyboard to open, e.g. `numeric` and has precedence over `keyboardType`.

Support the following values:

- `none`
- `text`
- `decimal`
- `numeric`
- `tel`
- `search`
- `email`
- `url`

| Type                                                                        |
| --------------------------------------------------------------------------- |
| enum('decimal', 'email', 'none', 'numeric', 'search', 'tel', 'text', 'url') |

<details>
<summary>Keyboard previews</summary>

Screenshots from the iOS 26.5 Simulator and an Android 15 emulator with their default keyboards. Keyboards can look different depending on the OS version, language, and keyboard app.

| Value     | iOS                                                                                                                         | Android                                                                                                                             |
| --------- | --------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `none`    | No keyboard is shown.                                                                                                       | No keyboard is shown.                                                                                                               |
| `text`    | <img src="/docs/assets/TextInput/ios-keyboardType-default.webp" width="195" alt="iOS keyboard for inputMode text" />        | <img src="/docs/assets/TextInput/android-keyboardType-default.webp" width="220" alt="Android keyboard for inputMode text" />        |
| `decimal` | <img src="/docs/assets/TextInput/ios-keyboardType-numeric.webp" width="195" alt="iOS keyboard for inputMode decimal" />     | <img src="/docs/assets/TextInput/android-keyboardType-numeric.webp" width="220" alt="Android keyboard for inputMode decimal" />     |
| `numeric` | <img src="/docs/assets/TextInput/ios-keyboardType-number-pad.webp" width="195" alt="iOS keyboard for inputMode numeric" />  | Same as `decimal`                                                                                                                   |
| `tel`     | <img src="/docs/assets/TextInput/ios-keyboardType-phone-pad.webp" width="195" alt="iOS keyboard for inputMode tel" />       | <img src="/docs/assets/TextInput/android-keyboardType-phone-pad.webp" width="220" alt="Android keyboard for inputMode tel" />       |
| `search`  | <img src="/docs/assets/TextInput/ios-keyboardType-web-search.webp" width="195" alt="iOS keyboard for inputMode search" />   | Same as `text`                                                                                                                      |
| `email`   | <img src="/docs/assets/TextInput/ios-keyboardType-email-address.webp" width="195" alt="iOS keyboard for inputMode email" /> | <img src="/docs/assets/TextInput/android-keyboardType-email-address.webp" width="220" alt="Android keyboard for inputMode email" /> |
| `url`     | <img src="/docs/assets/TextInput/ios-keyboardType-url.webp" width="195" alt="iOS keyboard for inputMode url" />             | Same as `text`                                                                                                                      |

</details>

---

### `keyboardAppearance` <div className="label ios">iOS</div>

Determines the color of the keyboard.

| Type                             |
| -------------------------------- |
| enum('default', 'light', 'dark') |

---

### `keyboardType`

Determines which keyboard to open, e.g.`numeric`.

Expand **Keyboard previews** below to see each keyboard on iOS and Android.

The following values work across platforms:

- `default`
- `number-pad`
- `decimal-pad`
- `numeric`
- `email-address`
- `phone-pad`
- `url`

_iOS Only_

The following values work on iOS only:

- `ascii-capable`
- `numbers-and-punctuation`
- `name-phone-pad`
- `twitter`
- `web-search`

_Android Only_

The following values work on Android only:

- `visible-password`

| Type                                                                                                                                                                                                    |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| enum('default', 'email-address', 'numeric', 'phone-pad', 'ascii-capable', 'numbers-and-punctuation', 'url', 'number-pad', 'name-phone-pad', 'decimal-pad', 'twitter', 'web-search', 'visible-password') |

<details>
<summary>Keyboard previews</summary>

Screenshots from the iOS 26.5 Simulator and an Android 15 emulator with their default keyboards. Keyboards can look different depending on the OS version, language, and keyboard app.

| Value                     | iOS                                                                                                                                                        | Android                                                                                                                                        |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `default`                 | <img src="/docs/assets/TextInput/ios-keyboardType-default.webp" width="195" alt="iOS keyboard for keyboardType default" />                                 | <img src="/docs/assets/TextInput/android-keyboardType-default.webp" width="220" alt="Android keyboard for keyboardType default" />             |
| `email-address`           | <img src="/docs/assets/TextInput/ios-keyboardType-email-address.webp" width="195" alt="iOS keyboard for keyboardType email-address" />                     | <img src="/docs/assets/TextInput/android-keyboardType-email-address.webp" width="220" alt="Android keyboard for keyboardType email-address" /> |
| `numeric`                 | <img src="/docs/assets/TextInput/ios-keyboardType-numeric.webp" width="195" alt="iOS keyboard for keyboardType numeric" />                                 | <img src="/docs/assets/TextInput/android-keyboardType-numeric.webp" width="220" alt="Android keyboard for keyboardType numeric" />             |
| `phone-pad`               | <img src="/docs/assets/TextInput/ios-keyboardType-phone-pad.webp" width="195" alt="iOS keyboard for keyboardType phone-pad" />                             | <img src="/docs/assets/TextInput/android-keyboardType-phone-pad.webp" width="220" alt="Android keyboard for keyboardType phone-pad" />         |
| `ascii-capable`           | <img src="/docs/assets/TextInput/ios-keyboardType-ascii-capable.webp" width="195" alt="iOS keyboard for keyboardType ascii-capable" />                     | iOS only. Shows the `default` keyboard.                                                                                                        |
| `numbers-and-punctuation` | <img src="/docs/assets/TextInput/ios-keyboardType-numbers-and-punctuation.webp" width="195" alt="iOS keyboard for keyboardType numbers-and-punctuation" /> | iOS only. Shows the `default` keyboard.                                                                                                        |
| `url`                     | <img src="/docs/assets/TextInput/ios-keyboardType-url.webp" width="195" alt="iOS keyboard for keyboardType url" />                                         | Same as `default`                                                                                                                              |
| `number-pad`              | <img src="/docs/assets/TextInput/ios-keyboardType-number-pad.webp" width="195" alt="iOS keyboard for keyboardType number-pad" />                           | Same as `numeric`                                                                                                                              |
| `name-phone-pad`          | Same as `default`                                                                                                                                          | iOS only. Shows the `default` keyboard.                                                                                                        |
| `decimal-pad`             | Same as `numeric`                                                                                                                                          | Same as `numeric`                                                                                                                              |
| `twitter`                 | <img src="/docs/assets/TextInput/ios-keyboardType-twitter.webp" width="195" alt="iOS keyboard for keyboardType twitter" />                                 | iOS only. Shows the `default` keyboard.                                                                                                        |
| `web-search`              | <img src="/docs/assets/TextInput/ios-keyboardType-web-search.webp" width="195" alt="iOS keyboard for keyboardType web-search" />                           | iOS only. Shows the `default` keyboard.                                                                                                        |
| `visible-password`        | Android only. Shows the `default` keyboard.                                                                                                                | Same as `default`                                                                                                                              |

On Android, `url` sets the URL input type, but the keyboard in these screenshots shows its standard layout.

</details>

---

### `lineBreakStrategyIOS` <div className="label ios">iOS</div>

Set line break strategy on iOS 14+. Possible values are `none`, `standard`, `hangul-word` and `push-out`.

| Type                                                        | Default  |
| ----------------------------------------------------------- | -------- |
| enum(`'none'`, `'standard'`, `'hangul-word'`, `'push-out'`) | `'none'` |

---

### `lineBreakModeIOS` <div className="label ios">iOS</div>

Set line break mode on iOS. Possible values are `wordWrapping`, `char`, `clip`, `head`, `middle` and `tail`.

| Type                                                                       | Default          |
| -------------------------------------------------------------------------- | ---------------- |
| enum(`'wordWrapping'`, `'char'`, `'clip'`, `'head'`, `'middle'`, `'tail'`) | `'wordWrapping'` |

---

### `maxFontSizeMultiplier`

Specifies largest possible scale a font can reach when `allowFontScaling` is enabled. Possible values:

- `null/undefined` (default): inherit from the parent node or the global default (0)
- `0`: no max, ignore parent/global default
- `>= 1`: sets the `maxFontSizeMultiplier` of this node to this value

| Type   |
| ------ |
| number |

---

### `maxLength`

Limits the maximum number of characters that can be entered. Use this instead of implementing the logic in JS to avoid flicker.

| Type   |
| ------ |
| number |

---

### `multiline`

If `true`, the text input can be multiple lines. The default value is `false`.

:::note
It is important to note that this aligns the text to the top on iOS, and centers it on Android. Use with `textAlignVertical` set to `top` for the same behavior in both platforms.
:::

| Type |
| ---- |
| bool |

---

### `numberOfLines`

:::note
`numberOfLines` on iOS is only available on the [New Architecture](/architecture/landing-page)
:::

Sets the maximum number of lines for a `TextInput`. Use it with multiline set to `true` to be able to fill the lines.

| Type   |
| ------ |
| number |

---

### `onBlur`

Callback that is called when the text input is blurred.

:::note
If you are attempting to access the `text` value from `nativeEvent` keep in mind that the resulting value you get can be `undefined` which can cause unintended errors. If you are trying to find the last value of TextInput, you can use the [`onEndEditing`](textinput#onendediting) event, which is fired upon completion of editing.
:::

| Type                                                     |
| -------------------------------------------------------- |
| `md ({nativeEvent: [TargetEvent](targetevent)}) => void` |

---

### `onChange`

Callback that is called when the text input's text changes.

| Type                                                  |
| ----------------------------------------------------- |
| (`{nativeEvent: {eventCount, target, text}}`) => void |

---

### `onChangeText`

Callback that is called when the text input's text changes. Changed text is passed as a single string argument to the callback handler.

| Type     |
| -------- |
| function |

---

### `onContentSizeChange`

Callback that is called when the text input's content size changes.

Only called for multiline text inputs.

| Type                                                       |
| ---------------------------------------------------------- |
| (`{nativeEvent: {contentSize: {width, height} }}`) => void |

---

### `onEndEditing`

Callback that is called when text input ends.

| Type     |
| -------- |
| function |

---

### `onPressIn`

Callback that is called when a touch is engaged.

| Type                                                   |
| ------------------------------------------------------ |
| `md ({nativeEvent: [PressEvent](pressevent)}) => void` |

---

### `onPressOut`

Callback that is called when a touch is released.

| Type                                                   |
| ------------------------------------------------------ |
| `md ({nativeEvent: [PressEvent](pressevent)}) => void` |

---

### `onFocus`

Callback that is called when the text input is focused.

| Type                                                     |
| -------------------------------------------------------- |
| `md ({nativeEvent: [TargetEvent](targetevent)}) => void` |

---

### `onInsertInputSuggestion` <div className="label ios">iOS</div>

Callback that is called when the user taps a keyboard suggestion that the app must handle. Requires iOS 18.4 or later.

`nativeEvent.kind` tells you the type of suggestion:

- `'smartReply'`: a Smart Reply for a [`conversationContext`](#conversationcontext-ios) with `kind: 'mail'`. `nativeEvent.smartReply` contains the text of the Smart Reply. The keyboard does not type it into the input, so if this prop is not set, nothing happens when the user taps a mail Smart Reply. Smart Replies for `kind: 'message'` are typed into the input and do not call this callback.
- `'photoSearch'` (iOS 27 and later): the keyboard found a request for photos, for example when the last entry in the conversation asks for photos. `whoValues`, `whatValues`, `whereValues`, and `whenValues` contain the people, subjects, places, and times to search for. For "photos from Paris last summer", `whereValues` is `['Paris']` and `whenValues` is `['last summer']`.
- `'base'`: another type of suggestion.

```tsx
<TextInput
  conversationContext={mailContext}
  onInsertInputSuggestion={({nativeEvent}) => {
    if (nativeEvent.kind === 'smartReply') {
      setDraft(nativeEvent.smartReply);
    }
  }}
/>
```

| Type                                                                                           |
| ---------------------------------------------------------------------------------------------- |
| (`{nativeEvent: {kind, smartReply, whoValues, whatValues, whereValues, whenValues} }`) => void |

---

### `onKeyPress`

Callback that is called when a key is pressed. This will be called with object where `keyValue` is `'Enter'` or `'Backspace'` for respective keys and the typed-in character otherwise including `' '` for space. Fires before `onChange` callbacks. Note: on Android only the inputs from soft keyboard are handled, not the hardware keyboard inputs.

| Type                                        |
| ------------------------------------------- |
| (`{nativeEvent: {key: keyValue} }`) => void |

---

### `onLayout`

Invoked on mount and on layout changes.

| Type                                                     |
| -------------------------------------------------------- |
| `md ({nativeEvent: [LayoutEvent](layoutevent)}) => void` |

---

### `onScroll`

Invoked on content scroll. May also contain other properties from `ScrollEvent` but on Android `contentSize` is not provided for performance reasons.

| Type                                                |
| --------------------------------------------------- |
| (`{nativeEvent: {contentOffset: {x, y} }}`) => void |

---

### `onSelectionChange`

Callback that is called when the text input selection is changed.

| Type                                                  |
| ----------------------------------------------------- |
| (`{nativeEvent: {selection: {start, end} }}`) => void |

---

### `onSubmitEditing`

Callback that is called when the text input's submit button is pressed.

| Type                                                  |
| ----------------------------------------------------- |
| (`{nativeEvent: {text, eventCount, target}}`) => void |

Note that on iOS this method isn't called when using `keyboardType="phone-pad"`.

---

### `placeholder`

The string that will be rendered before text input has been entered.

| Type   |
| ------ |
| string |

---

### `placeholderTextColor`

The text color of the placeholder string.

| Type               |
| ------------------ |
| [color](colors.md) |

---

### `readOnly`

If `true`, text is not editable. The default value is `false`.

| Type |
| ---- |
| bool |

---

### `returnKeyLabel` <div className="label android">Android</div>

Sets the return key to the label. Use it instead of `returnKeyType`.

| Type   |
| ------ |
| string |

---

### `returnKeyType`

Determines how the return key should look. On Android you can also use `returnKeyLabel`.

_Cross platform_

The following values work across platforms:

- `done`
- `go`
- `next`
- `search`
- `send`

_Android Only_

The following values work on Android only:

- `none`
- `previous`

_iOS Only_

The following values work on iOS only:

- `default`
- `emergency-call`
- `google`
- `join`
- `route`
- `yahoo`

| Type                                                                                                                              |
| --------------------------------------------------------------------------------------------------------------------------------- |
| enum('done', 'go', 'next', 'search', 'send', 'none', 'previous', 'default', 'emergency-call', 'google', 'join', 'route', 'yahoo') |

<details>
<summary>Keyboard previews</summary>

Screenshots from the iOS 26.5 Simulator and an Android 15 emulator with their default keyboards. Keyboards can look different depending on the OS version, language, and keyboard app.

| Value            | iOS                                                                                                                                        | Android                                                                                                                                |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------- |
| `done`           | <img src="/docs/assets/TextInput/ios-returnKeyType-done.webp" width="195" alt="iOS keyboard for returnKeyType done" />                     | <img src="/docs/assets/TextInput/android-returnKeyType-done.webp" width="220" alt="Android keyboard for returnKeyType done" />         |
| `go`             | <img src="/docs/assets/TextInput/ios-returnKeyType-go.webp" width="195" alt="iOS keyboard for returnKeyType go" />                         | <img src="/docs/assets/TextInput/android-returnKeyType-go.webp" width="220" alt="Android keyboard for returnKeyType go" />             |
| `next`           | <img src="/docs/assets/TextInput/ios-returnKeyType-next.webp" width="195" alt="iOS keyboard for returnKeyType next" />                     | <img src="/docs/assets/TextInput/android-returnKeyType-next.webp" width="220" alt="Android keyboard for returnKeyType next" />         |
| `search`         | <img src="/docs/assets/TextInput/ios-returnKeyType-search.webp" width="195" alt="iOS keyboard for returnKeyType search" />                 | <img src="/docs/assets/TextInput/android-returnKeyType-search.webp" width="220" alt="Android keyboard for returnKeyType search" />     |
| `send`           | <img src="/docs/assets/TextInput/ios-returnKeyType-send.webp" width="195" alt="iOS keyboard for returnKeyType send" />                     | <img src="/docs/assets/TextInput/android-returnKeyType-send.webp" width="220" alt="Android keyboard for returnKeyType send" />         |
| `none`           | Android only. Shows the plain return key.                                                                                                  | <img src="/docs/assets/TextInput/android-returnKeyType-none.webp" width="220" alt="Android keyboard for returnKeyType none" />         |
| `previous`       | Android only. Shows the plain return key.                                                                                                  | <img src="/docs/assets/TextInput/android-returnKeyType-previous.webp" width="220" alt="Android keyboard for returnKeyType previous" /> |
| `default`        | <img src="/docs/assets/TextInput/ios-returnKeyType-default.webp" width="195" alt="iOS keyboard for returnKeyType default" />               | iOS only. Shows the done key.                                                                                                          |
| `emergency-call` | <img src="/docs/assets/TextInput/ios-returnKeyType-emergency-call.webp" width="195" alt="iOS keyboard for returnKeyType emergency-call" /> | iOS only. Shows the done key.                                                                                                          |
| `google`         | Same as `search`                                                                                                                           | iOS only. Shows the done key.                                                                                                          |
| `join`           | Same as `go`                                                                                                                               | iOS only. Shows the done key.                                                                                                          |
| `route`          | Same as `go`                                                                                                                               | iOS only. Shows the done key.                                                                                                          |
| `yahoo`          | Same as `search`                                                                                                                           | iOS only. Shows the done key.                                                                                                          |

</details>

### `rejectResponderTermination` <div className="label ios">iOS</div>

If `true`, allows TextInput to pass touch events to the parent component. This allows components such as SwipeableListView to be swipeable from the TextInput on iOS, as is the case on Android by default. If `false`, TextInput always asks to handle the input (except when disabled). The default value is `true`.

| Type |
| ---- |
| bool |

---

### `rows` <div className="label android">Android</div>

Sets the number of lines for a `TextInput`. Use it with multiline set to `true` to be able to fill the lines.

| Type   |
| ------ |
| number |

---

### `scrollEnabled` <div className="label ios">iOS</div>

If `false`, scrolling of the text view will be disabled. The default value is `true`. Only works with `multiline={true}`.

| Type |
| ---- |
| bool |

---

### `secureTextEntry`

If `true`, the text input obscures the text entered so that sensitive text like passwords stay secure. The default value is `false`. Does not work with `multiline={true}`.

| Type |
| ---- |
| bool |

---

### `selection`

The start and end of the text input's selection. Set start and end to the same value to position the cursor.

| Type                                  |
| ------------------------------------- |
| object: `{start: number,end: number}` |

---

### `selectionColor`

The highlight, selection handle and cursor color of the text input.

| Type               |
| ------------------ |
| [color](colors.md) |

---

### `selectionHandleColor` <div className="label android">Android</div>

Sets the color of the selection handle. Unlike `selectionColor`, it allows the selection handle color to be customized independently of the selection's color.

| Type               |
| ------------------ |
| [color](colors.md) |

---

### `selectTextOnFocus`

If `true`, all text will automatically be selected on focus.

| Type |
| ---- |
| bool |

---

### `showSoftInputOnFocus`

When `false`, it will prevent the soft keyboard from showing when the field is focused. The default value is `true`.

| Type |
| ---- |
| bool |

---

### `smartInsertDelete` <div className="label ios">iOS</div>

If `false`, the iOS system will not insert an extra space after a paste operation neither delete one or two spaces after a cut or delete operation.

| Type | Default |
| ---- | ------- |
| bool | `true`  |

---

### `spellCheck` <div className="label ios">iOS</div>

If `false`, disables spell-check style (i.e. red underlines). The default value is inherited from `autoCorrect`.

| Type |
| ---- |
| bool |

---

### `submitBehavior`

When the return key is pressed,

For single line inputs:

- `'newline'` defaults to `'blurAndSubmit'`
- `undefined` defaults to `'blurAndSubmit'`

For multiline inputs:

- `'newline'` adds a newline
- `undefined` defaults to `'newline'`

For both single line and multiline inputs:

- `'submit'` will only send a submit event and not blur the input
- `'blurAndSubmit`' will both blur the input and send a submit event

| Type                                       |
| ------------------------------------------ |
| enum('submit', 'blurAndSubmit', 'newline') |

---

### `textAlign`

Align the input text. The `start` and `end` values align text to the start or end edge based on the layout direction. Unlike `left` and `right`, these values adapt to right-to-left layouts.

Possible values for `textAlign` are:

- `left`
- `center`
- `right`
- `start`
- `end`

| Type                                            |
| ----------------------------------------------- |
| enum('left', 'center', 'right', 'start', 'end') |

---

### `textContentType` <div className="label ios">iOS</div>

Give the keyboard and the system information about the expected semantic meaning for the content that users enter.

:::note
[`autoComplete`](#autocomplete), provides the same functionality and is available for all platforms. You can use [`Platform.select`](/docs/next/platform#select) for differing platform behaviors.

Avoid using both `textContentType` and `autoComplete`. For backwards compatibility, `textContentType` takes precedence when both properties are set.
:::

You can set `textContentType` to `username` or `password` to enable autofill of login details from the device keychain.

`newPassword` can be used to indicate a new password input the user may want to save in the keychain, and `oneTimeCode` can be used to indicate that a field can be autofilled by a code arriving in an SMS.

To disable autofill, set `textContentType` to `none`.

Possible values for `textContentType` are:

- `none`
- `addressCity`
- `addressCityAndState`
- `addressState`
- `birthdate` (iOS 17+)
- `birthdateDay` (iOS 17+)
- `birthdateMonth` (iOS 17+)
- `birthdateYear` (iOS 17+)
- `countryName`
- `creditCardExpiration` (iOS 17+)
- `creditCardExpirationMonth` (iOS 17+)
- `creditCardExpirationYear` (iOS 17+)
- `creditCardFamilyName` (iOS 17+)
- `creditCardGivenName` (iOS 17+)
- `creditCardMiddleName` (iOS 17+)
- `creditCardName` (iOS 17+)
- `creditCardNumber`
- `creditCardSecurityCode` (iOS 17+)
- `creditCardType` (iOS 17+)
- `emailAddress`
- `familyName`
- `fullStreetAddress`
- `givenName`
- `jobTitle`
- `location`
- `middleName`
- `name`
- `namePrefix`
- `nameSuffix`
- `newPassword`
- `nickname`
- `oneTimeCode`
- `organizationName`
- `password`
- `postalCode`
- `streetAddressLine1`
- `streetAddressLine2`
- `sublocality`
- `telephoneNumber`
- `URL`
- `username`

| Type                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| enum('none', 'addressCity', 'addressCityAndState', 'addressState', 'birthdate', 'birthdateDay', 'birthdateMonth', 'birthdateYear', 'countryName', 'creditCardExpiration', 'creditCardExpirationMonth', 'creditCardExpirationYear', 'creditCardFamilyName', 'creditCardGivenName', 'creditCardMiddleName', 'creditCardName', 'creditCardNumber', 'creditCardSecurityCode', 'creditCardType', 'emailAddress', 'familyName', 'fullStreetAddress', 'givenName', 'jobTitle', 'location', 'middleName', 'name', 'namePrefix', 'nameSuffix', 'newPassword', 'nickname', 'oneTimeCode', 'organizationName', 'password', 'postalCode', 'streetAddressLine1', 'streetAddressLine2', 'sublocality', 'telephoneNumber', 'URL', 'username') |

---

### `passwordRules` <div className="label ios">iOS</div>

When using `textContentType` as `newPassword` on iOS we can let the OS know the minimum requirements of the password so that it can generate one that will satisfy them. In order to create a valid string for `PasswordRules` take a look to the [Apple Docs](https://developer.apple.com/password-rules/).

:::tip
If passwords generation dialog doesn't appear please make sure that:

- AutoFill is enabled: **Settings** → **Passwords & Accounts** → toggle "On" the **AutoFill Passwords**,
- iCloud Keychain is used: **Settings** → **Apple ID** → **iCloud** → **Keychain** → toggle "On" the **iCloud Keychain**.
  :::

| Type   |
| ------ |
| string |

---

### `style`

Note that not all Text styles are supported, an incomplete list of what is not supported includes:

- `borderLeftWidth`
- `borderTopWidth`
- `borderRightWidth`
- `borderBottomWidth`
- `borderTopLeftRadius`
- `borderTopRightRadius`
- `borderBottomRightRadius`
- `borderBottomLeftRadius`

[Styles](style.md)

| Type                  |
| --------------------- |
| [Text](text.md#style) |

---

### `textBreakStrategy` <div className="label android">Android</div>

Set text break strategy on Android API Level 23+, possible values are `simple`, `highQuality`, `balanced` The default value is `highQuality`.

| Type                                      |
| ----------------------------------------- |
| enum('simple', 'highQuality', 'balanced') |

---

### `underlineColorAndroid` <div className="label android">Android</div>

The color of the `TextInput` underline.

| Type               |
| ------------------ |
| [color](colors.md) |

---

### `value`

The value to show for the text input. `TextInput` is a controlled component, which means the native value will be forced to match this value prop if provided. For most uses, this works great, but in some cases this may cause flickering - one common cause is preventing edits by keeping value the same. In addition to setting the same value, either set `editable={false}`, or set/update `maxLength` to prevent unwanted edits without flicker.

| Type   |
| ------ |
| string |

## Methods

### `.focus()`

```tsx
focus();
```

Makes the native input request focus.

### `.blur()`

```tsx
blur();
```

Makes the native input lose focus.

### `clear()`

```tsx
clear();
```

Removes all text from the `TextInput`.

---

### `isFocused()`

```tsx
isFocused(): boolean;
```

Returns `true` if the input is currently focused; `false` otherwise.

# Known issues

- [react-native#19096](https://github.com/react/react-native/issues/19096): Doesn't support Android's `onKeyPreIme`.
- [react-native#19366](https://github.com/react/react-native/issues/19366): Calling .focus() after closing Android's keyboard via back button doesn't bring keyboard up again.
- [react-native#26799](https://github.com/react/react-native/issues/26799): Doesn't support Android's `secureTextEntry` when `keyboardType="email-address"` or `keyboardType="phone-pad"`.
