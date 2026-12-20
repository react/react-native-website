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

With `'login-password'`, `keyboardType` applies only to the login field.

```SnackPlayer name=Alert%20Prompt&supportedPlatforms=ios&ext=tsx
import {useState} from 'react';
import {
  Alert,
  Button,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  useColorScheme,
} from 'react-native';
import {SafeAreaProvider, SafeAreaView} from 'react-native-safe-area-context';

type PromptType = 'default' | 'plain-text' | 'secure-text' | 'login-password';

const TYPES: PromptType[] = [
  'default',
  'plain-text',
  'secure-text',
  'login-password',
];

const KEYBOARD_TYPES = ['default', 'email-address', 'numeric', 'phone-pad'];

const App = () => {
  const [type, setType] = useState<PromptType>('plain-text');
  const [keyboardType, setKeyboardType] = useState('default');
  const [defaultValue, setDefaultValue] = useState('');
  const [result, setResult] = useState('Nothing submitted yet.');
  const isDark = useColorScheme() === 'dark';
  const theme = {
    background: {backgroundColor: isDark ? 'black' : 'white'},
    text: {color: isDark ? 'white' : 'black'},
  };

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
      defaultValue,
      keyboardType,
    );

  return (
    <SafeAreaProvider>
      <SafeAreaView style={[styles.container, theme.background]}>
        <Text style={[styles.label, theme.text]}>type</Text>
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

        <Text style={[styles.label, theme.text]}>keyboardType</Text>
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

        <Text style={[styles.label, theme.text]}>defaultValue</Text>
        <TextInput
          style={[styles.input, theme.text]}
          value={defaultValue}
          onChangeText={setDefaultValue}
          placeholder="Optional default text"
          placeholderTextColor="gray"
          autoCapitalize="none"
        />

        <Button title="Open prompt" onPress={openPrompt} />
        <Text style={[styles.result, theme.text]}>{result}</Text>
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
  },
  label: {
    fontWeight: 'bold',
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
  input: {
    height: 40,
    borderWidth: 1,
    borderColor: '#999',
    borderRadius: 8,
    paddingHorizontal: 10,
  },
  result: {
    marginTop: 8,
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

iOS accepts only one `'cancel'` button and one preferred button per alert, so the example clears the previous choice when you pick a new one.

```SnackPlayer name=Alert%20Button%20Styles&supportedPlatforms=ios&ext=tsx
import {useState} from 'react';
import {
  Alert,
  Button,
  Pressable,
  StyleSheet,
  Switch,
  Text,
  View,
  useColorScheme,
} from 'react-native';
import {SafeAreaProvider, SafeAreaView} from 'react-native-safe-area-context';

type ButtonStyle = 'default' | 'cancel' | 'destructive';

type ButtonConfig = {
  text: string;
  style: ButtonStyle;
  isPreferred: boolean;
};

const STYLES: ButtonStyle[] = ['default', 'cancel', 'destructive'];

const App = () => {
  const [buttons, setButtons] = useState<ButtonConfig[]>([
    {text: 'Cancel', style: 'cancel', isPreferred: false},
    {text: 'Delete', style: 'destructive', isPreferred: false},
    {text: 'OK', style: 'default', isPreferred: true},
  ]);
  const isDark = useColorScheme() === 'dark';
  const theme = {
    background: {backgroundColor: isDark ? 'black' : 'white'},
    text: {color: isDark ? 'white' : 'black'},
  };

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
      <SafeAreaView style={[styles.container, theme.background]}>
        {buttons.map((button, index) => (
          <View key={button.text} style={styles.row}>
            <Text style={[styles.label, theme.text]}>{button.text}</Text>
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
              <Text style={theme.text}>isPreferred</Text>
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
  },
  row: {
    gap: 8,
  },
  label: {
    fontWeight: 'bold',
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

| Name                                             | Type                                           | Description                                                                    |
| ------------------------------------------------ | ---------------------------------------------- | ------------------------------------------------------------------------------ |
| text                                             | string                                         | Button label.                                                                  |
| onPress                                          | function                                       | Callback function when button is pressed.                                      |
| style <div className="label ios">iOS</div>       | [AlertButtonStyle](alert#alertbuttonstyle-ios) | Button style, on Android this property will be ignored.                        |
| isPreferred <div className="label ios">iOS</div> | boolean                                        | Whether button should be emphasized, on Android this property will be ignored. |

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
