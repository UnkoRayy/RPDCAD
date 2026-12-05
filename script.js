const API_BASE_URL =
  "https://metro-cad-api.mccammondavin6.workers.dev";

const calls = [
  {
    code: "10-31",
    title: "Suspicious activity",
    location: "1420 Oakridge Avenue",
    unit: "Unit 204 · 2 min ago",
    priority: "high"
  },
  {
    code: "10-50",
    title: "Traffic collision",
    location: "Westbrook Blvd & 4th St",
    unit: "Unit 118 · 5 min ago",
    priority: "medium"
  },
  {
    code: "10-16",
    title: "Disturbance",
    location: "The Lantern Apartments",
    unit: "Unit 307 · 9 min ago",
    priority: "medium"
  },
  {
    code: "10-99",
    title: "Officer assistance",
    location: "Central Bank, Main Street",
    unit: "Unit 112 · 12 min ago",
    priority: "high"
  }
];

const list = document.getElementById("callList");
const modal = document.getElementById("modal");
const sidebar = document.getElementById("sidebar");
const backendStatus =
  document.querySelector(".live-label");

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function renderCalls() {
  const searchInput = document.getElementById("callSearch");
  const priorityInput =
    document.getElementById("priorityFilter");

  if (!searchInput || !priorityInput || !list) {
    return;
  }

  const query = searchInput.value.trim().toLowerCase();
  const filter = priorityInput.value;

  const filteredCalls = calls.filter((call) => {
    const searchableText = [
      call.code,
      call.title,
      call.location,
      call.unit,
      call.priority
    ]
      .join(" ")
      .toLowerCase();

    const matchesSearch = searchableText.includes(query);
    const matchesPriority =
      filter === "all" || call.priority === filter;

    return matchesSearch && matchesPriority;
  });

  if (filteredCalls.length === 0) {
    list.innerHTML =
      "<p class='muted'>No incidents found.</p>";
    return;
  }

  list.innerHTML = filteredCalls
    .map((call) => {
      return `
        <div class="call-row">
          <div class="call-code">
            ${escapeHtml(call.code)}
          </div>

          <div>
            <strong>${escapeHtml(call.title)}</strong>
            <p>${escapeHtml(call.location)}</p>
          </div>

          <div class="call-meta">
            <span class="badge ${escapeHtml(call.priority)}">
              ${escapeHtml(call.priority.toUpperCase())}
            </span>
            ${escapeHtml(call.unit)}
          </div>
        </div>
      `;
    })
    .join("");
}

function setBackendStatus(connected, message) {
  if (!backendStatus) {
    return;
  }

  if (connected) {
    backendStatus.innerHTML =
      '<span class="pulse"></span> LIVE';
    backendStatus.style.color = "#38b982";
    backendStatus.title = "MetroCAD backend connected";
  } else {
    backendStatus.textContent = "OFFLINE";
    backendStatus.style.color = "#ef6570";
    backendStatus.title =
      message || "MetroCAD backend unavailable";
  }
}

async function checkBackendConnection() {
  try {
    const response = await fetch(
      `${API_BASE_URL}/health`,
      {
        method: "GET",
        cache: "no-store"
      }
    );

    if (!response.ok) {
      throw new Error(`Health check failed: ${response.status}`);
    }

    const data = await response.json();

    if (data.connected !== true) {
      throw new Error("Invalid health response");
    }

    setBackendStatus(true);
    console.log("MetroCAD backend connected", data);

    return true;
  } catch (error) {
    setBackendStatus(false, error.message);
    console.error(
      "MetroCAD backend connection failed:",
      error
    );

    return false;
  }
}

async function getBackendIncidents() {
  const response = await fetch(
    `${API_BASE_URL}/api/cad/incidents`,
    {
      method: "GET",
      cache: "no-store"
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Could not load incidents");
  }

  return data.incidents || [];
}

async function sendIncidentToBackend(incident) {
  const response = await fetch(
    `${API_BASE_URL}/api/cad/incidents`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(incident)
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Could not create incident");
  }

  return data;
}

function openModal() {
  if (modal) {
    modal.classList.add("open");
  }
}

function closeModal() {
  if (modal) {
    modal.classList.remove("open");
  }
}

function getModalFields() {
  if (!modal) {
    return null;
  }

  const labels = modal.querySelectorAll("label");

  const callTypeSelect =
    labels[0]?.querySelector("select");
  const locationInput =
    labels[1]?.querySelector("input");
  const prioritySelect =
    labels[2]?.querySelector("select");
  const detailsTextarea =
    labels[3]?.querySelector("textarea");

  return {
    type: callTypeSelect?.value.trim() || "",
    location: locationInput?.value.trim() || "",
    priority: (
      prioritySelect?.value.trim() || "Medium"
    ).toLowerCase(),
    details: detailsTextarea?.value.trim() || ""
  };
}

function clearModalFields() {
  if (!modal) {
    return;
  }

  modal.querySelectorAll("input, textarea").forEach((field) => {
    field.value = "";
  });

  const selects = modal.querySelectorAll("select");

  if (selects[0]) {
    selects[0].selectedIndex = 0;
  }

  if (selects[2]) {
    selects[2].selectedIndex = 0;
  }
}

async function submitIncident() {
  const incident = getModalFields();

  if (!incident) {
    return;
  }

  if (!incident.type || !incident.location) {
    alert("Please enter an incident type and location.");
    return;
  }

  const submitButton =
    document.getElementById("submitCall");

  if (!submitButton) {
    return;
  }

  const originalText = submitButton.textContent;

  submitButton.disabled = true;
  submitButton.textContent = "Sending incident...";

  try {
    const result = await sendIncidentToBackend(incident);

    calls.unshift({
      code: "NEW",
      title: incident.type,
      location: incident.location,
      unit: "Dispatcher · just now",
      priority: incident.priority
    });

    renderCalls();
    clearModalFields();
    closeModal();

    console.log("Incident created successfully:", result);
    alert("Incident created and broadcast to available units.");
  } catch (error) {
    console.error("Incident creation failed:", error);
    alert(
      "The incident could not be sent to the backend.\n\n" +
      error.message
    );
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = originalText;
  }
}

function updateClock() {
  const clock = document.getElementById("clock");

  if (!clock) {
    return;
  }

  clock.textContent = new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false
  });
}

renderCalls();
checkBackendConnection();
updateClock();

setInterval(updateClock, 1000);

const callSearch = document.getElementById("callSearch");

if (callSearch) {
  callSearch.addEventListener("input", renderCalls);
}

const priorityFilter =
  document.getElementById("priorityFilter");

if (priorityFilter) {
  priorityFilter.addEventListener("change", renderCalls);
}

const newCall = document.getElementById("newCall");

if (newCall) {
  newCall.addEventListener("click", openModal);
}

const quickCall = document.getElementById("quickCall");

if (quickCall) {
  quickCall.addEventListener("click", openModal);
}

const closeModalButton =
  document.getElementById("closeModal");

if (closeModalButton) {
  closeModalButton.addEventListener("click", closeModal);
}

const submitButton =
  document.getElementById("submitCall");

if (submitButton) {
  submitButton.addEventListener("click", submitIncident);
}

if (modal) {
  modal.addEventListener("click", (event) => {
    if (event.target === modal) {
      closeModal();
    }
  });
}

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeModal();
  }
});

document
  .querySelectorAll("[data-view]")
  .forEach((button) => {
    button.addEventListener("click", () => {
      document
        .querySelectorAll(".nav-item")
        .forEach((item) => {
          item.classList.remove("active");
        });

      button.classList.add("active");

      const view = button.dataset.view;
      const pageTitle =
        document.getElementById("pageTitle");

      if (pageTitle && view) {
        pageTitle.textContent =
          view.charAt(0).toUpperCase() + view.slice(1);
      }

      if (sidebar) {
        sidebar.classList.remove("open");
      }
    });
  });

const mobileMenu =
  document.getElementById("mobileMenu");

if (mobileMenu && sidebar) {
  mobileMenu.addEventListener("click", () => {
    sidebar.classList.toggle("open");
  });
}
