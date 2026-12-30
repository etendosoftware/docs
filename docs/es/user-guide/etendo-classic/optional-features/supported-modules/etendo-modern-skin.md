---
tags:
  - Etendo Classic
  - Interfaz de usuario
  - Modern Skin
  - Apariencia
---

# Etendo Modern Skin { #etendo-modern-skin }

:octicons-package-16: Javapackage: `com.etendo.modern.skin`

## Visión general { #overview }

Etendo Modern Skin da a Etendo Classic el aspecto de la nueva interfaz de Etendo. Las ventanas, los procesos, los informes y los datos son los mismos. Solo cambia su apariencia:

- Un panel de navegación lateral con el menú de la aplicación, un buscador y las ventanas y documentos usados recientemente.
- Una barra superior con el título de la ventana, la cantidad de registros y botones redondos de alertas, ayuda, perfil y cierre de sesión.
- Una barra de herramientas dibujada como una sola barra, con los procesos de la ventana agrupados en un menú **Acciones**.
- Grillas y formularios con la tipografía, los espaciados y los colores de la nueva interfaz, y las secciones del formulario dibujadas como tarjetas.
- Un menú **Campos** y **Columnas** para elegir qué campos y columnas ve cada usuario.
- Una página de inicio de sesión con el mismo estilo.

![Espacio de trabajo con el panel de navegación lateral](../../../../../assets/user-guide/etendo-classic/optional-features/supported-modules/etendo-modern-skin/workspace.png)

![Grilla de pedidos de venta](../../../../../assets/user-guide/etendo-classic/optional-features/supported-modules/etendo-modern-skin/grid.png)

![Formulario de pedido de venta](../../../../../assets/user-guide/etendo-classic/optional-features/supported-modules/etendo-modern-skin/form.png)

El skin no modifica ningún archivo de Etendo Classic ni agrega tablas o columnas. Al desactivarlo, la apariencia estándar vuelve en el siguiente inicio de sesión.

!!!info
    El skin se aplica a Etendo Classic en un navegador de escritorio. No modifica Etendo Mobile ni la nueva interfaz de Etendo.

## Instalación { #installation }

El módulo funciona con Etendo Classic 25.4 a 27.1 y depende del módulo *User Interface Application*.

1. En el archivo `build.gradle` del proyecto de Etendo, agregue el módulo en el área `dependencies`:

    === ":material-language-java: Formato JAR"

        ```groovy title="build.gradle"
        dependencies {
            implementation('com.etendo:modern.skin:1.1.0')
        }
        ```

    === ":octicons-package-16: Formato fuente"

        ```groovy title="build.gradle"
        dependencies {
            moduleDeps('com.etendo:modern.skin:1.1.0@zip'){ transitive = true }
        }
        ```

        Luego ejecute `./gradlew expandModules`.

2. Ejecute la actualización y la compilación:

    ```bash
    ./gradlew update.database smartbuild
    ```

3. Reinicie Tomcat.

Para los formatos y la autenticación en el repositorio de paquetes, consulte [Instalar módulos en Etendo Classic](../../../../developer-guide/etendo-classic/getting-started/installation/install-modules-in-etendo.md).

Una vez instalado, el skin queda activo para todos los usuarios con la apariencia por defecto y la navegación lateral.

### Traducción al español { #spanish-translation }

El skin muestra algunas palabras propias: el menú **Acciones**, los menús **Campos** y **Columnas**, la cantidad de registros y los avisos sobre campos ocultos. Vienen en inglés. Para el español, instale de la misma forma el módulo de traducción `com.etendo.modern.skin.es_es` (`com.etendo:modern.skin.es_es:1.0.0`). El resto de la interfaz mantiene la traducción de Etendo Core.

### Desinstalación { #uninstallation }

Para apagar el skin sin desinstalarlo, configure la preferencia **Skin moderno habilitado** en `N`. La apariencia estándar vuelve en el siguiente inicio de sesión. Consulte [Varios skins en el mismo entorno](#several-skins-in-the-same-environment).

Para quitar el módulo, desinstálelo como cualquier otro módulo, ejecute `./gradlew update.database smartbuild` y reinicie Tomcat. Los registros del módulo salen de la base de datos con él.

## Varios skins en el mismo entorno { #several-skins-in-the-same-environment }

En un mismo entorno se pueden instalar varios skins a la vez. Ninguno reemplaza a los demás, y el skin estándar de Etendo está siempre disponible. Una preferencia activa o desactiva cada skin, por lo que el skin del entorno es una elección de configuración y no requiere desinstalar ningún módulo.

Por ejemplo, un entorno con estos módulos instalados ofrece tres apariencias:

| Apariencia | Módulo | Preferencia que la activa |
| --- | --- | --- |
| Skin estándar de Etendo | Incluido en Etendo Core | Se aplica cuando no hay otro skin activo |
| Etendo UI Legacy | `com.smf.userinterface.skin.legacy` | **LegacySkin** (`SKINLEG_LegacySkin`) en `Y` |
| Etendo Modern Skin | `com.etendo.modern.skin` | **Skin moderno habilitado** (`ETMSK_Enabled`) en `Y` (el valor por defecto después de la instalación) |

Al iniciar una sesión, Etendo resuelve el skin en este orden:

1. Si **LegacySkin** está en `Y`, la sesión usa el skin Legacy. El Modern Skin no se aplica, aunque esté habilitado.
2. Si no, y **Skin moderno habilitado** está en `Y`, la sesión usa el Modern Skin.
3. Si no, la sesión usa el skin estándar de Etendo.

Configure el skin de todo el entorno con una preferencia a nivel de sistema y modifíquelo para un cliente, una organización, un rol o un usuario. Para alternar entre skins, cambie la preferencia y vuelva a iniciar sesión. Algunos casos habituales:

| Objetivo | Preferencias |
| --- | --- |
| Modern Skin para todos | No hay nada que configurar después de la instalación. |
| Skin estándar para todos, manteniendo instalado el Modern Skin | **Skin moderno habilitado** = `N` a nivel de sistema. |
| Skin estándar por defecto, Modern Skin solo para algunos usuarios | **Skin moderno habilitado** = `N` a nivel de sistema, y `Y` para esos usuarios, roles o clientes. |
| Modern Skin por defecto, skin estándar para un rol | **Skin moderno habilitado** = `N` para ese rol. |
| Skin Legacy para un cliente | **LegacySkin** = `Y` para ese cliente. |

La página de inicio de sesión aparece antes de que haya un usuario, por lo que solo sigue el valor a nivel de sistema. Con **Skin moderno habilitado** = `N` a nivel de sistema, todos ven la página de inicio de sesión estándar, también los usuarios que tienen el Modern Skin después de iniciar sesión.

!!!note
    Las mismas reglas de prioridad se aplican a todas las preferencias: consulte [Qué valor se aplica](#configuration) en la sección siguiente.

## Configuración { #configuration }

El skin lee tres preferencias. El módulo las crea a nivel de sistema con sus valores por defecto. Cualquiera de ellas se puede modificar para un cliente, una organización, un rol o un usuario.

:material-menu: `Aplicación` > `Configuración General` > `Aplicación` > `Preferencias`

1. Cree un registro y marque **Lista de propiedades**.
2. En **Propiedad**, seleccione una de las preferencias de la tabla.
3. Complete **Valor**.
4. Configure la visibilidad: **Visible en cliente**, **Visible en organización**, **Visible en rol** o **Visible en usuario**.
5. Guarde y vuelva a iniciar sesión. El skin lee las preferencias al iniciar la sesión.

| Propiedad | Valores | Por defecto |
| --- | --- | --- |
| **Skin moderno habilitado** | `Y` activa el skin. `N` devuelve la apariencia estándar. | `Y` |
| **Navegación del skin moderno** | `sidebar` muestra el menú como un panel a la izquierda. `topbar` mantiene el menú **Aplicación** estándar en la barra superior. | `sidebar` |
| **Tema del skin moderno** | Un objeto JSON con los colores y tamaños a cambiar. Vacío equivale a la apariencia por defecto. | Vacío |

!!!info "Qué valor se aplica"
    Cuando a un usuario le aplican varias preferencias de la misma propiedad, Etendo compara primero el cliente: una preferencia visible en un cliente tiene prioridad sobre una que no lo es. Después del cliente compara la organización, luego el usuario y por último el rol. Para que una preferencia de rol o de usuario tenga prioridad sobre una de cliente, configure también en ella **Visible en cliente**.

### Colores y tamaños (Tema del skin moderno) { #colors-and-sizes-modern-skin-theme }

El valor de **Tema del skin moderno** adapta el skin a los colores de una empresa. Cada clave es opcional. Una clave que no se indica mantiene su valor por defecto.

```json title="Ejemplo: la paleta de una empresa"
{ "ink": "#0f766e", "inkMuted": "#334155", "topbar": "#ccfbf1", "gridHeader": "#d1fae5", "link": "#0f766e" }
```

![La misma grilla con la paleta de una empresa](../../../../../assets/user-guide/etendo-classic/optional-features/supported-modules/etendo-modern-skin/custom-palette.png)

Las claves que suele cambiar la paleta de una empresa:

| Clave | Qué colorea | Por defecto |
| --- | --- | --- |
| `ink` | El color principal: los botones **Nuevo** y **Guardar**, la pestaña de ventana seleccionada, el campo con foco y los botones de los procesos. Sus tonos más claros y más oscuros y el texto sobre él se calculan a partir de este color. | `#2a1757` |
| `inkMuted` | Los íconos de la barra de herramientas y el texto secundario. | `#3f4a7e` |
| `topbar` | La banda superior. La franja de pestañas de ventana y el buscador se calculan a partir de este color. | `#cbcffe` |
| `gridHeader` | El encabezado de las grillas. | `#cbcff1` |
| `link` | Los enlaces a registros relacionados en las grillas. | `#004aca` |
| `canvasTint` | El fondo detrás de las ventanas. | `#f5f6fa` |
| `surface` | El blanco de grillas, formularios, ventanas emergentes y menús. | `#ffffff` |
| `primary` | Los enlaces de los widgets del espacio de trabajo y el avatar del usuario. | `#2563eb` |

Otras claves:

| Clave | Valores | Qué cambia |
| --- | --- | --- |
| `density` | `compact`, `comfortable`, `spacious` | La altura de las filas de las grillas y de los campos de los formularios. `comfortable` es el valor por defecto. |
| `radius` | Una longitud CSS, por ejemplo `4px` | Las esquinas de campos, botones y celdas. |
| `font` | Una lista de fuentes CSS | La fuente. La fuente por defecto es Inter, incluida en el módulo. |

![Densidad compacta](../../../../../assets/user-guide/etendo-classic/optional-features/supported-modules/etendo-modern-skin/density-compact.png)

- Los colores son valores hexadecimales, como `#0f766e`.
- El color de un texto sobre un fondo de color se calcula automáticamente, de modo que un color claro lleva texto oscuro.
- Un valor que no es un JSON válido deja todo el tema con sus valores por defecto.
- El README del módulo enumera todas las claves.

!!!tip
    Revise en pantalla la paleta de una empresa antes de aplicarla a todos los usuarios. Configúrela primero a nivel de usuario para un solo usuario, revise las ventanas principales y después configúrela a nivel de cliente.

### Navegación en la barra superior { #top-bar-navigation }

Con **Navegación del skin moderno** en `topbar`, no se muestra el panel lateral y el menú **Aplicación** estándar queda en la barra superior. Cualquier otro valor también se interpreta como `topbar`.

![Navegación en la barra superior](../../../../../assets/user-guide/etendo-classic/optional-features/supported-modules/etendo-modern-skin/topbar-navigation.png)

## Menú Campos y Columnas { #fields-and-columns-menu }

El botón **Campos** de la barra de herramientas elige qué campos muestra el formulario. Mientras se muestra la grilla, el mismo botón se llama **Columnas** y elige las columnas de la grilla.

![Menú Columnas en la grilla](../../../../../assets/user-guide/etendo-classic/optional-features/supported-modules/etendo-modern-skin/columns-menu.png)

![Menú Campos en el formulario](../../../../../assets/user-guide/etendo-classic/optional-features/supported-modules/etendo-modern-skin/fields-menu.png)

- Marque o desmarque un campo o una columna para mostrarlo u ocultarlo. El menú queda abierto para cambiar varios a la vez.
- Oculte una sección completa del formulario, como **Notas**, **Adjuntos** o **Auditoría**, desde su propia fila.
- Use el buscador para encontrar un campo o una columna por nombre.
- **Mostrar todos** muestra todos los campos o columnas. **Restablecer** devuelve la ventana a su selección inicial.

Los campos ocultos mantienen sus valores y sus validaciones. Los campos obligatorios aparecen marcados como **Obligatorio** en el menú. Cuando un campo obligatorio está oculto y vacío, un mensaje lo nombra con la acción **Mostrar y enfocar**, y **Guardar** queda deshabilitado hasta que tenga un valor.

!!!note
    La selección se guarda en el navegador para cada usuario, rol y ventana. No acompaña al usuario a otro navegador u otra computadora.

### Vistas guardadas { #saved-views }

Para conservar las columnas de una ventana en otros navegadores y computadoras, guarde una vista con el botón **Guardar Vista** de la barra de herramientas. Etendo guarda las vistas en el servidor.

- Mientras una vista guardada está aplicada a la ventana, elegida de la lista o abierta como vista por defecto, la vista decide las columnas. El menú **Columnas** cambia la grilla en pantalla, y al guardar la vista se guardan esas columnas.
- **Restablecer** vuelve a aplicar la vista guardada, con su orden y su filtro.
- La **Vista Estándar** vuelve a las columnas elegidas en el navegador.
- Los campos ocultos con el menú **Campos** no forman parte de una vista guardada. Quedan en el navegador.

!!!info
    Las vistas guardadas requieren una suscripción Professional. Sin ella, el menú **Columnas** guarda la selección solo en el navegador.

## Consideraciones { #considerations }

- **Página de inicio de sesión:** tiene el diseño del inicio de sesión de la nueva interfaz de Etendo, con sus propios colores. Aparece antes de que el usuario inicie sesión, por lo que no lee **Tema del skin moderno**. Solo lee **Skin moderno habilitado** a nivel de sistema: con `N`, la página de inicio de sesión es la estándar.

    ![Página de inicio de sesión](../../../../../assets/user-guide/etendo-classic/optional-features/supported-modules/etendo-modern-skin/login.png)

- **Pantalla de carga:** la pantalla que se muestra mientras Etendo Classic carga después de iniciar sesión mantiene el aspecto del skin para todos los usuarios, también para los que tienen **Skin moderno habilitado** en `N`. Es la misma para todos los usuarios, por lo que la preferencia no la alcanza.
- **Ventanas clásicas:** los procesos e informes con apariencia clásica, como **Balance de sumas y saldos**, toman los colores y los campos del skin. Sus propios íconos mantienen el aspecto estándar.
- **Skin legado:** cuando el skin Legacy está activo para una sesión, el Modern Skin no se aplica a esa sesión. Consulte [Varios skins en el mismo entorno](#several-skins-in-the-same-environment).
- **Otros módulos de skin:** no instale `com.etendoerp.skin.modern` junto con este módulo. Ambos modifican los mismos elementos de la interfaz.

---
Este trabajo está licenciado bajo :material-creative-commons: :fontawesome-brands-creative-commons-by: :fontawesome-brands-creative-commons-sa: [ CC BY-SA 2.5 ES](https://creativecommons.org/licenses/by-sa/2.5/es/){target="_blank"} por [Futit Services S.L](https://etendo.software){target="_blank"}.
