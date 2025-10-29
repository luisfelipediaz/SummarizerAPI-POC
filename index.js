let summarizer = null;
let abortController = null;
const resultEl = document.getElementById("result");
const summarizeBtn = document.getElementById("summarizeBtn");
const cancelBtn = document.getElementById("cancelBtn");
const statusEl = document.getElementById("statusMessage");
const inputText = document.getElementById("inputText");

const examples = {
  1: `La inteligencia artificial está transformando rápidamente múltiples industrias en todo el mundo. Desde la medicina hasta el transporte, pasando por la educación y el entretenimiento, las aplicaciones de IA están revolucionando la forma en que trabajamos y vivimos. En el sector de la salud, los algoritmos de aprendizaje automático están ayudando a diagnosticar enfermedades con mayor precisión que nunca. En el transporte, los vehículos autónomos prometen reducir los accidentes y mejorar la eficiencia del tráfico. La educación está siendo personalizada mediante sistemas de IA que se adaptan al ritmo de aprendizaje de cada estudiante. Sin embargo, estos avances también plantean importantes desafíos éticos y sociales. La privacidad de los datos, el sesgo algorítmico y el impacto en el empleo son preocupaciones que deben abordarse cuidadosamente. Los expertos coinciden en que necesitamos un marco regulatorio robusto que equilibre la innovación con la protección de los derechos fundamentales. El futuro de la IA dependerá de cómo abordemos estos desafíos hoy.`,

  2: `Reunión del equipo de desarrollo - 15 de marzo de 2024. Asistentes: María (Product Manager), Juan (Tech Lead), Ana (Frontend Dev), Carlos (Backend Dev).

            Tema 1: Revisión del sprint anterior. Juan informó que completamos el 85% de las tareas planificadas. Las dos historias pendientes se deben a problemas de integración con la API de pagos de terceros. Carlos mencionó que el proveedor liberó una actualización que debería resolver estos problemas.

            Tema 2: Planificación del próximo sprint. María presentó las nuevas funcionalidades prioritarias: implementación del sistema de notificaciones push y optimización del rendimiento del dashboard. Ana sugirió que deberíamos considerar migrar algunos componentes a React Server Components para mejorar el rendimiento. Juan estuvo de acuerdo y propuso dedicar el primer día del sprint a un spike técnico.

            Tema 3: Arquitectura del nuevo módulo de reportes. Carlos presentó dos opciones: usar una base de datos analítica separada o agregar índices especializados en la base principal. Después de discutir pros y contras, el equipo decidió comenzar con la segunda opción por simplicidad, con la posibilidad de migrar más adelante si es necesario.

            Acciones: Carlos contactará al proveedor de pagos, Ana preparará documentación sobre React Server Components, Juan agendará la sesión de spike técnico para el lunes.`,

  3: `Reseñas del Producto XYZ-2000:

            Usuario1: "Excelente producto. Lo compré hace tres meses y funciona perfectamente. La batería dura todo el día y la calidad de construcción es sólida. Muy recomendado."

            Usuario2: "Decepcionante. Después de dos semanas, empezó a tener problemas de conectividad. El servicio al cliente fue lento en responder. No lo recomendaría."

            Usuario3: "Buena relación calidad-precio. No es el mejor del mercado, pero para el precio es una opción sólida. La interfaz es intuitiva y fácil de usar."

            Usuario4: "Increíble. Superó mis expectativas en todos los aspectos. El rendimiento es excelente y las características adicionales son muy útiles."

            Usuario5: "Problemas con la actualización de software. Después de la última actualización, el dispositivo se volvió más lento. Esperando que lo solucionen pronto."

            Usuario6: "Perfecto para principiantes. Si estás comenzando, este es el producto ideal. Tiene todas las funciones básicas que necesitas sin complicaciones innecesarias."`,
};

function loadExample(num) {
  inputText.value = examples[num];
}

async function checkAvailability() {
  try {
    if (typeof Summarizer === "undefined") {
      throw new Error("API no disponible en este navegador");
    }

    const availability = await Summarizer.availability({
      type: "tldr",
      length: "medium",
      format: "plain-text",
    });

    if (availability === "available") {
      statusEl.className = "status available";
      statusEl.textContent = "API disponible y lista para usar";
      summarizeBtn.disabled = false;
    } else if (
      availability === "downloadable" ||
      availability === "downloading"
    ) {
      statusEl.className = "status checking";
      statusEl.textContent =
        "API disponible después de descargar el modelo. Descargando...";
      summarizeBtn.disabled = false;
    } else {
      throw new Error("API no disponible actualmente");
    }
  } catch (error) {
    statusEl.className = "status unavailable";
    statusEl.textContent = `API no disponible: ${error.message}. Asegúrate de usar Chrome Canary con los flags habilitados.`;
    summarizeBtn.disabled = true;
  }
}

async function summarizeText() {
  const text = inputText.value.trim();

  if (!text) {
    alert("Por favor, ingresa un texto para resumir");
    return;
  }

  try {
    summarizeBtn.disabled = true;
    cancelBtn.disabled = false;
    resultEl.className = "result";
    resultEl.innerHTML = '<div class="loading"></div> Generando resumen...';

    abortController = new AbortController();

    const options = {
      type: document.getElementById("summaryType").value,
      length: document.getElementById("summaryLength").value,
      format: document.getElementById("summaryFormat").value,
      outputLanguage: "es",
      monitor(monitor) {
        monitor.addEventListener("downloadprogress", (e) => {
          console.log(`Downloaded ${Math.floor(e.loaded * 100)}%`);
        });
      },
    };

    // Crear el summarizer usando la API correcta
    summarizer = await Summarizer.create(options);

    // Generar el resumen con signal para cancelación
    const stream = await summarizer.summarizeStreaming(text, {
      signal: abortController.signal,
    });

    resultEl.textContent = "";

    for await (const chunk of stream) {
      resultEl.textContent += chunk;
    }
  } catch (error) {
    procesarError(error);
  } finally {
    finalizarProceso();
  }
}

function cancelSummarization() {
  if (abortController) {
    abortController.abort();
  }
}

function procesarError(error) {
  if (error.name === "AbortError") {
    resultEl.className = "result empty";
    resultEl.textContent = "Resumen cancelado";
  } else {
    resultEl.className = "result";
    resultEl.textContent = `Error: ${error.message}`;
  }
}

function finalizarProceso() {
  summarizeBtn.disabled = false;
  cancelBtn.disabled = true;

  if (summarizer) {
    summarizer.destroy();
    summarizer = null;
  }

  abortController = null;
}

window.addEventListener("load", checkAvailability);
