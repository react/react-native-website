---
id: appregistry
title: AppRegistry
---

<div className="banner-native-code-required">
  <h3>Project with Native Code Required</h3>
  <p>If you are using the managed Expo workflow there is only ever one entry component registered with <code>AppRegistry</code> and it is handled automatically (or through <a href="https://docs.expo.dev/versions/latest/sdk/expo/#registerrootcomponentcomponent">registerRootComponent</a>). You do not need to use this API.</p>
</div>

`AppRegistry` is the JS entry point to running all React Native apps. App root components should register themselves with `AppRegistry.registerComponent`, then the native system can load the bundle for the app and then actually run the app when it's ready by invoking `AppRegistry.runApplication`.

```tsx
import {Text, AppRegistry} from 'react-native';

const App = () => (
  <View>
    <Text>App1</Text>
  </View>
);

AppRegistry.registerComponent('Appname', () => App);
```

To "stop" an application when a view should be destroyed, call `AppRegistry.unmountApplicationComponentAtRootTag` with the tag that was passed into `runApplication`. These should always be used as a pair.

`AppRegistry` should be required early in the `require` sequence to make sure the JS execution environment is setup before other modules are required.

---

# Reference

## Methods

### `getAppKeys()`

```tsx
static getAppKeys(): string[];
```

Returns an array of strings.

---

### `getRegistry()`

```tsx
static getRegistry(): {sections: string[]; runnables: Runnable[]};
```

Returns a [Registry](appregistry#registry) object.

---

### `getRunnable()`

```tsx
static getRunnable(appKey: string): : Runnable | undefined;
```

Returns a [Runnable](appregistry#runnable) object.

**Parameters:**

| Name                                                        | Type   |
| ----------------------------------------------------------- | ------ |
| appKey <div className="label basic required">Required</div> | string |

---

### `getSectionKeys()`

```tsx
static getSectionKeys(): string[];
```

Returns an array of strings.

---

### `getSections()`

```tsx
static getSections(): Record<string, Runnable>;
```

Returns a [Runnables](appregistry#runnables) object.

---

### `registerCancellableHeadlessTask()`

```tsx
static registerCancellableHeadlessTask(
  taskKey: string,
  taskProvider: TaskProvider,
  taskCancelProvider: TaskCancelProvider,
);
```

Register a headless task which can be cancelled. A headless task is a bit of code that runs without a UI.

**Parameters:**

| Name                                                                                  | Type                                                 | Description                                                                                                                                                                                                                         |
| ------------------------------------------------------------------------------------- | ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| taskKey<br/><div className="label basic required two-lines">Required</div>            | string                                               | The native id for this task instance that was used when startHeadlessTask was called.                                                                                                                                               |
| taskProvider<br/><div className="label basic required two-lines">Required</div>       | [TaskProvider](appregistry#taskprovider)             | A promise returning function that takes some data passed from the native side as the only argument. When the promise is resolved or rejected the native side is notified of this event and it may decide to destroy the JS context. |
| taskCancelProvider<br/><div className="label basic required two-lines">Required</div> | [TaskCancelProvider](appregistry#taskcancelprovider) | a void returning function that takes no arguments; when a cancellation is requested, the function being executed by taskProvider should wrap up and return ASAP.                                                                    |

---

### `registerComponent()`

```tsx
static registerComponent(
  appKey: string,
  componentProvider: ComponentProvider,
  rootConfigOrDeprecatedSection?: RootConfig | boolean,
): string;
```

Registers a root component for the given app key. The native system can then run the app by calling `runApplication` with the same key.

**Parameters:**

| Name                                                                   | Type                                                     | Description                                                                                     |
| ---------------------------------------------------------------------- | -------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| appKey <div className="label basic required">Required</div>            | string                                                   | The key used to run the app.                                                                    |
| componentProvider <div className="label basic required">Required</div> | ComponentProvider                                        | A function that returns the root component.                                                     |
| rootConfigOrDeprecatedSection                                          | [RootConfig](appregistry#rootconfig) <br/>or<br/>boolean | Options for the React root created for this app. Options you don't provide keep their defaults. |

For example, to send uncaught render errors to your own error reporting service:

```tsx
AppRegistry.registerComponent('Appname', () => App, {
  onUncaughtError(error, errorInfo) {
    reportError(error, errorInfo.componentStack);
  },
});
```

:::warning[Deprecated]
Passing a boolean as the third argument to register a section is deprecated and logs a warning. Use [`registerSection()`](appregistry#registersection) instead.
:::

---

### `registerConfig()`

```tsx
static registerConfig(config: AppConfig[]);
```

**Parameters:**

| Name                                                        | Type                                 |
| ----------------------------------------------------------- | ------------------------------------ |
| config <div className="label basic required">Required</div> | [AppConfig](appregistry#appconfig)[] |

---

### `registerHeadlessTask()`

```tsx
static registerHeadlessTask(
  taskKey: string,
  taskProvider: TaskProvider,
);
```

Register a headless task. A headless task is a bit of code that runs without a UI.

This is a way to run tasks in JavaScript while your app is in the background. It can be used, for example, to sync fresh data, handle push notifications, or play music.

**Parameters:**

| Name                                                                        | Type                                     | Description                                                                                                                                                                                                                         |
| --------------------------------------------------------------------------- | ---------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| taskKey <div className="label basic required two-lines">Required</div>      | string                                   | The native id for this task instance that was used when startHeadlessTask was called.                                                                                                                                               |
| taskProvider <div className="label basic required two-lines">Required</div> | [TaskProvider](appregistry#taskprovider) | A promise returning function that takes some data passed from the native side as the only argument. When the promise is resolved or rejected the native side is notified of this event and it may decide to destroy the JS context. |

---

### `registerRunnable()`

```tsx
static registerRunnable(appKey: string, func: Runnable): string;
```

**Parameters:**

| Name                                                        | Type     |
| ----------------------------------------------------------- | -------- |
| appKey <div className="label basic required">Required</div> | string   |
| run <div className="label basic required">Required</div>    | function |

---

### `registerSection()`

```tsx
static registerSection(
  appKey: string,
  component: ComponentProvider,
  renderRootOptions?: RootConfig,
);
```

Registers a component as a navigable section.

**Parameters:**

| Name                                                           | Type                                 |
| -------------------------------------------------------------- | ------------------------------------ |
| appKey <div className="label basic required">Required</div>    | string                               |
| component <div className="label basic required">Required</div> | ComponentProvider                    |
| renderRootOptions                                              | [RootConfig](appregistry#rootconfig) |

---

### `runApplication()`

```tsx
static runApplication(appKey: string, appParameters: any): void;
```

Loads the JavaScript bundle and runs the app.

**Parameters:**

| Name                                                               | Type   |
| ------------------------------------------------------------------ | ------ |
| appKey <div className="label basic required">Required</div>        | string |
| appParameters <div className="label basic required">Required</div> | any    |

---

### `setComponentProviderInstrumentationHook()`

```tsx
static setComponentProviderInstrumentationHook(
  hook: ComponentProviderInstrumentationHook,
);
```

**Parameters:**

| Name                                                      | Type     |
| --------------------------------------------------------- | -------- |
| hook <div className="label basic required">Required</div> | function |

A valid `hook` function accepts the following as arguments:

| Name                                                                         | Type                                               |
| ---------------------------------------------------------------------------- | -------------------------------------------------- |
| component <div className="label basic required">Required</div>               | [ComponentProvider](appregistry#componentprovider) |
| scopedPerformanceLogger <div className="label basic required">Required</div> | IPerformanceLogger                                 |

The function must also return a React Component.

---

### `setWrapperComponentProvider()`

```tsx
static setWrapperComponentProvider(
  provider: WrapperComponentProvider,
);
```

**Parameters:**

| Name                                                          | Type                                                             |
| ------------------------------------------------------------- | ---------------------------------------------------------------- |
| provider <div className="label basic required">Required</div> | [WrapperComponentProvider](appregistry#wrappercomponentprovider) |

---

### `startHeadlessTask()`

```tsx
static startHeadlessTask(
  taskId: number,
  taskKey: string,
  data: any,
);
```

Only called from native code. Starts a headless task.

**Parameters:**

| Name                                                         | Type   | Description                                                          |
| ------------------------------------------------------------ | ------ | -------------------------------------------------------------------- |
| taskId <div className="label basic required">Required</div>  | number | The native id for this task instance to keep track of its execution. |
| taskKey <div className="label basic required">Required</div> | string | The key for the task to start.                                       |
| data <div className="label basic required">Required</div>    | any    | The data to pass to the task.                                        |

---

### `unmountApplicationComponentAtRootTag()`

```tsx
static unmountApplicationComponentAtRootTag(rootTag: number);
```

Stops an application when a view should be destroyed.

**Parameters:**

| Name                                                         | Type   |
| ------------------------------------------------------------ | ------ |
| rootTag <div className="label basic required">Required</div> | number |

## Type Definitions

### AppConfig

Application configuration for the `registerConfig` method.

| Type   |
| ------ |
| object |

**Properties:**

| Name                                                        | Type                                               |
| ----------------------------------------------------------- | -------------------------------------------------- |
| appKey <div className="label basic required">Required</div> | string                                             |
| component                                                   | [ComponentProvider](appregistry#componentprovider) |
| run                                                         | function                                           |
| section                                                     | boolean                                            |
| renderRootOptions                                           | [RootConfig](appregistry#rootconfig)               |

:::note
Every config is expected to set either `component` or `run` function. `renderRootOptions` only applies to configs that set `component`.
:::

### AppParameters

The object passed to a [`Runnable`](appregistry#runnable) and to a [`WrapperComponentProvider`](appregistry#wrappercomponentprovider).

| Type   |
| ------ |
| object |

**Properties:**

| Name         | Type               |
| ------------ | ------------------ |
| initialProps | object             |
| rootTag      | [RootTag](roottag) |

### ComponentProvider

A function that returns a React component.

| Type     |
| -------- |
| function |

### Registry

| Type   |
| ------ |
| object |

**Properties:**

| Name      | Type                                       |
| --------- | ------------------------------------------ |
| runnables | array of [Runnables](appregistry#runnable) |
| sections  | array of strings                           |

### RootConfig

Options for the React root that React Native creates when it runs a registered component. They match the `identifierPrefix` and error handler options of React's [`createRoot`](https://react.dev/reference/react-dom/client/createRoot#parameters). If you don't provide an option, React Native uses its default.

| Type   |
| ------ |
| object |

**Properties:**

| Name               | Type     | Description                                                                                                                                                                                      |
| ------------------ | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| onUncaughtError    | function | Called when an error is thrown and not caught by an error boundary. Receives the error and an object with `componentStack`. By default, React Native reports the error as a fatal exception.     |
| onCaughtError      | function | Called when an error boundary catches an error. Receives the error and an object with `componentStack` and `errorBoundary`. By default, React Native reports the error as a non-fatal exception. |
| onRecoverableError | function | Called when React automatically recovers from an error. Receives the error and an object with `componentStack`. By default, React Native logs the error as a warning.                            |
| identifierPrefix   | string   | A prefix for IDs generated by [`useId`](https://react.dev/reference/react/useId). Use it to avoid ID conflicts when you run multiple roots at the same time. Defaults to an empty string.        |

:::note
A custom handler replaces the default one. For example, if you provide `onUncaughtError`, React Native no longer reports uncaught errors as fatal exceptions, so they don't show in LogBox. Your handler is responsible for reporting them.
:::

### Runnable

| Type   |
| ------ |
| object |

**Properties:**

| Name      | Type                                               |
| --------- | -------------------------------------------------- |
| component | [ComponentProvider](appregistry#componentprovider) |
| run       | function                                           |

### Runnables

An object with key of `appKey` and value of type of [`Runnable`](appregistry#runnable).

| Type   |
| ------ |
| object |

### Task

A `Task` is a function that accepts any data as argument and returns a Promise that resolves to `undefined`.

| Type     |
| -------- |
| function |

### TaskCanceller

A `TaskCanceller` is a function that accepts no argument and returns void.

| Type     |
| -------- |
| function |

### TaskCancelProvider

A valid `TaskCancelProvider` is a function that returns a [`TaskCanceller`](appregistry#taskcanceller).

| Type     |
| -------- |
| function |

### TaskProvider

A valid `TaskProvider` is a function that returns a [`Task`](appregistry#task).

| Type     |
| -------- |
| function |

### WrapperComponentProvider

A function that returns a React component used to wrap the root component.

| Type     |
| -------- |
| function |

**Parameters:**

| Name          | Type                                       | Description                                                 |
| ------------- | ------------------------------------------ | ----------------------------------------------------------- |
| appParameters | [AppParameters](appregistry#appparameters) | The parameters of the application being rendered.           |
| appKey        | string                                     | The key the application being rendered was registered with. |
