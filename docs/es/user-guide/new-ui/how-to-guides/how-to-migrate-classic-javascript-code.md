---
tags:
  - Cómo hacerlo
  - New UI
  - Migración de JavaScript
  - Definición de proceso
  - Diccionario de la Aplicación

status: new
---

# Cómo migrar el JavaScript de procesos Classic a la nueva UI { #how-to-migrate-classic-process-javascript-to-the-new-ui }

## Descripción general { #overview }

En **Etendo Classic**, un *Proceso definido* (un proceso configurado en el Diccionario de la Aplicación, con o
sin parámetros) puede llevar JavaScript escrito a mano que personaliza su diálogo: pre-rellenar campos
cuando se abre, validar y transformar la entrada a medida que el usuario escribe, condicionar la ejecución a una
confirmación, mostrar banners dentro del diálogo, lanzar procesos anidados o post-procesar la respuesta
del servidor. En Classic este JavaScript está en la carpeta `web/<paquete java>/js/` del módulo y se ejecuta dentro
del entorno de ejecución de SmartClient.

La **nueva Workspace UI** reproduce ese comportamiento **sin SmartClient**. Ejecuta el JavaScript contra un
contexto controlado que emula las APIs de Classic que los scripts esperan (`view`, `form`, `item`, `grid`, `OB`,
los diálogos) y lo vincula a los procesos mediante **los mismos nombres de función** que el Diccionario de la
Aplicación ya guarda para Classic.

Esta guía explica **cómo migrar el JavaScript de sus propios Procesos definidos** para que mantengan su
comportamiento en la nueva UI. Hasta que se migre, el JavaScript de Classic de un proceso **no** se ejecuta en la
nueva UI.

!!! info "Alcance y responsabilidades"
    Esta guía está dirigida a desarrolladores que migran el JavaScript de Classic de sus propios módulos. El
    trabajo es autogestionado:

    1. Escribir el archivo de la nueva UI de su módulo **siguiendo esta guía** (a mano, o con el
       [skill de migración](#migrating-with-an-ai-assistant) en su asistente de IA).
    2. Revisarlo con las [herramientas de migración](#step-4-check-the-file).
    3. **Validar el resultado manualmente** en el diálogo en ejecución.
    4. Si algo no funciona, **notificar el problema** — describir exactamente qué falla y dónde.

---

## Antecedentes: los cinco puntos de enganche de Classic { #background-the-five-classic-hook-points }

Un Proceso definido de Classic puede asociar comportamiento en hasta cinco puntos. Cada uno es una función cuyo
**nombre** se guarda en el Diccionario de la Aplicación:

| # | Hook | Se dispara cuando | Campo de Classic (Diccionario de la Aplicación) |
| - | ---- | ----------------- | ----------------------------------------------- |
| 1 | `onLoad` | Se abre el diálogo del proceso | Proceso › **On Load Function** |
| 2 | `onProcess` | El usuario pulsa el botón de ejecutar / OK | Proceso › **Client Side Validation** |
| 3 | `onRefresh` | El diálogo necesita volver a obtener sus datos (p. ej. después de que se cierra un proceso anidado) | Proceso › **On Refresh Function** |
| 4 | `onChange` | Cambia el valor de un parámetro | Parámetro › **On Change Function** |
| 5 | `onGridLoad` | Un parámetro de grilla insertada termina de cargar las filas | Parámetro › **On Grid Load Function** |

Un parámetro de grilla también puede nombrar una **función de selección** (en la solapa de su referencia de
ventana), y un **validador** y una **función de cambio** para cada columna. Un proceso **manual** (patrón de UI
*Manual*) nombra un **Handler** de JavaScript al que el botón llama en lugar de abrir un diálogo.

Más allá de estos puntos de entrada, un archivo de Classic es un único *módulo* de JavaScript: los puntos de
entrada llaman a funciones auxiliares, constantes y estado declarados en el mismo archivo.

El **objetivo de la migración es la paridad de comportamiento**: un proceso migrado debe comportarse igual que su
equivalente de Classic.

---

## Dónde va el código migrado { #where-the-migrated-code-goes }

El código migrado puede estar en dos lugares. Use el archivo de módulo:

| | **Archivo de módulo** (recomendado) | **Campos de metadatos** (alternativa) |
| - | ----------------------------------- | ------------------------------------- |
| Dónde | `web/<paquete java>/newui/*.js` en su módulo, junto a la carpeta `js/` de Classic | Siete columnas `EM_ETMETA_*` del proceso y de sus parámetros |
| Se vincula por | los nombres de función de Classic del Diccionario de la Aplicación | el propio campo |
| Código | sus funciones de Classic, con sus nombres, argumentos y `this` de Classic | una función flecha por campo, con los argumentos de la nueva UI |
| Se distribuye | con el módulo, como cualquier recurso web | como datos del Diccionario de la Aplicación de un módulo |
| Cubre | los cinco hooks, las funciones de selección / validador / cambio de columna de las grillas y los handlers de procesos manuales | los cinco hooks y un ámbito de módulo compartido |

**Precedencia.** Para cada hook, la nueva UI usa su campo `EM_ETMETA_*` cuando tiene código; si no, la función del
archivo de módulo con el nombre de Classic del hook. Por eso los campos también sirven para **sobrescribir**: poner
código en un campo reemplaza la función del archivo de módulo para ese hook, sin publicar el módulo.

Un proceso cuya función de Classic no define ningún archivo de módulo sigue funcionando como hoy: por ejemplo, un
`onProcess` sin función en la nueva UI sigue ejecutando la clase Java del proceso.

!!! info "Disponibilidad"
    Los archivos de módulo y las convenciones de llamada de Classic están disponibles desde **Etendo 27**, la
    primera versión de la nueva UI. Actualice el core, la nueva UI y sus módulos juntos.

---

## Migrar a un archivo de módulo { #migrating-to-a-module-file }

### Paso 1 — Crear la carpeta y su manifiesto { #step-1-create-the-folder-and-its-manifest }

Cree `web/<paquete java de su módulo>/newui/` en su módulo, junto a la carpeta `js/` de Classic, con un
`manifest.json` que liste los archivos en orden de carga:

```text
modules/com.acme.sales/web/com.acme.sales/
  js/acme-invoice.js            ← Classic (sin cambios)
  newui/
    manifest.json
    acme-invoice.js             ← nueva UI
```

```json
{ "apiVersion": 1, "files": ["acme-invoice.js"] }
```

- Solo se aceptan nombres de archivo `.js` simples (sin carpetas ni `..`).
- Un módulo cuyos procesos muestran un popup propio también lista sus hojas de estilo:
  `"styles": ["acme-scanner.css"]` (consulte [Popups propios: componentes de módulo](#popups-of-your-own-module-components)).
- Classic nunca carga `newui/`, y la nueva UI nunca carga `js/`.
- Los archivos de un módulo se ejecutan después de los de los módulos de los que depende, así que un módulo puede
  redefinir una función de un módulo del que depende, como en Classic.

### Paso 2 — Adaptar las funciones, manteniendo sus nombres de Classic { #step-2-copy-the-functions-with-their-classic-names }

Escriba en el archivo de la nueva UI las funciones que nombra el Diccionario de la Aplicación, y las funciones
auxiliares y constantes que usan. **Mantenga sus nombres, sus argumentos y su uso de `this`**: la nueva UI las
llama como lo hace Classic (consulte [Convenciones de llamada](#calling-conventions)). El objetivo es el mismo
comportamiento, no el mismo texto: conserve el código de Classic donde la nueva UI lo admite y reescriba el resto
para que tenga el mismo efecto en el diálogo.

El archivo de Classic queda como está, porque Classic lo sigue cargando: cada personalización termina con **dos
archivos**, `js/` para Classic y `newui/` para la nueva UI, y un cambio posterior de comportamiento se hace en los
dos.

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

Las funciones y constantes de un archivo se ven entre sí, como en Classic. Pero cada archivo se ejecuta por
separado: cuando dos archivos de su módulo necesitan la misma función auxiliar, defínala en el espacio de nombres
de su módulo (`OB.ACME.Utils.format = …`) en un archivo que esté antes en el manifiesto, y llámela a través de ese
espacio de nombres.

### Paso 3 — Quitar el código de SmartClient { #step-3-remove-the-smartclient-code }

La nueva UI no ejecuta SmartClient. Tres tipos de código de Classic necesitan un cambio:

1. **Clases, popups y formularios de SmartClient** (`isc.ClassFactory.defineClass`, `isc.OBPopup`,
   `isc.DynamicForm`, `isc.OBGrid`, …) no se pueden ejecutar. Un archivo que los define en su nivel superior **no
   carga**, y todos los procesos del archivo quedan sin sus funciones (la nueva UI le indica al administrador qué
   archivo falló). Manténgalos solo en el archivo de Classic y use los equivalentes de la nueva UI:
   `openDynamicForm({ title, fields })` para un formulario de campos simples en un popup,
   `grid.setRowActions(...)` para botones en una fila de la grilla y un
   [componente de módulo](#popups-of-your-own-module-components) para un popup con diseño o comportamiento propios.
2. **Los miembros de `isc`** que ofrece la nueva UI son `isc.confirm`, `isc.ask`, `isc.warn`, `isc.say`,
   `isc.OBMessageBar`, `isc.isA`, `isc.addProperties`, `isc.clone`, `isc.shallowClone`, `isc.showPrompt` e
   `isc.clearPrompt`. Cualquier otro miembro es `undefined`.
3. **Métodos de SmartClient en arreglos y textos.** SmartClient agrega métodos a todos los arreglos y textos, y el
   código de Classic los usa sin notarlo. En la nueva UI lanzan un error — o, peor, `find` y `findIndex` existen
   de forma nativa con otro significado y devuelven `undefined` sin error. Reemplácelos por los nativos:

| SmartClient | JavaScript nativo |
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

Dos reglas más:

- **Sin estado entre aperturas.** La nueva UI vuelve a ejecutar el archivo cada vez que se abre un diálogo de
  proceso, sobre un `OB` nuevo. Una caché o un contador guardado en `OB.<Módulo>` empieza vacío cada vez, y un
  diálogo nunca afecta a otro. El código del nivel superior del archivo solo debería definir funciones y
  constantes.
- **Los mensajes son texto plano, con enlaces como acciones.** La barra de mensajes conserva solo las etiquetas de
  formato y descarta los `onclick` en línea: los enlaces van en las `actions` del mensaje.

### Paso 4 — Revisar el archivo { #step-4-check-the-file }

El repositorio de la nueva UI
([`com.etendorx.workspace-ui`](https://github.com/etendosoftware/com.etendorx.workspace-ui){target="_blank"})
incluye las herramientas de migración. Clónelo junto a su instalación de Etendo, ejecute `pnpm install` y, desde
su raíz:

```bash
# Métodos de SmartClient y miembros de isc que todavía usan los archivos newui de un módulo, con su reemplazo
node scripts/ui-extensions/migrate.cjs lint --erp <raíz de etendo> --module <paquete java>

# Las mismas reglas como entradas "no-restricted-syntax" de ESLint, para el .eslintrc.json de su módulo
node scripts/ui-extensions/migrate.cjs lint --erp <raíz de etendo> --print-eslint

# API de scripts de Classic que usa el JavaScript de sus módulos y que la nueva UI aún no ofrece, de más a menos usada
node scripts/ui-extensions/migrate.cjs inventory --erp <raíz de etendo>
node scripts/ui-extensions/migrate.cjs inventory --erp <raíz de etendo> --web <contexto desplegado>/web   # también módulos JAR
```

- `lint` no informa `.add(`, porque `BigDecimal` también lo tiene: revise esas llamadas a mano.
- Una API que lista el `inventory` todavía no se ofrece: usarla lanza `"<api> is not implemented yet"`. Es una
  carencia que hay que [notificar](#reporting-issues), no algo que resolver por su cuenta.
- Para aplicar las mismas reglas en su editor y en su CI, agregue al `.eslintrc.json` de su módulo una entrada en
  `overrides` para `"**/web/*/newui/*.js"` con las reglas `no-restricted-syntax` impresas (`etendo_core` tiene la
  misma entrada).

### Paso 5 — Desplegar y validar { #step-5-deploy-and-validate }

Ejecute `./gradlew smartbuild` y **recargue la página de la nueva UI**: los archivos se toman en la siguiente
recarga, sin recompilar la nueva UI ni reiniciar Tomcat. Luego abra cada proceso en la nueva UI y compárelo con
Classic: el diálogo abre con los mismos valores, cada cambio reacciona igual, las grillas cargan y validan igual, y
la ejecución da el mismo resultado.

En las herramientas de desarrollo del navegador los archivos aparecen como `newui/<paquete java>/<archivo>`, así
que puede poner puntos de interrupción en ellos. Un archivo que no carga, o una función que lanza un error, se
informa en el diálogo con el módulo y el archivo.

### Paso 6 — Notificar problemas { #step-6-report-problems }

Si algo se comporta distinto que en Classic, o ve `"<api> is not implemented yet"`,
[notifíquelo](#reporting-issues). No modifique la nueva UI en su entorno.

**Regla de mantenimiento.** A partir de entonces, todo cambio al JavaScript de Classic de un proceso se publica con
el mismo cambio en su archivo de la nueva UI, en el mismo módulo.

---

## Convenciones de llamada { #calling-conventions }

La nueva UI llama a cada función **como lo hace Classic**, según cómo se vincula la función:

| Hook | Cómo llama la nueva UI a una función vinculada por su nombre de Classic |
| ---- | ----------------------------------------------------------------------- |
| `onLoad` | `fn(view)`, con `this = view`. La metadata del proceso es `view.processDefinition` |
| `onProcess` | `fn(view, actionHandlerCall, clientSideValidationFail, additionalInfo)`, con `this = view` |
| `onRefresh` | `fn(view)`, con `this = view` |
| `onChange` (parámetro) | `fn(item, view, form, grid)` |
| `onGridLoad` | `fn(grid)`, con `this = grid`; la vista es `grid.view` |
| Función de selección de la grilla | `fn(grid, record, state)`, en cada fila seleccionada o deseleccionada |
| Validador de columna de la grilla | `fn(item, validator, value, record)`, al editar; `false` rechaza el valor |
| Función de cambio de columna de la grilla | `fn(item, view, form, grid)`, después de editar |
| Handler de proceso manual | `handler(params, standardWindow)`, con `this = params` |

**`onProcess`.** Como en Classic, la función decide llamando a una de sus dos funciones, en el momento o más tarde
(después de un `confirm`, o en un callback del servidor):

- `actionHandlerCall()` ejecuta el proceso como lo haría la ejecución estándar (con el valor del botón pulsado), y
  el diálogo muestra su resultado;
- `clientSideValidationFail()` detiene: no se ejecuta nada, no se agrega ningún mensaje (muestre el suyo, si
  corresponde) y el diálogo queda abierto.

Una función que no llama a ninguna de las dos deja la ejecución pendiente, como en Classic.

**Procesos manuales.** El handler se ejecuta sin diálogo de parámetros. `params` tiene `processId`, `windowId`,
`windowTitle`, `uiPattern`, `actionHandler`, `button.closeProcessPopup()` (recarga la solapa) y
`button.contextView` / `processOwnerView` (la solapa desde la que se lanzó, con `tabId`, `getContextInfo()`,
`viewGrid.getSelectedRecords()`, `viewGrid.refreshGrid()`, `refresh()`, `parentView.refresh()` y
`messageBar.setMessage(...)`, que se muestra como una notificación de la ventana). `standardWindow` tiene
`openProcess(...)`, `view`, `activeView`, `getProcessOwnerView(processId)`, `getView(tabId)` y `refresh()`. Un
handler `async` se espera: un handler que responde más tarde (después de un `confirm`, en un callback del servidor)
**devuelve una promesa que se resuelve cuando termina**, para que sus mensajes lleguen a la ventana.

**Varias funciones de cambio para un parámetro.** `OB.OnChangeRegistry.register(processId, '<nombre de columna>',
fn, id)` agrega funciones de cambio a un parámetro de un proceso, además de la que nombra el Diccionario de la
Aplicación, como en Classic: se ejecutan en orden ascendente de `fn.sort` (100 si no se indica), la función del
diccionario participa como `'default'` con sort 50, y una que devuelve `false` detiene el resto. Regístrelas desde
el archivo de módulo.

**Funciones escritas con los argumentos de la nueva UI.** Una función marcada como
`OB.NewUI.newUiSignature(fn)` recibe los argumentos de los [campos de metadatos](#the-metadata-fields-where-the-migrated-code-goes)
(`(process, view)` para `onLoad` y `onProcess`, `(grid, view, parameters)` para `onGridLoad`) aunque se vincule por
su nombre de Classic. No la necesita para código que viene de un archivo de Classic. Un hook **sin nombre de
Classic** se puede definir por identificador, con los argumentos de la nueva UI:
`OB.NewUI.processes['<id del proceso>'].onLoad = (process, view) => { … }` u
`OB.NewUI.parameters['<id del parámetro>'].onGridLoad = (grid, view) => { … }`.

---

## Popups propios: componentes de módulo { #popups-of-your-own-module-components }

Cuando un proceso de Classic abre un popup propio (una subclase de `isc.OBPopup` con un escáner, un selector, una
grilla a medida), la versión para la nueva UI es un **componente de módulo**: un componente de función de React
escrito en la carpeta `newui/` de su módulo, como el popup de Classic está escrito en su carpeta `js/`. La nueva UI no
necesita ningún cambio.

```javascript
OB.ACME = OB.ACME || {};
OB.ACME.LABELS = {
  en: { title: 'Scan products', done: 'Done', cancel: 'Cancel' },
  es: { title: 'Escanear productos', done: 'Listo', cancel: 'Cancelar' }
};

// El componente. props.kit es la API de la nueva UI para componentes.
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

// El handler de Classic del proceso manual lo abre y espera el resultado.
OB.ACME.Process = OB.ACME.Process || {};
OB.ACME.Process.scan = async function (params, view) {
  const record = params.button.contextView.viewGrid.getSelectedRecords()[0];
  const result = await openComponent('ACME_Scanner', { recordId: record.id });
  if (result && result.code) {
    params.button.contextView.refresh();
  }
};
```

- **`html`** escribe JSX como una cadena de plantilla, sin compilación: `<${ui.Button} onClick=${go}>OK</${ui.Button}>`.
  Use los nombres de atributo de React (`className`, `htmlFor`) y ponga cada valor dentro de `${…}`.
- **`openComponent(nombre, props)`** muestra el componente en el diálogo del proceso y se resuelve con el valor que el
  componente pasa a `props.onClose(valor)`.
- **El kit** (`props.kit`) ofrece React y sus hooks, `html`, las piezas de la nueva UI (`ui.Button`, `ui.FormInput`,
  `ui.BarcodeInputRow`, `ui.ErrorAlert`, `ui.ConfirmDialog`, `ui.icons`…), `callAction`, `OB`, `labels(diccionario)`
  (textos según el idioma del usuario), `notify({ type, title, text, link })` (la notificación de la ventana) y
  `openTab(tabId, recordId)`.
- **Estilos.** La nueva UI compila solo las clases de estilo que usa su propio código. Su módulo entrega el CSS de sus
  componentes: genérelo con `scripts/ui-extensions/module-css.mjs` del repositorio de la nueva UI (compila las clases
  que usan sus archivos con el tema de la nueva UI), o escriba CSS simple con nombres de clase prefijados por su
  módulo, y liste los archivos en `"styles"` del manifiesto.
- **Ejemplos.** `org.openbravo.warehouse.pickinglist` (Pick & Validate), `org.openbravo.warehouse.packing` (Packing
  Process) y `com.etendoerp.etendorx` (selector del token de middleware) abren sus popups de esta forma.

---

## Qué puede hacer la nueva UI { #what-the-new-ui-can-do }

| Capacidad | Qué ofrece a los scripts migrados |
| --------- | --------------------------------- |
| **El objeto `view`** | Replica el `OBStandardView` de Classic. El contexto (`view.theForm`, `view.messageBar`, `view.getContextInfo()`, `view.parentWindow`, `view.sourceView`, `view.processDefinition`, …) siempre está disponible; los métodos de acción (`view.refresh()`, `view.openProcess(...)`, `view.fireOnPause(...)`, los botones del pie y su `action`, el botón OK), dentro de los hooks que los necesitan. |
| **`form` e `item`** | `form.getItem(name)`, `form.getValue(name)`, `form.getValues()` (por nombre de columna, como Classic), `form.getField(...)` / `getFields()`. Items: `getValue()` / `setValue(v)`, `getElementValue()`, `show()` / `hide()` / `isVisible()`, `setRequired(bool)` / `setDisabled(bool)`, `title` / `setTitle(text)`, `valueMap` / `setValueMap(map)` / `getValueMap()`, `setValueFromRecord({ id, _identifier })`, `setValueProgrammatically(v)`, `clearValue()`. `item.name` es el **nombre de columna**. Un item es el mismo objeto en todos los hooks del diálogo, así que una propiedad que le asigne se conserva. Los parámetros numéricos devuelven `number` reales. |
| **Grillas insertadas** | Selección (`getSelectedRecords`, `getSelectedRecord`, `selectedIds`, `selectRecord`, …), filas (`getRecord`, `grid.data` con `getLength()`, `get(i)`, `getRange(start, end)` — un rango que pasa las filas cargadas pide la página siguiente), valores de edición (`setEditValue`, `getEditValues`, `getEditedCell`), `refreshGrid()`, `setCriteria(...)`, `disable()` / `enable()`, `show()` / `hide()`, botones por fila (`setRowActions`) y `fireOnPause`. Una propiedad que asigne a una grilla se conserva entre sus usos. |
| **Llamadas al servidor** | `OB.RemoteCallManager.call(handler, data, params, callback)` con el callback de Classic, `OB.Datasource.create(...).fetchData(...)` y las funciones `callAction`, `callDatasource`, `callServlet`. |
| **Diálogos y aviso de espera** | `isc.confirm` / `ask` / `warn` / `say` con el callback de Classic (o como promesas); `isc.showPrompt(text)` / `isc.clearPrompt()` mientras se espera al servidor. |
| **Barra de mensajes del diálogo** | `view.messageBar.setMessage(type, title, text, actions?)` con `isc.OBMessageBar.TYPE_*` / `OB.MessageBar.TYPE_*`. |
| **Procesos anidados** | `view.openProcess(params)` abre otro diálogo de proceso encima; el `onRefresh` del padre se ejecuta cuando se cierra. |
| **El espacio de nombres `OB`** | `OB.I18N.getLabel`, `OB.PropertyStore`, `OB.Format`, `OB.Utilities.Number.JSToOBMasked`, `OB.Utilities.Action.set/execute/executeJSON`, `OB.Utilities.encodeXMLEscape`, `OB.Utilities.getLocationUrlWithoutFragment`, `OB.Application.contextUrl`, `OB.Constants`, `OB.User`, `OB.OnChangeRegistry`. |
| **Utilidades de `isc`** | `isc.isA.*`, `isc.addProperties`, `isc.clone`, `isc.shallowClone`. |
| **Aritmética decimal** | El `BigDecimal` de Classic (`add`, `subtract`, `multiply`, `divide`, `compareTo`, `setScale`, …). Nunca reescriba cálculos de importes con `Number` / `parseFloat`. |
| **Formularios en popup** | `openDynamicForm({ title, fields })` abre un formulario con campos de texto, casillas y listas y devuelve los valores, o `null` si se cancela. |
| **Popups propios** | `OB.NewUI.components.register(nombre, Componente)` y `openComponent(nombre, props)`: un componente de React escrito en su módulo, con las piezas de la nueva UI ([componentes de módulo](#popups-of-your-own-module-components)). |
| **Resultados propios de la nueva UI** | Un `onLoad` puede devolver un mapa de valores a asignar; un `onProcess` puede devolver `{ type: 'openUrl', url, … }` para abrir una página (`refreshOnClose: true` refresca la solapa de origen cuando se cierra esa ventana) o `{ type: 'directExecute' }`. |

Lo que la nueva UI no implementa lanza `"<api> is not implemented yet"` en lugar de fallar en silencio.

## Diferencias con Classic { #differences-with-classic }

| Aspecto | Classic | Nueva UI |
| ------- | ------- | -------- |
| Carga | los archivos del módulo se cargan una vez, sobre un único `OB` global | los archivos `newui/` se ejecutan en cada apertura de un diálogo, sobre el `OB` de ese diálogo |
| SmartClient | clases, popups, formularios, componentes de celda | no disponible (consulte el [Paso 3](#step-3-remove-the-smartclient-code)); los popups propios son [componentes de módulo](#popups-of-your-own-module-components) |
| Arreglos y textos | métodos de SmartClient en todos los arreglos y textos | solo métodos nativos |
| Mensajes | HTML con `onclick` en línea | solo etiquetas de formato; enlaces como acciones del mensaje |
| Cambio de un parámetro de texto | se dispara al salir del campo | se dispara mientras se escribe, tras una pausa breve |
| Personalizaciones de ventanas | cambios de campos, botones de la barra de herramientas y visualizaciones de ventanas | no las cubre esta guía: se aplica solo al JavaScript de los Procesos definidos |

---

## Los campos de metadatos (dónde va el código migrado) { #the-metadata-fields-where-the-migrated-code-goes }

La alternativa a un archivo de módulo: el código va en siete columnas `EM_ETMETA_*` del proceso y de sus
parámetros, escrito con los **argumentos de la nueva UI** (no los de Classic). Un campo con código tiene prioridad
sobre el archivo de módulo para su hook, así que los campos también sirven para sobrescribir o revertir un hook
sin publicar el módulo. No pueden contener las funciones de selección, validador y cambio de columna de las
grillas ni el handler de un proceso manual: esas solo se vinculan desde archivos de módulo.

!!! tip "Exportar los campos"
    Los valores de los campos son datos del Diccionario de la Aplicación: expórtelos con el módulo dueño del
    proceso (o una plantilla) para que lleguen a otros entornos.

### El contrato del modelo de ejecución de los campos { #the-execution-model-contract-of-the-fields }

Unas pocas reglas rigen cada campo. Un cuerpo que las incumpla no se ejecutará:

- **Cada hook es una expresión de arrow function simple.** El valor de un campo debe ser una única arrow
  function como `async (process, view) => { … }`. **No** debe estar envuelta en una IIFE (expresión de
  función invocada inmediatamente, p. ej. `(async () => { … })()`) y **no** debe ser un literal de objeto.
  Cualquier cosa que no evalúe a una función se rechaza en tiempo de compilación.
- **`onLoad` / `onProcess` / `onChange` / `onGridLoad` son arrow functions; el ámbito de módulo es
  diferente.** El campo de ámbito de módulo (`em_etmeta_payscript_logic`) es un *cuerpo de módulo* — una
  secuencia de declaraciones que termina en `return { … };` — no una arrow function. Consulte la
  descripción de su campo más abajo.
- **Las funciones auxiliares se resuelven por su nombre simple.** Todo lo devuelto por el campo de ámbito
  de módulo está disponible, por su nombre simple, dentro de los cinco hooks. Los globales como `OB`,
  `callAction`, `confirm`, `messageBar` y `BigDecimal` también se inyectan y pueden llamarse directamente.
- **`onChange` no se dispara durante el sembrado inicial.** Igual que en Classic, el `onChange` de un
  parámetro se ejecuta solo ante un cambio genuino del usuario, nunca mientras el diálogo siembra sus
  valores iniciales o por defecto. Coloque el cómputo de tiempo de carga en `em_etmeta_onload`, no en
  `em_etmeta_on_parameter_change`.

Siete columnas personalizadas contienen el código migrado. Cinco pertenecen al **proceso** (cuatro hooks
más una marca de renderizado), y dos a cada **parámetro**. Introduzca el JavaScript migrado en el
campo correspondiente a cada columna en la ventana **Process Definition** (y su solapa **Parameters**) en
el Diccionario de la Aplicación.

| Campo (columna) | Entidad | Hook | Forma del código |
| --------------- | ------- | ---- | ---------------- |
| `em_etmeta_onload` | Process | `onLoad` | `async (process, view) => { … }` |
| `em_etmeta_onprocess` | Process | `onProcess` | `async (process, view) => { … }` |
| `em_etmeta_on_refresh` | Process | `onRefresh` | `(view) => { … }` |
| `em_etmeta_payscript_logic` | Process | ámbito de módulo compartido | cuerpo de módulo que termina en `return { … };` |
| `em_etmeta_on_parameter_change` | Parameter | `onChange` | `(item, view, form, grid) => { … }` |
| `em_etmeta_on_grid_load` | Parameter | `onGridLoad` | `(grid, view, parameters) => { … }` |
| `em_etmeta_custom_component` | Process | ya no se utiliza (vea [componentes de módulo](#popups-of-your-own-module-components)) | booleano (Sí/No) |

!!! tip "Cualquier campo puede dejarse vacío"
    Un proceso rara vez usa los cinco hooks. Rellene solo los campos que correspondan a los hooks que el
    archivo de Classic realmente implementa; deje el resto vacíos. Un campo vacío significa "sin script
    para este hook".

A continuación se describe el propósito, la firma y un ejemplo sencillo para cada campo.

**1. `em_etmeta_onload` — `onLoad` del proceso**

- **Entidad:** Process · **Firma:** `async (process, view) => { … }`
- **Se dispara:** una vez, cuando se abre el diálogo, después de que los valores por defecto hayan sido
  sembrados y antes de que el formulario sea interactivo.
- **Propósito:** sembrar o calcular valores por defecto, ocultar o requerir campos, preseleccionar filas de
  grilla, condicionar la apertura a un `confirm`, o (con la marca de componente personalizado) devolver un
  esquema de UI.
- **Devuelve (opcional):** un mapa de pares `paramName: value` para sembrar campos; un retorno falsy es una
  operación sin efecto.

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

**2. `em_etmeta_onprocess` — `onProcess` del proceso**

- **Entidad:** Process · **Firma:** `async (process, view) => { … }`
- **Se dispara:** cuando el usuario pulsa el botón de ejecutar / OK.
- **Propósito:** validación del lado del cliente antes del envío, llamada al backend y post-procesamiento
  de la respuesta.
- **Regla clave:** llame a `view.executeProcess()` para ejecutar la clase Java propia del proceso (el
  equivalente del `actionHandlerCall()` de Classic). Para abortar con un error, devuelva
  `{ severity: 'error', text }`.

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

!!! note "Los procesos Pick&Execute / Window-Reference se comportan de forma diferente"
    Para un proceso cuyo patrón es Pick&Execute, o que tiene un parámetro de grilla Window-Reference, la
    plataforma envía la selección de la grilla por sí misma. En ese caso, `onProcess` se ejecuta como un
    **hook de validación previa al envío**: devuelva `{ severity: 'error', text }` para abortar, o
    `undefined` para dejar que el envío continúe — y **no** llame a `view.executeProcess()` (provocaría
    un doble envío).

**3. `em_etmeta_on_refresh` — `onRefresh` del proceso**

- **Entidad:** Process · **Firma:** `(view) => { … }`
- **Se dispara:** cuando el diálogo necesita volver a obtener sus datos — por ejemplo, cuando se cierra un
  proceso anidado, el `onRefresh` del padre se invoca automáticamente.
- **Propósito:** refrescar los datos de grilla/formulario después de un cambio externo.

```javascript
(view) => {
  // Re-pull the embedded grid after a nested process modified the data.
  view.theForm.getItem('order_invoice').canvas.viewGrid.invalidateCache();
};
```

<a id="4-em_etmeta_payscript_logic-shared-module-scope"></a>
**4. `em_etmeta_payscript_logic` — ámbito de módulo compartido**

- **Entidad:** Process · **Forma:** un **cuerpo de módulo** (declaraciones y funciones auxiliares) que
  termina con `return { … };` — **no** una arrow function.
- **Propósito:** contener todo lo que el archivo de Classic declaraba a nivel de módulo — funciones
  auxiliares compartidas, constantes y estado de closure — que los puntos de entrada referencian por su
  nombre simple. Se evalúa una vez por apertura del diálogo, y lo que devuelva queda disponible dentro de
  los cinco hooks.

```javascript
const PAID_FULLY = 'PPM';

function remaining(form) {
  const total = new BigDecimal(String(form.getItem('total').getValue()));
  const paid = new BigDecimal(String(form.getItem('actual_payment').getValue()));
  return total.subtract(paid);
}

return { PAID_FULLY, remaining };
```

!!! tip "Auto-registro con espacio de nombres"
    Si el archivo de Classic registra un espacio de nombres como `OB.APRM.AddPayment = { … }`, haga lo
    mismo dentro de este cuerpo de módulo; el shim `OB` tolera escrituras `OB.<Module>.<Process>`.

**5. `em_etmeta_on_parameter_change` — `onChange` del parámetro**

- **Entidad:** Parameter (uno por parámetro que tenga un onChange) · **Firma:**
  `(item, view, form, grid) => { … }` — `item` es el campo que cambió; `grid` es `null` para los
  parámetros escalares.
- **Se dispara:** cuando el usuario confirma el valor del parámetro (nunca durante el sembrado inicial).
- **Propósito:** reaccionar ante un cambio de valor — recalcular campos dependientes, alternar
  requerido/deshabilitado, refrescar un mapa de valores, mostrar un banner.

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

**6. `em_etmeta_on_grid_load` — `onGridLoad` del parámetro**

- **Entidad:** Parameter (el parámetro de grilla) · **Firma:** `(grid, view, parameters) => { … }`
- **Se dispara:** cada vez que la grilla insertada recibe un resultado de datasource entregado (incluido un
  resultado **vacío**, exactamente una vez).
- **Propósito:** post-procesar las filas cargadas (selección por defecto, componentes por fila, columnas
  derivadas), registrar hooks/validadores de edición por columna, o reaccionar ante una grilla vacía (p.
  ej. un banner informativo cuando ninguna fila coincide).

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

**7. `em_etmeta_custom_component` — ya no se utiliza**

- **Entidad:** Process · **Tipo:** booleano (Sí/No).
- La nueva UI ya no la lee. Un proceso cuyo diálogo no es una lista de parámetros muestra un
  [componente de módulo](#popups-of-your-own-module-components) escrito en su propio módulo, que el código del
  proceso abre con `openComponent`: no hace falta modificar la nueva UI ni la intervención del equipo de plataforma.
  Deje la marca en **No**.

---

## Migrar con un asistente de IA { #migrating-with-an-ai-assistant }

El **skill de migración** empaqueta esta guía como instrucciones para un asistente de IA: dado un archivo de
JavaScript de Classic de un Proceso definido, escribe el archivo de módulo de la nueva UI (el archivo `newui/` y el
`manifest.json`), reemplaza el código de SmartClient, señala lo que la nueva UI no ofrece y le entrega una lista de
pruebas manuales.

[:material-download: Descargar el skill de migración (.zip)](../../../assets/user-guide/newui/how-to-guides/migrate-classic-js-to-new-ui-skill.zip)

El zip contiene una carpeta, `migrate-classic-js-to-new-ui/`, con un archivo `SKILL.md`:

- **Claude Code:** copie la carpeta en `.claude/skills/` de su proyecto (o en `~/.claude/skills/` para todos los
  proyectos) y pida, por ejemplo, *"Migrate `modules/com.acme.sales/web/com.acme.sales/js/acme-invoice.js` to the
  New UI"*.
- **Cualquier otro asistente:** `SKILL.md` es Markdown plano. Cárguelo como instrucción del proyecto, como prompt
  personalizado o como primer mensaje de la conversación, y luego pida la migración.

!!! warning "Revise lo que escribe el asistente"
    El skill es una ayuda, no una herramienta con soporte: su resultado es un **borrador a verificar**. Lea el
    archivo que escribe, ejecute la [revisión](#step-4-check-the-file) y todos los puntos de su lista de pruebas
    manuales, y [notifique](#reporting-issues) lo que no se comporte como en Classic. No se da soporte a problemas
    del propio asistente.

---

## Notificar problemas { #reporting-issues }

Un buen informe es lo más valioso que puede producir cuando una migración no se comporta como en Classic. Incluya:

- **El proceso** — nombre y `obuiapp_process_id`.
- **La función** involucrada (`onLoad`, `onProcess`, el `onChange` de un parámetro, una función de grilla, un
  handler manual) y si está en un archivo de módulo o en un campo de metadatos.
- **Pasos para reproducirlo** — exactamente qué hizo en el diálogo.
- **Esperado frente a real** — qué hace Classic y qué hace la nueva UI.
- **Cualquier texto de error** mostrado en el diálogo o en la consola del navegador (especialmente
  `"<api> is not implemented yet"`, que nombra la capacidad que falta), y las líneas del `inventory` de las APIs
  que usa.
- **El código migrado** de esa función.

---
This work is licensed under :material-creative-commons: :fontawesome-brands-creative-commons-by: :fontawesome-brands-creative-commons-sa: [ CC BY-SA 2.5 ES](https://creativecommons.org/licenses/by-sa/2.5/es/){target="_blank"} by [Futit Services S.L](https://etendo.software){target="_blank"}.
