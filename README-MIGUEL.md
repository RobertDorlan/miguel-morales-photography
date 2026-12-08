# Tu portafolio SMOU_SHOTS
Adjunta una fotografía y escribe, por ejemplo: «Añade esta foto a Weddings, posición 3». Si falta la colección o posición, el asistente te preguntará solo eso. Por defecto añade sin borrar. Para sustituir, eliminar o mover, indícalo expresamente.
Usa únicamente fotos propias o autorizadas para publicación, con los permisos de las personas retratadas cuando correspondan. El repositorio es público. Conserva los originales fuera de GitHub.
El asistente prepara WebP, textos alternativos bilingües y actualiza portfolio/manifest.json. Tras validar, envía los cambios a miguel-portfolio. La publicación automática no necesita aprobación de Robert. Espera la confirmación de producción; el intervalo programado no garantiza un tiempo exacto.
Colecciones: weddings, commercial, newborn-baby, portraits, family-maternity, events, creative-editorial.
Si aparece Allow, utiliza solo permisos específicos de la tarea cuando estén disponibles. No autorices acceso general al ordenador ni compartas credenciales. Si falla una validación, no fuerces la publicación.
Sistema activado. Puedes publicar sin aprobación de Robert. La comprobación programada se realiza cada 15 minutos aproximadamente, con posibles retrasos.

Publicador: Copilot utiliza publish_portfolio.py para añadir, validar, hacer commit, push y comprobar producción. Requiere Python 3.10+ y las dependencias de requirements-portfolio.txt. La instalación inicial y los permisos específicos de ejecución dependen de Windows y Copilot. No requiere revisión de Robert.
