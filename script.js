// EduIA Studio - interacciones de la primera versión
const views = {
  dashboard: "Panel principal",
  sessions: "Sesiones de aprendizaje",
  rubrics: "Rúbricas de evaluación",
  activities: "Actividades educativas",
  ptc: "Pauta de Trabajo Común",
  library: "Biblioteca pedagógica",
  settings: "Configuración de IA"
};

function showView(name) {
  if (!views[name]) return;
  document.querySelectorAll(".view").forEach(view => view.classList.remove("active"));
  const target = document.getElementById("view-" + name);
  if (target) target.classList.add("active");
  document.querySelectorAll(".nav-link").forEach(link => link.classList.toggle("active", link.dataset.view === name));
  document.getElementById("breadcrumbCurrent").textContent = views[name];
  document.getElementById("sidebar").classList.remove("open");
  window.scrollTo({top: 0, behavior: "smooth"});
}

document.querySelectorAll("[data-view]").forEach(control => {
  control.addEventListener("click", event => {
    event.preventDefault();
    showView(control.dataset.view);
  });
});

document.getElementById("menuToggle").addEventListener("click", () => {
  document.getElementById("sidebar").classList.toggle("open");
});

function formData(form) {
  return Object.fromEntries(new FormData(form).entries());
}
function escapeHtml(value) {
  return String(value || "").replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
}
function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 2800);
}
function showOutput(id, markup) {
  const output = document.getElementById(id);
  output.innerHTML = markup;
  output.classList.remove("hidden");
  output.scrollIntoView({behavior:"smooth", block:"start"});
}
function addCopyButton(container) {
  const button = container.querySelector("[data-copy]");
  if (!button) return;
  button.addEventListener("click", async () => {
    const content = container.querySelector(".generated-content");
    try {
      await navigator.clipboard.writeText(content.innerText);
      showToast("Contenido copiado. Ya puedes pegarlo en tu documento.");
    } catch {
      showToast("Selecciona el contenido y cópialo manualmente.");
    }
  });
}
function safeList(items) {
  return items.map(item => "<li>" + escapeHtml(item) + "</li>").join("");
}

document.getElementById("sessionForm").addEventListener("submit", event => {
  event.preventDefault();
  const data = formData(event.currentTarget);
  const duration = data.duration || "Por definir";
  const competence = data.competence || "Precisar la competencia del área según el CNEB.";
  const performance = data.performance || "Completar con el desempeño o aprendizaje específico correspondiente al grado.";
  const context = data.context || "Incorporar una situación cercana a la realidad del grupo.";
  const evidence = data.evidence || "Definir una actuación o producción observable que permita recoger información sobre el aprendizaje.";
  const criteria = data.criteria || "Precisar criterios observables y coherentes con la competencia, el desempeño y la evidencia.";
  const resources = data.resources || "Seleccionar recursos pertinentes y disponibles en la institución y comunidad.";
  const approach = data.approach || "Seleccionar si corresponde, según el propósito y la situación.";
  showOutput("sessionOutput", `
    <div class="generated-content">
      <div class="eyebrow">BORRADOR EDITABLE · PLANIFICACIÓN POR COMPETENCIAS</div>
      <h2>Sesión de aprendizaje</h2>
      <div class="output-meta">${escapeHtml(data.area)} · ${escapeHtml(data.grade)} · ${escapeHtml(duration)}</div>
      <h3>1. Título de la sesión</h3><p>${escapeHtml(data.topic)}</p>
      <h3>2. Contextualización territorial y sociocultural</h3>
      <p><strong>Macroregión:</strong> ${escapeHtml(data.macroregion || "Por precisar")} · <strong>Departamento:</strong> ${escapeHtml(data.region || "Por precisar")} · <strong>Provincia / distrito:</strong> ${escapeHtml(data.locality || "Por precisar")} · <strong>Ámbito:</strong> ${escapeHtml(data.setting || "Por precisar")}</p>
      <p>${escapeHtml(context)}</p>
      <h3>3. Propósito de aprendizaje</h3>
      <p>Los estudiantes desarrollarán aprendizajes relacionados con ${escapeHtml(data.topic)}, movilizando la competencia indicada y demostrando sus avances mediante una evidencia que permita recoger información para retroalimentar el proceso.</p>
      <h3>4. Aprendizajes que se movilizan</h3>
      <p><strong>Competencia:</strong> ${escapeHtml(competence)}</p>
      <p><strong>Desempeño / aprendizaje específico:</strong> ${escapeHtml(performance)}</p>
      <p><strong>Enfoque transversal o valor:</strong> ${escapeHtml(approach)}</p>
      <h3>5. Criterios, evidencia y recursos</h3>
      <p><strong>Criterios de evaluación:</strong> ${escapeHtml(criteria)}</p>
      <p><strong>Evidencia:</strong> ${escapeHtml(evidence)}</p>
      <p><strong>Recursos y materiales:</strong> ${escapeHtml(resources)}</p>
      <h3>6. Secuencia didáctica sugerida</h3>
      <h4>Inicio</h4>
      <ul>
        <li>Presentar una situación o pregunta retadora vinculada con el contexto descrito.</li>
        <li>Recoger saberes previos mediante preguntas, diálogo breve o una actividad diagnóstica.</li>
        <li>Comunicar el propósito, la evidencia esperada y los criterios con lenguaje comprensible.</li>
      </ul>
      <h4>Desarrollo</h4>
      <ul>
        <li>Proponer una tarea central que movilice la competencia y permita abordar el desempeño señalado.</li>
        <li>Organizar el trabajo individual o colaborativo y facilitar recursos adecuados al grupo.</li>
        <li>Monitorear las actuaciones, formular preguntas que promuevan el razonamiento y recoger evidencias durante el proceso.</li>
        <li>Brindar retroalimentación descriptiva y oportunidades para revisar o mejorar las producciones.</li>
      </ul>
      <h4>Cierre</h4>
      <ul>
        <li>Socializar algunas evidencias y contrastarlas con los criterios de evaluación.</li>
        <li>Promover la metacognición: ¿qué aprendí?, ¿qué estrategia me ayudó?, ¿qué necesito mejorar?</li>
        <li>Registrar avances y definir próximos pasos de aprendizaje.</li>
      </ul>
      <h3>7. Atención a la diversidad</h3>
      <p>Prever distintas formas de participación y acceso a los recursos; ofrecer apoyos, andamiajes o alternativas de expresión según las características y necesidades identificadas en el grupo.</p>
      <h3>8. Revisión docente antes de aplicar</h3>
      <ul>
        <li>Verificar que competencia, desempeño, propósito, criterios y evidencia estén alineados.</li>
        <li>Precisar actividades específicas del área y tiempos para cada momento de la sesión.</li>
        <li>Comprobar que el contexto descrito corresponda a la realidad de los estudiantes, sin estereotipos regionales.</li>
      </ul>
      <p><em>Este documento es una estructura inicial generada mediante plantillas locales; no es una respuesta de OpenAI o Gemini ni un formato oficial del MINEDU. Completa y valida desempeños, criterios, actividades y tiempos con el programa curricular y la planificación de tu institución.</em></p>
    </div>
    <div class="output-actions"><button type="button" data-copy>Copiar borrador</button><button type="button" onclick="window.print()">Imprimir / guardar PDF</button></div>`);
  addCopyButton(document.getElementById("sessionOutput"));
});

document.getElementById("rubricForm").addEventListener("submit", event => {
  event.preventDefault();
  const data = formData(event.currentTarget);
  const criteria = data.criteria.split("\n").map(x => x.trim()).filter(Boolean);
  const rows = criteria.map((criterion,index) => {
    const item = escapeHtml(criterion);
    return `<tr><td>${index+1}. ${item}</td><td>Supera lo esperado en «${item}»: actúa con precisión y autonomía, y sustenta sus decisiones con evidencias.</td><td>Cumple «${item}» de manera adecuada y comunica sus decisiones con claridad.</td><td>Avanza en «${item}», aunque presenta algunas inconsistencias y necesita retroalimentación para mejorar.</td><td>Aún no evidencia «${item}» de forma suficiente; requiere orientación y apoyo frecuente.</td></tr>`;
  }).join("");
  showOutput("rubricOutput", `
    <div class="generated-content">
      <div class="eyebrow">BORRADOR EDITABLE · EVALUACIÓN</div>
      <h2>Rúbrica analítica</h2><div class="output-meta">${escapeHtml(data.area)} · ${escapeHtml(data.grade)} · Evidencia: ${escapeHtml(data.evidence)}</div>
      <p><strong>Competencia:</strong> ${escapeHtml(data.competence)}</p>
      <table class="output-table"><thead><tr><th>Criterios</th><th>Logro destacado</th><th>Logro esperado</th><th>En proceso</th><th>En inicio</th></tr></thead><tbody>${rows}</tbody></table>
      <p style="margin-top:12px"><em>Los descriptores son ejemplos iniciales. Ajústalos al estándar, desempeño y propósito de aprendizaje correspondiente; no constituyen descriptores oficiales del MINEDU.</em></p>
    </div>
    <div class="output-actions"><button type="button" data-copy>Copiar rúbrica</button><button type="button" onclick="window.print()">Imprimir / guardar PDF</button></div>`);
  addCopyButton(document.getElementById("rubricOutput"));
});

document.getElementById("activityForm").addEventListener("submit", event => {
  event.preventDefault();
  const data = formData(event.currentTarget);
  const context = data.context || "una situación cercana a la comunidad educativa";
  showOutput("activityOutput", `
    <div class="generated-content">
      <div class="eyebrow">PROPUESTA INICIAL · ACTIVIDAD</div>
      <h2>${escapeHtml(data.type)}</h2>
      <div class="output-meta">${escapeHtml(data.area)} · ${escapeHtml(data.grade)} · ${escapeHtml(data.time || "Tiempo por definir")}</div>
      <h3>Reto o situación contextualizada</h3><p><strong>Macroregión:</strong> ${escapeHtml(data.macroregion || "Por precisar")} · <strong>Departamento:</strong> ${escapeHtml(data.region || "Por precisar")}</p><p>En el contexto de ${escapeHtml(context)}, los estudiantes explorarán el tema ${escapeHtml(data.topic)} y plantearán una respuesta fundamentada a partir de su realidad local.</p>
      <h3>Propósito</h3><p>Movilizar aprendizajes del área mediante una experiencia activa vinculada con ${escapeHtml(data.topic)}.</p>
      <h3>Desarrollo sugerido</h3>
      <ul>
        <li><strong>Explorar:</strong> Presentar el reto, recoger ideas y formular preguntas.</li>
        <li><strong>Desarrollar:</strong> Organizar equipos o trabajo individual para investigar, resolver o crear una propuesta.</li>
        <li><strong>Compartir:</strong> Presentar los resultados y contrastarlos con criterios acordados.</li>
        <li><strong>Reflexionar:</strong> Identificar qué aprendieron, qué estrategias funcionaron y qué necesitan mejorar.</li>
      </ul>
      <h3>Evidencia posible</h3><p>Una producción, explicación, solución, prototipo o presentación que permita observar el aprendizaje.</p>
      <h3>Preguntas para la reflexión</h3><ul><li>¿Qué estrategia te ayudó a resolver el reto?</li><li>¿Qué evidencia respalda tu propuesta?</li><li>¿Qué mejorarías después de recibir retroalimentación?</li></ul>
      <p><em>Adapta la propuesta a la competencia, las características del grupo y los recursos disponibles.</em></p>
    </div>
    <div class="output-actions"><button type="button" data-copy>Copiar actividad</button><button type="button" onclick="window.print()">Imprimir / guardar PDF</button></div>`);
  addCopyButton(document.getElementById("activityOutput"));
});


// Preferencia de proveedor IA (preparación; aún sin conexión API).
const providerStatus = document.getElementById("providerStatus");
const providerButtons = document.querySelectorAll("[data-provider]");
function setProvider(provider) {
  const names = {openai:"OpenAI", gemini:"Google Gemini"};
  if (!names[provider]) return;
  try { localStorage.setItem("eduia-provider", provider); } catch {}
  providerButtons.forEach(button => {
    const selected = button.dataset.provider === provider;
    button.classList.toggle("selected", selected);
    button.setAttribute("aria-pressed", String(selected));
    const label = button.querySelector(".provider-choice");
    if (label) label.textContent = selected ? "Proveedor seleccionado" : "Seleccionar proveedor";
  });
  if (providerStatus) {
    providerStatus.innerHTML = "<strong>Preferencia guardada: " + names[provider] + ".</strong><span>La conexión con la API todavía no está activada. Los generadores continúan utilizando sus plantillas locales.</span>";
  }
}
let savedProvider = "openai";
try { savedProvider = localStorage.getItem("eduia-provider") || "openai"; } catch {}
setProvider(savedProvider);
providerButtons.forEach(button => button.addEventListener("click", () => setProvider(button.dataset.provider)));

console.log("EduIA Studio: interfaz y módulos iniciales listos.");
