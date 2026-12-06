// EduIA Studio - interacciones de la primera versión
const views = {
  dashboard: "Panel principal",
  planning: "Planificación curricular",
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

function unitFieldMismatch(title, fieldText) {
  const titleText = String(title || "").toLocaleLowerCase("es");
  const content = String(fieldText || "").toLocaleLowerCase("es");
  if (!content.trim()) return false;
  const wellbeing = /bienestar|acompañamiento|tutor[ií]a|convivencia|violencia|prevenci[oó]n|socioemocional|saludable|familia|riesgo/.test(titleText);
  const mathematics = /adici[oó]n|sustracci[oó]n|n[uú]meros naturales|proporcionalidad|magnitudes|ecuaci[oó]n|fracci[oó]n|geometr[ií]a|estad[ií]stica/.test(content);
  const mathTitle = /matem[aá]tica|problemas de cantidad|proporcionalidad|n[uú]meros naturales|geometr[ií]a/.test(titleText);
  const wellbeingContent = /bienestar|acompañamiento|tutor[ií]a|convivencia|violencia|prevenci[oó]n|socioemocional|saludable/.test(content);
  return (wellbeing && mathematics) || (mathTitle && wellbeingContent);
}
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
  const durationText = data.duration || "90 minutos";
  const durationMatch = durationText.match(/(\\d+)/);
  const totalMinutes = Math.max(30, Math.min(360, durationMatch ? Number(durationMatch[1]) : 90));
  const startMinutes = Math.round(totalMinutes * 0.17);
  const endMinutes = Math.round(totalMinutes * 0.16);
  const developmentMinutes = totalMinutes - startMinutes - endMinutes;
  const startA = Math.round(startMinutes * 0.33);
  const startB = Math.round(startMinutes * 0.34);
  const startC = startMinutes - startA - startB;
  const competence = data.competence || "Precisar la competencia del área según el CNEB.";
  const performance = data.performance || "Completar con el desempeño o aprendizaje específico correspondiente al grado.";
  const purpose = data.purpose || `Al finalizar la sesión, los estudiantes desarrollarán aprendizajes relacionados con ${data.topic} y demostrarán sus avances mediante una evidencia pertinente.`;
  const context = data.context || "Incorporar una situación cercana a la realidad del grupo.";
  const evidence = data.evidence || "Definir una actuación o producción observable.";
  const criteriaList = (data.criteria || "Comprende el reto y recupera información\\nDesarrolla una respuesta usando estrategias del área\\nComunica y sustenta sus conclusiones").split(/\\r?\\n/).map(x => x.trim()).filter(Boolean);
  const resources = data.resources || "Pizarra, cuaderno, materiales del entorno y ficha de trabajo.";
  const approach = data.approach || "Seleccionar si corresponde, según el propósito y la situación.";
  const rubricRows = criteriaList.map((criterion, index) => `<tr><td>${index + 1}. ${escapeHtml(criterion)}</td><td>Lo demuestra con autonomía, precisión y sustento; transfiere lo aprendido a una situación nueva.</td><td>Lo demuestra de acuerdo con lo esperado para el propósito de la sesión.</td><td>Lo demuestra parcialmente; necesita preguntas, pistas o apoyo para completar la tarea.</td><td>Requiere acompañamiento frecuente para iniciar y desarrollar la actuación.</td></tr>`).join("");
  showOutput("sessionOutput", `
    <div class="generated-content session-print">
      <div class="eyebrow">SESIÓN COMPLETA · BORRADOR EDITABLE</div>
      <h2>Sesión de aprendizaje: ${escapeHtml(data.topic)}</h2>
      <div class="output-meta">${escapeHtml(data.area)} · ${escapeHtml(data.grade)} · ${totalMinutes} minutos</div>
      <h3>I. Datos informativos</h3>
      <p><strong>Área:</strong> ${escapeHtml(data.area)} · <strong>Grado:</strong> ${escapeHtml(data.grade)} · <strong>Duración:</strong> ${totalMinutes} minutos</p>
      <p><strong>Contexto:</strong> ${escapeHtml(data.macroregion || "Por precisar")} · ${escapeHtml(data.region || "Departamento por precisar")} · ${escapeHtml(data.locality || "Localidad por precisar")} · ${escapeHtml(data.setting || "Ámbito por precisar")}</p>
      <p>${escapeHtml(context)}</p>
      <h3>II. Propósito y organización del aprendizaje</h3>
      <p><strong>Propósito:</strong> ${escapeHtml(purpose)}</p>
      <p><strong>Competencia:</strong> ${escapeHtml(competence)}</p>
      <p><strong>Desempeño / aprendizaje específico:</strong> ${escapeHtml(performance)}</p>
      <p><strong>Enfoque transversal:</strong> ${escapeHtml(approach)}</p>
      <p><strong>Evidencia:</strong> ${escapeHtml(evidence)}</p>
      <p><strong>Criterios:</strong> ${criteriaList.map(escapeHtml).join("; ")}</p>
      <p><strong>Recursos:</strong> ${escapeHtml(resources)}</p>
      <h3>III. Secuencia didáctica detallada</h3>
      <h4>INICIO · ${startMinutes} minutos</h4>
      <table class="output-table"><thead><tr><th>Tiempo</th><th>Actividades de aprendizaje</th><th>Acciones del docente</th><th>Acciones de los estudiantes</th></tr></thead><tbody>
      <tr><td>${startA} min</td><td>Acogida y conexión con el tema: presentar una imagen, objeto, breve texto, pregunta o hecho relacionado con ${escapeHtml(data.topic)} y el contexto local.</td><td>Presenta el estímulo y plantea: ¿qué observan?, ¿qué saben?, ¿por qué puede ser importante?</td><td>Observan, expresan ideas iniciales y relacionan el tema con experiencias propias.</td></tr>
      <tr><td>${startB} min</td><td>Problematización y recuperación de saberes previos a partir de la situación significativa.</td><td>Formula preguntas abiertas, registra ideas y detecta concepciones o necesidades de apoyo.</td><td>Responden, formulan preguntas y contrastan sus ideas con las de sus compañeros.</td></tr>
      <tr><td>${startC} min</td><td>Comunicación del propósito, evidencia y criterios de evaluación.</td><td>Explica qué aprenderán, para qué y cómo reconocerán un buen trabajo.</td><td>Revisan los criterios y plantean dudas antes de iniciar el reto.</td></tr>
      </tbody></table>
      <h4>DESARROLLO · ${developmentMinutes} minutos</h4>
      <table class="output-table"><thead><tr><th>Tiempo</th><th>Actividad / tarea</th><th>Mediación docente</th><th>Producción del estudiante</th></tr></thead><tbody>
      <tr><td>${Math.round(developmentMinutes*0.2)} min</td><td><strong>Exploramos información:</strong> lectura, observación, escucha, exploración de datos o análisis de un ejemplo relacionado con ${escapeHtml(data.topic)}.</td><td>Entrega o presenta fuentes y materiales; orienta la búsqueda de información y verifica comprensión.</td><td>Identifican información relevante, registran datos y anotan preguntas.</td></tr>
      <tr><td>${Math.round(developmentMinutes*0.45)} min</td><td><strong>Resolvemos el reto:</strong> desarrollan una tarea central vinculada con ${escapeHtml(data.topic)}. Aplican procedimientos, estrategias o recursos propios del área para elaborar ${escapeHtml(evidence.toLowerCase())}.</td><td>Modela cuando sea necesario, plantea preguntas de profundización, monitorea y brinda retroalimentación según los criterios.</td><td>Trabajan individualmente o en equipo, prueban estrategias, elaboran un primer producto y justifican sus decisiones.</td></tr>
      <tr><td>${Math.round(developmentMinutes*0.2)} min</td><td><strong>Revisamos y mejoramos:</strong> contrastan su trabajo con los criterios y realizan ajustes.</td><td>Facilita coevaluación o revisión guiada; ofrece oportunidades para corregir y ampliar.</td><td>Revisan su producción, incorporan sugerencias y preparan la versión final.</td></tr>
      <tr><td>${developmentMinutes-Math.round(developmentMinutes*0.2)-Math.round(developmentMinutes*0.45)-Math.round(developmentMinutes*0.2)} min</td><td><strong>Compartimos:</strong> presentan o explican sus hallazgos y conclusiones.</td><td>Organiza intervenciones breves y recoge evidencias del desempeño.</td><td>Comunican resultados y sustentan sus respuestas.</td></tr>
      </tbody></table>
      <h4>CIERRE · ${endMinutes} minutos</h4>
      <table class="output-table"><thead><tr><th>Tiempo</th><th>Actividades</th><th>Preguntas de mediación y metacognición</th></tr></thead><tbody>
      <tr><td>${Math.round(endMinutes*0.6)} min</td><td>Síntesis de aprendizajes y retroalimentación sobre las evidencias.</td><td>¿Qué aprendimos? ¿Qué evidencia muestra nuestro avance? ¿Qué debemos seguir mejorando?</td></tr>
      <tr><td>${endMinutes-Math.round(endMinutes*0.6)} min</td><td>Autoevaluación y compromiso de mejora.</td><td>¿Qué estrategia me ayudó? ¿Dónde podría aplicar lo aprendido? ¿Cuál será mi siguiente paso?</td></tr>
      </tbody></table>
      <h3>IV. Instrumento de evaluación: rúbrica analítica</h3>
      <p>Valorar las evidencias considerando los criterios acordados. Ajustar los descriptores al estándar y desempeño precisos del grado.</p>
      <table class="output-table"><thead><tr><th>Criterios</th><th>Logro destacado</th><th>Logro esperado</th><th>En proceso</th><th>En inicio</th></tr></thead><tbody>${rubricRows}</tbody></table>
      <h3>V. Ficha de trabajo para el estudiante</h3>
      <p><strong>Área:</strong> ${escapeHtml(data.area)} · <strong>Grado:</strong> ${escapeHtml(data.grade)}</p>
      <p><strong>Título:</strong> ${escapeHtml(data.topic)}</p>
      <p><strong>Situación:</strong> ${escapeHtml(context)}</p>
      <p><strong>Reto:</strong> ¿Cómo podemos comprender y responder a esta situación utilizando lo aprendido sobre ${escapeHtml(data.topic)}?</p>
      <ol>
        <li><strong>Activamos saberes previos.</strong> ¿Qué sabemos sobre el tema? Escribe dos ideas y una pregunta que tengas.<br><br>1. ___________________________________________________________<br>2. ___________________________________________________________<br>Mi pregunta: __________________________________________________</li>
        <li><strong>Exploramos información.</strong> Registra tres datos, ideas o ejemplos importantes encontrados.<br><br>1. ___________________________________________________________<br>2. ___________________________________________________________<br>3. ___________________________________________________________</li>
        <li><strong>Desarrollamos el reto.</strong> Explica o representa tu procedimiento, respuesta o propuesta. Incluye evidencias que la sustenten.<br><br>_____________________________________________________________<br>_____________________________________________________________<br>_____________________________________________________________</li>
        <li><strong>Comunicamos nuestros resultados.</strong> Escribe tu conclusión y explica por qué responde al reto.<br><br>_____________________________________________________________<br>_____________________________________________________________</li>
        <li><strong>Reflexionamos.</strong> ¿Qué aprendí?, ¿qué fue difícil?, ¿qué hice para superarlo?, ¿qué necesito mejorar?<br><br>_____________________________________________________________<br>_____________________________________________________________</li>
      </ol>
      <h3>VI. Atención a la diversidad</h3>
      <p>Ofrecer consignas segmentadas, ejemplos, apoyos visuales, trabajo entre pares y distintas formas de comunicar el aprendizaje. Ajustar los apoyos a las necesidades reales identificadas en el aula.</p>
      <h3>VII. Lista de verificación docente antes de aplicar</h3>
      <ul><li>Competencia, desempeño, propósito, criterios y evidencia están alineados.</li><li>Las tareas corresponden al área curricular y al grado.</li><li>Los tiempos suman ${totalMinutes} minutos y son viables para el grupo.</li><li>La ficha y los recursos son accesibles para todos los estudiantes.</li><li>La contextualización refleja la realidad concreta de la comunidad, sin estereotipos.</li></ul>
      <p><em>Nota: esta versión es un borrador estructurado mediante plantillas locales. No es una respuesta generada por OpenAI/Gemini ni un formato oficial del MINEDU. La ficha y los descriptores son modelos iniciales: el docente debe adecuarlos al contenido, competencia, estándar, desempeño y características del grupo antes de aplicarlos.</em></p>
    </div>
    <div class="output-actions"><button type="button" data-copy>Copiar sesión completa</button><button type="button" onclick="window.print()">Imprimir sesión completa / guardar PDF</button></div>`);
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

/* Gestión curricular institucional: almacenamiento local de esta versión */
const EDU_STORE_KEY = "eduia-institution-workspace-v1";
function loadWorkspace(){
  try{return JSON.parse(localStorage.getItem(EDU_STORE_KEY))||{institution:null,teachers:[],programs:[],units:[],imports:[]};}
  catch{return {institution:null,teachers:[],programs:[],units:[],imports:[]};}
}
let workspace=loadWorkspace();
function saveWorkspace(){try{localStorage.setItem(EDU_STORE_KEY,JSON.stringify(workspace));}catch{showToast("No se pudo guardar. Revisa el espacio disponible del navegador.");}}
function makeId(){return "r"+Date.now().toString(36)+Math.random().toString(36).slice(2,7);}
function normalizeProgramKey(value){return String(value||"").toLocaleLowerCase("es").normalize("NFD").replace(/[\\u0300-\\u036f]/g,"").replace(/[^a-z0-9]+/g," ").trim();}
function deduplicatePrograms(){
 const kept=[],byKey=new Map(),idMap=new Map();
 workspace.programs.forEach(program=>{
  const key=[program.year,program.area,program.grade,program.title].map(normalizeProgramKey).join("|");
  const prior=byKey.get(key);
  if(!prior){byKey.set(key,program);kept.push(program);return;}
  idMap.set(program.id,prior.id);
  ["teacher","cycle","competencies","calendar","sourceText","detectedUnits"].forEach(field=>{
   const value=program[field];
   if(value&&(!prior[field]||String(value).length>String(prior[field]).length))prior[field]=value;
  });
 });
 if(idMap.size){
  workspace.units.forEach(unit=>{
   const newId=idMap.get(unit.programId);
   if(newId){unit.programId=newId;const p=kept.find(x=>x.id===newId);if(p)unit.programTitle=p.title;}
  });
  workspace.programs=kept;
 }
 const uniqueUnits=[],unitKeys=new Map();
 workspace.units.forEach(unit=>{
  const key=[unit.programId||normalizeProgramKey(unit.programTitle),normalizeProgramKey(unit.title)].join("|");
  const prior=unitKeys.get(key);
  if(!prior){unitKeys.set(key,unit);uniqueUnits.push(unit);return;}
  ["situation","product","duration","topics","performances","assessment","sourceBlock"].forEach(field=>{
   const value=unit[field];
   if(value&&(!prior[field]||String(value).length>String(prior[field]).length))prior[field]=value;
  });
  prior.extractedFields=Math.max(Number(prior.extractedFields)||0,Number(unit.extractedFields)||0);
  if(unit.status==="Ficha completada")prior.status=unit.status;
 });
 const changed=idMap.size>0||uniqueUnits.length!==workspace.units.length;
 workspace.programs=kept;
 workspace.units=uniqueUnits;
 if(changed)saveWorkspace();
}
function renderWorkspace(){
 deduplicatePrograms();
 const el=id=>document.getElementById(id);
 if(!el("teacherList"))return;
 el("statInstitution").textContent=workspace.institution?.name||"Sin configurar";
 el("statTeachers").textContent=workspace.teachers.length;
 el("statPrograms").textContent=workspace.programs.length;
 el("statUnits").textContent=workspace.units.length;
 el("teacherList").innerHTML=workspace.teachers.length?'<div class="record-list">'+workspace.teachers.map(t=>'<div class="record-item"><div><strong>'+escapeHtml(t.name)+'</strong><small>'+escapeHtml(t.area)+' · '+escapeHtml(t.grade||"Grado no indicado")+' · Secciones: '+escapeHtml(t.sections||"No indicadas")+'</small></div><button class="record-remove" data-remove-teacher="'+t.id+'">Quitar</button></div>').join("")+'</div>':'<div class="empty-state">Aún no hay docentes registrados.</div>';
 el("programList").innerHTML=workspace.programs.length?'<div class="record-list">'+workspace.programs.map(p=>'<div class="record-item"><div><strong>'+escapeHtml(p.title)+'</strong><small>'+escapeHtml(p.area)+' · '+escapeHtml(p.grade)+' · '+escapeHtml(p.year)+' · '+escapeHtml(p.teacher||"Sin responsable asignado")+'</small></div><span class="record-tag">Programación</span></div>').join("")+'</div>':'<div class="empty-state">Aún no hay programaciones registradas.</div>';
 const unitFilter=el("unitProgramFilter");
 const selectedProgram=unitFilter?.value||"all";
 if(unitFilter){
  // Reconstruir las opciones directamente desde los registros institucionales.
  unitFilter.replaceChildren(new Option("Todas las programaciones","all"));
  let repaired=false;
  workspace.programs.forEach((program,index)=>{
   if(!program.id){program.id=makeId();repaired=true;}
   const label=[program.title||("Programación "+(index+1)),program.area,program.grade,program.year].filter(Boolean).join(" · ");
   unitFilter.add(new Option(label,String(program.id)));
  });
  if(repaired)saveWorkspace();
  unitFilter.value=workspace.programs.some(program=>String(program.id)===selectedProgram)?selectedProgram:"all";
 }
 const visibleUnits=unitFilter&&unitFilter.value!=="all"?workspace.units.filter(u=>u.programId===unitFilter.value):workspace.units;
 const summary=el("unitFilterSummary");
 if(summary)summary.textContent=visibleUnits.length+" de "+workspace.units.length+" unidades · "+(unitFilter?.value==="all"||!unitFilter?"Todas las programaciones":"Programación seleccionada");
 el("unitList").innerHTML=visibleUnits.length?'<div class="record-list">'+visibleUnits.map(u=>{
  const suspicious=/programaci[oó]n curricular anual|programaci[oó]n anual/i.test(u.title);
  const warning=suspicious?'<small class="field-hint">Revisar: el título podría contener texto del encabezado de la programación. No se ha eliminado.</small>':"";
  return '<div class="record-item"><div><strong>'+escapeHtml(u.title)+'</strong><small>'+escapeHtml(u.programTitle)+' · '+escapeHtml(u.product||"Producto por definir")+' · '+escapeHtml(u.duration||"Duración por definir")+' · '+escapeHtml(u.status||"Ficha pendiente de revisar")+'</small>'+warning+'</div><button type="button" class="secondary-button" data-edit-unit="'+u.id+'">'+(u.status==="Ficha completada"?"Editar ficha":"Revisar ficha")+'</button></div>';
 }).join("")+'</div>':'<div class="empty-state">'+(workspace.units.length?"Esta programación todavía no tiene unidades registradas.":"Aún no hay unidades registradas.")+'</div>';
 const teacherSelect=el("programTeacher"), currentTeacher=teacherSelect.value;
 teacherSelect.innerHTML='<option value="">Seleccionar docente (opcional)</option>'+workspace.teachers.map(t=>'<option>'+escapeHtml(t.name)+'</option>').join("");
 if(currentTeacher)teacherSelect.value=currentTeacher;
 const programSelect=el("unitProgram"), currentProgram=programSelect.value;
 programSelect.innerHTML='<option value="">Seleccionar programación</option>'+workspace.programs.map(p=>'<option value="'+p.id+'">'+escapeHtml(p.title)+'</option>').join("");
 if(currentProgram)programSelect.value=currentProgram;
}
document.getElementById("unitProgramFilter")?.addEventListener("change",()=>renderWorkspace());
document.querySelectorAll("[data-plan-tab]").forEach(tab=>tab.addEventListener("click",()=>{
 document.querySelectorAll("[data-plan-tab]").forEach(x=>x.classList.toggle("active",x===tab));
 document.querySelectorAll(".planning-pane").forEach(x=>x.classList.toggle("active",x.id==="plan-"+tab.dataset.planTab));
}));
document.getElementById("institutionForm")?.addEventListener("submit",e=>{
 e.preventDefault();workspace.institution=formData(e.currentTarget);saveWorkspace();renderWorkspace();showToast("Datos institucionales guardados en este navegador.");
});
document.getElementById("teacherForm")?.addEventListener("submit",e=>{
 e.preventDefault();const d=formData(e.currentTarget);workspace.teachers.push({...d,id:makeId()});saveWorkspace();e.currentTarget.reset();renderWorkspace();showToast("Docente agregado al equipo institucional.");
});
document.getElementById("teacherList")?.addEventListener("click",e=>{
 const id=e.target.dataset.removeTeacher;if(!id)return;
 workspace.teachers=workspace.teachers.filter(t=>t.id!==id);saveWorkspace();renderWorkspace();
});
document.getElementById("programForm")?.addEventListener("submit",e=>{
 e.preventDefault();const d=formData(e.currentTarget);
 const detected=window.eduiaDetectedUnits||[];
 const existing=workspace.programs.find(p=>normalizeProgramKey(p.title)===normalizeProgramKey(d.title)&&String(p.year||"")===String(d.year||""));
 const id=existing?.id||makeId();
 const program={...existing,...d,id,sourceText:window.eduiaProgramSourceText||existing?.sourceText||"",detectedUnits:detected.map(x=>x.title)};
 if(existing){const pos=workspace.programs.findIndex(p=>p.id===id);workspace.programs[pos]=program;}else workspace.programs.push(program);
 detected.forEach(item=>{
  const current=workspace.units.find(u=>u.programId===id&&u.title.toLocaleLowerCase("es")===item.title.toLocaleLowerCase("es"));
  const values={programId:id,programTitle:program.title,title:item.title,situation:item.situation||current?.situation||"",product:item.product||current?.product||"",duration:item.duration||current?.duration||"",topics:item.topics||current?.topics||"",performances:item.performances||current?.performances||"",assessment:(item.assessment||current?.assessment)&&!unitFieldMismatch(item.title,item.assessment||current?.assessment)?(item.assessment||current?.assessment):"",sourceBlock:item.sourceBlock||current?.sourceBlock||"",status:unitFieldMismatch(item.title,item.assessment||current?.assessment)?"Revisar: posible contenido de otra unidad":(item.extractedFields?"Datos extraídos · validar":(current?.status||"Ficha pendiente de completar")),source:"Programación anual importada",extractedFields:item.extractedFields||current?.extractedFields||0};
  if(current)Object.assign(current,values);else workspace.units.push({...values,id:makeId()});
 });
 window.eduiaDetectedUnits=[];window.eduiaProgramSourceText="";
 saveWorkspace();e.currentTarget.reset();renderWorkspace();
 const panel=document.getElementById("detectedUnitsPanel");if(panel)panel.classList.add("hidden");
 showToast("Programación guardada. Se generaron o actualizaron "+detected.length+" fichas de unidad; puedes revisarlas y editarlas en Unidades de aprendizaje.");
});
document.getElementById("unitList")?.addEventListener("click",e=>{
 const id=e.target.dataset.editUnit;if(!id)return;
 const unit=workspace.units.find(x=>x.id===id);if(!unit)return;
 const form=document.getElementById("unitForm");
 ["title","situation","product","duration","topics","performances","assessment"].forEach(k=>{if(form.elements[k])form.elements[k].value=(k==="assessment"&&unitFieldMismatch(unit.title,unit[k]))?"":(unit[k]||"");});
 if(unitFieldMismatch(unit.title,unit.assessment))showToast("Se detectó un posible criterio de otra unidad. El campo se dejó vacío para que lo verifiques.");
 const linkedProgramId=unit.programId||workspace.programs.find(p=>p.title===unit.programTitle)?.id||"";
 form.elements.programId.value=linkedProgramId;
 if(!form.elements.programId.value&&workspace.programs.length===1)form.elements.programId.value=workspace.programs[0].id;
 if(form.elements.title){form.elements.title.scrollLeft=0;form.elements.title.setSelectionRange(0,0);}
 form.elements.editingUnitId.value=id;
 form.querySelector('button[type="submit"]').textContent="Actualizar ficha de unidad";
 document.querySelector('[data-plan-tab="units"]').click();
 form.scrollIntoView({behavior:"smooth",block:"start"});
});
document.getElementById("unitForm")?.addEventListener("submit",e=>{
 e.preventDefault();const d=formData(e.currentTarget),p=workspace.programs.find(x=>x.id===d.programId);
 if(!p){showToast("Primero registra o selecciona una programación anual.");return;}
 const editingId=d.editingUnitId;delete d.editingUnitId;
 if(editingId){const index=workspace.units.findIndex(x=>x.id===editingId);if(index>=0)workspace.units[index]={...workspace.units[index],...d,programTitle:p.title,status:unitFieldMismatch(d.title,d.assessment)?"Revisar: posible contenido de otra unidad":"Ficha completada"};}
 else workspace.units.push({...d,id:makeId(),programTitle:p.title,status:"Ficha registrada"});
 saveWorkspace();e.currentTarget.reset();e.currentTarget.querySelector('button[type="submit"]').textContent="Guardar unidad de aprendizaje";renderWorkspace();showToast(editingId?"Ficha de unidad actualizada.":"Unidad vinculada a su programación anual.");
});

async function extractDocumentText(file){
 const ext=file.name.toLowerCase().split(".").pop();
 if(ext==="txt")return await file.text();
 if(ext==="docx"){
  if(!window.mammoth)throw new Error("No se pudo cargar el lector de Word. Comprueba tu conexión y vuelve a intentar.");
  const result=await window.mammoth.extractRawText({arrayBuffer:await file.arrayBuffer()});
  return result.value||"";
 }
 if(ext==="pdf"){
  if(!window.pdfjsLib)throw new Error("No se pudo cargar el lector PDF. Comprueba tu conexión y vuelve a intentar.");
  window.pdfjsLib.GlobalWorkerOptions.workerSrc="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
  const pdf=await window.pdfjsLib.getDocument({data:await file.arrayBuffer()}).promise;
  const pages=[];
  for(let n=1;n<=pdf.numPages;n++){
   const page=await pdf.getPage(n), content=await page.getTextContent();
   pages.push(content.items.map(item=>item.str).join(" "));
  }
  return pages.join("\n\n");
 }
 throw new Error("Formato no compatible. Utiliza DOCX, PDF o TXT.");
}
function rememberImport(file,kind,text){
 workspace.imports.push({id:makeId(),name:file.name,type:file.type||"formato no identificado",size:file.size,kind,registeredAt:new Date().toISOString(),characters:text.length});
 saveWorkspace();
}
async function handleDocumentImport(event,inputId,previewId,textId,kind){
 event.preventDefault();
 const file=document.getElementById(inputId).files[0];
 if(!file){showToast("Selecciona primero un archivo.");return;}
 const preview=document.getElementById(previewId), area=document.getElementById(textId);
 area.value="Leyendo documento…";preview.classList.remove("hidden");
 try{
  const text=await extractDocumentText(file);
  if(!text.trim())throw new Error("No se encontró texto seleccionable. Si es un PDF escaneado, necesitará OCR.");
  area.value=text;rememberImport(file,kind,text);
  showToast("Documento leído. Revisa el texto extraído antes de incorporarlo.");
 }catch(error){area.value="";showToast(error.message||"No se pudo leer el documento.");}
}
document.getElementById("programImportForm")?.addEventListener("submit",e=>handleDocumentImport(e,"programFile","programImportPreview","programExtractedText","programación"));
document.getElementById("unitImportForm")?.addEventListener("submit",e=>handleDocumentImport(e,"unitFile","unitImportPreview","unitExtractedText","unidad"));
function extractAnnualUnitDetails(text,units){
 const lines=text.replace(/\r/g,"").split(/\n/).map(x=>x.replace(/\s+/g," ").trim()).filter(Boolean);
 const heading=/^(?:situaci[oó]n significativa|contexto significativo|reto|desaf[ií]o|preguntas? retadoras?|producto(?:s)?|evidencia(?:s)?|campo[s]? tem[aá]tico[s]?|desempeños?(?: precisados)?|competencias?(?: y capacidades)?|capacidades|criterios? de evaluaci[oó]n|instrumentos? de evaluaci[oó]n|evaluaci[oó]n(?: de los aprendizajes)?|prop[oó]sito(?:s)? de aprendizaje|enfoques transversales)\s*:?/i;
 const clean=arr=>arr.join("\n").trim();
 return units.map((unit,index)=>{
  const key=unit.title.toLocaleLowerCase("es");
  const matches=[];lines.forEach((line,i)=>{if(line.toLocaleLowerCase("es").includes(key))matches.push(i);});
  const start=matches.length?matches[matches.length-1]:-1;
  let end=lines.length;
  for(let j=index+1;j<units.length;j++){
   const next=units[j].title.toLocaleLowerCase("es");
   const ni=lines.findIndex((line,i)=>i>(start<0?0:start)&&line.toLocaleLowerCase("es").includes(next));
   if(ni>=0){end=ni;break;}
  }
  const block=start>=0?lines.slice(start,end):[];
  const section=pattern=>{
   const idx=block.findIndex(x=>pattern.test(x));if(idx<0)return "";
   const out=[],first=block[idx].replace(pattern,"").replace(/^\s*[:：-]\s*/,"").trim();if(first)out.push(first);
   for(let k=idx+1;k<block.length;k++){if(heading.test(block[k]))break;if(/^unidad\s*(?:n[°º.]?\s*)?(?:0?[1-8]|[ivx]+)/i.test(block[k]))break;if(block[k].length>2)out.push(block[k]);if(clean(out).length>5000)break;}
   return clean(out);
  };
  let situation=[section(/^(?:situaci[oó]n significativa|contexto significativo)\s*:?/i),section(/^(?:reto|desaf[ií]o|preguntas? retadoras?)\s*:?/i)].filter(Boolean).join("\n\n");
  if(!situation&&block.length>1){
   const firstDescriptive=block.slice(1).filter(line=>line.length>55&&!heading.test(line)&&!/^unidad\s*(?:n[°º.]?\s*)?(?:0?[1-8]|[ivx]+)/i.test(line)&&!/^(?:i|ii|iii|iv)\s*bimestre/i.test(line));
   if(firstDescriptive.length)situation=firstDescriptive.slice(0,5).join("\n");
  }
  const product=section(/^(?:producto(?:s)?|evidencia(?:s)?)\s*:?/i);
  const topics=section(/^(?:campo[s]? tem[aá]tico[s]?)\s*:?/i);
  const performances=section(/^desempeños?(?: precisados)?\s*:?/i);
  const assessment=section(/^(?:criterios? de evaluaci[oó]n|instrumentos? de evaluaci[oó]n|evaluaci[oó]n(?: de los aprendizajes)?)\s*:?/i);
  return {...unit,situation,product,topics,performances,assessment,duration:"",sourceBlock:clean(block),extractedFields:[situation,product,topics,performances,assessment].filter(Boolean).length};
 });
}
function detectAnnualUnits(text){
 const lines=text.replace(/\r/g,"").split(/\n/).map(x=>x.trim()).filter(Boolean),found=[],seen=new Set();
 const add=title=>{
  title=title.replace(/^["“”'«»]+|["“”'«»]+$/g,"").replace(/^t[ií]tulo de la unidad\s*:?/i,"").trim();
  title=title.split(/\s+(?:programaci[oó]n curricular anual|programaci[oó]n anual|matem[aá]tica\s*[·–-]\s*secundaria|secundaria\s*\/\s*1[°º])/i)[0].trim();
  title=title.replace(/[\s–—-]+$/g,"").replace(/[“”"']+$/g,"").trim();
  if(title.length<12||title.length>180)return;
  if(/^(?:programaci[oó]n curricular anual|programaci[oó]n anual|matem[aá]tica\s*[·–-]\s*secundaria)/i.test(title))return;
  const key=title.toLocaleLowerCase("es").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g," ").trim();
  if(!seen.has(key)){seen.add(key);found.push({title});}
 };
 for(const line of lines){
  if(/^[“"][^”"]{12,240}[”"]$/.test(line))add(line);
  else if(/^unidad\s*(?:n[°º.]?\s*)?(?:0?[1-8]|[ivx]+)\s*[:.-]?\s*["“«]?(.{12,220})$/i.test(line)){const m=line.match(/^unidad\s*(?:n[°º.]?\s*)?(?:0?[1-8]|[ivx]+)\s*[:.-]?\s*["“«]?(.{12,220})$/i);if(m)add(m[1]);}
  else if(/^t[ií]tulo de la unidad\s*:?\s*(.{12,220})$/i.test(line))add(line.replace(/^t[ií]tulo de la unidad\s*:?\s*/i,""));
  if(found.length===8)break;
 }
 return extractAnnualUnitDetails(text,found);
}
function renderDetectedUnits(units){
 const panel=document.getElementById("detectedUnitsPanel"),list=document.getElementById("detectedUnitsList"),count=document.getElementById("detectedUnitsCount");
 if(!panel||!list)return;
 window.eduiaDetectedUnits=units;
 panel.classList.remove("hidden");count.textContent=units.length+" detectadas";
 list.innerHTML=units.length?units.map((u,i)=>'<div class="detected-unit"><span>Unidad '+(i+1)+'</span><strong>'+escapeHtml(u.title)+'</strong><small>'+u.extractedFields+' secciones recuperadas · '+(u.extractedFields?'Revisar contenido importado':'Ficha curricular pendiente de completar')+'</small></div>').join(""):'<div class="empty-state">No se identificaron títulos de unidades con suficiente claridad. No se crearán títulos inventados; puedes completar la calendarización manualmente.</div>';
}
function inferDocumentFields(text){
 const normalized=text.replace(/\r/g,"").replace(/[ \t]+/g," ").replace(/\n{3,}/g,"\n\n");
 const lines=normalized.split(/\n/).map(x=>x.trim()).filter(Boolean);
 const valueAfter=(patterns)=>{
  for(const pattern of patterns){
   const match=normalized.match(pattern);
   if(match&&match[1])return match[1].replace(/\s+/g," ").trim().slice(0,220);
  }
  return "";
 };
 const area=valueAfter([/(?:1\.2\.\s*)?área\s*[:：-]\s*([^\n.]+)/i]);
 const gradeRaw=valueAfter([/nivel\s*\/\s*grado\s*\/\s*sección\s*[:：-]\s*([^\n]+)/i,/grado\s*[:：-]\s*([^\n]+)/i]);
 const gradeMatch=gradeRaw.match(/(?:secundaria\s*\/\s*)?(1[°º]|2[°º]|3[°º]|4[°º]|5[°º]|primero|segundo|tercero|cuarto|quinto)/i);
 const grade=gradeMatch?({ "1°":"1.º de secundaria","1º":"1.º de secundaria","2°":"2.º de secundaria","2º":"2.º de secundaria","3°":"3.º de secundaria","3º":"3.º de secundaria","4°":"4.º de secundaria","4º":"4.º de secundaria","5°":"5.º de secundaria","5º":"5.º de secundaria","primero":"1.º de secundaria","segundo":"2.º de secundaria","tercero":"3.º de secundaria","cuarto":"4.º de secundaria","quinto":"5.º de secundaria"}[gradeMatch[1].toLowerCase()]||gradeRaw):gradeRaw;
 const cycle=valueAfter([/ciclo\s*[:：-]\s*([^\n]+)/i]);
 const year=valueAfter([/programación curricular anual\s*((?:19|20)\d{2})/i,/IQUITOS\s*[-–]\s*PERÚ\s*((?:19|20)\d{2})/i,/año académico\s*[:：-]?\s*((?:19|20)\d{2})/i]);
 const competencies=lines.filter(x=>/^RESUELVE PROBLEMAS DE (?:CANTIDAD|REGULARIDAD|FORMA|GESTI)/i.test(x));
 const transversal=lines.filter(x=>/^Se desenvuelve en entornos virtuales|^Gestiona su aprendizaje de manera autónoma/i.test(x));
 const competencyBlock=[...competencies,...transversal].join("\n");
 const calendarStart=lines.findIndex(x=>/^CALENDARIZACIÓN\s*:?$/i.test(x));
 const organizationStart=lines.findIndex(x=>/^3\.4\s+ORGANIZACIÓN DE LOS APRENDIZAJES/i.test(x));
 let calendar=calendarStart>=0?lines.slice(calendarStart+1,organizationStart>calendarStart?organizationStart:Math.min(lines.length,calendarStart+130)).join("\n"):"";
 const unitTitles=[];
 for(let i=0;i<lines.length;i++){
  if(/^“.*”$/.test(lines[i])&&unitTitles.length<8)unitTitles.push(lines[i]);
 }
 if(unitTitles.length)calendar+="\n\nUNIDADES IDENTIFICADAS:\n"+unitTitles.map((x,i)=>"Unidad "+(i+1)+": "+x).join("\n");
 return {
  title:"Programación Curricular Anual "+(year||"")+" – "+(area||"Área por verificar")+" – "+(grade||"grado por verificar"),
  area,grade,cycle,year,competencies:competencyBlock,calendar
 };
}
document.getElementById("applyProgramExtract")?.addEventListener("click",()=>{
 const text=document.getElementById("programExtractedText").value,d=inferDocumentFields(text),form=document.getElementById("programForm");
 if(!text.trim()){showToast("Primero extrae el texto del documento.");return;}
 window.eduiaProgramSourceText=text;
 const applied=[];
 for(const [key,value] of Object.entries(d)){if(value&&form.elements[key]){form.elements[key].value=value;applied.push(key);}}
 const units=detectAnnualUnits(text);renderDetectedUnits(units);
 showToast(applied.length+" campos sugeridos y "+units.length+" títulos de unidad detectados. Revisa antes de guardar.");
 document.querySelector('[data-plan-tab="programs"]').click();
});
function extractSection(lines,startPattern,stopPattern){
 const start=lines.findIndex(line=>startPattern.test(line));
 if(start<0)return "";
 const first=lines[start].replace(startPattern,"").replace(/^\s*[:：-]\s*/,"").trim();
 const collected=first?[first]:[];
 for(let i=start+1;i<lines.length;i++){
  if(stopPattern.test(lines[i]))break;
  if(/^(?:manual|editorial|edici[oó]n|bibliograf[ií]a|referencias)\b/i.test(lines[i]))break;
  if(lines[i].length>2)collected.push(lines[i]);
 }
 return collected.join("\n").trim();
}
function compactExtractedLines(text){
 return text.split(/\r?\n/).map(x=>x.replace(/\s+/g," ").trim()).filter(Boolean);
}
document.getElementById("applyUnitExtract")?.addEventListener("click",()=>{
 const text=document.getElementById("unitExtractedText").value, lines=compactExtractedLines(text), form=document.getElementById("unitForm");
 if(!text.trim()){showToast("Primero extrae el texto del documento.");return;}
 const heading=/^(?:datos generales|situaci[oó]n significativa|producto|evidencia|campo[s]? tem[aá]tico[s]?|desempeños?(?: precisados)?|competencias?(?: transversales)?|capacidades|evaluaci[oó]n(?: de los aprendizajes)?|criterios? de evaluaci[oó]n|instrumentos? de evaluaci[oó]n|enfoques transversales|bibliograf[ií]a|referencias|secuencia de sesiones)\b/i;
 const title=lines.find(x=>/^unidad de aprendizaje/i.test(x))||"Unidad importada";
 const situation=extractSection(lines,/^situaci[oó]n significativa\s*:?/i,heading);
 const product=extractSection(lines,/^(?:\d+(?:\.\d+)*\s*)?(?:producto|evidencia)(?: de aprendizaje)?\s*:?/i,heading);
 const topics=extractSection(lines,/^(?:campo[s]? tem[aá]tico[s]?|contenidos?)\s*:?/i,heading);
 const performances=extractSection(lines,/^desempeños?(?: precisados)?\s*:?/i,heading);
 const assessment=extractSection(lines,/^(?:evaluaci[oó]n(?: de los aprendizajes)?|criterios? de evaluaci[oó]n|instrumentos? de evaluaci[oó]n)\s*:?/i,heading);
 const durationLine=lines.find(x=>/\b(?:duraci[oó]n|semanas)\b/i.test(x))||"";
 const durationMatch=durationLine.match(/\d+\s*(?:semanas?|d[ií]as?)/i);
 if(!form.elements.title.value)form.elements.title.value=title;
 if(!form.elements.situation.value&&situation)form.elements.situation.value=situation;
 if(!form.elements.product.value&&product)form.elements.product.value=product;
 if(!form.elements.duration.value&&durationMatch)form.elements.duration.value=durationMatch[0];
 if(!form.elements.topics.value&&topics)form.elements.topics.value=topics;
 if(!form.elements.performances.value&&performances)form.elements.performances.value=performances;
 if(!form.elements.assessment.value&&assessment)form.elements.assessment.value=assessment;
 document.querySelector('[data-plan-tab="units"]').click();
 const found=[situation,product,topics,performances,assessment].filter(Boolean).length;
 showToast(found+" secciones identificadas. Revisa los campos y completa lo que no se haya podido reconocer.");
});

renderWorkspace();function inferDocumentFields(text){
 const normalized=text.replace(/\r/g,"").replace(/[ \t]+/g," ").replace(/\n{3,}/g,"\n\n");
 const lines=normalized.split(/\n/).map(x=>x.trim()).filter(Boolean);
 const valueAfter=(patterns)=>{
  for(const pattern of patterns){
   const match=normalized.match(pattern);
   if(match&&match[1])return match[1].replace(/\s+/g," ").trim().slice(0,220);
  }
  return "";
 };
 const area=valueAfter([/(?:1\.2\.\s*)?área\s*[:：-]\s*([^\n.]+)/i]);
 const gradeRaw=valueAfter([/nivel\s*\/\s*grado\s*\/\s*sección\s*[:：-]\s*([^\n]+)/i,/grado\s*[:：-]\s*([^\n]+)/i]);
 const gradeMatch=gradeRaw.match(/(?:secundaria\s*\/\s*)?(1[°º]|2[°º]|3[°º]|4[°º]|5[°º]|primero|segundo|tercero|cuarto|quinto)/i);
 const grade=gradeMatch?({ "1°":"1.º de secundaria","1º":"1.º de secundaria","2°":"2.º de secundaria","2º":"2.º de secundaria","3°":"3.º de secundaria","3º":"3.º de secundaria","4°":"4.º de secundaria","4º":"4.º de secundaria","5°":"5.º de secundaria","5º":"5.º de secundaria","primero":"1.º de secundaria","segundo":"2.º de secundaria","tercero":"3.º de secundaria","cuarto":"4.º de secundaria","quinto":"5.º de secundaria"}[gradeMatch[1].toLowerCase()]||gradeRaw):gradeRaw;
 const cycle=valueAfter([/ciclo\s*[:：-]\s*([^\n]+)/i]);
 const year=valueAfter([/programación curricular anual\s*((?:19|20)\d{2})/i,/IQUITOS\s*[-–]\s*PERÚ\s*((?:19|20)\d{2})/i,/año académico\s*[:：-]?\s*((?:19|20)\d{2})/i]);
 const competencies=lines.filter(x=>/^RESUELVE PROBLEMAS DE (?:CANTIDAD|REGULARIDAD|FORMA|GESTI)/i.test(x));
 const transversal=lines.filter(x=>/^Se desenvuelve en entornos virtuales|^Gestiona su aprendizaje de manera autónoma/i.test(x));
 const competencyBlock=[...competencies,...transversal].join("\n");
 const calendarStart=lines.findIndex(x=>/^CALENDARIZACIÓN\s*:?$/i.test(x));
 const organizationStart=lines.findIndex(x=>/^3\.4\s+ORGANIZACIÓN DE LOS APRENDIZAJES/i.test(x));
 let calendar=calendarStart>=0?lines.slice(calendarStart+1,organizationStart>calendarStart?organizationStart:Math.min(lines.length,calendarStart+130)).join("\n"):"";
 const unitTitles=[];
 for(let i=0;i<lines.length;i++){
  if(/^“.*”$/.test(lines[i])&&unitTitles.length<8)unitTitles.push(lines[i]);
 }
 if(unitTitles.length)calendar+="\n\nUNIDADES IDENTIFICADAS:\n"+unitTitles.map((x,i)=>"Unidad "+(i+1)+": "+x).join("\n");
 return {
  title:"Programación Curricular Anual "+(year||"")+" – "+(area||"Área por verificar")+" – "+(grade||"grado por verificar"),
  area,grade,cycle,year,competencies:competencyBlock,calendar
 };
}
document.getElementById("applyProgramExtract")?.addEventListener("click",()=>{
 const text=document.getElementById("programExtractedText").value,d=inferDocumentFields(text),form=document.getElementById("programForm");
 if(!text.trim()){showToast("Primero extrae el texto del documento.");return;}
 const applied=[];
 for(const [key,value] of Object.entries(d)){if(value&&form.elements[key]){form.elements[key].value=value;applied.push(key);}}
 const units=detectAnnualUnits(text);renderDetectedUnits(units);
 showToast(applied.length+" campos sugeridos y "+units.length+" títulos de unidad detectados. Revisa antes de guardar.");
 document.querySelector('[data-plan-tab="programs"]').click();
});
function extractSection(lines,startPattern,stopPattern){
 const start=lines.findIndex(line=>startPattern.test(line));
 if(start<0)return "";
 const first=lines[start].replace(startPattern,"").replace(/^\s*[:：-]\s*/,"").trim();
 const collected=first?[first]:[];
 for(let i=start+1;i<lines.length;i++){
  if(stopPattern.test(lines[i]))break;
  if(/^(?:manual|editorial|edici[oó]n|bibliograf[ií]a|referencias)\b/i.test(lines[i]))break;
  if(lines[i].length>2)collected.push(lines[i]);
 }
 return collected.join("\n").trim();
}
function compactExtractedLines(text){
 return text.split(/\r?\n/).map(x=>x.replace(/\s+/g," ").trim()).filter(Boolean);
}
document.getElementById("applyUnitExtract")?.addEventListener("click",()=>{
 const text=document.getElementById("unitExtractedText").value, lines=compactExtractedLines(text), form=document.getElementById("unitForm");
 if(!text.trim()){showToast("Primero extrae el texto del documento.");return;}
 const heading=/^(?:datos generales|situaci[oó]n significativa|producto|evidencia|campo[s]? tem[aá]tico[s]?|desempeños?(?: precisados)?|competencias?(?: transversales)?|capacidades|evaluaci[oó]n(?: de los aprendizajes)?|criterios? de evaluaci[oó]n|instrumentos? de evaluaci[oó]n|enfoques transversales|bibliograf[ií]a|referencias|secuencia de sesiones)\b/i;
 const title=lines.find(x=>/^unidad de aprendizaje/i.test(x))||"Unidad importada";
 const situation=extractSection(lines,/^situaci[oó]n significativa\s*:?/i,heading);
 const product=extractSection(lines,/^(?:\d+(?:\.\d+)*\s*)?(?:producto|evidencia)(?: de aprendizaje)?\s*:?/i,heading);
 const topics=extractSection(lines,/^(?:campo[s]? tem[aá]tico[s]?|contenidos?)\s*:?/i,heading);
 const performances=extractSection(lines,/^desempeños?(?: precisados)?\s*:?/i,heading);
 const assessment=extractSection(lines,/^(?:evaluaci[oó]n(?: de los aprendizajes)?|criterios? de evaluaci[oó]n|instrumentos? de evaluaci[oó]n)\s*:?/i,heading);
 const durationLine=lines.find(x=>/\b(?:duraci[oó]n|semanas)\b/i.test(x))||"";
 const durationMatch=durationLine.match(/\d+\s*(?:semanas?|d[ií]as?)/i);
 if(!form.elements.title.value)form.elements.title.value=title;
 if(!form.elements.situation.value&&situation)form.elements.situation.value=situation;
 if(!form.elements.product.value&&product)form.elements.product.value=product;
 if(!form.elements.duration.value&&durationMatch)form.elements.duration.value=durationMatch[0];
 if(!form.elements.topics.value&&topics)form.elements.topics.value=topics;
 if(!form.elements.performances.value&&performances)form.elements.performances.value=performances;
 if(!form.elements.assessment.value&&assessment)form.elements.assessment.value=assessment;
 document.querySelector('[data-plan-tab="units"]').click();
 const found=[situation,product,topics,performances,assessment].filter(Boolean).length;
 showToast(found+" secciones identificadas. Revisa los campos y completa lo que no se haya podido reconocer.");
});

const institutionForm=document.getElementById("institutionForm");
if(institutionForm&&workspace.institution){Object.entries(workspace.institution).forEach(([k,v])=>{if(institutionForm.elements[k])institutionForm.elements[k].value=v;});}
renderWorkspace();
