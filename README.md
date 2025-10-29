# Summarizer API - Prueba de Concepto (POC)

Proyecto de demostración del nuevo **Summarizer API** del navegador, una API experimental que permite generar resúmenes de texto utilizando modelos de IA integrados directamente en el navegador.

## Descripción

Este POC muestra cómo implementar el Summarizer API siguiendo la [documentación oficial de MDN](https://developer.mozilla.org/en-US/docs/Web/API/Summarizer_API/Using). La aplicación permite a los usuarios generar resúmenes de texto con diferentes configuraciones y en tiempo real mediante streaming.

## Características

- Verificación de disponibilidad del API en el navegador
- Generación de resúmenes con streaming en tiempo real
- Múltiples tipos de resumen:
  - **Key-points**: Puntos clave del texto
  - **TL;DR**: Resumen muy corto (Too Long; Didn't Read)
  - **Teaser**: Vista previa atractiva
  - **Headline**: Título representativo
- Configuración de longitud: corto, medio, largo
- Formatos de salida: texto plano y markdown
- Cancelación de operaciones en curso
- Ejemplos de texto pre-cargados
- Monitoreo del progreso de descarga del modelo
- Interfaz responsive y moderna

## Requisitos

### Navegador Compatible

Esta API es **experimental** y actualmente solo está disponible en:

- **Chrome Canary** (versión 127 o superior)
- **Chrome Dev** (versión 127 o superior)

### Flags Requeridas

Debes habilitar las siguientes flags en `chrome://flags/`:

1. **Summarization API for Gemini Nano**
   ```
   chrome://flags/#summarization-api-for-gemini-nano
   ```
   Configurar en: `Enabled`

2. **Optimization Guide On Device Model** (opcional pero recomendado)
   ```
   chrome://flags/#optimization-guide-on-device-model
   ```
   Configurar en: `Enabled BypassPrefRequirement`

Después de habilitar las flags, **reinicia el navegador**.

## Instalación

1. Clona este repositorio:
   ```bash
   git clone https://github.com/tuusuario/SumarizeApi.git
   cd SumarizeApi
   ```

2. Abre el archivo `index.html` en tu navegador compatible:
   ```bash
   # Opción 1: Abre directamente el archivo
   open index.html

   # Opción 2: Usa un servidor local (recomendado)
   python -m http.server 8000
   # Luego abre http://localhost:8000 en el navegador
   ```

## Uso

1. **Verificación de Disponibilidad**: Al cargar la página, se verificará automáticamente si el API está disponible.

2. **Ingresar Texto**:
   - Escribe o pega el texto que deseas resumir
   - O usa uno de los ejemplos pre-cargados

3. **Configurar Opciones**:
   - Selecciona el tipo de resumen
   - Elige la longitud deseada
   - Selecciona el formato de salida

4. **Generar Resumen**: Haz clic en "Generar Resumen" y observa el resultado en tiempo real.

5. **Cancelar**: Puedes cancelar la operación en cualquier momento haciendo clic en "Cancelar".

## Estructura del Proyecto

```
SumarizeApi/
├── index.html      # Página principal con la interfaz
├── index.js        # Lógica de la aplicación
├── CLAUDE.md       # Instrucciones del proyecto
└── README.md       # Este archivo
```

## Implementación Técnica

### API Principal

El proyecto utiliza la API oficial del Summarizer:

```javascript
// Verificar disponibilidad
const availability = await Summarizer.availability({
  type: "tldr",
  length: "medium",
  format: "plain-text"
});

// Crear instancia del summarizer
const summarizer = await Summarizer.create({
  type: "tldr",
  length: "medium",
  format: "plain-text",
  outputLanguage: "es",
  monitor(monitor) {
    monitor.addEventListener("downloadprogress", (e) => {
      console.log(`Downloaded ${Math.floor(e.loaded * 100)}%`);
    });
  }
});

// Generar resumen con streaming
const stream = await summarizer.summarizeStreaming(text, {
  signal: abortController.signal
});

for await (const chunk of stream) {
  // Procesar cada chunk del resumen
}

// Limpiar recursos
summarizer.destroy();
```

### Características de Seguridad

- Requiere interacción reciente del usuario
- Soporte para cancelación mediante `AbortController`
- Limpieza automática de recursos
- Manejo de errores robusto

## Limitaciones Conocidas

- La API es experimental y puede cambiar
- Solo funciona en navegadores basados en Chromium con flags habilitadas
- Requiere descarga inicial del modelo de IA (puede tardar varios minutos)
- El modelo puede variar según la versión del navegador
- Limitaciones en el tamaño del texto a procesar

## Solución de Problemas

### El API no está disponible

- Verifica que estés usando Chrome Canary o Chrome Dev
- Asegúrate de haber habilitado las flags necesarias
- Reinicia el navegador después de habilitar las flags

### Error: "API no disponible en este navegador"

- Actualiza Chrome Canary/Dev a la última versión
- Verifica las flags en `chrome://flags/`

### El resumen no se genera

- Verifica que el modelo se haya descargado completamente
- Revisa la consola del navegador para mensajes de error
- Intenta con un texto más corto

## Recursos

- [Documentación oficial del Summarizer API](https://developer.mozilla.org/en-US/docs/Web/API/Summarizer_API/Using)
- [Chrome AI Origin Trial](https://developer.chrome.com/docs/ai)
- [Web AI APIs en Chrome](https://developer.chrome.com/docs/web-platform/ai)

## Contribuciones

Las contribuciones son bienvenidas. Por favor:

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## Licencia

Este proyecto es de código abierto y está disponible bajo la licencia MIT.

## Autor

Luis Felipe Díaz Valbuena

---

**Nota**: Esta es una tecnología experimental. No debe usarse en producción sin pruebas exhaustivas y consideración de las limitaciones actuales.
