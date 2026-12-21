---
id: alert
title: Alert
---

Launches an alert dialog with the specified title and message.

Optionally provide a list of buttons. Tapping any button will fire the respective onPress callback and dismiss the alert. By default, the only button will be an 'OK' button.

This is an API that works both on Android and iOS and can show static alerts. Alert that prompts the user to enter some information is available on iOS only.

## Example

```SnackPlayer name=Alert%20Example&supportedPlatforms=ios,android
import {StyleSheet, Button, Alert} from 'react-native';
import {SafeAreaView, SafeAreaProvider} from 'react-native-safe-area-context';

const App = () => {
  const createTwoButtonAlert = () =>
    Alert.alert('Alert Title', 'My Alert Msg', [
      {
        text: 'Cancel',
        onPress: () => console.log('Cancel Pressed'),
        style: 'cancel',
      },
      {text: 'OK', onPress: () => console.log('OK Pressed')},
    ]);

  const createThreeButtonAlert = () =>
    Alert.alert('Alert Title', 'My Alert Msg', [
      {
        text: 'Ask me later',
        onPress: () => console.log('Ask me later pressed'),
      },
      {
        text: 'Cancel',
        onPress: () => console.log('Cancel Pressed'),
        style: 'cancel',
      },
      {text: 'OK', onPress: () => console.log('OK Pressed')},
    ]);

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>
        <Button title={'2-Button Alert'} onPress={createTwoButtonAlert} />
        <Button title={'3-Button Alert'} onPress={createThreeButtonAlert} />
      </SafeAreaView>
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'space-around',
    alignItems: 'center',
  },
});

export default App;
```

## iOS

On iOS you can specify any number of buttons. Each button can optionally specify a style or be emphasized, available options are represented by the [AlertButtonStyle](#alertbuttonstyle-ios) enum and the `isPreferred` field on [AlertButton](alert#alertbutton).

## Android

On Android at most three buttons can be specified. Android has a concept of a neutral, negative and a positive button:

- If you specify one button, it will be the 'positive' one (such as 'OK')
- Two buttons mean 'negative', 'positive' (such as 'Cancel', 'OK')
- Three buttons mean 'neutral', 'negative', 'positive' (such as 'Later', 'Cancel', 'OK')

If you specify more than three buttons, only the first three are used and the rest are ignored.

Alerts on Android can be dismissed by tapping outside of the alert box. It is disabled by default and can be enabled by providing an optional [AlertOptions](alert#alertoptions) parameter with the cancelable property set to `true` i.e.<br/>`{cancelable: true}`.

The cancel event can be handled by providing an `onDismiss` callback property inside the `options` parameter.

### Example <div className="label android">Android</div>

```SnackPlayer name=Alert%20Android%20Dissmissable%20Example&supportedPlatforms=android
import {StyleSheet, Button, Alert} from 'react-native';
import {SafeAreaView, SafeAreaProvider} from 'react-native-safe-area-context';

const showAlert = () =>
  Alert.alert(
    'Alert Title',
    'My Alert Msg',
    [
      {
        text: 'Cancel',
        onPress: () => Alert.alert('Cancel Pressed'),
        style: 'cancel',
      },
    ],
    {
      cancelable: true,
      onDismiss: () =>
        Alert.alert(
          'This alert was dismissed by tapping outside of the alert dialog.',
        ),
    },
  );

const App = () => (
  <SafeAreaProvider>
    <SafeAreaView style={styles.container}>
      <Button title="Show alert" onPress={showAlert} />
    </SafeAreaView>
  </SafeAreaProvider>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default App;
```

---

# Reference

## Methods

### `alert()`

```tsx
static alert (
  title: string,
  message?: string,
  buttons?: AlertButton[],
  options?: AlertOptions,
);
```

**Parameters:**

| Name                                                       | Type                               | Description                                                             |
| ---------------------------------------------------------- | ---------------------------------- | ----------------------------------------------------------------------- |
| title <div className="label basic required">Required</div> | string                             | The dialog's title. Passing `null` or empty string will hide the title. |
| message                                                    | string                             | An optional message that appears below the dialog's title.              |
| buttons                                                    | [AlertButton](alert#alertbutton)[] | An optional array containing buttons configuration.                     |
| options                                                    | [AlertOptions](alert#alertoptions) | An optional Alert configuration.                                        |

---

### `prompt()` <div className="label ios">iOS</div>

```tsx
static prompt: (
  title: string,
  message?: string,
  callbackOrButtons?: ((text: string) => void) | AlertButton[],
  type?: AlertType,
  defaultValue?: string,
  keyboardType?: string,
);
```

Create and display a prompt to enter some text in form of Alert.

With the `'login-password'` type, the callback and the `onPress` of each button receive an object `{login: string, password: string}` instead of a string.

**Parameters:**

| Name                                                       | Type                                            | Description                                                                                                                                                                                           |
| ---------------------------------------------------------- | ----------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| title <div className="label basic required">Required</div> | string                                          | The dialog's title.                                                                                                                                                                                   |
| message                                                    | string                                          | An optional message that appears above the text input.                                                                                                                                                |
| callbackOrButtons                                          | function<hr/>[AlertButton](alert#alertbutton)[] | If passed a function, it will be called with the prompt's value<br/>`(text: string) => void`, when the user taps 'OK'.<hr/>If passed an array, buttons will be configured based on the array content. |
| type                                                       | [AlertType](alert#alerttype-ios)                | This configures the text input.                                                                                                                                                                       |
| defaultValue                                               | string                                          | The default text in text input.                                                                                                                                                                       |
| keyboardType                                               | string                                          | The keyboard type of first text field (if exists). One of TextInput [keyboardTypes](textinput#keyboardtype).                                                                                          |
| options                                                    | [AlertOptions](alert#alertoptions)              | An optional Alert configuration.                                                                                                                                                                      |

#### Example

```SnackPlayer name=Alert%20Prompt&supportedPlatforms=ios&ext=tsx
import {useState} from 'react';
import {
  Alert,
  Button,
  PlatformColor,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {SafeAreaProvider, SafeAreaView} from 'react-native-safe-area-context';

const TYPES = [
  'default',
  'plain-text',
  'secure-text',
  'login-password',
] as const;

type PromptType = (typeof TYPES)[number];

const KEYBOARD_TYPES = ['default', 'email-address', 'numeric', 'phone-pad'];

const App = () => {
  const [type, setType] = useState<PromptType>('plain-text');
  const [keyboardType, setKeyboardType] = useState('default');
  const [result, setResult] = useState('Nothing submitted yet.');

  const openPrompt = () =>
    Alert.prompt(
      'Prompt Title',
      'My prompt message',
      [
        {
          text: 'Cancel',
          style: 'cancel',
          onPress: () => setResult('Prompt cancelled.'),
        },
        {
          text: 'Submit',
          onPress: (value: unknown) => {
            if (type === 'login-password') {
              // For 'login-password', iOS passes an object instead of a string.
              const {login, password} = value as {
                login: string;
                password: string;
              };
              setResult(`Login: "${login}"\nPassword: "${password}"`);
            } else if (type === 'default') {
              setResult('Submitted (no input).');
            } else {
              setResult(`Text: "${value}"`);
            }
          },
        },
      ],
      type,
      undefined,
      keyboardType,
    );

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>
        <Text style={styles.label}>type</Text>
        <View style={styles.chips}>
          {TYPES.map(item => (
            <Chip
              key={item}
              label={item}
              selected={type === item}
              onPress={() => setType(item)}
            />
          ))}
        </View>

        <Text style={styles.label}>keyboardType</Text>
        <View style={styles.chips}>
          {KEYBOARD_TYPES.map(item => (
            <Chip
              key={item}
              label={item}
              selected={keyboardType === item}
              onPress={() => setKeyboardType(item)}
            />
          ))}
        </View>

        <Button title="Open prompt" onPress={openPrompt} />
        <Text style={styles.result}>{result}</Text>
      </SafeAreaView>
    </SafeAreaProvider>
  );
};

const Chip = ({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) => (
  <Pressable
    onPress={onPress}
    style={[styles.chip, selected && styles.chipSelected]}>
    <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
      {label}
    </Text>
  </Pressable>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 16,
    gap: 12,
    backgroundColor: PlatformColor('systemBackground'),
  },
  label: {
    fontWeight: 'bold',
    color: PlatformColor('label'),
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#007aff',
  },
  chipSelected: {
    backgroundColor: '#007aff',
  },
  chipText: {
    color: '#007aff',
  },
  chipTextSelected: {
    color: '#fff',
  },
  result: {
    marginTop: 8,
    color: PlatformColor('label'),
  },
});

export default App;
```

---

## Type Definitions

### AlertButtonStyle <div className="label ios">iOS</div>

An iOS Alert button style.

| Type |
| ---- |
| enum |

**Constants:**

| Value           | Description               |
| --------------- | ------------------------- |
| `'default'`     | Default button style.     |
| `'cancel'`      | Cancel button style.      |
| `'destructive'` | Destructive button style. |

#### Example

```SnackPlayer name=Alert%20Button%20Styles&supportedPlatforms=ios&ext=tsx
import {useState} from 'react';
import {
  Alert,
  Button,
  PlatformColor,
  Pressable,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import {SafeAreaProvider, SafeAreaView} from 'react-native-safe-area-context';

const STYLES = ['default', 'cancel', 'destructive'] as const;

type ButtonStyle = (typeof STYLES)[number];

type ButtonConfig = {
  text: string;
  style: ButtonStyle;
  isPreferred: boolean;
};

const App = () => {
  const [buttons, setButtons] = useState<ButtonConfig[]>([
    {text: 'Cancel', style: 'cancel', isPreferred: false},
    {text: 'Delete', style: 'destructive', isPreferred: false},
    {text: 'OK', style: 'default', isPreferred: true},
  ]);

  const setStyle = (index: number, style: ButtonStyle) =>
    setButtons(current =>
      current.map((button, i) => {
        if (i === index) {
          return {...button, style};
        }
        // iOS allows a single 'cancel' button.
        return style === 'cancel' && button.style === 'cancel'
          ? {...button, style: 'default'}
          : button;
      }),
    );

  const setPreferred = (index: number, isPreferred: boolean) =>
    setButtons(current =>
      current.map((button, i) => ({
        ...button,
        // iOS allows a single preferred button.
        isPreferred: i === index ? isPreferred : false,
      })),
    );

  const showAlert = () =>
    Alert.alert(
      'Alert Title',
      'My Alert Msg',
      buttons.map(({text, style, isPreferred}) => ({
        text,
        style,
        isPreferred,
        onPress: () => console.log(`${text} pressed`),
      })),
    );

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>
        {buttons.map((button, index) => (
          <View key={button.text} style={styles.row}>
            <Text style={styles.label}>{button.text}</Text>
            <View style={styles.chips}>
              {STYLES.map(style => (
                <Pressable
                  key={style}
                  onPress={() => setStyle(index, style)}
                  style={[
                    styles.chip,
                    button.style === style && styles.chipSelected,
                  ]}>
                  <Text
                    style={[
                      styles.chipText,
                      button.style === style && styles.chipTextSelected,
                    ]}>
                    {style}
                  </Text>
                </Pressable>
              ))}
            </View>
            <View style={styles.preferred}>
              <Text style={styles.preferredText}>isPreferred</Text>
              <Switch
                value={button.isPreferred}
                onValueChange={value => setPreferred(index, value)}
              />
            </View>
          </View>
        ))}
        <Button title="Show alert" onPress={showAlert} />
      </SafeAreaView>
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 16,
    gap: 16,
    backgroundColor: PlatformColor('systemBackground'),
  },
  row: {
    gap: 8,
  },
  label: {
    fontWeight: 'bold',
    color: PlatformColor('label'),
  },
  chips: {
    flexDirection: 'row',
    gap: 8,
  },
  chip: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#007aff',
  },
  chipSelected: {
    backgroundColor: '#007aff',
  },
  chipText: {
    color: '#007aff',
  },
  chipTextSelected: {
    color: '#fff',
  },
  preferred: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  preferredText: {
    color: PlatformColor('label'),
  },
});

export default App;
```

---

### AlertType <div className="label ios">iOS</div>

An iOS Alert type.

| Type |
| ---- |
| enum |

**Constants:**

| Value              | Description                  |
| ------------------ | ---------------------------- |
| `'default'`        | Default alert with no inputs |
| `'plain-text'`     | Plain text input alert       |
| `'secure-text'`    | Secure text input alert      |
| `'login-password'` | Login and password alert     |

---

### AlertButton

An object describing the configuration of a button in the alert.

| Type             |
| ---------------- |
| array of objects |

**Objects properties:**

| Name                                             | Type                                           | Description                                                                                              |
| ------------------------------------------------ | ---------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| text                                             | string                                         | Button label.                                                                                            |
| onPress                                          | function                                       | Callback function when button is pressed. For `login-password` prompts, it receives `{login, password}`. |
| style <div className="label ios">iOS</div>       | [AlertButtonStyle](alert#alertbuttonstyle-ios) | Button style, on Android this property will be ignored.                                                  |
| isPreferred <div className="label ios">iOS</div> | boolean                                        | Whether button should be emphasized, on Android this property will be ignored.                           |

---

### AlertOptions

| Type   |
| ------ |
| object |

**Properties:**

| Name                                                    | Type     | Description                                                                                                               |
| ------------------------------------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------- |
| cancelable <div className="label android">Android</div> | boolean  | Defines if alert can be dismissed by tapping outside of the alert box.                                                    |
| userInterfaceStyle <div className="label ios">iOS</div> | string   | The interface style used for the alert, can be set to `light` or `dark`, otherwise the default system style will be used. |
| onDismiss <div className="label android">Android</div>  | function | Callback function fired when alert has been dismissed.                                                                    |
