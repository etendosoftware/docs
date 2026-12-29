---
title: How to Open Records from Messages in the New UI
tags:
  - How to
  - New UI
  - Process Definition
  - Messages
  - Links

status: new
---

# How to Open Records from Messages in the New UI

## Overview

When a process ends, its message can take the user to the records it created or to the one that has a problem. This guide
explains how those messages work in the new UI, what to change in a module that already uses them in the classic UI, and
how to write them in a new process.

## What changes from the classic UI

| In your module | In the new UI |
| -------------- | ------------- |
| Links that open a record with `OB.Utilities.openDirectTab` | Work without changes |
| The `openDirectTab` response action of a process | Works without changes |
| Links to a web page or an email address (`https://…`, `mailto:…`) | Work without changes, in a new browser tab |
| Links whose `onclick` runs any other code | The link is removed and its text stays. Use a [button](#run-your-own-code-from-a-message) |

The classic UI inserts the HTML of the message in the page, and the browser runs its code. The new UI never runs it: it
recognizes the links to records and opens them itself. A message can include data written by users, such as the name of a
business partner, so running its code would not be safe.

## Choose how to open the record

| You need | Use |
| -------- | --- |
| The user decides whether to open the record | [A link in the message](#add-a-link-to-the-message) |
| The record, or a list of records, opens when the process ends | [The `openDirectTab` response action](#open-a-record-when-the-process-ends) |
| The user runs code of your module | [A button in the message](#run-your-own-code-from-a-message) |

The first two are written once, in Java, and work in both UIs.

## Add a link to the message

Write the link in the text of the message, with the ID of the tab and the ID of the record. A message can have several
links.

``` java title="In the Java handler"
String link = String.format(
    "<a href='#' onclick='OB.Utilities.openDirectTab(\"%s\", \"%s\"); return false;'>%s</a>",
    INVOICE_TAB_ID, invoice.getId(), invoice.getDocumentNo());

return getResponseBuilder()
    .showMsgInProcessView(MessageType.SUCCESS, "Invoice created: " + link)
    .build();
```

The link can also be part of a message of the Application Dictionary, which allows translating it. Read the message
with `false` as the second argument, so that its quotes are not escaped:

``` html title="Text of the message ACME_InvoiceCreated"
Invoice created: <a href="#" onclick="OB.Utilities.openDirectTab('263', '%s')">%s</a>
```

``` java title="In the Java handler"
String text = String.format(OBMessageUtils.messageBD("ACME_InvoiceCreated", false),
    invoice.getId(), invoice.getDocumentNo());
```

The call can also be in a `javascript:` address (`href="javascript:OB.Utilities.openDirectTab(…)"`) or in the `onclick` of
another tag, such as a `span` or a `li`: the content of the tag becomes the link.

`openDirectTab` accepts more arguments: `openDirectTab(tabId, recordId, command, position, criteria, direct)`.

| To open | Write |
| ------- | ----- |
| A window in its grid | `openDirectTab("186")` |
| A new record | `openDirectTab("220", null, "NEW")` |
| A grid with a filter | `openDirectTab("186", null, "DEFAULT", null, {"fieldName": "documentNo", "operator": "iContains", "value": "500"})` |

With `onclick='…'`, use double quotes inside the call, as in these examples. In the new UI, `position` has no effect.

## Open a record when the process ends

Return the `openDirectTab` response action. The window opens without a click:

``` java
return getResponseBuilder()
    .showMsgInProcessView(MessageType.SUCCESS, "Order created")
    .openDirectTab(ORDER_TAB_ID, order.getId(), true)
    .build();
```

To show several records, open the grid with a filter instead of one record:

``` java
String criteria = "{operator: 'or', criteria: ["
    + "{fieldName: 'documentNo', operator: 'iEquals', value: '50012'},"
    + "{fieldName: 'documentNo', operator: 'iEquals', value: '50013'}]}";

return getResponseBuilder()
    .openDirectTab(ORDER_TAB_ID, null, Command.DEFAULT, new JSONObject(criteria).toString(), true)
    .build();
```

A `showMsgInView` action after `openDirectTab` shows its message in the window that opens.

!!! info
    The response actions are explained in
    [Returning Several Actions](../../etendo-classic/how-to-guides/how-to-create-a-standard-process-definition.md#returning-several-actions).

## Run your own code from a message

Use a button instead of a link. The buttons go in the last argument of `setMessage`, in the new UI JavaScript file of the
module, each one with its text and its function:

``` javascript title="newui/acme-invoice.js"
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

To create that file, see
[How to Migrate Process JavaScript to the New UI](how-to-migrate-classic-javascript-code.md).

## What the user sees

- **The notification with a link stays on screen** until the user closes it, also after opening a record. With several
  links, the user can open them one by one.
- **If the process fails, its message is shown inside the process dialog,** which closes when the user opens a record.
- **If the window is already open, its tab is reused**, as in the classic UI. With the `AllowMultiTab` preference set to
  `Y`, each record opens in a new tab.
- **If the record does not exist, or the role has no access to the window,** nothing opens and a warning says why.
- **A filter from a link or an action is not written in the boxes of the columns.** A message above the grid says that it
  is filtered, and the funnel button removes the filter.

---
This work is licensed under :material-creative-commons: :fontawesome-brands-creative-commons-by: :fontawesome-brands-creative-commons-sa: [ CC BY-SA 2.5 ES](https://creativecommons.org/licenses/by-sa/2.5/es/){target="_blank"} by [Futit Services S.L](https://etendo.software){target="_blank"}.
