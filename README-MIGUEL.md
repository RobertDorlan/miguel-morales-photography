# SMOU_SHOTS — Guía de Miguel

## 1. Tu espacio de trabajo
Entra en https://github.com/RobertDorlan/miguel-morales-photography/tree/miguel-portfolio con tu cuenta de GitHub. Comprueba que el selector de rama dice **miguel-portfolio**, nunca main.

## 2. Activar Copilot
En tu cuenta de GitHub, abre https://github.com/settings/copilot y comprueba que tienes acceso a Copilot. Si necesitas activarlo, revisa las opciones y límites de tu plan antes de contratar nada. Puedes usar Copilot Chat en GitHub para consultar el repositorio. Para editar archivos con un agente, utiliza una modalidad compatible con edición y selecciona la rama de trabajo; si no permite seleccionar la rama, consulta a Robert antes de continuar. Las funciones dependen de tu plan y configuración.

## 3. Preparar las fotografías
El repositorio es público, incluso en ramas secundarias. Sube solo fotografías propias o autorizadas para publicación, con consentimiento cuando corresponda, especialmente para menores. Elimina GPS y metadatos privados antes de subirlas. Conserva los originales fuera de GitHub. Preferiblemente utiliza WebP optimizado, hasta 1800 px en el lado mayor, sin deformar la imagen. No subas datos de clientes.

## 4. Subir fotografías
Abre https://github.com/RobertDorlan/miguel-morales-photography/tree/miguel-portfolio/portfolio y selecciona la colección:

- weddings — Bodas
- commercial — Comercial
- newborn-baby — Recién nacidos y bebés
- portraits — Retratos
- family-maternity — Familia y maternidad
- events — Eventos
- creative-editorial — Creativa y editorial

Pulsa Add file > Upload files, selecciona tus archivos y escribe un mensaje descriptivo, por ejemplo: Añadir tres retratos originales. Confirma que el commit se realiza en miguel-portfolio (o una rama de tarea acordada), nunca en main. Pulsa Commit changes. Si no ves estas opciones, avisa a Robert.

## 5. Pedir ayuda a Copilot
Subir archivos no los muestra automáticamente en el museo. Abre Copilot con el contexto del repositorio y la rama correcta. Ejemplo:

> Incorpora las tres fotografías autorizadas que he subido a portfolio/portraits. Añádelas sin eliminar las existentes. Actualiza ambas versiones del museo, los textos alternativos en inglés y español y el inventario de imágenes. Conserva el diseño y el SEO. Comprueba las rutas y prepara los cambios para Robert. No hagas merge ni deployment.

Para sustituir material provisional:

> Sustituye únicamente las imágenes provisionales que te indico por mis fotografías autorizadas. Muéstrame qué imágenes vas a sustituir antes de hacerlo. Conserva las demás imágenes y sus créditos. No cambies el diseño ni publiques.

Indica siempre la colección, los nombres de archivos, si quieres añadir o sustituir y el orden deseado. Copilot debe respetar .github/copilot-instructions.md. Si solo responde con consejos, no ha editado los archivos: pide ayuda a Robert o utiliza una modalidad de edición compatible.

## 6. Revisión y publicación
Revisa los archivos modificados y pide a Copilot un resumen y las pruebas realmente realizadas. Si trabajas en una rama de tarea, coordina su integración con Robert. Para solicitar revisión, abre un Pull Request hacia main desde la rama acordada, sin fusionarlo. Robert coordinará los cambios con el desarrollo SEO, comprobará el museo y decidirá cuándo publicar. No pulses Merge pull request. Una aprobación no equivale por sí sola a autorización de publicación.

## 7. Si algo falla
No borres archivos ni fuerces cambios para corregir errores. Envía a Robert el enlace al Pull Request, los nombres de las fotos y el mensaje de error. No compartas contraseñas, tokens ni datos privados con Copilot.

La rama de producción está protegida. Las instrucciones de Copilot son orientativas, no una barrera de seguridad. No modifiques configuración, diseño, SEO, formularios ni indexación sin autorización de Robert.
