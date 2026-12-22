---
title: TicketBai y Batuz
tags:
    - Localización Española
    - Ticketbai
    - Tbai
    - Batuz
    - Bizkaia
    - Álava
    - Factura
    - Gipuzkoa

---

# TicketBai y Batuz

:octicons-package-16: Javapackage: `com.smf.ticketbai`

## Introducción

Las funcionalidades de **TicketBai** y **Batuz** en Etendo ofrecen una solución integral para el cumplimiento de las normativas fiscales en el País Vasco, orientado a garantizar la **transparencia**, **reducir el fraude fiscal**, y **asegurar la correcta emisión de facturas** electrónicas certificadas.

**TicketBai** es obligatorio para **todas las personas y entidades que realicen actividades económicas** en Álava, Bizkaia o Gipuzkoa (salvo algunas exoneraciones concretas). En Bizkaia, esta obligación forma parte del proyecto **Batuz**, que añade el Libro Registro de Operaciones Económicas (LROE) y la generación de borradores de IVA, Sociedades y Renta.

!!! note "Diferencias territoriales"
    - **TicketBai**: Obligatorio en Álava, Bizkaia y Gipuzkoa
    - **Batuz (LROE)**: Exclusivo de Bizkaia

A través de este módulo, Etendo facilita la **automatización de procesos** clave como la **emisión**, **validación** y **envío en tiempo real** de facturas a las haciendas forales. El sistema garantiza la trazabilidad de las transacciones mediante la firma electrónica de las facturas y la transmisión telemática a las autoridades fiscales.

## Descripción del Módulo

El módulo permite:

- Enviar **automáticamente** los archivos XML con las facturas a las haciendas forales (Gipuzkoa, Bizkaia o Álava).
- Recibir los XML de respuesta con la confirmación del envío de las facturas.

La implementación cubre:

1. **Cumplimiento** de las normativas fiscales tanto para TicketBai como para Batuz.
2. **Automatización** del envío de facturas emitidas a la administración tributaria.
3. **Gestión de procesos** como el registro de facturas en TBAI y el registro de facturas de compra en Batuz.
4. **Historial** de todas las facturas enviadas a las administraciones tributarias.
## Contenido del Módulo

Al instalar este módulo, el usuario podrá comprobar que:

1. Se crearán nuevas ventanas:

    - **Configuración TBAI**, donde se podrán configurar todos los parámetros necesarios para el envío correcto de los registros de facturas a **TicketBai/Batuz**, incluyendo los destinos **Gipuzkoa**, **Bizkaia** y **Álava**.

    - **TBAI Facturas Enviadas**, donde se podrá revisar el historial completo de todas las facturas enviadas tanto a **TicketBai** como a **Batuz**.

2. Se crean **nuevos campos y pestañas** relativos a TicketBai/Batuz en la ventana de **Factura (Cliente)** y **Factura (Proveedor)**, para añadir la información requerida por estos sistemas para el registro de las facturas.

3. Se añade un botón en las ventanas de **Factura (Cliente)** y **Factura (Proveedor)**, con el fin de registrar las facturas de manera electrónica:

    - **En Factura (Cliente)** para Registrar factura en **TicketBai**.
    - En **Factura (Proveedor)** para Registrar factura en **Batuz**.

4. Se generan nuevos procesos en la ventana **Procesamiento de Peticiones**, denominados:

    - **Registrar facturas en TicketBai**, configurables para cada Organización o "Entidad Legal", permitiendo el alta masiva de facturas en TicketBai con la cadencia de envío configurada.

    - **Registrar facturas en Batuz**, para registrar facturas de compra en Batuz, también configurables para cada Organización o "Entidad Legal", permitiendo el alta masiva con la cadencia de envío configurada.

## Configuración

### Proceso de actualización de Fecha de Operación

Se recomienda ejecutar el proceso [Rellenar Fechas de Operación](./funcionalidades-generales-para-sifs.md#rellenar-fechas-de-operacion) si se está actualizando el módulo a las versiones **1.25.0**, **2.11.0** o posteriores para actualizar los valores de Fecha de Operación en facturas previas a la actualización.

### Dataset

Una vez instalado el módulo, será necesario aplicar el dataset proporcionado para completar la integración de TicketBai/Batuz. Para ello, siga los siguientes pasos:

1.  Acceda a la ventana "**Gestión del módulo de Empresa**".

2.  En esta ventana, seleccione el dato de referencia "**TicketBai Integration**".

3.  Aplique este dataset a la organización *****


![](../../../../../../assets/user-guide/etendo-classic/optional-features/bundles/spain-localization/tbai/dataset.png)

A continuación, si el proceso se ha ejecutado correctamente, el sistema mostrará una pantalla similar a la siguiente:

![](../../../../../../assets/user-guide/etendo-classic/optional-features/bundles/spain-localization/tbai/successful_dataset.png)

Este dataset proveerá los datos necesarios para gestionar el envío de facturas a Gipuzkoa, Bizkaia y Álava.

### Certificado Digital

Antes de configurar el envío de facturas a TicketBAI, es necesario cargar el certificado digital en la organización legal correspondiente. TicketBAI utiliza directamente el certificado almacenado en la sección **Certificado Digital** de la ventana **Organización**.

Para cargar o actualizar el certificado, consulte la sección [Carga de Certificados Digitales](./funcionalidades-generales-para-sifs.md#carga-de-certificados-digitales).

### Configuración TBAI

:material-menu: `Aplicación` > `Gestión Financiera` > `Sistemas de Facturación` > `TicketBAI` > `Configuración TBAI`

La ventana de Configuración TBAI le permitirá ajustar los parámetros necesarios para comenzar a enviar facturas a través de TicketBai o Batuz. A continuación, se describen los campos principales a configurar:

- **Organización**: Seleccione la organización o entidad legal que será responsable del envío de los registros de facturas.

- **Destino**: Elija el destino **Gipuzkoa**, **Bizkaia** o **Álava** previamente creado por el dataset.

- **Fecha Acogido TBAI**: Especifique la fecha en la que la organización se acoge al sistema TBAI.

- **Entorno de producción**: Seleccione esta opción si los registros de facturas deben ser enviados al entorno productivo. Si está realizando pruebas, desmarque esta opción para usar un entorno de test.

- **Descripción de Facturas**: Indique el texto que se incluirá en el campo **DescripcionFactura** del XML enviado.

- **Utilizar descripción también para nombre de producto**: Si está activado, se usará el valor de DescripcionFactura en el campo **DescripcionDetalle** del XML de la factura.

- **Auto enviar facturas al completarse**: Active esta opción si desea que las facturas se envíen automáticamente cuando alcancen el estado de "Completado".

- **Ruta de Reporte Jasper**: Especifique la ubicación de la plantilla Jasper que se utilizará para imprimir el reporte de la factura.

- **Validar factura anterior**: Active esta opción para que el sistema verifique si la factura anterior fue enviada correctamente antes de enviar la actual. Si no fue enviada, se mostrará una advertencia y se cancelará el envío.

![](../../../../../../assets/user-guide/etendo-classic/optional-features/bundles/spain-localization/tbai/tbai_conf.png)

![](../../../../../../assets/user-guide/etendo-classic/optional-features/bundles/spain-localization/tbai/tbai_config_bizkaia.png)

![](../../../../../../assets/user-guide/etendo-classic/optional-features/bundles/spain-localization/tbai/tbai_config_alava.png)


### Rango de impuesto

Al configurar los impuestos en el sistema, es importante completar correctamente los campos relacionados con los **regímenes de IVA** y las **causas de exención o no sujeción**. Estas configuraciones se realizan desde la ventana **Rango de Impuesto**. A continuación, se detallan los campos que deben ser completados según cada caso:

1. **Clave de Régimen Especial de IVA**
    Este campo debe completarse cuando se aplique un régimen especial de IVA. Esto permitirá que el sistema identifique el régimen aplicable en las facturas enviadas.

    *Condición de visualización: Se muestra si no aplica exención y no sujeción.*

2. **Causa de No Sujeción**
    Este campo debe completarse en aquellos casos donde el impuesto no esté sujeto a IVA. Este campo es necesario para facturas que no están sujetas a impuestos por alguna razón específica.

    *Condición de visualización: Se muestra cuando no está sujeta a impuestos*.

3. **Causa de Exención**
    En los casos donde la factura esté exenta de IVA, se deberá seleccionar la causa de exención. Este campo es obligatorio cuando la factura está exenta de impuestos y debe justificar dicha exención al enviar los datos.

    *Condición de visualización: Se muestra cuando la factura está exenta de impuestos*.


### TBAI Facturas enviadas

:material-menu: `Aplicación` > `Gestión Financiera` > `Sistemas de Facturación` > `TicketBAI` > `TBAI Facturas Enviadas`

En la ventana de **TBAI Facturas Enviadas**, es posible visualizar todas las facturas que han sido enviadas desde la organización en la que está trabajando. Esta herramienta permite llevar un control detallado de los **envíos realizados**, facilitando la **gestión** y el **seguimiento** de las facturas que se han transmitido a través del sistema TicketBai o Batuz.

![](../../../../../../assets/user-guide/etendo-classic/optional-features/bundles/spain-localization/tbai/sent-invoice.png)


### Secuencia de encadenamiento para TBAI 

Antes de realizar el primer envío de facturas, es esencial configurar correctamente el tipo de documento de las facturas que se enviarán.

1. Acceder a la ventana "**Tipo de Documento**": En este registro encontrará un campo denominado "**Secuencia de Encadenamiento para TBAI**". Este campo es clave para llevar un control preciso de las facturas que ya han sido enviadas o que se ha intentado enviar.

2.  Crear una nueva Secuencia de Encadenamiento para TBAI:

    - Ingrese un nombre apropiado en el campo "**Name**".
    - Active la opción **Auto Numbering**. No es necesario modificar los campos adicionales que aparecerán tras activar esta opción.

![](../../../../../../assets/user-guide/etendo-classic/optional-features/bundles/spain-localization/tbai/tbai_sequence.png)

### Tipo de Documento para Facturas Rectificativas

Para realizar facturas rectificativas a enviar a TicketBai, es necesario primero crear un [tipo de documento rectificativo](./funcionalidades-generales-para-sifs.md#tipos-de-documento-rectificativos) que se utilizará específicamente para este tipo de facturas.

- La secuencia utilizada en este tipo debe tener un valor en el campo "**Prefijo**". El prefijo asignado debe cumplir con las siguientes reglas:
    
    * Debe ser menor a 20 caracteres.
    * No debe contener minúsculas.
    * No debe contener las letras I, Ñ, O, W.
    * No debe utilizar acentos.
    * Puede utilizarse el guión medio (-).

    ![](../../../../../../assets/user-guide/etendo-classic/optional-features/bundles/spain-localization/tbai/rectificative_sequence.png)

    Si la secuencia creada/elegida es transaccional, debe tenerse en cuenta que el campo "**Prefijo**" seguirá las normas de formato del campo "**Mask**". Es decir, habrá caracteres reservados que cambiarán su valor cuando se asigne un número de documento a la factura. 
    
    La documentación de [Secuencias](../../../basic-features/financial-management/accounting/setup/document-sequence.md#enmascaramiento-de-secuencias) de Etendo muestra los distintos caracteres reservados y el valor por el que se reemplaza cada uno.

!!! tip
    Una vez configurado el tipo de documento rectificativo, en lugar de crear manualmente una nueva factura de venta desde cero para la rectificación, puede utilizar el proceso [Crear Rectificación](./funcionalidades-generales-para-sifs.md#crear-rectificacion) como alternativa más rápida. Este genera automáticamente, a partir de la factura original ya completada, una nueva factura ya vinculada a ella en la solapa **Factura Rectificativa**, con los mismos importes en signo contrario. La nueva factura ya está marcada como rectificativa por diferencias y lleva el código de factura rectificativa indicado en el proceso.

## Proceso de Envío de Factura

=== "TicketBai"
    1. Creación de Factura de Venta
        
        Para iniciar el proceso, cree una factura de venta utilizando una organización que tenga configurada la opción de TicketBai. Esta configuración se realiza desde la ventana de "**Configuración TBAI**" en el sistema. Si la factura a crear es rectificativa, se debe utilizar para la misma un tipo de documento marcado como Rectificativo, y una secuencia configurada con un prefijo.

    2.  Registro de Factura en TicketBai

        Una vez completada la factura, se habilitará un botón titulado "**Registrar Factura en TBAI**". Al presionar este botón, se iniciará el proceso de envío de la factura a la plataforma TicketBai.
        ![](../../../../../../assets/user-guide/etendo-classic/optional-features/bundles/spain-localization/tbai/register_invoice.png)

    3.  Resultado del Proceso

        - Si el envío es exitoso, el sistema mostrará un mensaje de confirmación indicando que la factura ha sido registrada correctamente en TicketBai.
        - En caso de error, se mostrará un mensaje con una descripción detallada del fallo, permitiendo identificar y resolver el problema.

        ![](../../../../../../assets/user-guide/etendo-classic/optional-features/bundles/spain-localization/tbai/successfully_sent.png)


    ### Detalle del Envío a TicketBai

    Además del botón para registrar la factura, existe una solapa denominada "**TicketBai**" dentro de la factura. Esta sección muestra información relevante sobre el proceso de envío de la factura a la plataforma TicketBai, incluyendo:

    -   **Estado del Envío**: Indica si la factura ha sido recibida exitosamente por la plataforma.
    -   **Descripción**: Proporciona información adicional sobre el estado del envío. En caso de error, esta descripción incluirá detalles específicos que ayudarán a identificar el problema.

    En la misma pestaña, se encuentra un apartado de **Adjuntos** donde se almacena la respuesta que TicketBai devuelve. Este archivo es generado en formato XML y contiene los detalles técnicos sobre el resultado del proceso de envío.

    ### Envío Automático 

    Dentro de la ventana "**Procesamiento de Peticiones**" se ha creado un proceso "**Registrar facturas en TBAI**", que puede configurarse para cada organización o entidad legal.

    Tal y como sucede con otros procesos de Etendo, éstos podrán configurarse para ser ejecutados de forma inmediata, planificada o programada con una cierta frecuencia, donde permitirán el alta masiva de facturas en Ticketbai con la cadencia de envío configurada.
    ![](../../../../../../assets/user-guide/etendo-classic/optional-features/bundles/spain-localization/tbai/process_request.png)

=== "Batuz"

    1. Creación de Factura de Compra
        
        Para iniciar el proceso, cree una factura de compra utilizando una organización que tenga configurada el destino Bizkaia. Esta configuración se realiza desde la ventana de "**Configuración TBAI**" en el sistema. Si la factura a crear es rectificativa, se debe utilizar para la misma un tipo de documento marcado como Rectificativo. Consulte [Facturas Rectificativas de Compra en Batuz](#facturas-rectificativas-de-compra-en-batuz).

    2.  Registro de Factura en Batuz

        Una vez completada la factura, se habilitará un botón titulado "**Registrar Factura en Batuz**". Al presionar este botón, se iniciará el proceso de envío de la factura a Batuz.
        ![](../../../../../../assets/user-guide/etendo-classic/optional-features/bundles/spain-localization/tbai/register_invoice_batuz.png)

    3.  Resultado del Proceso

        - Si el envío es exitoso, el sistema mostrará un mensaje de confirmación indicando que la factura ha sido registrada correctamente en Batuz.
        - En caso de error, se mostrará un mensaje con una descripción detallada del fallo, permitiendo identificar y resolver el problema.

        ![](../../../../../../assets/user-guide/etendo-classic/optional-features/bundles/spain-localization/tbai/successfully_sent_batuz.png)


    ### Detalle del Envío a Batuz

    Además del botón para registrar la factura, existe una solapa denominada "**Batuz**" dentro de la factura. Esta sección muestra información relevante sobre el proceso de envío de la factura a Batuz, incluyendo:

    -   **Estado del Envío**: Indica si la factura ha sido recibida exitosamente por la plataforma.
    -   **Descripción**: Proporciona información adicional sobre el estado del envío. En caso de error, esta descripción incluirá detalles específicos que ayudarán a identificar el problema.

    En la misma pestaña, se encuentra un apartado de **Adjuntos** donde se almacena la respuesta que Batuz devuelve. Este archivo es generado en formato XML y contiene los detalles técnicos sobre el resultado del proceso de envío.

    ### Envío Automático 

    Dentro de la ventana "**Procesamiento de Peticiones**" se ha creado un proceso "**Registrar facturas de compra a Batuz**", que puede configurarse para cada organización o entidad legal.

    Tal y como sucede con otros procesos de Etendo, estos podrán configurarse para ser ejecutados de forma inmediata, planificada o programada con una cierta frecuencia, donde permitirán el alta masiva de facturas en Batuz con la cadencia de envío configurada.
    ![](../../../../../../assets/user-guide/etendo-classic/optional-features/bundles/spain-localization/tbai/process_request_batuz.png)

    ### Facturas Rectificativas de Compra en Batuz

    Las facturas de compra rectificativas se informan en el LROE de Bizkaia (modelo 240, libro de facturas recibidas). Gipuzkoa y Álava no reciben facturas de compra.

    Si la organización tiene destino Bizkaia, el grupo **Integración TicketBAI** de la ventana **Factura (Proveedor)** muestra estos campos:

    - **Factura Rectificativa**: indica que la factura es rectificativa.
    - **Código de Factura Rectificativa**: motivo de la rectificación (códigos **R1** a **R5**).
    - **Tipo de rectificativa**: solo se admite **Por diferencias**.

    **Código de Factura Rectificativa** y **Tipo de rectificativa** solo aparecen al marcar **Factura Rectificativa**.

    ![](../../../../../../assets/user-guide/etendo-classic/optional-features/bundles/spain-localization/funcionalidades-generales-para-sifs/rectificativa-compra-batuz.png)

    Además, en la solapa **Factura Rectificativa** se deben indicar las facturas del proveedor que se rectifican, y en el campo **Referencia del Proveedor** el número de la factura rectificativa que emitió el proveedor.

    !!! tip
        Como alternativa más rápida a crear manualmente la factura rectificativa, puede utilizar el proceso [Crear Rectificación](./funcionalidades-generales-para-sifs.md#rectificaciones-de-compra) desde la factura de compra original. La nueva factura ya está marcada como rectificativa por diferencias y lleva el código de factura rectificativa indicado en el proceso.

    Antes del envío, Etendo valida que:

    - Estén informados el código y el tipo de factura rectificativa: *"Para enviar una factura de compra rectificativa al LROE hay que indicar el código y el tipo de factura rectificativa."*
    - La solapa **Factura Rectificativa** tenga entre 1 y 100 facturas: *"Una factura de compra rectificativa debe tener entre 1 y 100 facturas en la solapa Facturas Rectificativas."*
    - Cada factura rectificada tenga informada la **Referencia del Proveedor**: *"La factura rectificada ... no tiene informado el campo Referencia del Proveedor."*
    - El tipo de rectificativa sea Por diferencias: *"Las facturas de compra rectificativas solo pueden ser por diferencias (I). La rectificación por sustitución (S) no está soportada en compras."*

    A diferencia de las facturas de venta, en las de compra no se valida el prefijo de la secuencia, ya que se envían con el número de factura del proveedor y no con el número de documento.

    Es normal que en el fichero XML enviado el tipo de factura sea **F1**: el libro de facturas recibidas de Batuz no tiene un tipo de factura propio para las rectificativas. La rectificación se identifica por el código y el tipo de rectificativa que se añaden al fichero, junto con el número (referencia del proveedor) y la fecha de cada factura rectificada.

    !!! info
        La anulación de facturas de compra en el LROE no está soportada.

## Para saber más puede consultar:

### Gipuzkoa
- [Portal principal](https://www.gipuzkoa.eus/es/web/ogasuna/ticketbai)
- [Documentación técnica](https://www.gipuzkoa.eus/es/web/ogasuna/ticketbai/documentacion-y-normativa)

### Bizkaia (Batuz)
- [Portal principal de Batuz](https://www.batuz.eus/es/inicio)
- [Documentación técnica de Batuz](https://www.batuz.eus/es/documentacion-tecnica)

### Álava
- [Portal principal](https://web.araba.eus/es/hacienda/ticketbai)
- [Documentación técnica](https://web.araba.eus/es/hacienda/ticketbai/documentacion-tecnica)

This work is a derivative of [Openbravo Localización Española](https://wiki.openbravo.com/wiki/Openbravo_Localizaci%C3%B3n_Espa%C3%B1a){target="\_blank"} by [Openbravo Wiki](http://wiki.openbravo.com/wiki/Welcome_to_Openbravo){target="\_blank"}, used under [CC BY-SA 2.5 ES](https://creativecommons.org/licenses/by-sa/2.5/es/){target="\_blank"}. This work is licensed under [CC BY-SA 2.5](https://creativecommons.org/licenses/by-sa/2.5/){target="\_blank"} by [Etendo](https://etendo.software){target="\_blank"}.
