---
tags:
  - How to
  - New UI
  - JavaScript Migration
  - Process Definition
  - Application Dictionary

status: new
---

# How to Migrate Classic Process JavaScript to the New UI

## Overview

In **Etendo Classic**, a *Defined Process* (a process configured in the Application Dictionary, with or
without parameters) can carry hand-written JavaScript that customizes its dialog: pre-filling fields
when it opens, validating and transforming input as the user types, gating execution behind a
confirmation, showing in-dialog banners, launching nested processes, or post-processing the server
response. In Classic this JavaScript lives in the module's `web/<java package>/js/` folder and runs inside the
SmartClient runtime.

The **new Workspace UI** reproduces that behavior **without SmartClient**. It runs the JavaScript against a
curated context that emulates the Classic APIs the scripts expect (`view`, `form`, `item`, `grid`, `OB`, the
dialogs), and binds it to the processes through the **same function names** the Application Dictionary already
stores for Classic.

This guide explains **how to migrate the JavaScript of your own Defined Processes** so they keep their behavior in
the new UI. Until it is migrated, the Classic JavaScript of a process does **not** run in the new UI.

!!! info "Scope and responsibilities"
    This guide targets developers who migrate the Classic JavaScript of their own modules. The work is
    self-service:

    1. Write the New UI file of your module **following this guide** (by hand, or with the
       [migration skill](#migrating-with-an-ai-assistant) in your AI assistant).
    2. Check it with the [migration tooling](#step-4-check-the-file).
    3. **Validate the result manually** in the running dialog.
    4. If something does not work, **report the problem** — describe exactly what fails and where.

---

## Background: the five Classic hook points

A Classic Defined Process attaches behavior at up to five points. Each one is a function whose **name** is stored
in the Application Dictionary:

| # | Hook | Fires when | Classic field (Application Dictionary) |
| - | ---- | ---------- | -------------------------------------- |
| 1 | `onLoad` | The process dialog opens | Process › **On Load Function** |
| 2 | `onProcess` | The user presses the execute / OK button | Process › **Client Side Validation** |
| 3 | `onRefresh` | The dialog needs to re-pull its data (e.g. after a nested process closes) | Process › **On Refresh Function** |
| 4 | `onChange` | A parameter's value changes | Parameter › **On Change Function** |
| 5 | `onGridLoad` | An embedded grid parameter finishes loading rows | Parameter › **On Grid Load Function** |

A grid parameter can also name a **selection function** (on the tab of its window reference), and a **validator**
and a **change function** for each column. A **manual** process (UI pattern *Manual*) names a JavaScript
**Handler** that the button calls instead of opening a dialog.

Beyond these entry points, a Classic file is a single JavaScript *module*: the entry points call shared helpers,
constants, and state declared in the same file.

The **goal of migration is behavioral parity**: a migrated process must behave the same as its Classic
counterpart.

---

## Where the migrated code goes

The migrated code can live in two places. Use the module file:

| | **Module file** (recommended) | **Metadata fields** (alternative) |
| - | ----------------------------- | --------------------------------- |
| Where | `web/<java package>/newui/*.js` in your module, next to the Classic `js/` folder | Seven `EM_ETMETA_*` columns of the process and its parameters |
| Bound by | the Classic function names of the Application Dictionary | the field itself |
| Code | your Classic functions, with their Classic names, arguments and `this` | one arrow function per field, with the New UI arguments |
| Shipped | with the module, like any web resource | as Application Dictionary data of a module |
| Covers | the five hooks, grid selection / validator / column change functions, manual process handlers | the five hooks and a shared module scope |

**Precedence.** For each hook, the new UI uses its `EM_ETMETA_*` field when it has code; otherwise the function
of the module file with the Classic name of the hook. So the fields also work as an **override**: putting code in
a field replaces the module file's function for that hook, without releasing the module.

A process whose Classic function is not defined by any module file keeps working as it does today: for example,
an `onProcess` with no New UI function still runs the process's Java class.

!!! info "Availability"
    Module files and the Classic calling conventions are available from **Etendo 27**, the first release of the
    new UI. Update the core, the new UI and its modules together.

---

## Migrating to a module file

### Step 1 — Create the folder and its manifest

Create `web/<your module's java package>/newui/` in your module, next to the Classic `js/` folder, with a
`manifest.json` that lists the files in load order:

```text
modules/com.acme.sales/web/com.acme.sales/
  js/acme-invoice.js            ← Classic (unchanged)
  newui/
    manifest.json
    acme-invoice.js             ← New UI
```

```json
{ "apiVersion": 1, "files": ["acme-invoice.js"] }
```

- Only plain `.js` file names are accepted (no folders, no `..`).
- A module whose processes show a popup of their own also lists its style sheets: `"styles": ["acme-scanner.css"]`
  (see [Popups of your own: module components](#popups-of-your-own-module-components)).
- Classic never loads `newui/`, and the new UI never loads `js/`.
- Files of a module run after those of the modules it depends on, so a module can redefine a function of a module
  it depends on, as in Classic.

### Step 2 — Adapt the functions, keeping their Classic names { #step-2-copy-the-functions-with-their-classic-names }

Write in the New UI file the functions the Application Dictionary names, and the helpers and constants they use.
**Keep their names, their arguments and their use of `this`**: the new UI calls them as Classic does (see
[Calling conventions](#calling-conventions)). The goal is the same behavior, not the same text: keep the Classic code
where the new UI supports it and rewrite the rest so that it has the same effect on the dialog.

The Classic file stays as it is, because Classic keeps loading it: each customization ends up with **two files**,
`js/` for Classic and `newui/` for the new UI, and a later change of behavior is made in both.

```javascript
// newui/acme-invoice.js
OB.ACME = OB.ACME || {};
OB.ACME.Invoice = OB.ACME.Invoice || {};

const AMOUNT_FIELD = 'amount';

OB.ACME.Invoice.onLoad = function (view) {
  view.theForm.getItem('reference').setRequired(true);
};

OB.ACME.Invoice.amountOnChange = function (item, view, form) {
  form.getItem('description').setDisabled(item.getValue() > 1000);
};

OB.ACME.Invoice.validate = function (view, actionHandlerCall, clientSideValidationFail) {
  if (!view.theForm.getItem(AMOUNT_FIELD).getValue()) {
    view.messageBar.setMessage(isc.OBMessageBar.TYPE_ERROR, null, OB.I18N.getLabel('ACME_AmountRequired'));
    clientSideValidationFail();
    return;
  }
  actionHandlerCall();
};
```

The functions and constants of one file see each other, as in Classic. Each file runs on its own, though: when two
files of your module need the same helper, define it on your module's namespace (`OB.ACME.Utils.format = …`) in a
file listed first in the manifest, and call it through that namespace.

### Step 3 — Remove the SmartClient code

The new UI does not run SmartClient. Three kinds of Classic code need a change:

1. **SmartClient classes, popups and forms** (`isc.ClassFactory.defineClass`, `isc.OBPopup`, `isc.DynamicForm`,
   `isc.OBGrid`, …) cannot run. A file that defines them at its top level **fails to load**, and every process of
   the file is left without its functions (the new UI tells the administrator which file failed). Keep them in
   the Classic file only, and use the new UI equivalents: `openDynamicForm({ title, fields })` for a form of plain
   fields in a popup, `grid.setRowActions(...)` for buttons in a grid row, and a
   [module component](#popups-of-your-own-module-components) for a popup with its own layout or behaviour.
2. **The `isc` members** the new UI offers are `isc.confirm`, `isc.ask`, `isc.warn`, `isc.say`,
   `isc.OBMessageBar`, `isc.isA`, `isc.addProperties`, `isc.clone`, `isc.shallowClone`, `isc.showPrompt` and
   `isc.clearPrompt`. Any other member is `undefined`.
3. **SmartClient methods of arrays and strings.** SmartClient adds methods to every array and string, and Classic
   code uses them without noticing. In the new UI they throw an error — or, worse, `find` and `findIndex` exist
   natively with another meaning and return `undefined` without an error. Replace them with the native ones:

| SmartClient | Native JavaScript |
| ----------- | ----------------- |
| `array.add(item)` | `array.push(item)` |
| `array.addList(items)` | `array.push(...items)` |
| `array.addAt(item, index)` / `array.removeAt(index)` | `array.splice(index, 0, item)` / `array.splice(index, 1)` |
| `array.duplicate()` | `[...array]` |
| `array.intersect(other)` | `array.filter((item) => other.includes(item))` |
| `array.sortByProperty('p', true)` | `array.sort((a, b) => (a.p > b.p ? 1 : -1))` |
| `array.getProperty('p')` | `array.map((item) => item.p)` |
| `array.find('p', value)` / `array.findIndex('p', value)` | `array.find((item) => item.p === value)` / `array.findIndex((item) => item.p === value)` |
| `array.first()` / `array.last()` | `array[0]` / `array.at(-1)` |
| `array.contains(item)` / `text.contains(part)` | `array.includes(item)` / `text.includes(part)` |

Two more rules:

- **No state between openings.** The new UI runs the file again every time a process dialog opens, on a fresh
  `OB`. A cache or counter kept in `OB.<Module>` starts empty each time, and one dialog never affects another.
  Code at the top level of the file should only define functions and constants.
- **Messages are plain text, with links as actions.** The message bar keeps formatting tags only and drops inline
  `onclick`: clickable links go in the `actions` of the message.

### Step 4 — Check the file

The new UI repository ([`com.etendorx.workspace-ui`](https://github.com/etendosoftware/com.etendorx.workspace-ui){target="_blank"})
includes the migration tooling. Clone it next to your Etendo installation, run `pnpm install`, and from its
root:

```bash
# SmartClient methods and isc members still used by the newui files of a module, with their replacement
node scripts/ui-extensions/migrate.cjs lint --erp <etendo root> --module <java package>

# The same rules as ESLint "no-restricted-syntax" entries, for your module's .eslintrc.json
node scripts/ui-extensions/migrate.cjs lint --erp <etendo root> --print-eslint

# Classic script API your modules' JavaScript uses that the new UI does not offer yet, the most used first
node scripts/ui-extensions/migrate.cjs inventory --erp <etendo root>
node scripts/ui-extensions/migrate.cjs inventory --erp <etendo root> --web <deployed context>/web   # JAR modules too
```

- `lint` does not report `.add(`, because `BigDecimal` also has it: review those calls by hand.
- An API the `inventory` lists is not offered yet: using it throws `"<api> is not implemented yet"`. It is a gap to
  [report](#reporting-issues), not something to work around.
- To run the same rules in your editor and CI, add an `overrides` entry for `"**/web/*/newui/*.js"` with the
  printed `no-restricted-syntax` rules to your module's `.eslintrc.json` (`etendo_core` has the same entry).

### Step 5 — Deploy and validate

Run `./gradlew smartbuild` and **reload the new UI page**: the files are picked up on the next reload, with no
new UI rebuild and no Tomcat restart. Then open each process in the new UI and compare it side by side with
Classic: the dialog opens with the same values, each change reacts the same, grids load and validate the same,
and the execution gives the same result.

In the browser developer tools the files appear as `newui/<java package>/<file>`, so you can set breakpoints in
them. A file that fails to load, or a function that throws, is reported in the dialog with the module and the
file.

### Step 6 — Report problems

If something behaves differently from Classic, or you see `"<api> is not implemented yet"`,
[report it](#reporting-issues). Do not patch the new UI in your environment.

**Maintenance rule.** From then on, every change to the Classic JavaScript of a process ships with the same change
to its New UI file, in the same module.

---

## Calling conventions

The new UI calls each function **as Classic does**, chosen by how the function is bound:

| Hook | How the new UI calls a function bound by its Classic name |
| ---- | --------------------------------------------------------- |
| `onLoad` | `fn(view)`, with `this = view`. The process metadata is `view.processDefinition` |
| `onProcess` | `fn(view, actionHandlerCall, clientSideValidationFail, additionalInfo)`, with `this = view` |
| `onRefresh` | `fn(view)`, with `this = view` |
| `onChange` (parameter) | `fn(item, view, form, grid)` |
| `onGridLoad` | `fn(grid)`, with `this = grid`; the view is `grid.view` |
| Grid selection function | `fn(grid, record, state)`, on every row selected or deselected |
| Grid column validator | `fn(item, validator, value, record)`, on a user edit; `false` rejects the value |
| Grid column change function | `fn(item, view, form, grid)`, after an edit |
| Manual process handler | `handler(params, standardWindow)`, with `this = params` |

**`onProcess`.** As in Classic, the function decides by calling one of its two functions, at once or later (after
a `confirm`, or in a server callback):

- `actionHandlerCall()` runs the process as the standard execution would (with the pressed button's value), and
  the dialog shows its result;
- `clientSideValidationFail()` stops: nothing runs, no message is added (show your own, if any) and the dialog
  stays open.

A function that calls neither leaves the execution pending, as in Classic.

**Manual processes.** The handler runs with no parameter dialog. `params` has `processId`, `windowId`,
`windowTitle`, `uiPattern`, `actionHandler`, `button.closeProcessPopup()` (reloads the tab) and
`button.contextView` / `processOwnerView` (the launching tab, with `tabId`, `getContextInfo()`,
`viewGrid.getSelectedRecords()`, `viewGrid.refreshGrid()`, `refresh()`, `parentView.refresh()` and
`messageBar.setMessage(...)`, shown as a window notification). `standardWindow` has `openProcess(...)`, `view`,
`activeView`, `getProcessOwnerView(processId)`, `getView(tabId)` and `refresh()`. An `async` handler is awaited: a
handler that answers later (after a `confirm`, in a server callback) **returns a promise that settles when it is
done**, so its messages still reach the window.

**Several change functions for one parameter.** `OB.OnChangeRegistry.register(processId, '<column name>', fn, id)`
adds change functions to a parameter of a process, besides the one the Application Dictionary names, as in
Classic: they run in ascending `fn.sort` order (100 when not set), the dictionary function takes part as `'default'`
with sort 50, and one returning `false` stops the rest. Register them from the module file.

**Functions written with the New UI arguments.** A function marked as `OB.NewUI.newUiSignature(fn)` gets the
arguments of the [metadata fields](#the-metadata-fields-where-the-migrated-code-goes) (`(process, view)` for
`onLoad` and `onProcess`, `(grid, view, parameters)` for `onGridLoad`) even when bound by its Classic name. You do
not need it for code that comes from a Classic file. A hook with **no Classic name** at all can be defined by
identifier, with the New UI arguments: `OB.NewUI.processes['<process id>'].onLoad = (process, view) => { … }` or
`OB.NewUI.parameters['<parameter id>'].onGridLoad = (grid, view) => { … }`.

---

## Popups of your own: module components

When a Classic process opens a popup of its own (a subclass of `isc.OBPopup` with a scanner, a chooser, a custom
grid), the new UI version is a **module component**: a React function component written in the `newui/` folder of
your module, as the Classic popup is written in its `js/` folder. The new UI does not need any change.

```javascript
OB.ACME = OB.ACME || {};
OB.ACME.LABELS = {
  en: { title: 'Scan products', done: 'Done', cancel: 'Cancel' },
  es: { title: 'Escanear productos', done: 'Listo', cancel: 'Cancelar' }
};

// The component. props.kit is the new UI API for components.
OB.NewUI.components.register('ACME_Scanner', function (props) {
  const { React, html, ui, labels } = props.kit;
  const t = React.useMemo(() => labels(OB.ACME.LABELS), [props.kit]);
  const [code, setCode] = React.useState('');
  return html`<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
    <div className="w-full max-w-md rounded-lg bg-white p-4 shadow-lg flex flex-col gap-4">
      <h3 className="text-lg font-bold">${t('title')}</h3>
      <${ui.FormInput} id="acme-code" label="Code" value=${code} onChange=${(e) => setCode(e.target.value)} />
      <div className="flex justify-end gap-3">
        <${ui.Button} variant="outlined" size="large" onClick=${() => props.onClose()}>${t('cancel')}</${ui.Button}>
        <${ui.Button} variant="filled" size="large" onClick=${() => props.onClose({ code })}>${t('done')}</${ui.Button}>
      </div>
    </div>
  </div>`;
});

// The Classic handler of the manual process opens it and awaits the result.
OB.ACME.Process = OB.ACME.Process || {};
OB.ACME.Process.scan = async function (params, view) {
  const record = params.button.contextView.viewGrid.getSelectedRecords()[0];
  const result = await openComponent('ACME_Scanner', { recordId: record.id });
  if (result && result.code) {
    params.button.contextView.refresh();
  }
};
```

- **`html`** writes JSX as a template string, without a build: `<${ui.Button} onClick=${go}>OK</${ui.Button}>`. Use
  React attribute names (`className`, `htmlFor`) and put every value inside `${…}`.
- **`openComponent(name, props)`** shows the component in the process dialog and resolves with the value the
  component passes to `props.onClose(value)`.
- **The kit** (`props.kit`) gives you React and its hooks, `html`, the new UI building blocks (`ui.Button`,
  `ui.FormInput`, `ui.BarcodeInputRow`, `ui.ErrorAlert`, `ui.ConfirmDialog`, `ui.icons`…), `callAction`, `OB`,
  `labels(dictionary)` (texts by the user's language), `notify({ type, title, text, link })` (the window
  notification) and `openTab(tabId, recordId)`.
- **Styles.** The new UI compiles only the style classes its own code uses. Your module ships the CSS of its
  components: generate it with `scripts/ui-extensions/module-css.mjs` of the new UI repository (it compiles the
  classes your files use with the new UI theme), or write plain CSS with class names prefixed by your module, and
  list the files in `"styles"` of the manifest.
- **Examples.** `org.openbravo.warehouse.pickinglist` (Pick & Validate), `org.openbravo.warehouse.packing` (Packing
  Process) and `com.etendoerp.etendorx` (middleware token chooser) open their popups this way.

---

## What the new UI can do

| Capability | What it gives migrated scripts |
| ---------- | ------------------------------ |
| **The `view` object** | Mirrors the Classic `OBStandardView`. Context (`view.theForm`, `view.messageBar`, `view.getContextInfo()`, `view.parentWindow`, `view.sourceView`, `view.processDefinition`, …) is always available; action methods (`view.refresh()`, `view.openProcess(...)`, `view.fireOnPause(...)`, the footer buttons and their `action`, the OK button) inside the hooks that need them. |
| **`form` and `item`** | `form.getItem(name)`, `form.getValue(name)`, `form.getValues()` (keyed by column name, as Classic), `form.getField(...)` / `getFields()`. Items: `getValue()` / `setValue(v)`, `getElementValue()`, `show()` / `hide()` / `isVisible()`, `setRequired(bool)` / `setDisabled(bool)`, `title` / `setTitle(text)`, `valueMap` / `setValueMap(map)` / `getValueMap()`, `setValueFromRecord({ id, _identifier })`, `setValueProgrammatically(v)`, `clearValue()`. `item.name` is the **column name**. An item is the same object in every hook of the dialog, so a property you set on it is kept. Numeric parameters return real `number`s. |
| **Embedded grids** | Selection (`getSelectedRecords`, `getSelectedRecord`, `selectedIds`, `selectRecord`, …), rows (`getRecord`, `grid.data` with `getLength()`, `get(i)`, `getRange(start, end)` — a range past the loaded rows asks for the next page), edit values (`setEditValue`, `getEditValues`, `getEditedCell`), `refreshGrid()`, `setCriteria(...)`, `disable()` / `enable()`, `show()` / `hide()`, per-row buttons (`setRowActions`), and `fireOnPause`. A property you set on a grid is kept across its handles. |
| **Server calls** | `OB.RemoteCallManager.call(handler, data, params, callback)` with the Classic callback, `OB.Datasource.create(...).fetchData(...)`, and the helpers `callAction`, `callDatasource`, `callServlet`. |
| **Dialogs and prompt** | `isc.confirm` / `ask` / `warn` / `say` with the Classic callback (or as promises); `isc.showPrompt(text)` / `isc.clearPrompt()` while waiting for the server. |
| **In-dialog message bar** | `view.messageBar.setMessage(type, title, text, actions?)` with `isc.OBMessageBar.TYPE_*` / `OB.MessageBar.TYPE_*`. |
| **Nested processes** | `view.openProcess(params)` opens another process dialog on top; the parent's `onRefresh` runs when it closes. |
| **The `OB` namespace** | `OB.I18N.getLabel`, `OB.PropertyStore`, `OB.Format`, `OB.Utilities.Number.JSToOBMasked`, `OB.Utilities.Action.set/execute/executeJSON`, `OB.Utilities.encodeXMLEscape`, `OB.Utilities.getLocationUrlWithoutFragment`, `OB.Application.contextUrl`, `OB.Constants`, `OB.User`, `OB.OnChangeRegistry`. |
| **`isc` utilities** | `isc.isA.*`, `isc.addProperties`, `isc.clone`, `isc.shallowClone`. |
| **Decimal arithmetic** | The Classic `BigDecimal` (`add`, `subtract`, `multiply`, `divide`, `compareTo`, `setScale`, …). Never rewrite money math with `Number` / `parseFloat`. |
| **Popup forms** | `openDynamicForm({ title, fields })` opens a form with text, check and list fields and returns the values, or `null` when cancelled. |
| **Popups of your own** | `OB.NewUI.components.register(name, Component)` and `openComponent(name, props)`: a React component written in your module, with the new UI building blocks ([module components](#popups-of-your-own-module-components)). |
| **New UI-only results** | An `onLoad` may return a map of values to set; an `onProcess` may return `{ type: 'openUrl', url, … }` to open a page (`refreshOnClose: true` refreshes the launching tab when that window closes) or `{ type: 'directExecute' }`. |

Anything the new UI does not implement throws `"<api> is not implemented yet"` instead of failing silently.

## Differences with Classic

| Area | Classic | New UI |
| ---- | ------- | ------ |
| Loading | the module files load once, on one global `OB` | the `newui/` files run once per dialog opening, on that dialog's `OB` |
| SmartClient | classes, popups, forms, cell components | not available (see [Step 3](#step-3-remove-the-smartclient-code)); popups of your own are [module components](#popups-of-your-own-module-components) |
| Arrays and strings | SmartClient methods on every array and string | native methods only |
| Messages | HTML with inline `onclick` | formatting tags only; links as message actions |
| Text parameter change | fires when the field loses the focus | fires while typing, after a short pause |
| Window customizations | field changes, toolbar buttons and displays of windows | not covered by this guide: it applies to the JavaScript of Defined Processes only |

---

## The metadata fields (where the migrated code goes)

The alternative to a module file: the code goes in seven `EM_ETMETA_*` columns of the process and its
parameters, written with the **New UI arguments** (not the Classic ones). A field with code wins over the
module file for its hook, so the fields are also the way to override or roll back one hook without releasing
the module. They cannot hold the grid selection, validator and column change functions nor a manual process
handler: those are only bound from module files.

!!! tip "Exporting the fields"
    Field values are Application Dictionary data: export them with the module that owns the process (or a
    template) so they reach other environments.

### The execution-model contract of the fields

A few rules govern every field. A body that breaks them will not run:

- **Each hook is a bare arrow-function expression.** A field value must be a single arrow function such
  as `async (process, view) => { … }`. It must **not** be wrapped in an immediately-invoked function
  expression (IIFE, e.g. `(async () => { … })()`) and must **not** be an object literal. Anything that does not evaluate to a
  function is rejected at compile time.
- **`onLoad` / `onProcess` / `onChange` / `onGridLoad` are arrow functions; module scope is different.**
  The module-scope field (`em_etmeta_payscript_logic`) is a *module body* — a sequence of declarations
  ending in `return { … };` — not an arrow function. See its field description below.
- **Helpers resolve by bare name.** Anything returned from the module-scope field is available, by its
  bare name, inside all five hooks. Globals such as `OB`, `callAction`, `confirm`, `messageBar`, and
  `BigDecimal` are likewise injected and callable directly.
- **`onChange` does not fire during initial seeding.** Just like Classic, parameter `onChange` runs only
  on a genuine user change, never while the dialog seeds its initial/default values. Put load-time
  computation in `em_etmeta_onload`, not in `em_etmeta_on_parameter_change`.

Seven custom columns carry the migrated code. Five belong to the **process** (four hooks plus one
rendering flag), and two belong to each **parameter**. Enter the migrated JavaScript in the field corresponding
to each column on the **Process Definition** window (and its **Parameters** tab) in the Application
Dictionary.

| Field (column) | Entity | Hook | Code shape |
| -------------- | ------ | ---- | ---------- |
| `em_etmeta_onload` | Process | `onLoad` | `async (process, view) => { … }` |
| `em_etmeta_onprocess` | Process | `onProcess` | `async (process, view) => { … }` |
| `em_etmeta_on_refresh` | Process | `onRefresh` | `(view) => { … }` |
| `em_etmeta_payscript_logic` | Process | shared module scope | module body ending in `return { … };` |
| `em_etmeta_on_parameter_change` | Parameter | `onChange` | `(item, view, form, grid) => { … }` |
| `em_etmeta_on_grid_load` | Parameter | `onGridLoad` | `(grid, view, parameters) => { … }` |
| `em_etmeta_custom_component` | Process | no longer used (see [module components](#popups-of-your-own-module-components)) | boolean (Yes/No) |

!!! tip "Any field may be left empty"
    A process rarely uses all five hooks. Fill only the fields that correspond to hooks the Classic file
    actually implements; leave the rest empty. An empty field means "no script for this hook".

Below is the purpose, signature, and a simple example for each field.

**1. `em_etmeta_onload` — process `onLoad`**

- **Entity:** Process · **Signature:** `async (process, view) => { … }`
- **Fires:** once, when the dialog opens, after the defaults have been seeded and before the form is
  interactive.
- **Purpose:** seed or compute default values, hide or require fields, pre-select grid rows, gate the
  open behind a `confirm`, or (with the custom-component flag) return a UI schema.
- **Returns (optional):** a map of `paramName: value` pairs to seed fields; a falsy return is a no-op.

```javascript
async (process, view) => {
  const form = view.theForm;
  // Hide an advanced field unless the launching record is a sales transaction.
  const ctx = view.getContextInfo();
  if (ctx.inpissotrx !== 'Y') {
    form.getItem('credit_to_use').hide();
  }
  // Seed a sensible default and make a field mandatory.
  form.getItem('payment_date').setValue(ctx.inpdateordered);
  form.getItem('reference_no').setRequired(true);
};
```

**2. `em_etmeta_onprocess` — process `onProcess`**

- **Entity:** Process · **Signature:** `async (process, view) => { … }`
- **Fires:** when the user presses the execute / OK button.
- **Purpose:** client-side validation before submit, calling the backend, and post-processing the
  response.
- **Key rule:** call `view.executeProcess()` to run the process's own Java class (the equivalent of the
  Classic `actionHandlerCall()`). To abort with an error, return `{ severity: 'error', text }`.

```javascript
async (process, view) => {
  const form = view.theForm;
  const amount = form.getItem('actual_payment').getValue(); // numeric field returns a real number
  if (amount <= 0) {
    const text = OB.I18N.getLabel('ETP_AmountMustBePositive');
    view.messageBar.setMessage(isc.OBMessageBar.TYPE_ERROR, null, text);
    return { severity: 'error', text }; // aborts; the modal stays open
  }
  const response = await view.executeProcess(); // equivalent to actionHandlerCall()
  return response && response.message;
};
```

!!! note "Pick&Execute / Window-Reference processes behave differently"
    For a process whose pattern is Pick&Execute, or that has a Window-Reference grid parameter, the
    platform submits the grid selection itself. There, `onProcess` runs as a **pre-submit validation
    hook**: return `{ severity: 'error', text }` to abort, or `undefined` to let the submit proceed —
    and do **not** call `view.executeProcess()` (it would double-submit).

**3. `em_etmeta_on_refresh` — process `onRefresh`**

- **Entity:** Process · **Signature:** `(view) => { … }`
- **Fires:** when the dialog needs to re-pull its data — for example, when a nested process closes, the
  parent's `onRefresh` is invoked automatically.
- **Purpose:** refresh grid/form data after an external change.

```javascript
(view) => {
  // Re-pull the embedded grid after a nested process modified the data.
  view.theForm.getItem('order_invoice').canvas.viewGrid.invalidateCache();
};
```

<a id="4-em_etmeta_payscript_logic-shared-module-scope"></a>
**4. `em_etmeta_payscript_logic` — shared module scope**

- **Entity:** Process · **Shape:** a **module body** (declarations and helper functions) that ends with
  `return { … };` — **not** an arrow function.
- **Purpose:** hold everything the Classic file declared at module level — shared helpers, constants, and
  closure state — that the entry points reference by bare name. It is evaluated once per dialog open, and
  whatever it returns is made available inside all five hooks.

```javascript
const PAID_FULLY = 'PPM';

function remaining(form) {
  const total = new BigDecimal(String(form.getItem('total').getValue()));
  const paid = new BigDecimal(String(form.getItem('actual_payment').getValue()));
  return total.subtract(paid);
}

return { PAID_FULLY, remaining };
```

!!! tip "Namespaced self-registration"
    If the Classic file registers a namespace such as `OB.APRM.AddPayment = { … }`, do the same
    inside this module body; the `OB` shim tolerates `OB.<Module>.<Process>` writes.

**5. `em_etmeta_on_parameter_change` — parameter `onChange`**

- **Entity:** Parameter (one per parameter that has an onChange) · **Signature:**
  `(item, view, form, grid) => { … }` — `item` is the changed field; `grid` is `null` for scalar
  parameters.
- **Fires:** when the parameter's value is committed by the user (never during initial seeding).
- **Purpose:** react to a value change — recompute dependent fields, toggle required/disabled, refresh a
  value map, show a banner.

```javascript
(item, view, form) => {
  // When the document type changes, recompute the suggested amount.
  const isCredit = item.getValue() === 'CR';
  form.getItem('credit_amount').setDisabled(!isCredit);
  if (!isCredit) {
    form.getItem('credit_amount').setValue(0);
  }
};
```

**6. `em_etmeta_on_grid_load` — parameter `onGridLoad`**

- **Entity:** Parameter (the grid parameter) · **Signature:** `(grid, view, parameters) => { … }`
- **Fires:** each time the embedded grid receives a delivered datasource result (including an **empty**
  result, exactly once).
- **Purpose:** post-process loaded rows (default selection, per-row components, derived columns), register
  per-column edit hooks/validators, or react to an empty grid (e.g. an info banner when no rows match).

```javascript
(grid, view) => {
  if (grid.getData().getLength() === 0) {
    view.messageBar.setMessage(isc.OBMessageBar.TYPE_INFO, null,
      OB.I18N.getLabel('ETP_NoOutstandingDocuments'));
    return;
  }
  // Recompute a total whenever an editable amount cell changes.
  grid.onRecordChange((record, changes) => {
    // …re-sum settlement amounts over the selected rows…
  });
};
```

**7. `em_etmeta_custom_component` — no longer used**

- **Entity:** Process · **Type:** boolean (Yes/No).
- The new UI no longer reads it. A process whose dialog is not a list of parameters shows a
  [module component](#popups-of-your-own-module-components) written in its own module, opened by the process code
  with `openComponent`: no change to the new UI and no platform team involvement is needed. Leave the flag as
  **No**.

---

## Migrating with an AI assistant

The **migration skill** packs this guide as instructions for an AI assistant: given a Classic JavaScript file of a
Defined Process, it writes the New UI module file (`newui/` file and `manifest.json`), replaces the SmartClient
code, flags anything the new UI does not offer, and gives you a manual test checklist.

[:material-download: Download the migration skill (.zip)](../../../assets/user-guide/newui/how-to-guides/migrate-classic-js-to-new-ui-skill.zip)

The zip contains one folder, `migrate-classic-js-to-new-ui/`, with a `SKILL.md` file:

- **Claude Code:** copy the folder to `.claude/skills/` in your project (or `~/.claude/skills/` for every
  project) and ask, for example, *"Migrate `modules/com.acme.sales/web/com.acme.sales/js/acme-invoice.js` to the
  New UI"*.
- **Any other assistant:** `SKILL.md` is plain Markdown. Load it as a project instruction, a custom prompt or the
  first message of the conversation, then ask for the migration.

!!! warning "Review what the assistant writes"
    The skill is a help, not a supported tool: its output is a **draft to verify**. Read the file it writes, run
    the [check](#step-4-check-the-file) and every item of its manual test checklist, and
    [report](#reporting-issues) what does not behave like Classic. No support is given for problems of the
    assistant itself.

---

## Reporting issues

A good report is the most valuable thing you can produce when a migration does not behave like Classic. Include:

- **The process** — name and `obuiapp_process_id`.
- **The function** involved (`onLoad`, `onProcess`, a parameter's `onChange`, a grid function, a manual handler)
  and whether it lives in a module file or in a metadata field.
- **Steps to reproduce** — exactly what you did in the dialog.
- **Expected vs actual** — what Classic does vs what the new UI does.
- **Any error text** shown in the dialog or the browser console (especially `"<api> is not implemented yet"`,
  which names the missing capability), and the `inventory` lines of the APIs you use.
- **The migrated code** of that function.

---
This work is licensed under :material-creative-commons: :fontawesome-brands-creative-commons-by: :fontawesome-brands-creative-commons-sa: [ CC BY-SA 2.5 ES](https://creativecommons.org/licenses/by-sa/2.5/es/){target="_blank"} by [Futit Services S.L](https://etendo.software){target="_blank"}.
