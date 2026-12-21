---
tags:
  - Cómo hacer
  - Logo
  - Interfaz

status: new
---

# Cómo mostrar el logo de su empresa en la Nueva Interfaz { #how-to-show-your-company-logo-in-the-new-ui }

## Visión General { #overview }

La Nueva Interfaz muestra los logos configurados en la interfaz clásica, de modo que cada instalación y cada entidad puede mostrar su propia marca sin una versión a medida:

| Logo | Dónde se configura | Dónde lo muestra la Nueva Interfaz |
| --- | --- | --- |
| Logo de la empresa en el login | Ventana **Información del sistema**, campo **Imagen de Login por Defecto de su Compañía** | Página de login, parte superior del recuadro |
| Logo del servicio IT en el login | Ventana **Información del sistema**, campo **Imagen de login por defecto de su servicio de IT** | Página de login, debajo del formulario |
| Logo de menú de la empresa | Ventana **Entidad**, pestaña **Información**, campo **Imagen de Menú de su Compañía** | Parte superior del menú lateral, después de iniciar sesión |

Cuando una entidad no tiene un logo de menú propio, la Nueva Interfaz muestra la **Imagen de Menú por Defecto de su Compañía** de la ventana **Información del sistema**. Si no hay ningún logo configurado, se muestra el logo de Etendo.

!!! info
    Una instalación limpia trae logos de ejemplo ("yourCOMPANY" y "yourIT-SERVICE") ya cargados en la ventana **Información del sistema**. Reemplácelos por los suyos, o elimínelos para mostrar el logo de Etendo.

---

## Paso 1 — Cargar los logos del login { #step-1-load-the-login-logos }

1. Inicie sesión en la **interfaz clásica** con el rol **System Administrator**.
2. Abra la ventana **Información del sistema**.
3. Cargue sus imágenes en **Imagen de Login por Defecto de su Compañía** y, si tiene un proveedor de servicios IT, en **Imagen de login por defecto de su servicio de IT**.
4. Opcionalmente, complete **URL de su Compañía** y **Contacto de Soporte**: los logos del login abren esas direcciones en una pestaña nueva, como en la interfaz clásica.
5. Guarde el registro.

![Sección de logos de la ventana Información del sistema con los logos del login, del menú y de los documentos](../../../assets/user-guide/newui/how-to-guides/company-logo/system-info-logos.png)

!!! note
    Los logos del login son los mismos para todas las entidades: la página de login se muestra antes de que el usuario inicie sesión, por lo que todavía no puede saber su entidad.

---

## Paso 2 — Cargar el logo de menú de cada entidad { #step-2-load-the-menu-logo-of-each-client }

1. En la **interfaz clásica**, abra la ventana **Entidad** y seleccione la entidad.
2. Vaya a la pestaña **Información**.
3. Cargue su imagen en **Imagen de Menú de su Compañía** y guarde.

![Pestaña Información de la ventana Entidad con el campo Imagen de Menú de su Compañía](../../../assets/user-guide/newui/how-to-guides/company-logo/client-info-menu-logo.png)

Para usar un mismo logo en todas las entidades, cárguelo en cambio en **Imagen de Menú por Defecto de su Compañía** de la ventana **Información del sistema**.

!!! note
    El logo cargado en la ventana **Organización**, pestaña **Información**, se usa solo en los documentos impresos, como facturas o pedidos. La Nueva Interfaz no lo muestra en pantalla.

---

## Paso 3 — Comprobar la Nueva Interfaz { #step-3-check-the-new-ui }

1. Abra la página de login de la Nueva Interfaz: muestra los logos del login.

    ![Página de login de la Nueva Interfaz con el logo de la empresa arriba y el logo del servicio IT debajo del formulario](../../../assets/user-guide/newui/how-to-guides/company-logo/login-logos.png)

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

