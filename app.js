const form = document.querySelector("#report-form");
const saveStatus = document.querySelector("#save-status");
const mobileSubmit = document.querySelector("#mobile-submit");
const storageKey = "relato-report-draft-v1";
const requiredReportItems = [
  "calls",
  "messages",
  "leads",
  "appointments",
  "confirmed",
  "rescheduled",
  "followups",
  "activities",
  "notes",
  "nextSteps"
];

const previewFields = {
  professional: "preview-name",
  calls: "preview-calls",
  messages: "preview-messages",
  leads: "preview-leads",
  appointments: "preview-appointments",
  confirmed: "preview-confirmed",
  rescheduled: "preview-rescheduled",
  followups: "preview-followups",
  start: "preview-start",
  lunchStart: "preview-lunchStart",
  lunchEnd: "preview-lunchEnd",
  end: "preview-end",
  activities: "preview-activities",
  notes: "preview-notes",
  nextSteps: "preview-nextSteps"
};

function getValues() {
  return Object.fromEntries(new FormData(form).entries());
}

function formatDate(value) {
  if (!value) return "—";
  const [year, month, day] = value.split("-");
  return `${day}/${month}/${year}`;
}

function updatePreview() {
  const values = getValues();
  for (const [name, id] of Object.entries(previewFields)) {
    const element = document.getElementById(id);
    const value = values[name]?.trim();
    if (name === "professional") {
      element.textContent = value || "Seu nome aqui";
    } else if (["activities", "notes", "nextSteps"].includes(name)) {
      const placeholders = {
        activities: "Suas atividades aparecerão aqui.",
        notes: "Suas observações aparecerão aqui.",
        nextSteps: "As próximas providências aparecerão aqui."
      };
      element.textContent = value || placeholders[name];
    } else {
      element.textContent = value || "—";
    }
  }
  document.getElementById("preview-date").textContent = formatDate(values.date);
}

function updateCompletion() {
  const values = getValues();
  const completed = requiredReportItems.filter((name) => values[name]?.trim()).length;
  const percentage = (completed / requiredReportItems.length) * 100;
  const countText = `${completed} de ${requiredReportItems.length} itens obrigatórios preenchidos`;

  document.getElementById("completion-count").textContent = countText;
  document.getElementById("completion-fill").style.width = `${percentage}%`;
  document.querySelector(".completion-track").setAttribute("aria-valuenow", completed);
  document.getElementById("mobile-completion-count").textContent = `${completed}/${requiredReportItems.length} itens obrigatórios`;
  document.getElementById("mobile-completion-fill").style.width = `${percentage}%`;
}

function saveDraft() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(getValues()));
    saveStatus.textContent = "Rascunho salvo automaticamente";
  } catch (error) {
    saveStatus.textContent = "Não foi possível salvar o rascunho neste dispositivo";
    console.error("Falha ao salvar o rascunho do relatório.", error);
  }
}

function restoreDraft() {
  try {
    const saved = localStorage.getItem(storageKey);
    if (!saved) return;

    const values = JSON.parse(saved);
    for (const [name, value] of Object.entries(values)) {
      const field = form.elements.namedItem(name);
      if (field && typeof value === "string") field.value = value;
    }
    saveStatus.textContent = "Rascunho anterior recuperado";
  } catch (error) {
    saveStatus.textContent = "Não foi possível recuperar o rascunho salvo";
    console.error("Falha ao recuperar o rascunho do relatório.", error);
  }
}

form.elements.namedItem("date").value = new Date().toLocaleDateString("en-CA");
restoreDraft();
updatePreview();
updateCompletion();

form.addEventListener("input", () => {
  updatePreview();
  updateCompletion();
  saveDraft();
});

form.addEventListener("change", () => {
  updatePreview();
  updateCompletion();
  saveDraft();
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  form.classList.add("was-validated");
  if (!form.reportValidity()) return;
  updatePreview();
  window.print();
});

mobileSubmit.addEventListener("click", () => form.requestSubmit());
