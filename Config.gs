/** Contrato funcional del formulario. Cambios habituales: aquí. */
var CONFIGURACION = {
  version: '1.0.0',
  spreadsheet_property: 'request-intake:spreadsheet-id',
  drive_property: 'request-intake:drive-root-folder-id',
  settings: {
    max_catalog_results: 12,
    max_upload_mb: 10,
    catalog_search_min_chars: 2
  }
};

var SHEETS = {
  REGISTRY: 'Atencion de requerimientos',
  MAINTENANCE: 'Mantenimiento de procesos',
  TEAM: 'Equipo',
  PROCESSES: 'BD Procesos',
  USERS: 'BD T&C',
  OUTBOX: 'Automation_outbox'
};

// Identidad permanente. code y label pueden cambiar; id no se reutiliza.
var REQUEST_TYPES = [
  {"id":"accesos_aris","code":"R1","parent_id":"","label":"Accesos de usuario en ARIS","status":"active","kind":"category","short_help":"Solicite acceso a ARIS o permisos para una carpeta.","long_help":"Solicite acceso a ARIS o permisos para una carpeta.","order":1,"flow":"","destination":"registry"},
  {"id":"acceso_diagramacion","code":"R1.1","parent_id":"accesos_aris","label":"Acceso de diagramación","status":"active","kind":"group","short_help":"Elija acceso para personal externo o interno.","long_help":"El personal interno ya dispone de visualización. El personal externo debe solicitar acceso. Los permisos de edición sin uso durante tres meses se retiran y deben solicitarse nuevamente.","order":2,"flow":"","destination":"registry"},
  {"id":"acceso_externo","code":"R1.1.1","parent_id":"acceso_diagramacion","label":"Acceso de diagramación para personal externo","status":"active","kind":"request","short_help":"El personal externo requiere evidencia de aprobación de su jefe.","long_help":"El personal externo requiere evidencia de aprobación de su jefe.","order":3,"flow":"acceso_externo","destination":"registry"},
  {"id":"acceso_interno","code":"R1.1.2","parent_id":"acceso_diagramacion","label":"Acceso de diagramación para personal interno","status":"active","kind":"request","short_help":"El personal interno solicita acceso de diagramación.","long_help":"El personal interno solicita acceso de diagramación.","order":4,"flow":"acceso_interno","destination":"registry"},
  {"id":"acceso_carpeta","code":"R1.2","parent_id":"accesos_aris","label":"Permiso de edición en carpeta","status":"active","kind":"request","short_help":"Solo las carpetas de la base de proyectos pueden recibir permisos de edición.","long_help":"Los permisos de edición se asignan únicamente sobre carpetas existentes en la base de proyectos. Abra la carpeta en ARIS y copie la URL del navegador.","order":5,"flow":"acceso_carpeta","destination":"registry"},
  {"id":"transferencia_diagramas_aris","code":"R2","parent_id":"","label":"Transferencia de diagramas ARIS","status":"active","kind":"category","short_help":"Suba, publique o descargue diagramas.","long_help":"Use Subir a proyectos si el diagrama aún no está listo para producción. Use Publicar para llevarlo a producción. Use Descargar para copiar un diagrama existente a proyectos y editarlo.","order":6,"flow":"","destination":"registry"},
  {"id":"subir_a_proyectos","code":"R2.1","parent_id":"transferencia_diagramas_aris","label":"Subir a proyectos","status":"active","kind":"group","short_help":"Mantenga el diagrama en proyectos antes de publicarlo.","long_help":"Mantenga el diagrama en proyectos antes de publicarlo.","order":7,"flow":"","destination":"registry"},
  {"id":"subir_xml","code":"R2.1.1","parent_id":"subir_a_proyectos","label":"Subir XML a proyectos","status":"active","kind":"request","short_help":"Suba un diagrama XML a proyectos.","long_help":"Suba un diagrama XML a proyectos.","order":8,"flow":"subir_xml","destination":"registry"},
  {"id":"publicar_produccion","code":"R2.2","parent_id":"transferencia_diagramas_aris","label":"Publicar en producción","status":"active","kind":"group","short_help":"Publique desde XML o desde un diagrama ARIS existente.","long_help":"Publique desde XML o desde un diagrama ARIS existente.","order":9,"flow":"","destination":"registry"},
  {"id":"publicar_desde_xml","code":"R2.2.1","parent_id":"publicar_produccion","label":"Publicar desde XML","status":"active","kind":"request","short_help":"Publique un diagrama proporcionado como XML.","long_help":"Publique un diagrama proporcionado como XML.","order":10,"flow":"publicar_desde_xml","destination":"registry"},
  {"id":"publicar_diagrama_aris","code":"R2.2.2","parent_id":"publicar_produccion","label":"Publicar diagrama ARIS existente","status":"active","kind":"request","short_help":"Publique un diagrama existente desde proyectos.","long_help":"Publique un diagrama existente desde proyectos.","order":11,"flow":"publicar_diagrama_aris","destination":"registry"},
  {"id":"descargar_diagrama","code":"R2.3","parent_id":"transferencia_diagramas_aris","label":"Descargar a proyectos","status":"active","kind":"request","short_help":"Copie a proyectos un diagrama de producción o de otro perímetro.","long_help":"Copie a proyectos un diagrama de producción o de otro perímetro.","order":12,"flow":"descargar_diagrama","destination":"registry"},
  {"id":"mantenimiento_procesos","code":"R3","parent_id":"","label":"Mantenimiento de procesos y variantes","status":"active","kind":"category","short_help":"Modifique datos de procesos o variantes con sustento del Process Owner.","long_help":"Modifique datos de procesos o variantes con sustento del Process Owner.","order":13,"flow":"","destination":"maintenance"},
  {"id":"cambiar_process_owner","code":"R3.1","parent_id":"mantenimiento_procesos","label":"Cambiar Process Owner","status":"active","kind":"request","short_help":"Cambie el responsable de un proceso N4 o una variante.","long_help":"Cambie el responsable de un proceso N4 o una variante.","order":14,"flow":"cambiar_process_owner","destination":"maintenance"},
  {"id":"modificar_n4","code":"R3.2","parent_id":"mantenimiento_procesos","label":"Modificar nombre o descripción de N4","status":"active","kind":"request","short_help":"Modifique un proceso N4 existente.","long_help":"Modifique un proceso N4 existente.","order":15,"flow":"modificar_n4","destination":"maintenance"},
  {"id":"modificar_variante","code":"R3.3","parent_id":"mantenimiento_procesos","label":"Modificar nombre o descripción de variante","status":"active","kind":"request","short_help":"Modifique una variante existente.","long_help":"Modifique una variante existente.","order":16,"flow":"modificar_variante","destination":"maintenance"},
  {"id":"crear_variante","code":"R3.4","parent_id":"mantenimiento_procesos","label":"Nueva variante","status":"active","kind":"request","short_help":"Cree una variante bajo un proceso N4 existente.","long_help":"Cree una variante bajo un proceso N4 existente.","order":17,"flow":"crear_variante","destination":"maintenance"},
  {"id":"eliminar_variante","code":"R3.5","parent_id":"mantenimiento_procesos","label":"Eliminar variante","status":"active","kind":"request","short_help":"Elimine una variante existente.","long_help":"Elimine una variante existente.","order":18,"flow":"eliminar_variante","destination":"maintenance"},
  {"id":"fusionar_variantes","code":"R3.6","parent_id":"mantenimiento_procesos","label":"Fusionar variantes","status":"active","kind":"request","short_help":"Fusione dos o más variantes existentes.","long_help":"Fusione dos o más variantes existentes.","order":19,"flow":"fusionar_variantes","destination":"maintenance"},
  {"id":"mover_variante","code":"R3.7","parent_id":"mantenimiento_procesos","label":"Mover variante","status":"active","kind":"request","short_help":"Mueva una variante a otro proceso N4.","long_help":"Mueva una variante a otro proceso N4.","order":20,"flow":"mover_variante","destination":"maintenance"},
  {"id":"ingresar_perimetro","code":"R3.8","parent_id":"mantenimiento_procesos","label":"Ingresar a perímetro","status":"active","kind":"request","short_help":"Ingrese un proceso N4 al perímetro.","long_help":"Ingrese un proceso N4 al perímetro.","order":21,"flow":"ingresar_perimetro","destination":"maintenance"},
  {"id":"retirar_perimetro","code":"R3.9","parent_id":"mantenimiento_procesos","label":"Salir de perímetro","status":"active","kind":"request","short_help":"Retire un proceso N4 del perímetro.","long_help":"Retire un proceso N4 del perímetro.","order":22,"flow":"retirar_perimetro","destination":"maintenance"},
  {"id":"servicio_wizard","code":"R4","parent_id":"","label":"Servicio Wizard","status":"active","kind":"category","short_help":"Solicite una implementación o envíe comentarios.","long_help":"Solicite una implementación o envíe comentarios.","order":23,"flow":"","destination":"registry"},
  {"id":"implementar_wizard","code":"R4.1","parent_id":"servicio_wizard","label":"Implementar Wizard","status":"active","kind":"request","short_help":"Solicite un Wizard para un nuevo servicio.","long_help":"Solicite un Wizard para un nuevo servicio.","order":24,"flow":"implementar_wizard","destination":"registry"},
  {"id":"comentarios_wizard","code":"R4.2","parent_id":"servicio_wizard","label":"Comentarios sobre Wizard","status":"active","kind":"request","short_help":"Comparta comentarios sobre un Wizard implementado.","long_help":"Comparta comentarios sobre un Wizard implementado.","order":25,"flow":"comentarios_wizard","destination":"registry"},
  {"id":"otras_consultas","code":"R5","parent_id":"","label":"Otras consultas","status":"active","kind":"category","short_help":"Realice una consulta o encuentre al equipo correspondiente.","long_help":"Realice una consulta o encuentre al equipo correspondiente.","order":26,"flow":"","destination":"registry"},
  {"id":"consulta_aris","code":"R5.1","parent_id":"otras_consultas","label":"Consulta sobre ARIS","status":"active","kind":"request","short_help":"Realice una consulta sobre ARIS.","long_help":"Realice una consulta sobre ARIS.","order":27,"flow":"consulta_aris","destination":"registry"},
  {"id":"consulta_madurez","code":"R5.2","parent_id":"otras_consultas","label":"Consulta sobre madurez","status":"active","kind":"request","short_help":"Realice una consulta sobre madurez.","long_help":"Realice una consulta sobre madurez.","order":28,"flow":"consulta_madurez","destination":"registry"},
  {"id":"consulta_gobierno_procesos","code":"R5.3","parent_id":"otras_consultas","label":"Consulta sobre gobierno de procesos","status":"active","kind":"request","short_help":"Realice una consulta sobre gobierno de procesos.","long_help":"Realice una consulta sobre gobierno de procesos.","order":29,"flow":"consulta_gobierno_procesos","destination":"registry"},
  {"id":"otra_consulta","code":"R5.4","parent_id":"otras_consultas","label":"Otra consulta","status":"active","kind":"request","short_help":"Realice otra consulta.","long_help":"Realice otra consulta.","order":30,"flow":"otra_consulta","destination":"registry"},
];

// Catálogo global de campos. Un campo se archiva globalmente solo cuando deja de usarse en todas las solicitudes activas.
var FIELDS = [
  {"id":"nombre_solicitante","status":"active","column":{"key":"nombre_solicitante","label":"Nombre del solicitante","aliases":[]}},
  {"id":"correo_solicitante","status":"active","column":{"key":"correo_solicitante","label":"Correo del solicitante","aliases":[]}},
  {"id":"p_registro","status":"active","column":{"key":"p_registro","label":"P-registro","aliases":[]}},
  {"id":"nombres","status":"active","column":{"key":"nombres","label":"Nombres","aliases":[]}},
  {"id":"apellidos","status":"active","column":{"key":"apellidos","label":"Apellidos","aliases":[]}},
  {"id":"motivo_acceso","status":"active","column":{"key":"motivo_acceso","label":"Motivo del acceso a ARIS","aliases":[]}},
  {"id":"sustento_jefatura","status":"active","column":{"key":"sustento_jefatura","label":"Sustento de aprobación del jefe","aliases":[]}},
  {"id":"url_carpeta_aris","status":"active","column":{"key":"url_carpeta_aris","label":"URL de la carpeta ARIS","aliases":[]}},
  {"id":"taxonomia_proceso","status":"active","column":{"key":"taxonomia_proceso","label":"Taxonomía del proceso o variante","aliases":[]}},
  {"id":"fuente_xml","status":"active","column":{"key":"fuente_xml","label":"XML","aliases":[]}},
  {"id":"mapa_roles","status":"active","column":{"key":"mapa_roles","label":"Mapa de roles","aliases":[]}},
  {"id":"diagrama_existente","status":"active","column":{"key":"diagrama_existente","label":"Diagrama ARIS existente","aliases":[]}},
  {"id":"url_diagrama_aris","status":"active","column":{"key":"url_diagrama_aris","label":"URL del diagrama ARIS","aliases":[]}},
  {"id":"es_process_owner","status":"active","column":{"key":"es_process_owner","label":"Es Process Owner","aliases":[]}},
  {"id":"sustento_process_owner","status":"active","column":{"key":"sustento_process_owner","label":"Sustento del Process Owner","aliases":[]}},
  {"id":"alcance_process_owner","status":"active","column":{"key":"alcance_process_owner","label":"Alcance del cambio de Process Owner","aliases":[]}},
  {"id":"entidad_origen","status":"active","column":{"key":"entidad_origen","label":"Entidad origen","aliases":[]}},
  {"id":"nuevo_process_owner","status":"active","column":{"key":"nuevo_process_owner","label":"Nuevo Process Owner","aliases":[]}},
  {"id":"cambiar_nombre","status":"active","column":{"key":"cambiar_nombre","label":"Cambiar nombre","aliases":[]}},
  {"id":"nombre_nuevo","status":"active","column":{"key":"nombre_nuevo","label":"Nuevo nombre","aliases":[]}},
  {"id":"cambiar_descripcion","status":"active","column":{"key":"cambiar_descripcion","label":"Cambiar descripción","aliases":[]}},
  {"id":"descripcion_nueva","status":"active","column":{"key":"descripcion_nueva","label":"Nueva descripción","aliases":[]}},
  {"id":"taxonomia_nueva_variante","status":"active","column":{"key":"taxonomia_nueva_variante","label":"Nueva taxonomía de variante","aliases":[]}},
  {"id":"usar_descripcion_n4","status":"active","column":{"key":"usar_descripcion_n4","label":"Usar descripción del N4","aliases":[]}},
  {"id":"comentario","status":"active","column":{"key":"comentario","label":"Comentario","aliases":[]}},
  {"id":"motivo","status":"active","column":{"key":"motivo","label":"Motivo","aliases":[]}},
  {"id":"variantes_fusionar","status":"active","column":{"key":"variantes_fusionar","label":"Variantes a fusionar","aliases":[]}},
  {"id":"entidad_destino","status":"active","column":{"key":"entidad_destino","label":"Entidad destino","aliases":[]}},
  {"id":"detalle_necesidad","status":"active","column":{"key":"detalle_necesidad","label":"Necesidad a cubrir","aliases":[]}},
  {"id":"cantidad_casos","status":"active","column":{"key":"cantidad_casos","label":"Cantidad estimada de casos","aliases":[]}},
  {"id":"impacto_esperado","status":"active","column":{"key":"impacto_esperado","label":"Impacto esperado","aliases":[]}},
  {"id":"tipo_comentario","status":"active","column":{"key":"tipo_comentario","label":"Tipo de comentario","aliases":[]}},
  {"id":"detalle_comentario","status":"active","column":{"key":"detalle_comentario","label":"Detalle del comentario","aliases":[]}},
  {"id":"consulta","status":"active","column":{"key":"consulta","label":"Consulta","aliases":[]}},
];

// Relación solicitud-campo. Se puede archivar una relación sin archivar el campo global.
var REQUEST_FIELDS = {
  "acceso_externo": [
    {"field_id":"nombre_solicitante","status":"active","step":"contact","label":"Nombre completo del solicitante","type":"text","required":true,"placeholder":"Ingrese sus nombres y apellidos","help":"Se registra junto con la solicitud."},
    {"field_id":"correo_solicitante","status":"active","step":"contact","label":"Correo corporativo","type":"text","required":false,"placeholder":"nombre@empresa.com","help":"Se usa solo si el correo de la cuenta activa no está disponible.","validator":"corporate_email"},
    {"field_id":"p_registro","status":"active","step":"details","label":"P-registro","type":"text","required":true,"placeholder":"P123456","validator":"p_registro"},
    {"field_id":"nombres","status":"active","step":"details","label":"Nombres","type":"text","required":true},
    {"field_id":"apellidos","status":"active","step":"details","label":"Apellidos","type":"text","required":true},
    {"field_id":"motivo_acceso","status":"active","step":"details","label":"Motivo del acceso a ARIS","type":"textarea","required":true,"placeholder":"Explique la necesidad en dos o tres líneas.","help":"Mantenga la explicación breve.","validator":"max_lines"},
    {"field_id":"sustento_jefatura","status":"active","step":"details","label":"Sustento de aprobación del jefe","type":"file_link","required":true,"placeholder":"Pegue una URL de Drive o seleccione un archivo.","help":"Para personal externo se requiere un correo simple de aprobación del jefe.","validator":"evidence"},
  ],
  "acceso_interno": [
    {"field_id":"nombre_solicitante","status":"active","step":"contact","label":"Nombre completo del solicitante","type":"text","required":true,"placeholder":"Ingrese sus nombres y apellidos","help":"Se registra junto con la solicitud."},
    {"field_id":"correo_solicitante","status":"active","step":"contact","label":"Correo corporativo","type":"text","required":false,"placeholder":"nombre@empresa.com","help":"Se usa solo si el correo de la cuenta activa no está disponible.","validator":"corporate_email"},
    {"field_id":"p_registro","status":"active","step":"details","label":"P-registro","type":"text","required":true,"placeholder":"P123456","validator":"p_registro"},
    {"field_id":"nombres","status":"active","step":"details","label":"Nombres","type":"text","required":true},
    {"field_id":"apellidos","status":"active","step":"details","label":"Apellidos","type":"text","required":true},
    {"field_id":"motivo_acceso","status":"active","step":"details","label":"Motivo del acceso a ARIS","type":"textarea","required":true,"placeholder":"Explique la necesidad en dos o tres líneas.","help":"Mantenga la explicación breve.","validator":"max_lines"},
  ],
  "acceso_carpeta": [
    {"field_id":"nombre_solicitante","status":"active","step":"contact","label":"Nombre completo del solicitante","type":"text","required":true,"placeholder":"Ingrese sus nombres y apellidos","help":"Se registra junto con la solicitud."},
    {"field_id":"correo_solicitante","status":"active","step":"contact","label":"Correo corporativo","type":"text","required":false,"placeholder":"nombre@empresa.com","help":"Se usa solo si el correo de la cuenta activa no está disponible.","validator":"corporate_email"},
    {"field_id":"url_carpeta_aris","status":"active","step":"details","label":"URL de la carpeta ARIS","type":"url","required":true,"placeholder":"https://...","help":"Abra la carpeta en ARIS y pegue la URL del navegador.","validator":"url"},
  ],
  "subir_xml": [
    {"field_id":"nombre_solicitante","status":"active","step":"contact","label":"Nombre completo del solicitante","type":"text","required":true,"placeholder":"Ingrese sus nombres y apellidos","help":"Se registra junto con la solicitud."},
    {"field_id":"correo_solicitante","status":"active","step":"contact","label":"Correo corporativo","type":"text","required":false,"placeholder":"nombre@empresa.com","help":"Se usa solo si el correo de la cuenta activa no está disponible.","validator":"corporate_email"},
    {"field_id":"taxonomia_proceso","status":"active","step":"details","label":"Taxonomía del proceso o variante","type":"autocomplete_process","required":true,"placeholder":"Busque por taxonomía o nombre del proceso","help":"Seleccione un proceso o variante existente.","source":"processes","validator":"catalog_required"},
    {"field_id":"fuente_xml","status":"active","step":"details","label":"Contenido XML o archivo","type":"xml_text_or_file","required":true,"placeholder":"Pegue XML o seleccione un archivo XML.","help":"Proporcione una fuente. Si selecciona un archivo, tendrá prioridad sobre el texto pegado.","validator":"xml"},
  ],
  "publicar_desde_xml": [
    {"field_id":"nombre_solicitante","status":"active","step":"contact","label":"Nombre completo del solicitante","type":"text","required":true,"placeholder":"Ingrese sus nombres y apellidos","help":"Se registra junto con la solicitud."},
    {"field_id":"correo_solicitante","status":"active","step":"contact","label":"Correo corporativo","type":"text","required":false,"placeholder":"nombre@empresa.com","help":"Se usa solo si el correo de la cuenta activa no está disponible.","validator":"corporate_email"},
    {"field_id":"taxonomia_proceso","status":"active","step":"details","label":"Taxonomía del proceso o variante","type":"autocomplete_process","required":true,"placeholder":"Busque por taxonomía o nombre del proceso","help":"Seleccione un proceso o variante existente.","source":"processes","validator":"catalog_required"},
    {"field_id":"fuente_xml","status":"active","step":"details","label":"Contenido XML o archivo","type":"xml_text_or_file","required":true,"placeholder":"Pegue XML o seleccione un archivo XML.","help":"Proporcione una fuente. Si selecciona un archivo, tendrá prioridad sobre el texto pegado.","validator":"xml"},
    {"field_id":"mapa_roles","status":"active","step":"details","label":"Mapa de roles","type":"textarea","required":true,"placeholder":"Carril ** Equipo","help":"Use una relación por línea: carril ** equipo.","validator":"mapa_roles"},
  ],
  "publicar_diagrama_aris": [
    {"field_id":"nombre_solicitante","status":"active","step":"contact","label":"Nombre completo del solicitante","type":"text","required":true,"placeholder":"Ingrese sus nombres y apellidos","help":"Se registra junto con la solicitud."},
    {"field_id":"correo_solicitante","status":"active","step":"contact","label":"Correo corporativo","type":"text","required":false,"placeholder":"nombre@empresa.com","help":"Se usa solo si el correo de la cuenta activa no está disponible.","validator":"corporate_email"},
    {"field_id":"mapa_roles","status":"active","step":"details","label":"Mapa de roles","type":"textarea","required":true,"placeholder":"Carril ** Equipo","help":"Use una relación por línea: carril ** equipo.","validator":"mapa_roles"},
    {"field_id":"diagrama_existente","status":"active","step":"details","label":"Diagrama ARIS existente","type":"autocomplete_process","required":true,"placeholder":"Busque por taxonomía o nombre del diagrama","help":"Seleccione el proceso o variante que ya está en proyectos.","source":"processes","validator":"catalog_required"},
  ],
  "descargar_diagrama": [
    {"field_id":"nombre_solicitante","status":"active","step":"contact","label":"Nombre completo del solicitante","type":"text","required":true,"placeholder":"Ingrese sus nombres y apellidos","help":"Se registra junto con la solicitud."},
    {"field_id":"correo_solicitante","status":"active","step":"contact","label":"Correo corporativo","type":"text","required":false,"placeholder":"nombre@empresa.com","help":"Se usa solo si el correo de la cuenta activa no está disponible.","validator":"corporate_email"},
    {"field_id":"p_registro","status":"active","step":"details","label":"P-registro","type":"text","required":true,"placeholder":"P123456","validator":"p_registro"},
    {"field_id":"url_diagrama_aris","status":"active","step":"details","label":"URL del diagrama ARIS","type":"url","required":true,"placeholder":"https://...","help":"Abra el diagrama o carpeta en ARIS y pegue su URL.","validator":"url"},
    {"field_id":"taxonomia_proceso","status":"active","step":"details","label":"Taxonomía del proceso","type":"autocomplete_process","required":true,"placeholder":"Busque por taxonomía o nombre del proceso","help":"Seleccione el proceso existente.","source":"processes","validator":"catalog_required"},
  ],
  "cambiar_process_owner": [
    {"field_id":"nombre_solicitante","status":"active","step":"contact","label":"Nombre completo del solicitante","type":"text","required":true,"placeholder":"Ingrese sus nombres y apellidos","help":"Se registra junto con la solicitud."},
    {"field_id":"correo_solicitante","status":"active","step":"contact","label":"Correo corporativo","type":"text","required":false,"placeholder":"nombre@empresa.com","help":"Se usa solo si el correo de la cuenta activa no está disponible.","validator":"corporate_email"},
    {"field_id":"es_process_owner","status":"active","step":"authority","label":"¿Es usted el Process Owner?","type":"radio","required":true,"help":"Seleccione sí solo si está verificado o si usted lo declara.","options":"yes:Sí|no:No"},
    {"field_id":"sustento_process_owner","status":"active","step":"authority","label":"Sustento de aprobación del Process Owner","type":"file_link","required":false,"placeholder":"Pegue una URL de Drive o seleccione un archivo.","help":"Es obligatorio cuando usted no es el Process Owner.","validator":"evidence","show_when":{"field":"es_process_owner","operator":"equals","value":"no"}},
    {"field_id":"alcance_process_owner","status":"active","step":"details","label":"El cambio de responsable aplica a","type":"radio","required":true,"options":"n4:Proceso N4|variant:Variante"},
    {"field_id":"entidad_origen","status":"active","step":"details","label":"Proceso o variante actual","type":"autocomplete_process","required":true,"placeholder":"Busque por taxonomía o nombre","help":"Seleccione la entidad existente.","source":"processes","validator":"catalog_required"},
    {"field_id":"nuevo_process_owner","status":"active","step":"changes","label":"Nuevo Process Owner","type":"autocomplete_user","required":true,"placeholder":"Busque por persona o P-registro","help":"Seleccione un usuario o elija Por asignar.","options":"unassigned:Por asignar","source":"users","validator":"user_or_unassigned"},
  ],
  "modificar_n4": [
    {"field_id":"nombre_solicitante","status":"active","step":"contact","label":"Nombre completo del solicitante","type":"text","required":true,"placeholder":"Ingrese sus nombres y apellidos","help":"Se registra junto con la solicitud."},
    {"field_id":"correo_solicitante","status":"active","step":"contact","label":"Correo corporativo","type":"text","required":false,"placeholder":"nombre@empresa.com","help":"Se usa solo si el correo de la cuenta activa no está disponible.","validator":"corporate_email"},
    {"field_id":"es_process_owner","status":"active","step":"authority","label":"¿Es usted el Process Owner?","type":"radio","required":true,"help":"Seleccione sí solo si está verificado o si usted lo declara.","options":"yes:Sí|no:No"},
    {"field_id":"sustento_process_owner","status":"active","step":"authority","label":"Sustento de aprobación del Process Owner","type":"file_link","required":false,"placeholder":"Pegue una URL de Drive o seleccione un archivo.","help":"Es obligatorio cuando usted no es el Process Owner.","validator":"evidence","show_when":{"field":"es_process_owner","operator":"equals","value":"no"}},
    {"field_id":"entidad_origen","status":"active","step":"details","label":"Proceso N4","type":"autocomplete_process","required":true,"placeholder":"Busque por taxonomía o nombre","help":"Seleccione un proceso N4 existente.","source":"processes","validator":"catalog_required_n4"},
    {"field_id":"cambiar_nombre","status":"active","step":"changes","label":"Cambiar nombre","type":"checkbox","required":false},
    {"field_id":"nombre_nuevo","status":"active","step":"changes","label":"Nuevo nombre del N4","type":"text","required":true,"show_when":{"field":"cambiar_nombre","operator":"equals","value":"true"}},
    {"field_id":"cambiar_descripcion","status":"active","step":"changes","label":"Cambiar descripción","type":"checkbox","required":false},
    {"field_id":"descripcion_nueva","status":"active","step":"changes","label":"Nueva descripción del N4","type":"textarea","required":true,"show_when":{"field":"cambiar_descripcion","operator":"equals","value":"true"}},
  ],
  "modificar_variante": [
    {"field_id":"nombre_solicitante","status":"active","step":"contact","label":"Nombre completo del solicitante","type":"text","required":true,"placeholder":"Ingrese sus nombres y apellidos","help":"Se registra junto con la solicitud."},
    {"field_id":"correo_solicitante","status":"active","step":"contact","label":"Correo corporativo","type":"text","required":false,"placeholder":"nombre@empresa.com","help":"Se usa solo si el correo de la cuenta activa no está disponible.","validator":"corporate_email"},
    {"field_id":"es_process_owner","status":"active","step":"authority","label":"¿Es usted el Process Owner?","type":"radio","required":true,"help":"Seleccione sí solo si está verificado o si usted lo declara.","options":"yes:Sí|no:No"},
    {"field_id":"sustento_process_owner","status":"active","step":"authority","label":"Sustento de aprobación del Process Owner","type":"file_link","required":false,"placeholder":"Pegue una URL de Drive o seleccione un archivo.","help":"Es obligatorio cuando usted no es el Process Owner.","validator":"evidence","show_when":{"field":"es_process_owner","operator":"equals","value":"no"}},
    {"field_id":"entidad_origen","status":"active","step":"details","label":"Variante existente","type":"autocomplete_process","required":true,"placeholder":"Busque por taxonomía o nombre","help":"Seleccione una variante existente.","source":"processes","validator":"catalog_required_variant"},
    {"field_id":"cambiar_nombre","status":"active","step":"changes","label":"Cambiar nombre","type":"checkbox","required":false},
    {"field_id":"nombre_nuevo","status":"active","step":"changes","label":"Nuevo nombre de la variante","type":"text","required":true,"show_when":{"field":"cambiar_nombre","operator":"equals","value":"true"}},
    {"field_id":"cambiar_descripcion","status":"active","step":"changes","label":"Cambiar descripción","type":"checkbox","required":false},
    {"field_id":"descripcion_nueva","status":"active","step":"changes","label":"Nueva descripción de la variante","type":"textarea","required":true,"show_when":{"field":"cambiar_descripcion","operator":"equals","value":"true"}},
  ],
  "crear_variante": [
    {"field_id":"nombre_solicitante","status":"active","step":"contact","label":"Nombre completo del solicitante","type":"text","required":true,"placeholder":"Ingrese sus nombres y apellidos","help":"Se registra junto con la solicitud."},
    {"field_id":"correo_solicitante","status":"active","step":"contact","label":"Correo corporativo","type":"text","required":false,"placeholder":"nombre@empresa.com","help":"Se usa solo si el correo de la cuenta activa no está disponible.","validator":"corporate_email"},
    {"field_id":"es_process_owner","status":"active","step":"authority","label":"¿Es usted el Process Owner?","type":"radio","required":true,"help":"Seleccione sí solo si está verificado o si usted lo declara.","options":"yes:Sí|no:No"},
    {"field_id":"sustento_process_owner","status":"active","step":"authority","label":"Sustento de aprobación del Process Owner","type":"file_link","required":false,"placeholder":"Pegue una URL de Drive o seleccione un archivo.","help":"Es obligatorio cuando usted no es el Process Owner.","validator":"evidence","show_when":{"field":"es_process_owner","operator":"equals","value":"no"}},
    {"field_id":"entidad_origen","status":"active","step":"details","label":"Proceso N4 padre","type":"autocomplete_process","required":true,"placeholder":"Busque por taxonomía o nombre","help":"Seleccione un proceso N4 existente. Las variantes hijas se muestran después de seleccionarlo.","source":"processes","validator":"catalog_required_n4"},
    {"field_id":"taxonomia_nueva_variante","status":"active","step":"changes","label":"Nueva taxonomía de la variante","type":"text","required":true,"placeholder":"Ejemplo: 1.2.3.4_P05","help":"Las taxonomías existentes se rechazan. Un sufijo que no sea el siguiente genera una advertencia.","validator":"taxonomia_nueva_variante"},
    {"field_id":"nombre_nuevo","status":"active","step":"changes","label":"Nuevo nombre de la variante","type":"text","required":true},
    {"field_id":"nuevo_process_owner","status":"active","step":"changes","label":"Process Owner","type":"autocomplete_user","required":true,"placeholder":"Busque por persona o P-registro","help":"Seleccione un usuario o elija Por asignar.","options":"unassigned:Por asignar","source":"users","validator":"user_or_unassigned"},
    {"field_id":"usar_descripcion_n4","status":"active","step":"changes","label":"Usar descripción del N4","type":"checkbox","required":false},
    {"field_id":"descripcion_nueva","status":"active","step":"changes","label":"Descripción de la variante","type":"textarea","required":true,"show_when":{"field":"usar_descripcion_n4","operator":"not_equals","value":"true"}},
    {"field_id":"comentario","status":"active","step":"changes","label":"Comentario","type":"textarea","required":false},
  ],
  "eliminar_variante": [
    {"field_id":"nombre_solicitante","status":"active","step":"contact","label":"Nombre completo del solicitante","type":"text","required":true,"placeholder":"Ingrese sus nombres y apellidos","help":"Se registra junto con la solicitud."},
    {"field_id":"correo_solicitante","status":"active","step":"contact","label":"Correo corporativo","type":"text","required":false,"placeholder":"nombre@empresa.com","help":"Se usa solo si el correo de la cuenta activa no está disponible.","validator":"corporate_email"},
    {"field_id":"es_process_owner","status":"active","step":"authority","label":"¿Es usted el Process Owner?","type":"radio","required":true,"help":"Seleccione sí solo si está verificado o si usted lo declara.","options":"yes:Sí|no:No"},
    {"field_id":"sustento_process_owner","status":"active","step":"authority","label":"Sustento de aprobación del Process Owner","type":"file_link","required":false,"placeholder":"Pegue una URL de Drive o seleccione un archivo.","help":"Es obligatorio cuando usted no es el Process Owner.","validator":"evidence","show_when":{"field":"es_process_owner","operator":"equals","value":"no"}},
    {"field_id":"entidad_origen","status":"active","step":"details","label":"Variante a eliminar","type":"autocomplete_process","required":true,"placeholder":"Busque por taxonomía o nombre","help":"Seleccione una variante existente.","source":"processes","validator":"catalog_required_variant"},
    {"field_id":"motivo","status":"active","step":"changes","label":"Motivo de la eliminación","type":"textarea","required":true},
  ],
  "fusionar_variantes": [
    {"field_id":"nombre_solicitante","status":"active","step":"contact","label":"Nombre completo del solicitante","type":"text","required":true,"placeholder":"Ingrese sus nombres y apellidos","help":"Se registra junto con la solicitud."},
    {"field_id":"correo_solicitante","status":"active","step":"contact","label":"Correo corporativo","type":"text","required":false,"placeholder":"nombre@empresa.com","help":"Se usa solo si el correo de la cuenta activa no está disponible.","validator":"corporate_email"},
    {"field_id":"es_process_owner","status":"active","step":"authority","label":"¿Es usted el Process Owner?","type":"radio","required":true,"help":"Seleccione sí solo si está verificado o si usted lo declara.","options":"yes:Sí|no:No"},
    {"field_id":"sustento_process_owner","status":"active","step":"authority","label":"Sustento de aprobación del Process Owner","type":"file_link","required":false,"placeholder":"Pegue una URL de Drive o seleccione un archivo.","help":"Es obligatorio cuando usted no es el Process Owner.","validator":"evidence","show_when":{"field":"es_process_owner","operator":"equals","value":"no"}},
    {"field_id":"variantes_fusionar","status":"active","step":"details","label":"Variantes a fusionar","type":"repeatable_entity_selector","required":true,"placeholder":"Busque y agregue variantes","help":"Agregue por lo menos dos variantes existentes.","source":"processes","validator":"min_two_variants"},
    {"field_id":"motivo","status":"active","step":"changes","label":"Motivo de la fusión","type":"textarea","required":true},
  ],
  "mover_variante": [
    {"field_id":"nombre_solicitante","status":"active","step":"contact","label":"Nombre completo del solicitante","type":"text","required":true,"placeholder":"Ingrese sus nombres y apellidos","help":"Se registra junto con la solicitud."},
    {"field_id":"correo_solicitante","status":"active","step":"contact","label":"Correo corporativo","type":"text","required":false,"placeholder":"nombre@empresa.com","help":"Se usa solo si el correo de la cuenta activa no está disponible.","validator":"corporate_email"},
    {"field_id":"es_process_owner","status":"active","step":"authority","label":"¿Es usted el Process Owner?","type":"radio","required":true,"help":"Seleccione sí solo si está verificado o si usted lo declara.","options":"yes:Sí|no:No"},
    {"field_id":"sustento_process_owner","status":"active","step":"authority","label":"Sustento de aprobación del Process Owner","type":"file_link","required":false,"placeholder":"Pegue una URL de Drive o seleccione un archivo.","help":"Es obligatorio cuando usted no es el Process Owner.","validator":"evidence","show_when":{"field":"es_process_owner","operator":"equals","value":"no"}},
    {"field_id":"entidad_origen","status":"active","step":"details","label":"Variante a mover","type":"autocomplete_process","required":true,"placeholder":"Busque por taxonomía o nombre","help":"Seleccione una variante existente.","source":"processes","validator":"catalog_required_variant"},
    {"field_id":"entidad_destino","status":"active","step":"details","label":"Proceso N4 de destino","type":"autocomplete_process","required":true,"placeholder":"Busque por taxonomía o nombre","help":"Seleccione el proceso N4 de destino existente.","source":"processes","validator":"catalog_required_n4"},
    {"field_id":"motivo","status":"active","step":"changes","label":"Motivo del traslado","type":"textarea","required":true},
  ],
  "ingresar_perimetro": [
    {"field_id":"nombre_solicitante","status":"active","step":"contact","label":"Nombre completo del solicitante","type":"text","required":true,"placeholder":"Ingrese sus nombres y apellidos","help":"Se registra junto con la solicitud."},
    {"field_id":"correo_solicitante","status":"active","step":"contact","label":"Correo corporativo","type":"text","required":false,"placeholder":"nombre@empresa.com","help":"Se usa solo si el correo de la cuenta activa no está disponible.","validator":"corporate_email"},
    {"field_id":"es_process_owner","status":"active","step":"authority","label":"¿Es usted el Process Owner?","type":"radio","required":true,"help":"Seleccione sí solo si está verificado o si usted lo declara.","options":"yes:Sí|no:No"},
    {"field_id":"sustento_process_owner","status":"active","step":"authority","label":"Sustento de aprobación del Process Owner","type":"file_link","required":false,"placeholder":"Pegue una URL de Drive o seleccione un archivo.","help":"Es obligatorio cuando usted no es el Process Owner.","validator":"evidence","show_when":{"field":"es_process_owner","operator":"equals","value":"no"}},
    {"field_id":"entidad_origen","status":"active","step":"details","label":"Proceso N4","type":"autocomplete_process","required":true,"placeholder":"Busque por taxonomía o nombre","help":"Seleccione un proceso N4 existente.","source":"processes","validator":"catalog_required_n4"},
    {"field_id":"motivo","status":"active","step":"changes","label":"Motivo","type":"textarea","required":true},
  ],
  "retirar_perimetro": [
    {"field_id":"nombre_solicitante","status":"active","step":"contact","label":"Nombre completo del solicitante","type":"text","required":true,"placeholder":"Ingrese sus nombres y apellidos","help":"Se registra junto con la solicitud."},
    {"field_id":"correo_solicitante","status":"active","step":"contact","label":"Correo corporativo","type":"text","required":false,"placeholder":"nombre@empresa.com","help":"Se usa solo si el correo de la cuenta activa no está disponible.","validator":"corporate_email"},
    {"field_id":"es_process_owner","status":"active","step":"authority","label":"¿Es usted el Process Owner?","type":"radio","required":true,"help":"Seleccione sí solo si está verificado o si usted lo declara.","options":"yes:Sí|no:No"},
    {"field_id":"sustento_process_owner","status":"active","step":"authority","label":"Sustento de aprobación del Process Owner","type":"file_link","required":false,"placeholder":"Pegue una URL de Drive o seleccione un archivo.","help":"Es obligatorio cuando usted no es el Process Owner.","validator":"evidence","show_when":{"field":"es_process_owner","operator":"equals","value":"no"}},
    {"field_id":"entidad_origen","status":"active","step":"details","label":"Proceso N4","type":"autocomplete_process","required":true,"placeholder":"Busque por taxonomía o nombre","help":"Seleccione un proceso N4 existente.","source":"processes","validator":"catalog_required_n4"},
    {"field_id":"motivo","status":"active","step":"changes","label":"Motivo","type":"textarea","required":true},
  ],
  "implementar_wizard": [
    {"field_id":"nombre_solicitante","status":"active","step":"contact","label":"Nombre completo del solicitante","type":"text","required":true,"placeholder":"Ingrese sus nombres y apellidos","help":"Se registra junto con la solicitud."},
    {"field_id":"correo_solicitante","status":"active","step":"contact","label":"Correo corporativo","type":"text","required":false,"placeholder":"nombre@empresa.com","help":"Se usa solo si el correo de la cuenta activa no está disponible.","validator":"corporate_email"},
    {"field_id":"detalle_necesidad","status":"active","step":"details","label":"Necesidad a cubrir","type":"textarea","required":true},
    {"field_id":"entidad_origen","status":"active","step":"details","label":"Proceso asociado","type":"autocomplete_process","required":true,"placeholder":"Busque por taxonomía o nombre del proceso","help":"Seleccione un proceso existente.","source":"processes","validator":"catalog_required"},
    {"field_id":"cantidad_casos","status":"active","step":"details","label":"Cantidad estimada de casos","type":"number","required":true,"placeholder":"1","validator":"positive_integer"},
    {"field_id":"impacto_esperado","status":"active","step":"details","label":"Impacto esperado","type":"textarea","required":true},
  ],
  "comentarios_wizard": [
    {"field_id":"nombre_solicitante","status":"active","step":"contact","label":"Nombre completo del solicitante","type":"text","required":true,"placeholder":"Ingrese sus nombres y apellidos","help":"Se registra junto con la solicitud."},
    {"field_id":"correo_solicitante","status":"active","step":"contact","label":"Correo corporativo","type":"text","required":false,"placeholder":"nombre@empresa.com","help":"Se usa solo si el correo de la cuenta activa no está disponible.","validator":"corporate_email"},
    {"field_id":"tipo_comentario","status":"active","step":"details","label":"Tipo de comentario","type":"radio","required":true,"options":"positive:Positivo|negative:Negativo"},
    {"field_id":"detalle_comentario","status":"active","step":"details","label":"Detalle del comentario","type":"textarea","required":true},
  ],
  "consulta_aris": [
    {"field_id":"nombre_solicitante","status":"active","step":"contact","label":"Nombre completo del solicitante","type":"text","required":true,"placeholder":"Ingrese sus nombres y apellidos","help":"Se registra junto con la solicitud."},
    {"field_id":"correo_solicitante","status":"active","step":"contact","label":"Correo corporativo","type":"text","required":false,"placeholder":"nombre@empresa.com","help":"Se usa solo si el correo de la cuenta activa no está disponible.","validator":"corporate_email"},
    {"field_id":"consulta","status":"active","step":"details","label":"Su consulta","type":"textarea","required":true},
  ],
  "consulta_madurez": [
    {"field_id":"nombre_solicitante","status":"active","step":"contact","label":"Nombre completo del solicitante","type":"text","required":true,"placeholder":"Ingrese sus nombres y apellidos","help":"Se registra junto con la solicitud."},
    {"field_id":"correo_solicitante","status":"active","step":"contact","label":"Correo corporativo","type":"text","required":false,"placeholder":"nombre@empresa.com","help":"Se usa solo si el correo de la cuenta activa no está disponible.","validator":"corporate_email"},
    {"field_id":"consulta","status":"active","step":"details","label":"Su consulta","type":"textarea","required":true},
  ],
  "consulta_gobierno_procesos": [
    {"field_id":"nombre_solicitante","status":"active","step":"contact","label":"Nombre completo del solicitante","type":"text","required":true,"placeholder":"Ingrese sus nombres y apellidos","help":"Se registra junto con la solicitud."},
    {"field_id":"correo_solicitante","status":"active","step":"contact","label":"Correo corporativo","type":"text","required":false,"placeholder":"nombre@empresa.com","help":"Se usa solo si el correo de la cuenta activa no está disponible.","validator":"corporate_email"},
    {"field_id":"consulta","status":"active","step":"details","label":"Su consulta","type":"textarea","required":true},
  ],
  "otra_consulta": [
    {"field_id":"nombre_solicitante","status":"active","step":"contact","label":"Nombre completo del solicitante","type":"text","required":true,"placeholder":"Ingrese sus nombres y apellidos","help":"Se registra junto con la solicitud."},
    {"field_id":"correo_solicitante","status":"active","step":"contact","label":"Correo corporativo","type":"text","required":false,"placeholder":"nombre@empresa.com","help":"Se usa solo si el correo de la cuenta activa no está disponible.","validator":"corporate_email"},
    {"field_id":"consulta","status":"active","step":"details","label":"Su consulta","type":"textarea","required":true},
  ],
};

// Estructura física. Solicitudes añade una columna por cada elemento de FIELDS.
var SHEET_DEFINITIONS = {
  "Solicitudes": {
    legacy_names: ["Registro_solicitudes"],
    include_fields: true,
    columns: [
      {"key":"request_id","label":"Id solicitud","aliases":[]},
      {"key":"ticket","label":"Ticket","aliases":[]},
      {"key":"submitted_at","label":"Fecha de solicitud","aliases":[]},
      {"key":"year","label":"Año","aliases":[]},
      {"key":"type_id","label":"Id tipo de solicitud","aliases":[]},
      {"key":"type_code","label":"Código de solicitud","aliases":[]},
      {"key":"type_label","label":"Tipo de solicitud","aliases":[]},
      {"key":"config_version","label":"Versión de configuración","aliases":[]},
      {"key":"status","label":"Estado","aliases":[]},
      {"key":"requester_email_source","label":"Origen del correo","aliases":[]},
      {"key":"maintenance_id","label":"Id mantenimiento","aliases":[]},
      {"key":"idempotency_key","label":"Clave de idempotencia","aliases":[]},
      {"key":"assigned_to","label":"Responsable asignado","aliases":[]},
      {"key":"internal_notes","label":"Notas internas","aliases":[]},
    ]
  },
  "Detalle Solicitudes de Mantenimiento": {
    legacy_names: ["Solicitudes_mantenimiento"],
    columns: [
      {"key":"maintenance_id","label":"Id mantenimiento","aliases":[]},
      {"key":"request_id","label":"Id solicitud","aliases":[]},
      {"key":"submitted_at","label":"Fecha de solicitud","aliases":[]},
      {"key":"nombre_solicitante","label":"Nombre del solicitante","aliases":[]},
      {"key":"action","label":"Acción","aliases":[]},
      {"key":"source_process_id","label":"Id proceso inicial","aliases":[]},
      {"key":"source_process_taxonomy","label":"Taxonomía del proceso inicial","aliases":[]},
      {"key":"source_process_name","label":"Nombre del proceso inicial","aliases":[]},
      {"key":"source_process_description","label":"Descripción del proceso inicial","aliases":[]},
      {"key":"source_variant_id","label":"Id variante inicial","aliases":[]},
      {"key":"source_variant_taxonomy","label":"Taxonomía de la variante inicial","aliases":[]},
      {"key":"source_variant_name","label":"Nombre de la variante inicial","aliases":[]},
      {"key":"source_variant_description","label":"Descripción de la variante inicial","aliases":[]},
      {"key":"source_process_owner","label":"Process Owner inicial","aliases":[]},
      {"key":"target_process_id","label":"Id proceso final","aliases":[]},
      {"key":"target_process_taxonomy","label":"Taxonomía del proceso final","aliases":[]},
      {"key":"target_process_name","label":"Nombre del proceso final","aliases":[]},
      {"key":"target_process_description","label":"Descripción del proceso final","aliases":[]},
      {"key":"target_variant_id","label":"Id variante final","aliases":[]},
      {"key":"target_variant_taxonomy","label":"Taxonomía de la variante final","aliases":[]},
      {"key":"target_variant_name","label":"Nombre de la variante final","aliases":[]},
      {"key":"target_variant_description","label":"Descripción de la variante final","aliases":[]},
      {"key":"target_process_owner","label":"Process Owner final","aliases":[]},
      {"key":"comentario","label":"Comentario","aliases":[]},
      {"key":"evidence_text","label":"Detalle del sustento","aliases":[]},
      {"key":"evidence_links","label":"Enlaces de sustento","aliases":[]},
      {"key":"motivo","label":"Motivo","aliases":[]},
    ]
  },
  "Equipo": {
    legacy_names: ["Equipo_atencion"],
    columns: [
      {"key":"team_id","label":"Id equipo","aliases":[]},
      {"key":"full_name","label":"Nombre completo","aliases":[]},
      {"key":"email","label":"Correo","aliases":[]},
      {"key":"specialty","label":"Especialidad","aliases":[]},
      {"key":"active","label":"Activo","aliases":[]},
    ]
  },
  "BD Procesos": {
    legacy_names: ["Catalogo_procesos"],
    columns: [
      {"key":"process_id","label":"Id proceso","aliases":[]},
      {"key":"taxonomy","label":"Taxonomía","aliases":[]},
      {"key":"name","label":"Nombre","aliases":[]},
      {"key":"description","label":"Descripción","aliases":[]},
      {"key":"level","label":"Nivel","aliases":[]},
      {"key":"parent_process_id","label":"Id proceso padre","aliases":[]},
      {"key":"process_owner_id","label":"Id responsable","aliases":[]},
      {"key":"process_owner_name","label":"Nombre responsable","aliases":[]},
      {"key":"perimeter","label":"Perímetro","aliases":[]},
      {"key":"active","label":"Activo","aliases":[]},
    ]
  },
  "BD T&C": {
    legacy_names: ["Catalogo_usuarios"],
    columns: [
      {"key":"user_id","label":"Id usuario","aliases":[]},
      {"key":"p_registro","label":"P-registro","aliases":[]},
      {"key":"full_name","label":"Nombre completo","aliases":[]},
      {"key":"email","label":"Correo","aliases":[]},
      {"key":"team","label":"Equipo","aliases":[]},
      {"key":"active","label":"Activo","aliases":[]},
    ]
  },
  "Automation_outbox": {
    columns: [
      {"key":"outbox_id","label":"Id evento","aliases":[]},
      {"key":"created_at","label":"Fecha de creación","aliases":[]},
      {"key":"event_type","label":"Tipo de evento","aliases":[]},
      {"key":"request_id","label":"Id solicitud","aliases":[]},
      {"key":"ticket","label":"Ticket","aliases":[]},
      {"key":"status","label":"Estado","aliases":[]},
      {"key":"attempts","label":"Intentos","aliases":[]},
      {"key":"last_attempt_at","label":"Último intento","aliases":[]},
      {"key":"last_error","label":"Último error","aliases":[]},
      {"key":"processed_at","label":"Fecha de procesamiento","aliases":[]},
    ]
  },
};

function getAppConfiguration_() {
  var settings = Object.assign({}, CONFIGURACION.settings);
  var driveFolderId = PropertiesService.getScriptProperties().getProperty(CONFIGURACION.drive_property);
  if (driveFolderId) settings.drive_root_folder_id = driveFolderId;

  var types = REQUEST_TYPES.filter(function(t) { return t.status === 'active'; }).map(frontType_);
  var leafIds = REQUEST_TYPES.filter(function(t) { return t.status === 'active' && t.kind === 'request'; }).map(function(t) { return t.id; });
  var fields = [];
  leafIds.forEach(function(requestId) {
    (REQUEST_FIELDS[requestId] || []).forEach(function(binding, index) {
      if (binding.status !== 'active') return;
      var field = getFieldDefinition_(binding.field_id);
      if (!field || field.status !== 'active') return;
      fields.push(frontField_(requestId, field, binding, index));
    });
  });

  return {
    version: CONFIGURACION.version,
    settings: settings,
    types: types,
    leafTypes: types.filter(function(t) { return t.is_leaf; }),
    fields: fields
  };
}

function frontType_(type) {
  return {
    type_id: type.id,
    parent_id: type.parent_id || '',
    code: type.code,
    label: type.label,
    short_help: type.short_help || '',
    long_help: type.long_help || type.short_help || '',
    sort_order: type.order || 0,
    active: type.status === 'active',
    is_leaf: type.kind === 'request',
    flow_key: type.flow || '',
    destination: type.destination || 'registry'
  };
}

function frontField_(requestId, field, binding, index) {
  var show = binding.show_when || {};
  return {
    request_type_id: requestId,
    field_key: field.id,
    step_key: binding.step || 'details',
    label: binding.label || field.column.label,
    field_type: binding.type || 'text',
    required: binding.required === true,
    placeholder: binding.placeholder || '',
    help_text: binding.help || '',
    options: binding.options || '',
    source_ref: binding.source || '',
    validator: binding.validator || '',
    show_when_field: show.field || '',
    show_when_operator: show.operator || '',
    show_when_value: show.value || '',
    target_column: field.id,
    sort_order: index + 1,
    active: true
  };
}

function getRequestType_(id) {
  for (var i = 0; i < REQUEST_TYPES.length; i++) {
    var t = REQUEST_TYPES[i];
    if (t.id === id) return t;
  }
  return null;
}

function getFieldDefinition_(id) {
  for (var i = 0; i < FIELDS.length; i++) if (FIELDS[i].id === id) return FIELDS[i];
  return null;
}

function getRequestBindings_(requestId, includeArchived) {
  return (REQUEST_FIELDS[requestId] || []).filter(function(binding) {
    return includeArchived || binding.status === 'active';
  });
}

function isFieldGloballyActive_(fieldId) {
  for (var requestId in REQUEST_FIELDS) {
    var request = getRequestType_(requestId);
    if (!request || request.status !== 'active') continue;
    var bindings = REQUEST_FIELDS[requestId] || [];
    for (var i = 0; i < bindings.length; i++) {
      if (bindings[i].field_id === fieldId && bindings[i].status === 'active') return true;
    }
  }
  return false;
}

function getSheetDefinition_(sheetName) {
  var definition = SHEET_DEFINITIONS[sheetName];
  if (!definition) throw new Error('No existe definición para la hoja: ' + sheetName);
  var columns = definition.columns.slice();
  if (definition.include_fields) {
    FIELDS.forEach(function(field) {
      columns.push({
        key: field.column.key,
        label: field.column.label,
        aliases: field.column.aliases || [],
        archived: !isFieldGloballyActive_(field.id)
      });
    });
  }
  return { legacy_names: definition.legacy_names || [], columns: columns };
}
