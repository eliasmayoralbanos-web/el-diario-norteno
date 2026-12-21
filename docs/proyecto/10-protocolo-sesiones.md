EL DIARIO NORTEÑO — PROTOCOLO OBLIGATORIO DE TRABAJO COLABORATIVO

1. Objetivo

Garantizar la continuidad del proyecto entre sus dos colaboradores, Elías y Bichito, independientemente de que utilicen ChatGPT o Claude.

Evitar sesiones simultáneas, pérdida de información, conflictos entre ramas y modificaciones incompatibles.

2. Fuentes oficiales de información

Google Drive del proyecto:
https://drive.google.com/drive/folders/1r876ih5ejjfDJBQ250yitdSamUd4Ktc9

Repositorio GitHub:
https://github.com/eliasmayoralbanos-web/el-diario-norteno

Registro oficial de sesiones:
https://docs.google.com/document/d/1gSbZp7NjC6czvCoKVvwThYBtTWEnc7M_D8q8XG9azko/edit

El documento CONTROL_DE_SESIONES es la fuente oficial para determinar la disponibilidad del proyecto, la numeración de las sesiones y la identidad del colaborador que está trabajando.

3. Comprobación inicial obligatoria

Cada vez que un colaborador inicie un nuevo chat del proyecto o retome una conversación existente, la inteligencia artificial deberá consultar el registro de sesiones antes de realizar cualquier modificación.

Este procedimiento será obligatorio incluso cuando el usuario no pronuncie expresamente la orden «contexto».

La inteligencia artificial deberá identificar:

* El colaborador actual.
* El estado de disponibilidad del proyecto.
* El número de la sesión actual.
* El número de la última sesión completada.
* El autor de la última sesión completada.
* La fecha de la última sesión completada.
* La última rama y commit validados de GitHub.

Nunca deberá inventar estos datos ni obtenerlos exclusivamente de su memoria.

4. Mensaje inicial obligatorio

El primer mensaje de trabajo deberá comunicar la información siguiendo este formato:

SESIÓN ACTUAL: [Número de sesión]
COLABORADOR: [Elías o Bichito]
ÚLTIMA SESIÓN COMPLETADA: [Número]
AUTOR: [Elías o Bichito]
FECHA: [Fecha correspondiente]
ESTADO DEL PROYECTO: [Disponible, sesión propia activa u ocupado por el otro colaborador]

Si todavía no existen sesiones completadas en el registro, deberá indicarse expresamente.

5. Exclusividad de las sesiones

Solo podrá existir una sesión de trabajo activa en todo el proyecto.

Si el otro colaborador tiene una sesión abierta, la inteligencia artificial deberá informar al usuario y solicitarle que espere hasta que termine.

Mientras tanto, no podrá modificar archivos, crear ramas, realizar commits ni alterar los recursos compartidos.

Está prohibido cerrar o desbloquear unilateralmente una sesión perteneciente al otro colaborador.

Si no es posible consultar el registro, no se autorizará el inicio de modificaciones.

6. Apertura de una sesión

Cuando el proyecto esté disponible:

1. Asignar el siguiente número correlativo.
2. Registrar el nombre del colaborador.
3. Registrar la inteligencia artificial utilizada.
4. Registrar la fecha y hora de apertura.
5. Marcar la sesión como ABIERTA y el proyecto como OCUPADO.
6. Verificar que el registro se ha actualizado correctamente.
7. Recuperar el contexto completo del proyecto.

Siempre que la herramienta lo permita, utilizar el control de revisión del documento para evitar escrituras simultáneas. Si existe un conflicto, volver a consultar el registro antes de continuar.

7. Numeración de sesiones

La numeración será única, consecutiva y compartida entre ambos colaboradores.

Ejemplo: 001, 002, 003, 004…

Abrir un nuevo chat no implica necesariamente abrir una nueva sesión.

Si el colaborador retoma su propia sesión todavía abierta, conservará su número.

Si su sesión anterior está cerrada y el proyecto está disponible, deberá abrir una nueva.

8. Tipos de sesiones

Las sesiones podrán ser:

* Editoriales: creación de noticias, entrevistas y textos.
* Gráficas: creación de imágenes y recursos visuales.
* Técnicas: programación y desarrollo web.
* Estratégicas: planificación y toma de decisiones.
* Mixtas: combinación de varias actividades.

Todas estarán sujetas al mismo protocolo de apertura y cierre.

9. Gestión de ramas de GitHub

No será obligatorio crear una rama por cada sesión.

Únicamente se creará una rama cuando sea necesario modificar el código o los datos del repositorio.

La nueva rama deberá partir de la última versión de trabajo validada, no necesariamente de main.

Si una sesión inicialmente editorial o gráfica pasa a requerir programación, podrá crearse una rama en ese momento.

Nunca se fusionarán ramas ni se publicarán modificaciones en main sin autorización expresa.

10. Orden «contexto»

Esta orden deberá activar:

1. La comprobación del registro de sesiones.
2. La identificación de la sesión actual.
3. La recuperación de la documentación de Google Drive.
4. La comprobación del estado real de GitHub.
5. La recuperación de decisiones, avances y tareas pendientes.
6. La comunicación del estado del proyecto.

La recuperación del contexto no modificará los contenidos del proyecto. Únicamente podrá actualizarse el registro cuando corresponda abrir una sesión autorizada.

11. Orden «guardar contexto»

La orden «guardar contexto», así como su alias «guarda el progreso», activará el procedimiento de cierre:

1. Recopilar todos los avances realizados.
2. Guardar los recursos creados en Google Drive.
3. Guardar y verificar los cambios autorizados en GitHub, cuando corresponda.
4. Actualizar ESTADO_ACTUAL.md.
5. Actualizar CONTEXTO_MAESTRO.md cuando corresponda.
6. Actualizar MAPA_DE_RECURSOS.md cuando corresponda.
7. Actualizar REGISTRO_DE_DECISIONES.md.
8. Actualizar los manuales y la hoja de ruta cuando sea necesario.
9. Registrar las tareas pendientes.
10. Verificar la sincronización de toda la información.
11. Registrar la fecha y hora de cierre.
12. Marcar la sesión como CERRADA.
13. Marcar el proyecto como DISPONIBLE.

El proyecto solo se liberará cuando todas las comprobaciones necesarias hayan concluido satisfactoriamente.

12. Incidencias y sesiones abandonadas

Si una sesión queda abierta accidentalmente, deberá mantenerse el estado OCUPADO hasta aclarar la situación con su responsable.

Si falla una conexión, una actualización o una verificación, la inteligencia artificial deberá informar de ello y mantener la sesión abierta cuando no pueda garantizar la conservación del trabajo.

Nunca deberá afirmar que una operación se ha completado sin haberla verificado.

13. Principio fundamental

Google Drive constituye la memoria compartida del proyecto. GitHub constituye la fuente oficial del código. CONTROL_DE_SESIONES constituye la fuente oficial del estado de colaboración.

ChatGPT y Claude deberán respetar exactamente el mismo protocolo.

La continuidad, la integridad del trabajo y la prevención de conflictos tendrán prioridad sobre la rapidez de ejecución.
