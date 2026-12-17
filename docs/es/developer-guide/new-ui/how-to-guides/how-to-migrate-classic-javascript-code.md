---
tags:
  - Cómo hacerlo
  - New UI
  - Migración de JavaScript
  - Definición de proceso
  - Diccionario de la Aplicación

status: new
---

# Cómo migrar el JavaScript de procesos de la interfaz clásica a la nueva interfaz { #how-to-migrate-process-javascript-from-the-classic-ui-to-the-new-ui }

## Descripción general { #overview }

En **Etendo Classic**, un *Proceso definido* (un proceso configurado en el Diccionario de la Aplicación, con o sin
parámetros) puede llevar JavaScript escrito a mano que personaliza su diálogo: pre-rellenar campos cuando se abre,
validar y transformar la entrada a medida que el usuario escribe, condicionar la ejecución a una confirmación, mostrar
banners dentro del diálogo, lanzar procesos anidados o post-procesar la respuesta del servidor. En la interfaz clásica
este JavaScript está en la carpeta `web/<paquete java>/js/` del módulo y se ejecuta dentro del entorno de ejecución de
SmartClient.

La **nueva interfaz** (Workspace UI) reproduce ese comportamiento **sin SmartClient**. Ejecuta el JavaScript contra un
contexto controlado que emula las APIs que los scripts esperan de la interfaz clásica (`view`, `form`, `item`, `grid`,
`OB`, los diálogos) y lo vincula a los procesos mediante **los mismos nombres de función** que el Diccionario de la
Aplicación ya guarda.

Esta guía explica **cómo migrar el JavaScript de sus propios Procesos definidos** para que mantengan su comportamiento
en la nueva interfaz, donde el JavaScript sin migrar **no** se ejecuta.

!!! info "Alcance y responsabilidades"
    Esta guía está dirigida a desarrolladores que migran el JavaScript de sus propios módulos. El trabajo es
    autogestionado:

    1. Escribir el archivo de la nueva interfaz de su módulo **siguiendo esta guía** (a mano, o con el
       [skill de migración](#migrating-with-an-ai-assistant) en su asistente de IA).
    2. Opcionalmente, [revisarlo](#step-4-check-the-file) antes de desplegarlo.
    3. **Validar el resultado manualmente** en el diálogo en ejecución.
    4. Si algo no funciona, **notificar el problema** — describir exactamente qué falla y dónde.

---

## Antecedentes: los cinco puntos de enganche de la interfaz clásica { #background-the-five-hook-points-of-the-classic-ui }

Un Proceso definido puede asociar comportamiento en hasta cinco puntos. Cada uno es una función cuyo **nombre** se
guarda en el Diccionario de la Aplicación:

| # | Hook | Se dispara cuando | Campo (Diccionario de la Aplicación) |
| - | ---- | ----------------- | ----------------------------------------------- |
| 1 | `onLoad` | Se abre el diálogo del proceso | Proceso › **On Load Function** |
| 2 | `onProcess` | El usuario pulsa el botón de ejecutar / OK | Proceso › **Client Side Validation** |
| 3 | `onRefresh` | El diálogo necesita volver a obtener sus datos (p. ej. después de que se cierra un proceso anidado) | Proceso › **On Refresh Function** |
| 4 | `onChange` | Cambia el valor de un parámetro | Parámetro › **On Change Function** |
| 5 | `onGridLoad` | Un parámetro de grilla insertada termina de cargar las filas | Parámetro › **On Grid Load Function** |

Un parámetro de grilla también puede nombrar una **función de selección** (en la solapa de su referencia de
ventana), y un **validador** y una **función de cambio** para cada columna. Un proceso **manual** (patrón de UI
*Manual*) nombra un **Handler** de JavaScript al que el botón llama en lugar de abrir un diálogo.

Más allá de estos puntos de entrada, cada archivo es un único *módulo* de JavaScript: los puntos de entrada llaman a
funciones auxiliares, constantes y estado declarados en el mismo archivo.

El **objetivo de la migración es la paridad de comportamiento**: un proceso migrado debe comportarse igual que en la
interfaz clásica.

---

## Cómo carga el JavaScript cada interfaz { #how-each-ui-loads-the-javascript }

Si conoce la interfaz clásica, estos son los dos cambios a tener presentes: un archivo se declara en un manifiesto en
lugar de en Java, y se ejecuta cada vez que se abre un diálogo en lugar de una sola vez.

```mermaid
%%{init: {'flowchart': {'rankSpacing': 20}}}%%
flowchart TB
  subgraph N["Nueva interfaz"]
    direction TB
    N0 --> N1 --> N2 --> N3 --> N4 --> N5
    N0["newui/*.js de cada módulo"]
    N1["manifest.json lista los archivos"]
    N2["El servidor los envía juntos, una vez por carga de página"]
    N3["Se abre un diálogo de proceso"]
    N4["Los archivos se ejecutan sobre un OB nuevo, solo de ese diálogo"]
    N5["El diálogo busca sus funciones por nombre"]
  end
  subgraph C["Interfaz clásica"]
    direction TB
    C0 --> C1 --> C2 --> C3 --> C4 --> C5
    C0["js/*.js de cada módulo"]
    C1["Un ComponentProvider (Java) registra cada archivo"]
    C2["El servidor los une en un solo archivo"]
    C3["Se ejecuta una vez, al cargar la aplicación"]
    C4["Un único OB para toda la sesión"]
    C5["Cada diálogo busca sus funciones por nombre"]
  end
```

| | Interfaz clásica | Nueva interfaz |
| - | ---------------- | -------------- |
| Declarar un archivo | `createStaticResource(...)` en el `ComponentProvider` del módulo | una entrada en `newui/manifest.json`, sin Java |
| Cuándo se ejecuta | una vez, al cargar la aplicación | cada vez que se abre un diálogo de proceso |
| Dónde quedan las funciones | en un `OB` compartido por toda la aplicación | en un `OB` de ese diálogo, que se descarta al cerrarlo |
| Cómo se encuentra una función | por el nombre guardado en el Diccionario de la Aplicación | por el mismo nombre |
| Orden entre módulos | por dependencia entre módulos | por dependencia entre módulos |

Por eso una variable guardada en `OB.<Módulo>` no se conserva de una apertura a la siguiente (consulte el
[Paso 3](#step-3-remove-the-smartclient-code)).

---

## Dónde va el código migrado { #where-the-migrated-code-goes }

El código migrado va en **archivos de su módulo**: `web/<paquete java>/newui/*.js`, junto a la carpeta `js/` de la
interfaz clásica. La nueva interfaz los vincula por los nombres de función que el Diccionario de la Aplicación ya
guarda, llama a sus funciones con los mismos argumentos y el mismo `this`, y los recibe con el módulo, como cualquier
otro recurso web. Cubren los cinco hooks, las funciones de selección, validador y cambio de columna de las grillas, y
los handlers de los procesos manuales.

No tiene que cambiar nada en el Diccionario de la Aplicación.

Un proceso cuyas funciones no están definidas en ningún archivo de módulo sigue funcionando como hoy: por ejemplo, un
`onProcess` sin función en la nueva interfaz sigue ejecutando la clase Java del proceso. La excepción es un proceso
*Manual*, que es solo su JavaScript: la nueva interfaz indica que todavía no se migró.

!!! info "Disponibilidad"
    Los archivos de módulo y las convenciones de llamada de la interfaz clásica están disponibles desde **Etendo 27**,
    la primera versión de la nueva interfaz. Actualice el core, la nueva interfaz y sus módulos juntos.

---

## Por dónde empezar: encontrar qué migrar { #where-to-start }

En una instalación con personalizaciones, empiece por listar los procesos que todavía hay que migrar. La herramienta de
revisión de la nueva interfaz lo hace por usted:

[:material-download: Descargar la herramienta de revisión (newui-check.cjs)](../../../assets/developer-guide/new-ui/how-to-guides/newui-check.cjs){ download="newui-check.cjs" }

Es un único archivo que solo necesita [Node.js](https://nodejs.org){target="_blank"} 18 o posterior. Lee los archivos
de su instalación de Etendo y no los modifica. Ejecútelo desde la carpeta donde lo guardó:

```bash
# Todos los procesos de la instalación que todavía hay que migrar
node newui-check.cjs pending --erp <raíz de etendo>

# Solo los de un módulo
node newui-check.cjs pending --erp <raíz de etendo> --module <paquete java>
```

Para cada proceso muestra las funciones que faltan en la nueva interfaz, el archivo de la interfaz clásica que tiene
cada una y qué habrá que cambiar. Los procesos se ordenan del más simple al más complejo:

| Grupo | Qué significa | Qué hacer |
| ----- | ------------- | --------- |
| `DIRECT` | No se encontró nada que necesite reescribirse | Copie las funciones y pruébelas |
| `REWRITE` | Usa métodos de SmartClient | Reemplácelos por los nativos ([Paso 3](#step-3-remove-the-smartclient-code)). En el caso de `isc.Canvas.imgHTML`, la imagen de carga de un aviso de espera, deje solo el texto |
| `COMPONENT` | Arma un popup o usa clases de SmartClient | Rehaga esa parte con un formulario o un [componente de módulo](#popups-of-your-own-module-components) |
| `REVIEW` | Usa miembros que la nueva interfaz no tiene en su lista | Revise cada uno: pueden ser datos de su propio código. Si es una API que falta, [notifíquela](#reporting-issues) |
| `NOT FOUND` | El diccionario nombra una función que ningún archivo define | Corrija el nombre o quítelo: tampoco funciona en la interfaz clásica |
| `WINDOWS` | Funciones de campos y solapas de ventanas | No las cubre esta guía |

Se recomienda migrar un proceso a la vez, empezando por uno `DIRECT`, y validarlo antes de pasar al siguiente.

!!! info "En qué se basa la lista"
    La herramienta lee el Diccionario de la Aplicación que exportan los módulos (`src-db/database/sourcedata`), no la
    base de datos. Si cambió un proceso en la base de datos, ejecute antes `./gradlew export.database`. Los grupos son
    una estimación para planificar el trabajo: no reemplazan la [validación](#step-5-deploy-and-validate).

---

## Migrar a un archivo de módulo { #migrating-to-a-module-file }

### Paso 1 — Crear la carpeta y su manifiesto { #step-1-create-the-folder-and-its-manifest }

Cree `web/<paquete java de su módulo>/newui/` en su módulo, junto a la carpeta `js/` de la interfaz clásica, con un
`manifest.json` que liste los archivos en orden de carga:

```text
modules/com.acme.sales/web/com.acme.sales/
  js/acme-invoice.js            ← interfaz clásica (sin cambios)
  newui/
    manifest.json
    acme-invoice.js             ← nueva interfaz
```

```json
{ "apiVersion": 1, "files": ["acme-invoice.js"] }
```

- Solo se aceptan nombres de archivo `.js` simples (sin carpetas ni `..`).
- Un módulo cuyos procesos muestran un popup propio también lista sus hojas de estilo:
  `"styles": ["acme-scanner.css"]` (consulte [Popups propios: componentes de módulo](#popups-of-your-own-module-components)).
- La interfaz clásica nunca carga `newui/`, y la nueva interfaz nunca carga `js/`.
- Los archivos de un módulo se ejecutan después de los de los módulos de los que depende, así que un módulo puede
  redefinir una función de un módulo del que depende, como en la interfaz clásica.

### Paso 2 — Adaptar las funciones, manteniendo sus nombres { #step-2-copy-the-functions-with-their-classic-names }

Escriba en el archivo de la nueva interfaz las funciones que nombra el Diccionario de la Aplicación, y las funciones
auxiliares y constantes que usan. **Mantenga sus nombres, sus argumentos y su uso de `this`**: la nueva interfaz las
llama como lo hace la interfaz clásica (consulte [Convenciones de llamada](#calling-conventions)). El objetivo es el
mismo comportamiento, no el mismo texto: conserve el código original donde la nueva interfaz lo admite y reescriba el
resto para que tenga el mismo efecto en el diálogo.

El archivo de `js/` no se modifica, porque la interfaz clásica lo sigue usando. Así, cada personalización queda en
**dos archivos**, uno en `js/` y otro en `newui/`, y todo cambio posterior de comportamiento se hace en ambos.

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

Las funciones y constantes de un archivo se ven entre sí, como en la interfaz clásica. Pero cada archivo se ejecuta
por separado: cuando dos archivos de su módulo necesitan la misma función auxiliar, defínala en el espacio de nombres
de su módulo (`OB.ACME.Utils.format = …`) en un archivo que esté antes en el manifiesto, y llámela a través de ese
espacio de nombres.

### Paso 3 — Quitar el código de SmartClient { #step-3-remove-the-smartclient-code }

La nueva interfaz no ejecuta SmartClient. Tres tipos de código necesitan un cambio:

1. **Clases, popups y formularios de SmartClient** (`isc.ClassFactory.defineClass`, `isc.OBPopup`, `isc.DynamicForm`,
   `isc.OBGrid`, …) no se pueden ejecutar. Un archivo que los define en su nivel superior **no carga**, y todos los
   procesos del archivo quedan sin sus funciones (la nueva interfaz le indica al administrador qué archivo falló).
   Manténgalos solo en el archivo de `js/` y use los equivalentes de la nueva interfaz:
   `openDynamicForm({ title, fields })` para un formulario de campos simples en un popup, `grid.setRowActions(...)`
   para botones en una fila de la grilla y un [componente de módulo](#popups-of-your-own-module-components) para un
   popup con diseño o comportamiento propios.
2. **Los miembros de `isc`** que ofrece la nueva interfaz son `isc.confirm`, `isc.ask`, `isc.warn`, `isc.say`,
   `isc.OBMessageBar`, `isc.isA`, `isc.addProperties`, `isc.clone`, `isc.shallowClone`, `isc.showPrompt`,
   `isc.clearPrompt`, `isc.OBRestDataSource.getDummyCriterion()` e `isc.OBTextItem.create(...)`. Cualquier otro
   miembro es `undefined`.
3. **Métodos de SmartClient en arreglos y textos.** SmartClient agrega métodos a todos los arreglos y textos, y es
   fácil usarlos sin notarlo. En la nueva interfaz lanzan un error — o, peor, `find` y `findIndex` existen de forma
   nativa con otro significado y devuelven `undefined` sin error. Reemplácelos por los nativos:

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

- **Sin estado entre aperturas.** La nueva interfaz vuelve a ejecutar el archivo cada vez que se abre un diálogo de
  proceso, sobre un `OB` nuevo. Una caché o un contador guardado en `OB.<Módulo>` empieza vacío cada vez, y un diálogo
  nunca afecta a otro. El código del nivel superior del archivo solo debería definir funciones y constantes.
- **Los mensajes solo interpretan enlaces a registros y enlaces externos.** En un mensaje, de un script o del servidor,
  la nueva interfaz conserva las etiquetas de formato, los enlaces externos (`https://…`, `mailto:…`) y los enlaces que
  abren un registro: `<a href="#" onclick="OB.Utilities.openDirectTab('<id de solapa>', '<id de registro>')">`. Cualquier
  otro `onclick` se elimina y su texto queda. Para ejecutar código propio, use un botón: vea
  [Enlaces y botones en los mensajes](#links-and-buttons-in-messages).

### Paso 4 — Revisar el archivo (opcional) { #step-4-check-the-file }

Este paso no es obligatorio, pero encuentra problemas antes de abrir el diálogo, incluido uno que no da ningún error en
el navegador: `find` y `findIndex` llamados a la manera de SmartClient.

Usa el mismo archivo que [Por dónde empezar](#where-to-start):

```bash
# Código de SmartClient que todavía usan los archivos newui de un módulo, con su reemplazo
node newui-check.cjs lint --erp <raíz de etendo> --module <paquete java>

# APIs que usa el JavaScript de sus módulos y que la nueva interfaz aún no ofrece, de más a menos usadas
node newui-check.cjs inventory --erp <raíz de etendo>
```

- `lint` no informa `.add(`, porque `BigDecimal` también lo tiene: revise esas llamadas a mano.
- Una API que lista el `inventory` todavía no se ofrece: usarla lanza `"<api> is not implemented yet"`. Es una
  carencia que hay que [notificar](#reporting-issues), no algo que resolver por su cuenta.
- La lista de APIs disponibles corresponde a una versión de la nueva interfaz: vuelva a descargar el archivo cuando
  actualice.
- Si su módulo usa ESLint, `node newui-check.cjs lint --erp <raíz de etendo> --print-eslint` imprime las mismas reglas
  para su `.eslintrc.json`, para aplicarlas en su editor y en su CI.

### Paso 5 — Desplegar y validar { #step-5-deploy-and-validate }

Ejecute `./gradlew smartbuild` y **recargue la página de la nueva interfaz**: los archivos se toman en la siguiente
recarga, sin recompilar la interfaz ni reiniciar Tomcat. Luego abra cada proceso y compárelo con la interfaz clásica:
el diálogo abre con los mismos valores, cada cambio reacciona igual, las grillas cargan y validan igual, y la
ejecución da el mismo resultado.

En las herramientas de desarrollo del navegador los archivos aparecen como `newui/<paquete java>/<archivo>`, así
que puede poner puntos de interrupción en ellos. Un archivo que no carga, o una función que lanza un error, se
informa en el diálogo con el módulo y el archivo.

### Paso 6 — Notificar problemas { #step-6-report-problems }

Si algo se comporta distinto que en la interfaz clásica, o ve `"<api> is not implemented yet"`,
[notifíquelo](#reporting-issues).

**Regla de mantenimiento.** A partir de entonces, todo cambio en el archivo de `js/` de un proceso se publica con el
mismo cambio en su archivo de `newui/`, en el mismo módulo.

---

## Convenciones de llamada { #calling-conventions }

La nueva interfaz llama a cada función **como lo hace la interfaz clásica**, según cómo se vincula la función:

| Hook | Cómo llama la nueva interfaz a una función vinculada por su nombre |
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

**`onProcess`.** La función decide llamando a una de sus dos funciones, en el momento o más tarde (después de un
`confirm`, o en un callback del servidor):

- `actionHandlerCall()` ejecuta el proceso como lo haría la ejecución estándar (con el valor del botón pulsado), y
  el diálogo muestra su resultado;
- `clientSideValidationFail()` detiene: no se ejecuta nada, no se agrega ningún mensaje (muestre el suyo, si
  corresponde) y el diálogo queda abierto.

Una función que no llama a ninguna de las dos deja la ejecución pendiente.

**Procesos manuales.** El handler se ejecuta sin diálogo de parámetros. `params` tiene `processId`, `windowId`,
`windowTitle`, `uiPattern`, `actionHandler`, `button.closeProcessPopup()` (recarga la solapa) y
`button.contextView` / `processOwnerView` (la solapa desde la que se lanzó, con `tabId`, `getContextInfo()`,
`viewGrid.getSelectedRecords()`, `viewGrid.refreshGrid()`, `refresh()`, `parentView.refresh()` y
`messageBar.setMessage(...)`, que se muestra como una notificación de la ventana). `standardWindow` tiene
`openProcess(...)`, `view`, `activeView`, `getProcessOwnerView(processId)`, `getView(tabId)` y `refresh()`. Un
handler `async` se espera: un handler que responde más tarde (después de un `confirm`, en un callback del servidor)
**devuelve una promesa que se resuelve cuando termina**, para que sus mensajes lleguen a la ventana.

**Varias funciones de cambio para un parámetro.**
`OB.OnChangeRegistry.register(processId, '<nombre de columna>', fn, id)` agrega funciones de cambio a un parámetro de
un proceso, además de la que nombra el Diccionario de la Aplicación, como en la interfaz clásica: se ejecutan en orden
ascendente de `fn.sort` (100 si no se indica), la función del diccionario participa como `'default'` con sort 50, y
una que devuelve `false` detiene el resto. Regístrelas desde el archivo de módulo.

**Funciones escritas con los argumentos de la nueva interfaz.** Una función marcada como `OB.NewUI.newUiSignature(fn)`
recibe los [argumentos de la nueva interfaz](#the-new-ui-arguments) aunque se vincule por su nombre. No necesita esa
marca para código adaptado de un archivo de `js/`. Un hook para el que el Diccionario de la Aplicación **no guarda
ningún nombre de función** se puede definir por identificador, también con esos argumentos:
`OB.NewUI.processes['<id del proceso>'].onLoad = (process, view) => { … }` u
`OB.NewUI.parameters['<id del parámetro>'].onGridLoad = (grid, view) => { … }`.

---

## Popups propios: componentes de módulo { #popups-of-your-own-module-components }

Cuando un proceso de la interfaz clásica abre un popup propio (una subclase de `isc.OBPopup` con un escáner, un
selector, una grilla a medida), la versión para la nueva interfaz es un **componente de módulo**: un componente de
función de React escrito en la carpeta `newui/` de su módulo. La nueva interfaz en sí no necesita ningún cambio.

```javascript
OB.ACME = OB.ACME || {};
OB.ACME.LABELS = {
  en: { title: 'Scan products', done: 'Done', cancel: 'Cancel' },
  es: { title: 'Escanear productos', done: 'Listo', cancel: 'Cancelar' }
};

// El componente. props.kit es la API de la nueva interfaz para componentes.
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

// El handler del proceso manual lo abre y espera el resultado.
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
/* newui/acme-scanner.css, declarado en el manifiesto: "styles": ["acme-scanner.css"] */
.acme-overlay { position: fixed; inset: 0; z-index: 50; display: flex; align-items: center; justify-content: center; background: rgba(0, 0, 0, 0.5); }
.acme-card { display: flex; flex-direction: column; gap: 1rem; width: 28rem; max-width: 100%; padding: 1rem; border-radius: 0.5rem; background: #fff; }
.acme-title { font-size: 1.125rem; font-weight: 700; }
.acme-actions { display: flex; justify-content: flex-end; gap: 0.75rem; }
```

- **`html`** escribe JSX como una cadena de plantilla, sin compilación: `<${ui.Button} onClick=${go}>OK</${ui.Button}>`.
  Use los nombres de atributo de React (`className`, `htmlFor`) y ponga cada valor dentro de `${…}`.
- **`openComponent(nombre, props)`** muestra el componente en el diálogo del proceso y se resuelve con el valor que el
  componente pasa a `props.onClose(valor)`.
- **El kit** (`props.kit`) ofrece React y sus hooks, `html`, las piezas de la nueva interfaz (`ui.Button`,
  `ui.FormInput`, `ui.BarcodeInputRow`, `ui.ErrorAlert`, `ui.ConfirmDialog`, `ui.icons`…), `callAction`, `OB`,
  `labels(diccionario)` (textos según el idioma del usuario), `notify({ type, title, text, link })` (la notificación
  de la ventana) y `openTab(tabId, recordId)`.
- **Estilos.** Arme el popup con las piezas del kit, que ya tienen el aspecto de la nueva interfaz, y escriba CSS simple
  para su disposición, como en el ejemplo. Liste el archivo en `"styles"` del manifiesto y empiece cada nombre de clase
  con el prefijo de su módulo, porque la hoja de estilos se aplica a toda la página. No cuente con las clases
  utilitarias de la nueva interfaz (Tailwind, como `flex` o `p-4`): solo incluye las que usa su propio código.
- **Ejemplos.** `org.openbravo.warehouse.pickinglist` (Pick & Validate), `org.openbravo.warehouse.packing` (Packing
  Process) y `com.etendoerp.etendorx` (selector del token de middleware) abren sus popups de esta forma.

---

## Enlaces y botones en los mensajes { #links-and-buttons-in-messages }

Hay tres formas de llevar al usuario de un mensaje a un registro, o de ejecutar código desde el mensaje. Las dos primeras
se escriben en el handler Java del proceso y funcionan en las dos interfaces sin cambios.

| Necesita | Use | Cuándo se ejecuta |
| -------- | --- | ----------------- |
| Que el usuario pueda abrir un registro | Un enlace en el mensaje | Cuando el usuario hace clic |
| Abrir un registro o una ventana al terminar el proceso | La acción de respuesta `openDirectTab` | Sin intervención del usuario |
| Ejecutar código propio | Un botón del mensaje, solo en la nueva interfaz | Cuando el usuario hace clic |

**Un enlace en el mensaje.** Escriba un enlace por cada registro. El mismo HTML también funciona en el texto de un mensaje
del Diccionario de la Aplicación.

```java
String link = String.format(
    "<a href='#' onclick='OB.Utilities.openDirectTab(\"%s\", \"%s\"); return false;'>%s</a>",
    INVOICE_TAB_ID, invoice.getId(), invoice.getDocumentNo());

return getResponseBuilder()
    .showMsgInProcessView(MessageType.SUCCESS, "Invoice created: " + link)
    .build();
```

**La acción de respuesta `openDirectTab`.** El primer argumento es el ID de la solapa y el segundo, el ID del registro.

```java
return getResponseBuilder()
    .showMsgInProcessView(MessageType.SUCCESS, "Order created")
    .openDirectTab(ORDER_TAB_ID, order.getId(), true)
    .build();
```

**Un botón del mensaje.** Reemplaza a los enlaces clásicos cuyo `onclick` llama a una función del módulo. Los botones van
en el último argumento de `setMessage`, cada uno con su texto y su función:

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

Si el registro de un enlace no existe, o el rol del usuario no tiene acceso a su ventana, la nueva interfaz no abre nada y
muestra un aviso con el motivo.

---

## Qué puede hacer la nueva interfaz { #what-the-new-ui-can-do }

| Capacidad | Qué ofrece a los scripts migrados |
| --------- | --------------------------------- |
| **El objeto `view`** | Replica el `OBStandardView` de la interfaz clásica. El contexto (`view.theForm`, `view.messageBar`, `view.getContextInfo()`, `view.parentWindow`, `view.sourceView`, `view.processDefinition`, …) siempre está disponible; los métodos de acción (`view.refresh()`, `view.openProcess(...)`, `view.fireOnPause(...)`, los botones del pie y su `action`, el botón OK), dentro de los hooks que los necesitan. |
| **`form` e `item`** | `form.getItem(name)`, `form.getValue(name)`, `form.getValues()` (por nombre de columna, como en la interfaz clásica), `form.getField(...)` / `getFields()`. Items: `getValue()` / `setValue(v)`, `getElementValue()`, `show()` / `hide()` / `isVisible()`, `setRequired(bool)` / `setDisabled(bool)`, `title` / `setTitle(text)`, `valueMap` / `setValueMap(map)` / `getValueMap()`, `setValueFromRecord({ id, _identifier })`, `setValueProgrammatically(v)`, `clearValue()`. `item.name` es el **nombre de columna**. Un item es el mismo objeto en todos los hooks del diálogo, así que una propiedad que le asigne se conserva. Los parámetros numéricos devuelven `number` reales. |
| **Grillas insertadas** | Selección (`getSelectedRecords`, `getSelectedRecord`, `selectedIds`, `selectRecord`, …), filas (`getRecord`, `grid.data` con `getLength()`, `get(i)`, `getRange(start, end)` — un rango que pasa las filas cargadas pide la página siguiente), valores de edición (`setEditValue`, `getEditValues`, `getEditedCell`), `refreshGrid()`, `setCriteria(...)`, `disable()` / `enable()`, `show()` / `hide()`, botones por fila (`setRowActions`) y `fireOnPause`. Una propiedad que asigne a una grilla se conserva entre sus usos. |
| **Llamadas al servidor** | `OB.RemoteCallManager.call(handler, data, params, callback)` con el callback de la interfaz clásica, `OB.Datasource.create(...).fetchData(...)` y las funciones `callAction`, `callDatasource`, `callServlet`. |
| **Diálogos y aviso de espera** | `isc.confirm` / `ask` / `warn` / `say` con el callback de la interfaz clásica (o como promesas); `isc.showPrompt(text)` / `isc.clearPrompt()` mientras se espera al servidor. |
| **Barra de mensajes del diálogo** | `view.messageBar.setMessage(type, title, text, actions?)` con `isc.OBMessageBar.TYPE_*` / `OB.MessageBar.TYPE_*`. El texto puede tener etiquetas de formato, enlaces externos y enlaces `OB.Utilities.openDirectTab`. |
| **Procesos anidados** | `view.openProcess(params)` abre otro diálogo de proceso encima; el `onRefresh` del padre se ejecuta cuando se cierra. |
| **El espacio de nombres `OB`** | `OB.I18N.getLabel`, `OB.PropertyStore`, `OB.Format`, `OB.Utilities.Number.JSToOBMasked`, `OB.Utilities.Action.set/execute/executeJSON`, `OB.Utilities.encodeXMLEscape`, `OB.Utilities.getLocationUrlWithoutFragment`, `OB.Application.contextUrl`, `OB.Constants`, `OB.User`, `OB.OnChangeRegistry`. |
| **Utilidades de `isc`** | `isc.isA.*`, `isc.addProperties`, `isc.clone`, `isc.shallowClone`. |
| **Aritmética decimal** | El `BigDecimal` de la interfaz clásica (`add`, `subtract`, `multiply`, `divide`, `compareTo`, `setScale`, …). Nunca reescriba cálculos de importes con `Number` / `parseFloat`. |
| **Formularios en popup** | `openDynamicForm({ title, fields })` abre un formulario con campos de texto, casillas y listas y devuelve los valores, o `null` si se cancela. |
| **Popups propios** | `OB.NewUI.components.register(nombre, Componente)` y `openComponent(nombre, props)`: un componente de React escrito en su módulo, con las piezas de la nueva interfaz ([componentes de módulo](#popups-of-your-own-module-components)). |
| **Resultados propios de la nueva interfaz** | Un `onLoad` puede devolver un mapa de valores a asignar; un `onProcess` puede devolver `{ type: 'openUrl', url, … }` para abrir una página (`refreshOnClose: true` refresca la solapa de origen cuando se cierra esa ventana) o `{ type: 'directExecute' }`. |

Lo que la nueva interfaz no implementa lanza `"<api> is not implemented yet"` en lugar de fallar en silencio.

## Diferencias con la interfaz clásica { #differences-with-the-classic-ui }

| Aspecto | Interfaz clásica | Nueva interfaz |
| ------- | ------- | -------- |
| Carga | los archivos del módulo se cargan una vez, sobre un único `OB` global | los archivos `newui/` se ejecutan en cada apertura de un diálogo, sobre el `OB` de ese diálogo |
| SmartClient | clases, popups, formularios, componentes de celda | no disponible (consulte el [Paso 3](#step-3-remove-the-smartclient-code)); los popups propios son [componentes de módulo](#popups-of-your-own-module-components) |
| Arreglos y textos | métodos de SmartClient en todos los arreglos y textos | solo métodos nativos |
| Mensajes | cualquier HTML, con cualquier `onclick` en línea | etiquetas de formato, enlaces externos y enlaces `OB.Utilities.openDirectTab`; cualquier otro `onclick` se elimina |
| Cambio de un parámetro de texto | se dispara al salir del campo | se dispara mientras se escribe, tras una pausa breve |
| Falla una acción del servidor en `OB.RemoteCallManager.call` | aviso "Error occured: …" y luego el callback se ejecuta sin datos | el mismo aviso; el callback se ejecuta cuando el usuario lo cierra |
| Personalizaciones de ventanas | cambios de campos, botones de la barra de herramientas y visualizaciones de ventanas | no las cubre esta guía: se aplica solo al JavaScript de los Procesos definidos |

---

## Los argumentos de la nueva interfaz { #the-new-ui-arguments }

El código adaptado de un archivo de `js/` no necesita esta sección, porque conserva sus argumentos. Se aplica a las
funciones marcadas con `OB.NewUI.newUiSignature(fn)` y a las definidas por identificador (consulte
[Convenciones de llamada](#calling-conventions)).

| Hook | Firma | Qué devuelve |
| ---- | ----- | ------------ |
| `onLoad` | `async (process, view) => { … }` | nada, o un mapa de pares `parámetro: valor` para cargar en el diálogo |
| `onProcess` | `async (process, view) => { … }` | el mensaje de la respuesta, o `{ severity: 'error', text }` para detener |
| `onRefresh` | `(view) => { … }` | nada |
| `onParameterChange` | `(item, view, form, grid) => { … }` | nada |
| `onGridLoad` | `(grid, view, parameters) => { … }` | nada |

`process` es la definición del proceso. En `onProcess`, `await view.executeProcess()` hace lo mismo que
`actionHandlerCall()` en la interfaz clásica:

```javascript
OB.NewUI.processes['<id del proceso>'] = {
  onProcess: async (process, view) => {
    if (!view.theForm.getItem('amount').getValue()) {
      return { severity: 'error', text: OB.I18N.getLabel('ACME_AmountRequired') };
    }
    const response = await view.executeProcess();
    return response && response.message;
  },
};
```

En un proceso con grilla (Pick and Execute), no devolver nada deja que el diálogo ejecute el proceso, y devolver un
error lo detiene.

---

## Migrar con un asistente de IA { #migrating-with-an-ai-assistant }

El **skill de migración** empaqueta esta guía como instrucciones para un asistente de IA: dado el archivo de `js/` de
un Proceso definido, escribe el archivo de módulo (el archivo `newui/` y el `manifest.json`), reemplaza el código de
SmartClient, señala lo que la nueva interfaz no ofrece y le entrega una lista de pruebas manuales.

[:material-download: Descargar el skill de migración (.zip)](../../../assets/developer-guide/new-ui/how-to-guides/migrate-classic-js-to-new-ui-skill.zip)

También puede partir de la instalación completa: pregúntele qué falta migrar, y lista los procesos, propone un orden y
los migra de a uno.

El zip contiene una carpeta, `migrate-classic-js-to-new-ui/`, con las instrucciones (`SKILL.md`) y la
[revisión](#step-4-check-the-file) (`newui-check.cjs`), para que un asistente que puede ejecutar comandos revise lo que
escribe:

- **Claude Code:** copie la carpeta en `.claude/skills/` de su proyecto (o en `~/.claude/skills/` para todos los
  proyectos) y pida, por ejemplo, *"Migrate `modules/com.acme.sales/web/com.acme.sales/js/acme-invoice.js` to the
  New UI"*.
- **Cualquier otro asistente:** `SKILL.md` es Markdown plano. Cárguelo como instrucción del proyecto, como prompt
  personalizado o como primer mensaje de la conversación, y luego pida la migración.

!!! warning "Revise lo que escribe el asistente"
    El skill es una ayuda, no una herramienta con soporte: su resultado es un **borrador a verificar**. Lea el archivo
    que escribe, ejecute la [revisión](#step-4-check-the-file) y todos los puntos de su lista de pruebas manuales, y
    [notifique](#reporting-issues) lo que no se comporte como en la interfaz clásica. No se da soporte a problemas del
    propio asistente.

---

## Notificar problemas { #reporting-issues }

Un buen informe es lo más valioso que puede producir cuando una migración no se comporta como en la interfaz clásica.
Incluya:

- **El proceso** — nombre y `obuiapp_process_id`.
- **La función** involucrada (`onLoad`, `onProcess`, el `onChange` de un parámetro, una función de grilla, un
  handler manual) y el archivo de módulo que la define.
- **Pasos para reproducirlo** — exactamente qué hizo en el diálogo.
- **Esperado frente a real** — qué hace la interfaz clásica y qué hace la nueva interfaz.
- **Cualquier texto de error** mostrado en el diálogo o en la consola del navegador (especialmente
  `"<api> is not implemented yet"`, que nombra la capacidad que falta), y, si ejecutó la [revisión](#step-4-check-the-file), las
  líneas del `inventory` de las APIs que usa.
- **El código migrado** de esa función.

---
This work is licensed under :material-creative-commons: :fontawesome-brands-creative-commons-by: :fontawesome-brands-creative-commons-sa: [ CC BY-SA 2.5 ES](https://creativecommons.org/licenses/by-sa/2.5/es/){target="_blank"} by [Futit Services S.L](https://etendo.software){target="_blank"}.
