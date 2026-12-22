---
tags:
  - Cómo hacer
  - Logo
  - Interfaz

status: new
---

# Cómo mostrar el logo de su empresa en la Nueva Interfaz { #how-to-show-your-company-logo-in-the-new-ui }

## Visión General { #overview }

La Nueva Interfaz muestra los logos configurados en las ventanas **Información del Sistema** y **Entidad**, de modo que cada instalación y cada entidad puede mostrar su propia marca sin una versión a medida:

| Logo | Dónde se configura | Dónde lo muestra la Nueva Interfaz |
| --- | --- | --- |
| Logo de la empresa en el login | Ventana **Información del Sistema**, campo **Imagen de Login por Defecto de su Compañía** | Página de login, parte superior del recuadro |
| Logo del servicio IT en el login | Ventana **Información del Sistema**, campo **Imagen de login por defecto de su servicio de IT** | Página de login, debajo del formulario |
| Logo de menú de la empresa | Ventana **Entidad**, pestaña **Información**, campo **Imagen de Menú de su Compañía** | Parte superior del menú lateral, después de iniciar sesión |

Cuando una entidad no tiene un logo de menú propio, la Nueva Interfaz muestra la **Imagen de Menú por Defecto de su Compañía** de la ventana **Información del Sistema**. Si no hay ningún logo configurado, se muestra el logo de Etendo.

!!! info
    Una instalación limpia trae logos de ejemplo ("yourCOMPANY" y "yourIT-SERVICE") ya cargados en la ventana **Información del Sistema**. Reemplácelos por los suyos, o elimínelos para mostrar el logo de Etendo.

---

## Paso 1 — Cargar los logos del login { #step-1-load-the-login-logos }

1. Inicie sesión en la Nueva Interfaz con el rol **System Administrator**.
2. Abra **Configuración General** > **Aplicación** > **Información del Sistema**.
3. Cargue su imagen en **Imagen de Login por Defecto de su Compañía**, en la sección **Configuración de los logotipos**, y, si tiene un proveedor de servicios IT, en **Imagen de login por defecto de su servicio de IT**.
4. Opcionalmente, complete **URL de su Compañía** y **Contacto de Soporte**: los logos del login abren esas direcciones en una pestaña nueva.
5. Haga clic en **Guardar cambios**.

![Ventana Información del Sistema de la Nueva Interfaz con los campos de los logos](../../../assets/user-guide/newui/how-to-guides/company-logo/system-info-es.png)

Para cargar una imagen, haga clic en el recuadro vacío y elija el archivo. Para reemplazar o eliminar una imagen, pase el puntero sobre ella y use el botón de editar o de eliminar; después guarde el registro.

![Botones de editar y eliminar sobre un campo de imagen](../../../assets/user-guide/newui/how-to-guides/company-logo/image-field-actions-es.png)

!!! note
    Los logos del login son los mismos para todas las entidades: la página de login se muestra antes de que el usuario inicie sesión, por lo que todavía no puede saber su entidad.

---

## Paso 2 — Cargar el logo de menú de cada entidad { #step-2-load-the-menu-logo-of-each-client }

1. Inicie sesión con un rol de la entidad.
2. Abra **Configuración General** > **Entidad** > **Entidad**.
3. Vaya a la pestaña **Información**.
4. Cargue su imagen en **Imagen de Menú de su Compañía** y haga clic en **Guardar cambios**.

![Pestaña Información de la ventana Entidad con el campo Imagen de Menú de su Compañía](../../../assets/user-guide/newui/how-to-guides/company-logo/client-information-es.png)

Para usar un mismo logo en todas las entidades, cárguelo en cambio en **Imagen de Menú por Defecto de su Compañía** de la ventana **Información del Sistema**.

!!! note
    El logo cargado en la ventana **Organización**, pestaña **Información**, se usa solo en los documentos impresos, como facturas o pedidos. La Nueva Interfaz no lo muestra en pantalla.

---

## Paso 3 — Comprobar el resultado { #step-3-check-the-result }

1. Abra la página de login de la Nueva Interfaz: muestra los logos del login.

    ![Página de login de la Nueva Interfaz con el logo de la empresa arriba y el logo del servicio IT debajo del formulario](../../../assets/user-guide/newui/how-to-guides/company-logo/login-logos-es.png)

2. Inicie sesión: el menú lateral muestra el logo de menú de la entidad de su rol.

    ![Menú lateral de la Nueva Interfaz con el logo de menú de la entidad](../../../assets/user-guide/newui/how-to-guides/company-logo/menu-logo.png)

3. Cambie a un rol de otra entidad: el menú lateral muestra el logo de esa entidad.

Un logo modificado se muestra en el siguiente inicio de sesión, sin borrar la caché del navegador.

---

## Tamaños recomendados { #recommended-sizes }

La Nueva Interfaz mantiene fija la altura de cada logo y ajusta su ancho para conservar sus proporciones:

- **Logos del login:** unos 200 × 55 píxeles.
- **Logo de menú:** unos 120 × 36 píxeles.

Use un PNG con fondo transparente o un SVG. En modo oscuro, los logos se muestran sobre un fondo claro para que un logo oscuro siga siendo visible.

