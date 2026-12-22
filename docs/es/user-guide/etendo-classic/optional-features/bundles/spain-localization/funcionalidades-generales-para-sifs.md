---
title: Funcionalidades Generales Para SIFs
tags:
    - Localización Española
    - Veri*Factu
    - Verifactu
    - Ticketbai
    - Tbai
    - Batuz
    - SII
    - Facturación Electrónica
status: new
---

# Funcionalidades Generales Para SIFs

:octicons-package-16: Javapackage: `com.etendoerp.sif.general`

:octicons-package-16: Javapackage: `com.etendoerp.sif.general.template`

## Introducción

El módulo de Funcionalidades Generales para SIFs (**Sistemas de Información Fiscal**) se instala automáticamente junto con los módulos de [SII](./sii-para-iva.md), [Verifactu](./verifactu.md) y [TicketBAI](./ticketbai-batuz.md). Ofrece funcionalidades y configuraciones comunes a los tres sistemas:

- [Carga de certificados digitales](#carga-de-certificados-digitales): permite configurar el certificado digital de cada organización legal.
- [Rellenar Fechas de Operación](#rellenar-fechas-de-operacion): proceso para migrar las fechas de facturas existentes al nuevo campo unificado.
- [Tipos de Documento Rectificativos](#tipos-de-documento-rectificativos): define las restricciones sobre los documentos utilizados en facturas rectificativas.
- [Crear Rectificación](#crear-rectificacion): genera automáticamente una factura rectificativa a partir de una factura de venta o de compra ya completada. La nueva factura tiene los mismos importes que la original pero en signo contrario y ya incluye los datos del sistema de facturación. También permite cancelar la factura original, como alternativa a anularla.

## Rellenar Fechas de Operación

:material-menu: `Aplicación` > `Gestión Financiera` > `Sistemas de Facturación` > `Rellenar Fechas de Operación`

Para poder filtrar los datos del [**Informe Dimensional de Impuestos**](./overview.md#multidimensional-tax-report) por **Fecha de Operación**, se ha incorporado un nuevo campo **Fecha de Operación** dentro del grupo **Datos para Sistemas de Facturación** en las facturas. Este campo unifica las fechas equivalentes que existían en los sistemas [Verifactu](./verifactu.md), [TicketBAI](./ticketbai-batuz.md) y [SII](./sii-para-iva.md).

Al crear una factura nueva, el campo **Fecha de Operación** se rellena automáticamente en cualquier vía de creación (ventana de factura, facturación desde albarán, procesos en segundo plano, servicios web/API o creación programática): por defecto toma la **fecha de la factura** y nunca queda vacío para una factura creada con normalidad. Sin embargo, las facturas creadas con una versión del módulo correspondiente anterior a la que incorporó este comportamiento mantienen este campo vacío, lo que impide que el informe dimensional muestre correctamente esos datos. Consulte la sección **Proceso de actualización de Fecha de Operación** en la documentación de [SII](./sii-para-iva.md#proceso-de-actualizacion-de-fecha-de-operacion), [Verifactu](./verifactu.md#proceso-de-actualizacion-de-fecha-de-operacion) o [TicketBAI](./ticketbai-batuz.md#proceso-de-actualizacion-de-fecha-de-operacion) para conocer la versión concreta a partir de la cual aplica en su sistema, y utilice el proceso **Rellenar Fechas de Operación** descrito a continuación para poblarlas.

Para poblar los valores del campo **Fecha de Operación** de las facturas, con los datos anteriores en las mismas provenientes de los sistemas de facturación, se recomienda utilizar el proceso **Rellenar Fechas de Operación**. 

El proceso consta de los siguientes parámetros:

- **Rellenar Para Todos los Registros**: Si esta opción está marcada, el proceso actualizará el campo **Fecha de Operación** en todas las facturas creadas desde la fecha de acogida al sistema de facturación en uso.
- **Desde Fecha Operación**: Este parámetro se podrá rellenar si la casilla **Rellenar Para todos los Registros** está desmarcada. La fecha introducida en este campo será la mínima fecha de operación a partir de la cual se copiarán los registros.

![](../../../../../../assets/user-guide/etendo-classic/optional-features/bundles/spain-localization/funcionalidades-generales-para-sifs/rellenar-fechas-operacion.png)

Al finalizar, el sistema mostrará un mensaje indicando la cantidad de registros actualizados.

!!! info "Fecha de acogida"
    La **fecha de acogida** es la fecha desde la cual la organización comenzó a operar con el sistema de facturación correspondiente ([SII](./sii-para-iva.md), [Verifactu](./verifactu.md) o [TicketBAI](./ticketbai-batuz.md)). Solo se actualizarán facturas emitidas a partir de esa fecha.

![](../../../../../../assets/user-guide/etendo-classic/optional-features/bundles/spain-localization/funcionalidades-generales-para-sifs/rellenar-fechas-op-result.png)

## Carga de Certificados Digitales

:material-menu: `Aplicación` > `Configuración General` > `Organización` > `Organización`

Se ha añadido a la ventana `Organización` el proceso **Añadir Certificado Digital**, el cual solo puede ejecutarse para organizaciones legales. El certificado se utiliza en procesos como la firma digital de documentos y el envío de facturas electrónicas.

!!! info
    Solo puede haber un certificado activo por organización legal. Cargar uno nuevo sobrescribirá el anterior.

### Obtener un certificado digital

El certificado debe solicitarse a través de la [FNMT (Fábrica Nacional de Moneda y Timbre)](https://www.cert.fnmt.es/){target="_blank"}. El tipo de certificado requerido varía según la forma jurídica:

1. **Autónomos (Personas Físicas)**: Certificado de Persona Física. Lo solicita el propio autónomo acreditando su identidad con DNI o vídeo identificación.
2. **Sociedades (S.L., S.A., etc.)**: El certificado se vincula a una persona física responsable:
    - **Administrador Único o Solidario**: puede solicitar un Certificado de Representante directamente con su DNIe.
    - **Apoderado o Representante Legal**: debe solicitar un Certificado de Representante de Persona Jurídica, acreditando autoridad mediante poderes notariales o certificado del Registro Mercantil.
3. **Entidades sin Personalidad Jurídica**: lo solicita el representante legal. Se requiere el Certificado de Representante de Entidad sin Personalidad Jurídica.

Para más detalle, consulte la [Guía de la AEAT](https://sede.agenciatributaria.gob.es/Sede/ayuda/consultas-informaticas/firma-digital-sistema-clave-pin-tecnica/informacion-pasos-obtencion-certificado-electronico.html){target="_blank"}.

### Pasos para cargar el certificado

1. Acceder a la ventana **Organización**

2. **Seleccionar la Organización Legal**: Elegir la organización legal que será responsable de emitir las facturas electrónicas.

    ![](../../../../../../assets/user-guide/etendo-classic/optional-features/bundles/spain-localization/funcionalidades-generales-para-sifs/certificado.png)

3. Hacer clic en el botón **Añadir Certificado Digital**.
    
4. **Subir el Certificado**: En el proceso, se podrá cargar un certificado digital introduciendo la clave correspondiente.

    ![](../../../../../../assets/user-guide/etendo-classic/optional-features/bundles/spain-localization/funcionalidades-generales-para-sifs/certificado-contrasena.png)

5. **Guardar la configuración**: Al pulsar el botón **Hecho**, el sistema guardará la información del certificado digital en la solapa **Certificado Digital**.
    
    ![](../../../../../../assets/user-guide/etendo-classic/optional-features/bundles/spain-localization/funcionalidades-generales-para-sifs/certificado-cargado.png)

    Una vez completados estos pasos, el certificado digital estará configurado y listo para su uso en la emisión de facturas electrónicas.

## Tipos de Documento Rectificativos

:material-menu: `Aplicación` > `Gestión Financiera` > `Contabilidad` > `Configuración` > `Tipo de Documento`

:material-menu: `Aplicación` > `Gestión Financiera` > `Contabilidad` > `Configuración` > `Secuencia de Documento (numeración)`

Las facturas rectificativas deben utilizar exclusivamente un tipo de documento y una secuencia marcados como rectificativos. Para configurarlos, siga estos pasos:

1. **Secuencia de Documento (Numeración)**: Crear un nuevo registro y marcar la casilla **Es Rectificativo**. Esto permite que el sistema la reconozca como una secuencia rectificativa.

![](../../../../../../assets/user-guide/etendo-classic/optional-features/bundles/spain-localization/funcionalidades-generales-para-sifs/secuencia-rectificativa.png)

2. **Tipo de Documento**: Crear un nuevo registro y marcar la casilla **Es Rectificativo**. Asociar la secuencia creada en el paso anterior en el campo **Sec.doc.(numeración)** si es no transaccional. En el selector solo aparecerán secuencias marcadas como rectificativas cuando el tipo de documento se ha configurado como rectificativo.

![](../../../../../../assets/user-guide/etendo-classic/optional-features/bundles/spain-localization/funcionalidades-generales-para-sifs/tipo-doc-rectificativo.png)

## Crear Rectificación

:material-menu: `Aplicación` > `Gestión de Ventas` > `Transacciones` > `Factura (Cliente)`

:material-menu: `Aplicación` > `Gestión de Compras` > `Transacciones` > `Factura (Proveedor)`

Una vez que una factura de venta ha sido **completada** y **enviada al sistema correspondiente** ya no puede reactivarse ni anularse en los sistemas SII, Verifactu o TicketBAI. Para corregirla es necesario emitir una **factura rectificativa** asociada a la original. El proceso **Crear Rectificación** automatiza la generación de esa factura: copia la factura original y crea una nueva, vinculada a ella, con los mismos importes pero en **signo contrario**.

El mismo proceso está disponible en las facturas de compra, para registrar la factura rectificativa que emite un proveedor. Los pasos son los mismos, con algunas diferencias que se explican en [Rectificaciones de compra](#rectificaciones-de-compra).

!!! info
    Antes de utilizar este proceso debe existir al menos un [tipo de documento rectificativo](#tipos-de-documento-rectificativos) configurado.

El proceso puede utilizarse de dos formas:

- **Rectificación en borrador** (opción por defecto): la rectificativa queda en estado **Borrador** para revisarla, ajustarla si se trata de una corrección parcial y completarla manualmente.
- **Cancelar factura original**: el proceso rectifica la factura por su importe completo, completa la rectificativa y la compensa con la factura original, de modo que ambas quedan saldadas. Sustituye a la anulación, que no está permitida con un sistema de facturación activo. Ver [Cancelar la factura original](#cancelar-la-factura-original).

### Pasos para crear la rectificación

!!! warning
    Si se rectifican varias facturas a la vez, todas deben pertenecer a la misma entidad legal. Si no es así, el proceso no se ejecuta y se muestra el mensaje: *"Las facturas seleccionadas pertenecen a distintas entidades legales. Cree las rectificativas de cada entidad legal por separado."*

1. Abrir la factura original, de venta o de compra, en estado **Completado**.

    !!! info
        Para rectificar varias facturas a la vez, seleccionarlas en la vista de lista. El sistema genera una factura rectificativa por cada factura seleccionada.

2. Pulsar el botón **Crear Rectificación**.

    ![](../../../../../../assets/user-guide/etendo-classic/optional-features/bundles/spain-localization/funcionalidades-generales-para-sifs/crear-rectificacion-sii-tbai.png)

3. Revisar el **Tipo de documento**: el sistema propone el primer [tipo de documento rectificativo](#tipos-de-documento-rectificativos) disponible para la organización de la factura o sus organizaciones superiores. Puede cambiarlo por otro de los tipos rectificativos disponibles para esa organización.

4. Marcar **Cancelar factura original** si se quiere cancelar la factura por su importe total: el sistema completará la rectificativa y la saldará con la original. Esta acción no se puede deshacer. Si prefiere revisar o ajustar la rectificativa antes de completarla, deje la casilla sin marcar. La casilla no aparece cuando todas las facturas seleccionadas ya tienen alguna rectificativa completada. Ver [Cancelar la factura original](#cancelar-la-factura-original).

5. Completar los datos del sistema de facturación. La ventana muestra solo los campos de los sistemas (SII, TicketBAI o Verifactu) configurados para la entidad legal de la factura. Algunos campos ya vienen rellenos con valores tomados de la factura original o del tipo de documento elegido; puede modificarlos si lo necesita.

    - Grupo **Suministro Inmediato de Información (SII)**:
        - **Motivo rectificación** (obligatorio): motivo de la rectificación (códigos **R1** a **R5**). Consulte [Facturas Rectificativas de Venta](./sii-para-iva.md#facturas-rectificativas-de-venta).
        - **Descripción maestro SII** (opcional): permite elegir una de las [descripciones SII](./sii-para-iva.md#descripciones-sii) predefinidas. El texto elegido se copia en **Descripción SII**, donde puede modificarlo.
        - **SII - Causa de Exención** (opcional): se propone la de la factura original.
        - **Descripción SII** (obligatorio): descripción de la operación que se envía a SII. Se propone la de la factura original.
    - Grupo **TicketBAI**:
        - **Código de Factura Rectificativa** (obligatorio): motivo de la rectificación, por ejemplo *Factura rectificativa: error fundado en derecho*. Cada opción corresponde a uno de los códigos **R1** a **R5**.
    - Grupo **Verifactu**:
        - **Tipo de Factura** (obligatorio): tipo de factura rectificativa (códigos **R1** a **R5**, ver [Claves Verifactu](./verifactu.md#claves-verifactu)). Se propone el configurado en el tipo de documento elegido.
        - **Descripción Operación** (obligatorio): se propone la descripción configurada en el tipo de documento elegido. Si el tipo de documento no tiene ninguna y solo se rectifica una factura, se propone la de la factura original.

    !!! info
        Cuando se seleccionan varias facturas, solo se proponen los valores que coinciden en todas ellas. Los demás campos aparecen vacíos y debe completarlos usted.

    !!! note
        En las facturas de compra, la ventana muestra otros campos. Consulte [Rectificaciones de compra](#rectificaciones-de-compra).

    Ejemplo del popup para una entidad legal con Verifactu, con el tipo de factura y la descripción propuestos desde el tipo de documento:

    ![](../../../../../../assets/user-guide/etendo-classic/optional-features/bundles/spain-localization/funcionalidades-generales-para-sifs/crear-rectificacion-vfactu.png)

6. Pulsar **Hecho**.

### Resultado

El sistema genera una nueva factura con las mismas líneas e importes que la factura original pero con **cantidades e importes en signo contrario**, ya vinculada a la original en la solapa **Factura Rectificativa**.

![](../../../../../../assets/user-guide/etendo-classic/optional-features/bundles/spain-localization/funcionalidades-generales-para-sifs/Rectificacion-negativo.png)

La nueva factura queda registrada como **rectificativa por diferencias**, con los datos del sistema de facturación ya informados:

- Grupo **Suministro Inmediato de Información (SII)**:
    - **Clave tipo factura**: Factura rectificativa.
    - **Tipo rectificativa**: Por diferencias.
    - **Motivo rectificación**, **Descripción SII** y **SII - Causa de Exención**: los indicados en el proceso.
- Grupo **Integración TicketBAI**:
    - **Factura Rectificativa**: marcada.
    - **Tipo de rectificativa**: Por diferencias.
    - **Código de Factura Rectificativa**: el indicado en el proceso.
- Grupo **Verifactu**:
    - **Tipo de Factura Rectificativa**: Por Diferencias.
    - **Tipo de Factura** y **Descripción Operación**: los indicados en el proceso.

Las fechas de la rectificativa se asignan automáticamente:

- **Fecha factura** y **Fecha contable**: la fecha del día en que se ejecuta el proceso.
- **Fecha de Operación**: la **Fecha de Operación** de la factura original; si la original no la tiene informada, la **Fecha factura** de la original. Así lo establece la Agencia Tributaria (AEAT) para las facturas rectificativas.

La rectificativa y la original quedan enlazadas también en su **Descripción**, con el mismo formato que usa la acción **Anular**:

- Al crearse, la rectificativa recibe como descripción `(*R*: <número de la original>) <descripción de la original>`, sin las referencias a otras rectificativas que tuviera la original.
- Al completarse la rectificativa, se añade al final de la descripción de la original `(*R* -> <número de la rectificativa>)`.

Por ejemplo, si la factura original F-0001 tiene la descripción *Material de oficina* y la rectificativa es R-0001, la rectificativa recibe la descripción `(*R*: F-0001) Material de oficina` y, al completarla, la original pasa a tener `Material de oficina (*R* -> R-0001)`.

Descripción de la rectificativa, con la referencia a la factura original:

![](../../../../../../assets/user-guide/etendo-classic/optional-features/bundles/spain-localization/funcionalidades-generales-para-sifs/descripcion-rectificativa.png)

Descripción de la factura original después de completar la rectificativa:

![](../../../../../../assets/user-guide/etendo-classic/optional-features/bundles/spain-localization/funcionalidades-generales-para-sifs/descripcion-original-rectificada.png)

La referencia en la original se añade al completar cualquier rectificativa enlazada en la solapa **Factura Rectificativa**, también si se creó manualmente. Si una factura tiene varias rectificativas parciales, su descripción acumula una referencia por cada una. Si se reactiva la rectificativa y se vuelve a completar, la referencia no se repite.

#### Rectificación en borrador

Si no se marca **Cancelar factura original**, la rectificativa queda en estado **Borrador** y el proceso muestra el mensaje *"Se crearon en borrador las siguientes rectificativas"* con un enlace a cada una.

Si la factura generada se completa sin modificarla, rectifica la factura original por su importe completo. Si en cambio se necesita registrar una corrección parcial, deben **editarse las líneas e importes** de la nueva factura antes de completarla, de modo que reflejen la rectificación real que se desea declarar.

!!! info
    Si la rectificación de una factura de venta debe declararse **por sustitución**, no marque **Cancelar factura original**. Antes de completar la factura en estado **Borrador**:

    1. Sustituya sus líneas e importes por los correctos (los de la factura que reemplaza a la original, no la diferencia).
    2. Modifique los campos del sistema de facturación según se indica en:

        - [SII: Facturas Rectificativas de Venta](./sii-para-iva.md#facturas-rectificativas-de-venta)
        - [Verifactu: Rectificación por Sustitución](./verifactu.md#rectificacion-por-sustitucion)

#### Cancelar la factura original

Con un sistema de facturación activo no es posible anular una factura completada. La opción **Cancelar factura original** es la alternativa. Por cada factura seleccionada, el proceso:

1. Crea la rectificativa por el importe completo.
2. La **completa**. El envío al sistema de facturación sigue el mismo circuito que el de cualquier otra factura completada, según la configuración de cada sistema (por ejemplo, el proceso de envío programado).
3. Registra un cobro de importe cero que compensa la factura original con la rectificativa, de modo que ambas quedan saldadas. Es lo mismo que ocurre al anular una factura.

!!! warning
    Esta operación no se puede deshacer: la rectificativa queda completada y ya no se puede modificar ni anular. Si necesita revisarla o ajustarla antes de completarla, deje sin marcar **Cancelar factura original**.

Solo se salda lo que la factura original tiene pendiente de cobro. Si la original ya se había cobrado, en todo o en parte, ese importe queda pendiente en la rectificativa y corresponde a lo que hay que devolver al cliente. Registre la devolución como un pago independiente.

| Factura original | Rectificativa | Importe compensado (cobro de importe cero) | Queda pendiente en la rectificativa |
| --- | --- | --- | --- |
| Sin cobrar (100) | -100 | 100 | 0 |
| Cobrada en parte (40 de 100) | -100 | 60 | -40, a devolver al cliente |
| Cobrada del todo (100) | -100 | Ninguno (no se genera cobro) | -100, a devolver al cliente |

En el cobro generado, de importe cero, se ven las dos facturas compensadas: la original por su importe pendiente y la rectificativa por el mismo importe en negativo.

![](../../../../../../assets/user-guide/etendo-classic/optional-features/bundles/spain-localization/funcionalidades-generales-para-sifs/cobro-cancelacion-factura.png)

Para registrar este cobro, el sistema usa la cuenta financiera configurada en el cliente, siempre que admita el método de pago de la factura. Si no lo admite, usa cualquier otra cuenta financiera que sí lo admita.

!!! info
    En las facturas de compra funciona igual, pero se registra un **pago** de importe cero en lugar de un cobro, con la cuenta financiera de compras configurada en el proveedor. Si la factura original ya se había pagado, en todo o en parte, ese importe queda pendiente en la rectificativa y corresponde a lo que hay que reclamar al proveedor.

Una factura **no se cancela**, y no se crea ninguna rectificativa para ella, en estos casos:

- Ya tiene rectificativas completadas.
- Tiene un cobro registrado pero aún pendiente de ejecución. Ejecute o cancele ese cobro y vuelva a lanzar el proceso.
- Tiene importe pendiente de cobro y no hay ninguna cuenta financiera que acepte su método de pago.
- La rectificativa no se pudo completar, por ejemplo porque no superó alguna validación al completarse (datos del sistema de facturación, límite de importe, etc.). En ese caso no se conserva ninguna rectificativa en borrador.

Cada factura se procesa por separado: si una falla, el resto de la selección se procesa igualmente. Al terminar, el proceso muestra un mensaje con:

- Las rectificativas completadas y saldadas, indicando cuáles quedan pendientes de devolución.
- Las rectificativas completadas que no se pudieron saldar, con el motivo. En ese caso, la rectificativa ya está completada y usted debe registrar manualmente el cobro que salda ambas facturas.
- Las facturas que no se pudieron cancelar, con el motivo.

Cada lista muestra las tres primeras facturas como enlaces y un enlace para ver todas. Si hay varios motivos de error, el enlace **ver errores** los muestra.

![](../../../../../../assets/user-guide/etendo-classic/optional-features/bundles/spain-localization/funcionalidades-generales-para-sifs/mensaje-rectificativas-multiple.png)

![](../../../../../../assets/user-guide/etendo-classic/optional-features/bundles/spain-localization/funcionalidades-generales-para-sifs/popup-rectificativas-errores.png)

### Límites de importe

Una factura no puede rectificarse por más de su importe. El importe pendiente de rectificar es el importe neto (sin impuestos) de la factura original menos el de sus rectificativas **completadas** o cerradas; las rectificativas en borrador no se tienen en cuenta.

- Sin **Cancelar factura original**, se crea la rectificativa mientras quede importe pendiente de rectificar. Las facturas que ya no tienen importe pendiente no se rectifican y se indican en el mensaje: *"No se pudieron crear las rectificativas de las facturas ...: se excedería el importe pendiente de rectificar de cada factura."*
- Con **Cancelar factura original**, solo se cancelan las facturas que no tienen ninguna rectificativa completada.
- Al completar una rectificativa, el sistema comprueba que el total rectificado (sumando esta rectificativa y las ya completadas) no supere el importe de la factura original. Si lo supera, la rectificativa no se puede completar y aparece el mensaje *"La rectificativa excede el importe pendiente de rectificar de la factura original."*, seguido del número de la factura original. Esto también afecta a las rectificativas en borrador creadas antes: por ejemplo, si se crean dos rectificativas en borrador por el importe total y se completa la primera, la segunda ya no podrá completarse.

    ![](../../../../../../assets/user-guide/etendo-classic/optional-features/bundles/spain-localization/funcionalidades-generales-para-sifs/error-excede-importe.png)

### Rectificaciones de compra

En compras, la factura rectificativa representa la **factura rectificativa que emitió el proveedor**, con su propio número. El proceso **Crear Rectificación** de la ventana **Factura (Proveedor)** la registra a partir de la factura original, y se puede informar al [SII](./sii-para-iva.md#facturas-rectificativas-de-compra) y al [Libro Registro de Operaciones Económicas (LROE) de Bizkaia](./ticketbai-batuz.md#facturas-rectificativas-de-compra-en-batuz).

!!! warning
    Si la factura original se registró mal por un error propio (y no porque el proveedor la haya rectificado), no cree una rectificativa: corrija la factura original y envíela de nuevo como modificación. Consulte [Modificación en SII](./sii-para-iva.md#modificacion-en-sii).

#### Configuración necesaria

- Un [tipo de documento rectificativo](#tipos-de-documento-rectificativos) de factura de proveedor (categoría **AP factura**), con una secuencia marcada como rectificativa.
- Para informarla al SII, la entidad legal debe tener una [configuración SII](./sii-para-iva.md#configuracion-sii) activa.
- Para informarla al LROE, la organización debe tener una [configuración TBAI](./ticketbai-batuz.md#configuracion-tbai) con destino **Bizkaia**.

#### Diferencias en la ventana del proceso

- **Tipo de documento**: solo ofrece tipos de documento rectificativos de factura de proveedor.
- **Referencia del proveedor**:
    - Número de la factura rectificativa que emitió el proveedor.
    - Opcional en esta ventana, pero obligatoria antes de enviar la rectificativa.
    - Solo aparece cuando se rectifica una única factura.
    - No indique el número de la factura original: la AEAT o Batuz rechazarían la rectificativa por duplicada. La rectificativa no copia la referencia del proveedor de la original.
- Grupo **Suministro Inmediato de Información (SII)**:
    - **Motivo rectificación**: igual que en ventas.
    - **Descripción maestro SII compras**: sustituye a la **Descripción maestro SII** de ventas.
    - **Descripción SII**: igual que en ventas.
    - No muestra **SII - Causa de Exención**.
- Grupo **TicketBAI**:
    - **Código de Factura Rectificativa**: solo si la organización tiene destino Bizkaia.
    - Con destino Gipuzkoa o Álava el grupo no se muestra, porque esas haciendas no reciben facturas de compra.
- Grupo **Verifactu**: no se muestra, porque Verifactu solo cubre facturas emitidas.

![](../../../../../../assets/user-guide/etendo-classic/optional-features/bundles/spain-localization/funcionalidades-generales-para-sifs/crear-rectificacion-compra.png)

Si la **Referencia del proveedor** se deja vacía, o si se rectifican varias facturas a la vez, al terminar el proceso aparece el aviso *"Complete la referencia del proveedor de las rectificativas con el número de la factura rectificativa que emitió el proveedor."* Rellene ese campo en cada rectificativa antes de enviarla: sin él no se puede informar al SII ni al LROE.

![](../../../../../../assets/user-guide/etendo-classic/optional-features/bundles/spain-localization/funcionalidades-generales-para-sifs/aviso-referencia-proveedor.png)

#### Datos que se rellenan en la rectificativa

- Grupo **Suministro Inmediato de Información (SII)**:
    - **Clave tipo factura**: Factura rectificativa.
    - **Tipo rectificativa**: Por diferencias.
    - **Motivo rectificación** y **Descripción SII**: los indicados en el proceso.
    - **Fecha registro contable**: la fecha de la rectificativa. Si está activa la opción de [alta en SII de facturas de compra tras su contabilización](./sii-para-iva.md#configuracion-alta-de-factura-de-compra-solo-tras-su-contabilizacion), queda vacía y se rellena al contabilizar.
- Grupo **Integración TicketBAI** (solo con destino Bizkaia):
    - **Factura Rectificativa**: marcada.
    - **Código de Factura Rectificativa**: el indicado en el proceso.
    - **Tipo de rectificativa**: Por diferencias.
    - **Fecha registro contable**: la fecha de la rectificativa, no la de la original.

![](../../../../../../assets/user-guide/etendo-classic/optional-features/bundles/spain-localization/funcionalidades-generales-para-sifs/rectificativa-compra-sii.png)

![](../../../../../../assets/user-guide/etendo-classic/optional-features/bundles/spain-localization/funcionalidades-generales-para-sifs/rectificativa-compra-batuz.png)

Ambas fechas se pueden modificar en la factura mientras no se haya enviado.

!!! info
    Las facturas de compra rectificativas solo pueden ser **por diferencias**. La rectificación por sustitución no está soportada en compras.

---

This work is licensed under :material-creative-commons: :fontawesome-brands-creative-commons-by: :fontawesome-brands-creative-commons-sa: [ CC BY-SA 2.5 ES](https://creativecommons.org/licenses/by-sa/2.5/es/){target="_blank"} by [Futit Services S.L](https://etendo.software){target="_blank"}.