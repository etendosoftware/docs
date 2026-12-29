---
title: Cómo abrir registros desde los mensajes en la nueva interfaz
tags:
  - Cómo hacerlo
  - New UI
  - Definición de proceso
  - Mensajes
  - Enlaces

status: new
---

# Cómo abrir registros desde los mensajes en la nueva interfaz { #how-to-open-records-from-messages-in-the-new-ui }

## Descripción general { #overview }

Cuando termina un proceso, su mensaje puede llevar al usuario a los registros que creó o al que tiene un problema. Esta
guía explica cómo funcionan esos mensajes en la nueva interfaz, qué cambiar en un módulo que ya los usa en la interfaz
clásica y cómo escribirlos en un proceso nuevo.

## Qué cambia respecto de la interfaz clásica { #what-changes-from-the-classic-ui }

| En su módulo | En la nueva interfaz |
| ------------ | -------------------- |
| Enlaces que abren un registro con `OB.Utilities.openDirectTab` | Funcionan sin cambios |
| La acción de respuesta `openDirectTab` de un proceso | Funciona sin cambios |
| Enlaces a una página web o a un correo (`https://…`, `mailto:…`) | Funcionan sin cambios, en otra pestaña del navegador |
| Enlaces cuyo `onclick` ejecuta cualquier otro código | El enlace se elimina y su texto queda. Use un [botón](#run-your-own-code-from-a-message) |

La interfaz clásica inserta el HTML del mensaje en la página y el navegador ejecuta su código. La nueva interfaz nunca lo
ejecuta: reconoce los enlaces a registros y los abre ella misma. Un mensaje puede incluir datos escritos por usuarios, como
el nombre de un tercero, por lo que ejecutar su código no sería seguro.

## Elegir cómo abrir el registro { #choose-how-to-open-the-record }

| Necesita que | Use |
| ------------ | --- |
| El usuario decida si abre el registro | [Un enlace en el mensaje](#add-a-link-to-the-message) |
| El registro, o una lista de registros, se abra al terminar el proceso | [La acción de respuesta `openDirectTab`](#open-a-record-when-the-process-ends) |
| El usuario ejecute código de su módulo | [Un botón en el mensaje](#run-your-own-code-from-a-message) |

Las dos primeras se escriben una sola vez, en Java, y funcionan en las dos interfaces.

## Agregar un enlace al mensaje { #add-a-link-to-the-message }

Escriba el enlace en el texto del mensaje, con el ID de la solapa y el ID del registro. Un mensaje puede tener varios
enlaces.

``` java title="En el handler Java"
String link = String.format(
    "<a href='#' onclick='OB.Utilities.openDirectTab(\"%s\", \"%s\"); return false;'>%s</a>",
    INVOICE_TAB_ID, invoice.getId(), invoice.getDocumentNo());

return getResponseBuilder()
    .showMsgInProcessView(MessageType.SUCCESS, "Invoice created: " + link)
    .build();
```

El enlace también puede ser parte de un mensaje del Diccionario de la Aplicación, lo que permite traducirlo. Lea el mensaje
con `false` como segundo argumento, para que no se escapen sus comillas:

``` html title="Texto del mensaje ACME_InvoiceCreated"
Invoice created: <a href="#" onclick="OB.Utilities.openDirectTab('263', '%s')">%s</a>
```

``` java title="En el handler Java"
String text = String.format(OBMessageUtils.messageBD("ACME_InvoiceCreated", false),
    invoice.getId(), invoice.getDocumentNo());
```

La llamada también puede estar en una dirección `javascript:` (`href="javascript:OB.Utilities.openDirectTab(…)"`) o en el
`onclick` de otra etiqueta, como un `span` o un `li`: el contenido de la etiqueta pasa a ser el enlace.

`openDirectTab` acepta más argumentos: `openDirectTab(tabId, recordId, command, position, criteria, direct)`.

| Para abrir | Escriba |
| ---------- | ------- |
| Una ventana en su grilla | `openDirectTab("186")` |
| Un registro nuevo | `openDirectTab("220", null, "NEW")` |
| Una grilla con un filtro | `openDirectTab("186", null, "DEFAULT", null, {"fieldName": "documentNo", "operator": "iContains", "value": "500"})` |

Con `onclick='…'`, use comillas dobles dentro de la llamada, como en estos ejemplos. En la nueva interfaz, `position` no
tiene efecto.

## Abrir un registro al terminar el proceso { #open-a-record-when-the-process-ends }

Devuelva la acción de respuesta `openDirectTab`. La ventana se abre sin un clic:

``` java
return getResponseBuilder()
    .showMsgInProcessView(MessageType.SUCCESS, "Order created")
    .openDirectTab(ORDER_TAB_ID, order.getId(), true)
    .build();
```

Para mostrar varios registros, abra la grilla con un filtro en lugar de un registro:

``` java
String criteria = "{operator: 'or', criteria: ["
    + "{fieldName: 'documentNo', operator: 'iEquals', value: '50012'},"
    + "{fieldName: 'documentNo', operator: 'iEquals', value: '50013'}]}";

return getResponseBuilder()
    .openDirectTab(ORDER_TAB_ID, null, Command.DEFAULT, new JSONObject(criteria).toString(), true)
    .build();
```

Una acción `showMsgInView` después de `openDirectTab` muestra su mensaje en la ventana que se abre.

!!! info
    Las acciones de respuesta se explican en
    [Devolver varias acciones](../../etendo-classic/how-to-guides/how-to-create-a-standard-process-definition.md#returning-several-actions).

## Ejecutar código propio desde un mensaje { #run-your-own-code-from-a-message }

Use un botón en lugar de un enlace. Los botones van en el último argumento de `setMessage`, en el archivo JavaScript del
módulo para la nueva interfaz, cada uno con su texto y su función:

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

Para crear ese archivo, vea
[Cómo migrar el JavaScript de procesos a la nueva interfaz](how-to-migrate-classic-javascript-code.md).

## Qué ve el usuario { #what-the-user-sees }

- **La notificación con un enlace queda en pantalla** hasta que el usuario la cierra, también después de abrir un
  registro. Si tiene varios enlaces, el usuario puede abrirlos de a uno.
- **Si el proceso falla, su mensaje se muestra dentro del diálogo del proceso,** que se cierra cuando el usuario abre un
  registro.
- **Si la ventana ya está abierta, se reutiliza su pestaña**, como en la interfaz clásica. Con la preferencia
  `AllowMultiTab` en `Y`, cada registro se abre en una pestaña nueva.
- **Si el registro no existe, o el rol no tiene acceso a la ventana,** no se abre nada y un aviso indica el motivo.
- **El filtro de un enlace o de una acción no se escribe en las cajas de las columnas.** Un mensaje sobre la grilla indica
  que está filtrada, y el botón del embudo quita el filtro.

---
This work is licensed under :material-creative-commons: :fontawesome-brands-creative-commons-by: :fontawesome-brands-creative-commons-sa: [ CC BY-SA 2.5 ES](https://creativecommons.org/licenses/by-sa/2.5/es/){target="_blank"} by [Futit Services S.L](https://etendo.software){target="_blank"}.
