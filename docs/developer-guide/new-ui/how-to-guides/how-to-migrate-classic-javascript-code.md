---
tags:
  - How to
  - New UI
  - JavaScript Migration
  - Process Definition
  - Application Dictionary

status: new
---

# How to Migrate Process JavaScript from the Classic UI to the New UI

## Overview

In **Etendo Classic**, a *Defined Process* (a process configured in the Application Dictionary, with or without
parameters) can carry hand-written JavaScript that customizes its dialog: pre-filling fields when it opens, validating
and transforming input as the user types, gating execution behind a confirmation, showing in-dialog banners, launching
nested processes, or post-processing the server response. In the classic UI this JavaScript lives in the module's
`web/<java package>/js/` folder and runs inside the SmartClient runtime.

The **new Workspace UI** reproduces that behavior **without SmartClient**. It runs the JavaScript against a curated
context that emulates the APIs the scripts expect from the classic UI (`view`, `form`, `item`, `grid`, `OB`, the
dialogs), and binds it to the processes through the **same function names** the Application Dictionary already stores.

This guide explains **how to migrate the JavaScript of your own Defined Processes** so they keep their behavior in the
new UI, where JavaScript that has not been migrated does **not** run.

!!! info "Scope and responsibilities"
    This guide targets developers who migrate the JavaScript of their own modules. The work is self-service:

    1. Write the New UI file of your module **following this guide** (by hand, or with the
       [migration skill](#migrating-with-an-ai-assistant) in your AI assistant).
    2. Optionally, [check it](#step-4-check-the-file) before you deploy it.
    3. **Validate the result manually** in the running dialog.
    4. If something does not work, **report the problem** — describe exactly what fails and where.

---

## Background: the five hook points of the classic UI

A Defined Process attaches behavior at up to five points. Each one is a function whose **name** is stored in the
Application Dictionary:

| # | Hook | Fires when | Field (Application Dictionary) |
| - | ---- | ---------- | ------------------------------ |
| 1 | `onLoad` | The process dialog opens | Process › **On Load Function** |
| 2 | `onProcess` | The user presses the execute / OK button | Process › **Client Side Validation** |
| 3 | `onRefresh` | The dialog needs to re-pull its data (e.g. after a nested process closes) | Process › **On Refresh Function** |
| 4 | `onChange` | A parameter's value changes | Parameter › **On Change Function** |
| 5 | `onGridLoad` | An embedded grid parameter finishes loading rows | Parameter › **On Grid Load Function** |

A grid parameter can also name a **selection function** (on the tab of its window reference), and a **validator**
and a **change function** for each column. A **manual** process (UI pattern *Manual*) names a JavaScript
**Handler** that the button calls instead of opening a dialog.

Beyond these entry points, each file is a single JavaScript *module*: the entry points call shared helpers, constants,
and state declared in the same file.

The **goal of migration is behavioral parity**: a migrated process must behave the same as in the classic UI.

---

## How each UI loads the JavaScript { #how-each-ui-loads-the-javascript }

If you know the classic UI, these are the two changes to keep in mind: a file is declared in a manifest instead of in
Java, and it runs every time a dialog opens instead of once.

```mermaid
%%{init: {'flowchart': {'rankSpacing': 20}}}%%
flowchart TB
  subgraph N["New UI"]
    direction TB
    N0 --> N1 --> N2 --> N3 --> N4 --> N5
    N0["newui/*.js of every module"]
    N1["manifest.json lists the files"]
    N2["The server sends them together, once per page load"]
    N3["A process dialog opens"]
    N4["The files run on a new OB, only for that dialog"]
    N5["The dialog looks up its functions by name"]
  end
  subgraph C["Classic UI"]
    direction TB
    C0 --> C1 --> C2 --> C3 --> C4 --> C5
    C0["js/*.js of every module"]
    C1["A ComponentProvider (Java) registers each file"]
    C2["The server joins them in a single file"]
    C3["It runs once, when the application loads"]
    C4["One OB for the whole session"]
    C5["Each dialog looks up its functions by name"]
  end
```

| | Classic UI | New UI |
| - | ---------- | ------ |
| Declaring a file | `createStaticResource(...)` in the module's `ComponentProvider` | an entry in `newui/manifest.json`, without Java |
| When it runs | once, when the application loads | each time a process dialog opens |
| Where the functions live | one `OB` shared by the whole application | an `OB` of that dialog, dropped when it closes |
| How a function is found | by the name stored in the Application Dictionary | by the same name |
| Order between modules | by module dependency | by module dependency |

This is why a variable kept in `OB.<Module>` does not survive from one opening to the next (see
[Step 3](#step-3-remove-the-smartclient-code)).

---

## Where the migrated code goes

The migrated code goes in **files of your module**: `web/<java package>/newui/*.js`, next to the classic UI `js/`
folder. The new UI binds them by the function names the Application Dictionary already stores, calls your functions
with the same arguments and `this`, and receives them with the module, like any other web resource. They cover the
five hooks, the grid selection, validator and column change functions, and the handlers of manual processes.

You do not change anything in the Application Dictionary.

A process whose functions are not defined by any module file keeps working as it does today: for example, an
`onProcess` with no New UI function still runs the process's Java class. The exception is a *Manual* process, which is
only its JavaScript: the new UI shows that it has not been migrated yet.

!!! info "Availability"
    Module files and the classic UI calling conventions are available from **Etendo 27**, the first release of the new
    UI. Update the core, the new UI and its modules together.

---

## Where to start: find what to migrate { #where-to-start }

In an installation with customizations, start by listing the processes that still need a migration. The check of the new
UI does it for you:

[:material-download: Download the check (newui-check.cjs)](../../../assets/developer-guide/new-ui/how-to-guides/newui-check.cjs){ download="newui-check.cjs" }

It is a single file that only needs [Node.js](https://nodejs.org){target="_blank"} 18 or later. It reads the files of
your Etendo installation and does not change them. Run it from the folder where you saved it:

```bash
# Every process of the installation that still has to be migrated
node newui-check.cjs pending --erp <etendo root>

# Only those of one module
node newui-check.cjs pending --erp <etendo root> --module <java package>
```

For each process it shows the functions that are missing in the new UI, the classic UI file that has each one, and what
you will have to change. The processes are sorted from the simplest to the most complex:

| Group | What it means | What to do |
| ----- | ------------- | ---------- |
| `DIRECT` | Nothing that needs a rewrite was found | Copy the functions and test them |
| `REWRITE` | Uses SmartClient methods | Replace them with the native ones ([Step 3](#step-3-remove-the-smartclient-code)). For `isc.Canvas.imgHTML`, the loading image of a waiting prompt, keep only the text |
| `COMPONENT` | Builds a popup or uses SmartClient classes | Rebuild that part with a form or a [module component](#popups-of-your-own-module-components) |
| `REVIEW` | Uses members the new UI does not list | Check each one: it may be data of your own code. If it is an API that is missing, [report it](#reporting-issues) |
| `NOT FOUND` | The dictionary names a function that no file defines | Correct the name or remove it: it does not work in the classic UI either |
| `WINDOWS` | Functions of window fields and tabs | Not covered by this guide |

We recommend migrating one process at a time, starting with a `DIRECT` one, and validating it before the next.

!!! info "What the list is based on"
    The check reads the Application Dictionary that the modules export (`src-db/database/sourcedata`), not the
    database. If you changed a process in the database, run `./gradlew export.database` first. The groups are an
    estimate to plan the work: they do not replace the [validation](#step-5-deploy-and-validate).

---

## Migrating to a module file

### Step 1 — Create the folder and its manifest

Create `web/<your module's java package>/newui/` in your module, next to the classic UI `js/` folder, with a
`manifest.json` that lists the files in load order:

```text
modules/com.acme.sales/web/com.acme.sales/
  js/acme-invoice.js            ← classic UI (unchanged)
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
- The classic UI never loads `newui/`, and the new UI never loads `js/`.
- Files of a module run after those of the modules it depends on, so a module can redefine a function of a module it
  depends on, as in the classic UI.

### Step 2 — Adapt the functions, keeping their names { #step-2-copy-the-functions-with-their-classic-names }

Write in the New UI file the functions the Application Dictionary names, and the helpers and constants they use.
**Keep their names, their arguments and their use of `this`**: the new UI calls them as the classic UI does (see
[Calling conventions](#calling-conventions)). The goal is the same behavior, not the same text: keep the original code
where the new UI supports it and rewrite the rest so that it has the same effect on the dialog.

The file in `js/` does not change, because the classic UI still uses it. Each customization therefore ends up in **two
files**, one in `js/` and one in `newui/`, and any later change of behavior is made in both.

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

The functions and constants of one file see each other, as in the classic UI. Each file runs on its own, though: when
two files of your module need the same helper, define it on your module's namespace (`OB.ACME.Utils.format = …`) in a
file listed first in the manifest, and call it through that namespace.

### Step 3 — Remove the SmartClient code

The new UI does not run SmartClient. Three kinds of code need a change:

1. **SmartClient classes, popups and forms** (`isc.ClassFactory.defineClass`, `isc.OBPopup`, `isc.DynamicForm`,
   `isc.OBGrid`, …) cannot run. A file that defines them at its top level **fails to load**, and every process of the
   file is left without its functions (the new UI tells the administrator which file failed). Keep them only in the
   `js/` file, and use the new UI equivalents: `openDynamicForm({ title, fields })` for a form of plain fields in a
   popup, `grid.setRowActions(...)` for buttons in a grid row, and a
   [module component](#popups-of-your-own-module-components) for a popup with its own layout or behaviour.
2. **The `isc` members** the new UI offers are `isc.confirm`, `isc.ask`, `isc.warn`, `isc.say`,
   `isc.OBMessageBar`, `isc.isA`, `isc.addProperties`, `isc.clone`, `isc.shallowClone`, `isc.showPrompt`,
   `isc.clearPrompt`, `isc.OBRestDataSource.getDummyCriterion()` and `isc.OBTextItem.create(...)`. Any other member
   is `undefined`.
3. **SmartClient methods of arrays and strings.** SmartClient adds methods to every array and string, and it is easy
   to use them without noticing. In the new UI they throw an error — or, worse, `find` and `findIndex` exist natively
   with another meaning and return `undefined` without an error. Replace them with the native ones:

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
- **Messages only understand record links and external links.** In a message, from a script or from the server, the new
  UI keeps the formatting tags, the external links (`https://…`, `mailto:…`) and the links that open a record:
  `<a href="#" onclick="OB.Utilities.openDirectTab('<tab id>', '<record id>')">`. Any other `onclick` is removed and its
  text stays. To run code of your own, use a button: see
  [Links and buttons in messages](#links-and-buttons-in-messages).

### Step 4 — Check the file (optional) { #step-4-check-the-file }

This step is not required, but it finds problems before you open the dialog, including one that gives no error in the
browser: `find` and `findIndex` called the SmartClient way.

It uses the same file as [Where to start](#where-to-start):

```bash
# SmartClient code still used by the newui files of a module, with its replacement
node newui-check.cjs lint --erp <etendo root> --module <java package>

# APIs your modules' JavaScript uses that the new UI does not offer yet, the most used first
node newui-check.cjs inventory --erp <etendo root>
```

- `lint` does not report `.add(`, because `BigDecimal` also has it: review those calls by hand.
- An API the `inventory` lists is not offered yet: using it throws `"<api> is not implemented yet"`. It is a gap to
  [report](#reporting-issues), not something to work around.
- The list of available APIs belongs to a version of the new UI: download the file again when you update.
- If your module uses ESLint, `node newui-check.cjs lint --erp <etendo root> --print-eslint` prints the same rules for
  your `.eslintrc.json`, to apply them in your editor and CI.

### Step 5 — Deploy and validate

Run `./gradlew smartbuild` and **reload the new UI page**: the files are picked up on the next reload, with no UI
rebuild and no Tomcat restart. Then open each process and compare it side by side with the classic UI: the dialog
opens with the same values, each change reacts the same, grids load and validate the same, and the execution gives the
same result.

In the browser developer tools the files appear as `newui/<java package>/<file>`, so you can set breakpoints in
them. A file that fails to load, or a function that throws, is reported in the dialog with the module and the
file.

### Step 6 — Report problems

If something behaves differently from the classic UI, or you see `"<api> is not implemented yet"`,
[report it](#reporting-issues).

**Maintenance rule.** From then on, every change to the `js/` file of a process ships with the same change to its
`newui/` file, in the same module.

---

## Calling conventions

The new UI calls each function **as the classic UI does**, chosen by how the function is bound:

| Hook | How the new UI calls a function bound by its name |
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

**`onProcess`.** The function decides by calling one of its two functions, at once or later (after a `confirm`, or in
a server callback):

- `actionHandlerCall()` runs the process as the standard execution would (with the pressed button's value), and
  the dialog shows its result;
- `clientSideValidationFail()` stops: nothing runs, no message is added (show your own, if any) and the dialog
  stays open.

A function that calls neither leaves the execution pending.

**Manual processes.** The handler runs with no parameter dialog. `params` has `processId`, `windowId`,
`windowTitle`, `uiPattern`, `actionHandler`, `button.closeProcessPopup()` (reloads the tab) and
`button.contextView` / `processOwnerView` (the launching tab, with `tabId`, `getContextInfo()`,
`viewGrid.getSelectedRecords()`, `viewGrid.refreshGrid()`, `refresh()`, `parentView.refresh()` and
`messageBar.setMessage(...)`, shown as a window notification). `standardWindow` has `openProcess(...)`, `view`,
`activeView`, `getProcessOwnerView(processId)`, `getView(tabId)` and `refresh()`. An `async` handler is awaited: a
handler that answers later (after a `confirm`, in a server callback) **returns a promise that settles when it is
done**, so its messages still reach the window.

**Several change functions for one parameter.** `OB.OnChangeRegistry.register(processId, '<column name>', fn, id)`
adds change functions to a parameter of a process, besides the one the Application Dictionary names, as in the classic
UI: they run in ascending `fn.sort` order (100 when not set), the dictionary function takes part as `'default'` with
sort 50, and one returning `false` stops the rest. Register them from the module file.

**Functions written with the New UI arguments.** A function marked as `OB.NewUI.newUiSignature(fn)` gets the
[New UI arguments](#the-new-ui-arguments) even when bound by its name. You do not need this mark for code adapted from
a `js/` file. A hook for which the Application Dictionary stores **no function name** can be defined by identifier,
also with those arguments: `OB.NewUI.processes['<process id>'].onLoad = (process, view) => { … }` or
`OB.NewUI.parameters['<parameter id>'].onGridLoad = (grid, view) => { … }`.

---

## Popups of your own: module components

When a process of the classic UI opens a popup of its own (a subclass of `isc.OBPopup` with a scanner, a chooser, a
custom grid), the new UI version is a **module component**: a React function component written in the `newui/` folder
of your module. The new UI itself does not need any change.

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
  return html`<div className="acme-overlay">
    <div className="acme-card">
      <h3 className="acme-title">${t('title')}</h3>
      <${ui.FormInput} id="acme-code" label="Code" value=${code} onChange=${(e) => setCode(e.target.value)} />
      <div className="acme-actions">
        <${ui.Button} variant="outlined" size="large" onClick=${() => props.onClose()}>${t('cancel')}</${ui.Button}>
        <${ui.Button} variant="filled" size="large" onClick=${() => props.onClose({ code })}>${t('done')}</${ui.Button}>
      </div>
    </div>
  </div>`;
});

// The handler of the manual process opens it and awaits the result.
OB.ACME.Process = OB.ACME.Process || {};
OB.ACME.Process.scan = async function (params, view) {
  const record = params.button.contextView.viewGrid.getSelectedRecords()[0];
  const result = await openComponent('ACME_Scanner', { recordId: record.id });
  if (result && result.code) {
    params.button.contextView.refresh();
  }
};
```

```css
/* newui/acme-scanner.css, listed in the manifest: "styles": ["acme-scanner.css"] */
.acme-overlay { position: fixed; inset: 0; z-index: 50; display: flex; align-items: center; justify-content: center; background: rgba(0, 0, 0, 0.5); }
.acme-card { display: flex; flex-direction: column; gap: 1rem; width: 28rem; max-width: 100%; padding: 1rem; border-radius: 0.5rem; background: #fff; }
.acme-title { font-size: 1.125rem; font-weight: 700; }
.acme-actions { display: flex; justify-content: flex-end; gap: 0.75rem; }
```

- **`html`** writes JSX as a template string, without a build: `<${ui.Button} onClick=${go}>OK</${ui.Button}>`. Use
  React attribute names (`className`, `htmlFor`) and put every value inside `${…}`.
- **`openComponent(name, props)`** shows the component in the process dialog and resolves with the value the
  component passes to `props.onClose(value)`.
- **The kit** (`props.kit`) gives you React and its hooks, `html`, the new UI building blocks (`ui.Button`,
  `ui.FormInput`, `ui.BarcodeInputRow`, `ui.ErrorAlert`, `ui.ConfirmDialog`, `ui.icons`…), `callAction`, `OB`,
  `labels(dictionary)` (texts by the user's language), `notify({ type, title, text, link })` (the window
  notification) and `openTab(tabId, recordId)`.
- **Styles.** Build the popup with the pieces of the kit, which already have the new UI look, and write plain CSS for
  its layout, as in the example. List the file in `"styles"` of the manifest and start every class name with the prefix
  of your module, because the style sheet applies to the whole page. Do not count on the utility classes of the new UI
  (Tailwind, such as `flex` or `p-4`): it only includes the ones its own code uses.
- **Examples.** `org.openbravo.warehouse.pickinglist` (Pick & Validate), `org.openbravo.warehouse.packing` (Packing
  Process) and `com.etendoerp.etendorx` (middleware token chooser) open their popups this way.

---

## Links and buttons in messages { #links-and-buttons-in-messages }

There are three ways to take the user from a message to a record, or to run code from it. The first two are written in
the Java handler of the process and work in both UIs without a change.

| You need | Use | When it runs |
| -------- | --- | ------------ |
| To let the user open a record | A link in the message | When the user clicks it |
| To open a record or a window when the process ends | The `openDirectTab` response action | By itself |
| To run code of your own | A button of the message, only in the new UI | When the user clicks it |

**A link in the message.** Write one link for each record. The same HTML also works in the text of a message of the
Application Dictionary.

```java
String link = String.format(
    "<a href='#' onclick='OB.Utilities.openDirectTab(\"%s\", \"%s\"); return false;'>%s</a>",
    INVOICE_TAB_ID, invoice.getId(), invoice.getDocumentNo());

return getResponseBuilder()
    .showMsgInProcessView(MessageType.SUCCESS, "Invoice created: " + link)
    .build();
```

**The `openDirectTab` response action.** The first argument is the ID of the tab, and the second one, the ID of the record.

```java
return getResponseBuilder()
    .showMsgInProcessView(MessageType.SUCCESS, "Order created")
    .openDirectTab(ORDER_TAB_ID, order.getId(), true)
    .build();
```

**A button of the message.** It replaces the classic links whose `onclick` calls a function of the module. The buttons
go in the last argument of `setMessage`, each one with its text and its function:

```javascript
// newui/acme-invoice.js
const LIMIT = 1000;

OB.ACME.Invoice.validate = function (view, actionHandlerCall, clientSideValidationFail) {
  if (view.theForm.getItem('amount').getValue() > LIMIT) {
    view.messageBar.setMessage(isc.OBMessageBar.TYPE_ERROR, null, OB.I18N.getLabel('ACME_OverLimit'), [
      { label: OB.I18N.getLabel('ACME_UseLimit'), onClick: () => OB.ACME.Invoice.useLimit(view) }
    ]);
    clientSideValidationFail();
    return;
  }
  actionHandlerCall();
};
```

If the record of a link does not exist, or the role of the user has no access to its window, the new UI does not open
anything and shows a warning with the reason.

---

## What the new UI can do

| Capability | What it gives migrated scripts |
| ---------- | ------------------------------ |
| **The `view` object** | Mirrors the classic UI `OBStandardView`. Context (`view.theForm`, `view.messageBar`, `view.getContextInfo()`, `view.parentWindow`, `view.sourceView`, `view.processDefinition`, …) is always available; action methods (`view.refresh()`, `view.openProcess(...)`, `view.fireOnPause(...)`, the footer buttons and their `action`, the OK button) inside the hooks that need them. |
| **`form` and `item`** | `form.getItem(name)`, `form.getValue(name)`, `form.getValues()` (keyed by column name, as in the classic UI), `form.getField(...)` / `getFields()`. Items: `getValue()` / `setValue(v)`, `getElementValue()`, `show()` / `hide()` / `isVisible()`, `setRequired(bool)` / `setDisabled(bool)`, `title` / `setTitle(text)`, `valueMap` / `setValueMap(map)` / `getValueMap()`, `setValueFromRecord({ id, _identifier })`, `setValueProgrammatically(v)`, `clearValue()`. `item.name` is the **column name**. An item is the same object in every hook of the dialog, so a property you set on it is kept. Numeric parameters return real `number`s. |
| **Embedded grids** | Selection (`getSelectedRecords`, `getSelectedRecord`, `selectedIds`, `selectRecord`, …), rows (`getRecord`, `grid.data` with `getLength()`, `get(i)`, `getRange(start, end)` — a range past the loaded rows asks for the next page), edit values (`setEditValue`, `getEditValues`, `getEditedCell`), `refreshGrid()`, `setCriteria(...)`, `disable()` / `enable()`, `show()` / `hide()`, per-row buttons (`setRowActions`), and `fireOnPause`. A property you set on a grid is kept across its handles. |
| **Server calls** | `OB.RemoteCallManager.call(handler, data, params, callback)` with the classic UI callback, `OB.Datasource.create(...).fetchData(...)`, and the helpers `callAction`, `callDatasource`, `callServlet`. |
| **Dialogs and prompt** | `isc.confirm` / `ask` / `warn` / `say` with the classic UI callback (or as promises); `isc.showPrompt(text)` / `isc.clearPrompt()` while waiting for the server. |
| **In-dialog message bar** | `view.messageBar.setMessage(type, title, text, actions?)` with `isc.OBMessageBar.TYPE_*` / `OB.MessageBar.TYPE_*`. The text can have formatting tags, external links and `OB.Utilities.openDirectTab` links. |
| **Nested processes** | `view.openProcess(params)` opens another process dialog on top; the parent's `onRefresh` runs when it closes. |
| **The `OB` namespace** | `OB.I18N.getLabel`, `OB.PropertyStore`, `OB.Format`, `OB.Utilities.Number.JSToOBMasked`, `OB.Utilities.Action.set/execute/executeJSON`, `OB.Utilities.encodeXMLEscape`, `OB.Utilities.getLocationUrlWithoutFragment`, `OB.Application.contextUrl`, `OB.Constants`, `OB.User`, `OB.OnChangeRegistry`. |
| **`isc` utilities** | `isc.isA.*`, `isc.addProperties`, `isc.clone`, `isc.shallowClone`. |
| **Decimal arithmetic** | The classic UI `BigDecimal` (`add`, `subtract`, `multiply`, `divide`, `compareTo`, `setScale`, …). Never rewrite money math with `Number` / `parseFloat`. |
| **Popup forms** | `openDynamicForm({ title, fields })` opens a form with text, check and list fields and returns the values, or `null` when cancelled. |
| **Popups of your own** | `OB.NewUI.components.register(name, Component)` and `openComponent(name, props)`: a React component written in your module, with the new UI building blocks ([module components](#popups-of-your-own-module-components)). |
| **New UI-only results** | An `onLoad` may return a map of values to set; an `onProcess` may return `{ type: 'openUrl', url, … }` to open a page (`refreshOnClose: true` refreshes the launching tab when that window closes) or `{ type: 'directExecute' }`. |

Anything the new UI does not implement throws `"<api> is not implemented yet"` instead of failing silently.

## Differences with the Classic UI

| Area | Classic UI | New UI |
| ---- | ------- | ------ |
| Loading | the module files load once, on one global `OB` | the `newui/` files run once per dialog opening, on that dialog's `OB` |
| SmartClient | classes, popups, forms, cell components | not available (see [Step 3](#step-3-remove-the-smartclient-code)); popups of your own are [module components](#popups-of-your-own-module-components) |
| Arrays and strings | SmartClient methods on every array and string | native methods only |
| Messages | any HTML, with any inline `onclick` | formatting tags, external links and `OB.Utilities.openDirectTab` links; any other `onclick` is removed |
| Text parameter change | fires when the field loses the focus | fires while typing, after a short pause |
| A server action fails in `OB.RemoteCallManager.call` | warning "Error occured: …", then the callback runs with no data | the same warning; the callback runs when the user closes it |
| Window customizations | field changes, toolbar buttons and displays of windows | not covered by this guide: it applies to the JavaScript of Defined Processes only |

---

## The New UI arguments

Code adapted from a `js/` file does not need this section, because it keeps its arguments. It applies to the functions
marked with `OB.NewUI.newUiSignature(fn)` and to the ones defined by identifier (see
[Calling conventions](#calling-conventions)).

| Hook | Signature | What it returns |
| ---- | --------- | --------------- |
| `onLoad` | `async (process, view) => { … }` | nothing, or a map of `parameter: value` pairs to set in the dialog |
| `onProcess` | `async (process, view) => { … }` | the message of the response, or `{ severity: 'error', text }` to stop |
| `onRefresh` | `(view) => { … }` | nothing |
| `onParameterChange` | `(item, view, form, grid) => { … }` | nothing |
| `onGridLoad` | `(grid, view, parameters) => { … }` | nothing |

`process` is the definition of the process. In `onProcess`, `await view.executeProcess()` does what
`actionHandlerCall()` does in the classic UI:

```javascript
OB.NewUI.processes['<process id>'] = {
  onProcess: async (process, view) => {
    if (!view.theForm.getItem('amount').getValue()) {
      return { severity: 'error', text: OB.I18N.getLabel('ACME_AmountRequired') };
    }
    const response = await view.executeProcess();
    return response && response.message;
  },
};
```

In a process with a grid (Pick and Execute), returning nothing lets the dialog run the process, and returning an
error stops it.

---

## Migrating with an AI assistant

The **migration skill** packs this guide as instructions for an AI assistant: given the `js/` file of a Defined
Process, it writes the module file (`newui/` file and `manifest.json`), replaces the SmartClient code, flags anything
the new UI does not offer, and gives you a manual test checklist.

[:material-download: Download the migration skill (.zip)](../../../assets/developer-guide/new-ui/how-to-guides/migrate-classic-js-to-new-ui-skill.zip)

It can also start from the whole installation: ask it what is left to migrate, and it lists the processes, proposes an
order and migrates them one at a time.

The zip contains one folder, `migrate-classic-js-to-new-ui/`, with the instructions (`SKILL.md`) and the
[check](#step-4-check-the-file) (`newui-check.cjs`), so an assistant that can run commands checks what it writes:

- **Claude Code:** copy the folder to `.claude/skills/` in your project (or `~/.claude/skills/` for every
  project) and ask, for example, *"Migrate `modules/com.acme.sales/web/com.acme.sales/js/acme-invoice.js` to the
  New UI"*.
- **Any other assistant:** `SKILL.md` is plain Markdown. Load it as a project instruction, a custom prompt or the
  first message of the conversation, then ask for the migration.

!!! warning "Review what the assistant writes"
    The skill is a help, not a supported tool: its output is a **draft to verify**. Read the file it writes, run the
    [check](#step-4-check-the-file) and every item of its manual test checklist, and [report](#reporting-issues) what
    does not behave like the classic UI. No support is given for problems of the assistant itself.

---

## Reporting issues

A good report is the most valuable thing you can produce when a migration does not behave like the classic UI.
Include:

- **The process** — name and `obuiapp_process_id`.
- **The function** involved (`onLoad`, `onProcess`, a parameter's `onChange`, a grid function, a manual handler)
  and the module file that defines it.
- **Steps to reproduce** — exactly what you did in the dialog.
- **Expected vs actual** — what the classic UI does vs what the new UI does.
- **Any error text** shown in the dialog or the browser console (especially `"<api> is not implemented yet"`,
  which names the missing capability), and, if you ran the [check](#step-4-check-the-file), the `inventory`
  lines of the APIs you use.
- **The migrated code** of that function.

---
This work is licensed under :material-creative-commons: :fontawesome-brands-creative-commons-by: :fontawesome-brands-creative-commons-sa: [ CC BY-SA 2.5 ES](https://creativecommons.org/licenses/by-sa/2.5/es/){target="_blank"} by [Futit Services S.L](https://etendo.software){target="_blank"}.
