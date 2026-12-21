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
| Logo de la empresa en el login | Ventana **Información del sistema**, campo **Default Your Company Login Image** | Página de login, parte superior del recuadro |
| Logo del servicio IT en el login | Ventana **Información del sistema**, campo **Default Your It Service Login Image** | Página de login, debajo del formulario |
| Logo de menú de la empresa | Ventana **Entidad**, pestaña **Información**, campo **Your Company Menu Image** | Parte superior del menú lateral, después de iniciar sesión |

Cuando una entidad no tiene un logo de menú propio, la Nueva Interfaz muestra el **Default Your Company Menu Image** de la ventana **Información del sistema**. Si no hay ningún logo configurado, se muestra el logo de Etendo.

!!! info
    Una instalación limpia trae logos de ejemplo ("yourCOMPANY" y "yourIT-SERVICE") ya cargados en la ventana **Información del sistema**. Reemplácelos por los suyos, o elimínelos para mostrar el logo de Etendo.

---

## Paso 1 — Cargar los logos del login { #step-1-load-the-login-logos }

1. Inicie sesión en la **interfaz clásica** con el rol **System Administrator**.
2. Abra la ventana **Información del sistema**.
3. Cargue sus imágenes en **Default Your Company Login Image** y, si tiene un proveedor de servicios IT, en **Default Your It Service Login Image**.
4. Opcionalmente, complete **Your Company URL** y **Support Contact**: los logos del login abren esas direcciones en una pestaña nueva, como en la interfaz clásica.
5. Guarde el registro.

---

## Paso 2 — Cargar el logo de menú de cada entidad { #step-2-load-the-menu-logo-of-each-client }

1. En la **interfaz clásica**, abra la ventana **Entidad** y seleccione la entidad.
2. Vaya a la pestaña **Información**.
3. Cargue su imagen en **Your Company Menu Image** y guarde.

Para usar un mismo logo en todas las entidades, cárguelo en cambio en **Default Your Company Menu Image** de la ventana **Información del sistema**.

---

## Paso 3 — Comprobar la Nueva Interfaz { #step-3-check-the-new-ui }

1. Abra la página de login de la Nueva Interfaz: muestra los logos del login.
2. Inicie sesión: el menú lateral muestra el logo de menú de la entidad de su rol.
3. Cambie a un rol de otra entidad: el menú lateral muestra el logo de esa entidad.

Un logo modificado se muestra en el siguiente inicio de sesión, sin borrar la caché del navegador.

---

## Tamaños recomendados { #recommended-sizes }

La Nueva Interfaz mantiene fija la altura de cada logo y ajusta su ancho para conservar sus proporciones:

- **Logos del login:** unos 200 × 55 píxeles.
- **Logo de menú:** unos 120 × 36 píxeles.

Use un PNG con fondo transparente o un SVG. En modo oscuro, los logos se muestran sobre un fondo claro para que un logo oscuro siga siendo visible.

---

## Colores de marca { #brand-colors }

Los logos no cambian los colores de la Nueva Interfaz. Para usar los colores de su marca, consulte [Cómo usar el sistema de colores](how-to-configure-color-system.md) y la guía de estilos para módulos.
