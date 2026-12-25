// Chhota helper: id se element lao
const $ = (id) => document.getElementById(id);

let services = [];
let selected = null;      // jis service ko book kar rahe hain
let submitting = false;   // booking chal rahi hai ya nahi

// ---------- 1. Services fetch karna ----------
async function loadServices() {
  $("status").textContent = "Loading services...";
  $("status").className = "";
  $("retry").hidden = true;

  try {
    const res = await fetch("/api/services");
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);

    services = data.services;
    $("status").textContent = services.length
      ? services.length + " services available"
      : "No services found.";
    showServices();
  } catch (err) {
    $("status").textContent = "Services load nahi hui: " + err.message;
    $("status").className = "error";
    $("retry").hidden = false;
  }
}

// ---------- 2. Cards banana ----------
function addText(parent, tag, text) {
  const el = document.createElement(tag);
  el.textContent = text; // textContent safe hai (HTML run nahi hota)
  parent.appendChild(el);
  return el;
}

function showServices() {
  $("services").replaceChildren();

  services.forEach((s) => {
    const card = document.createElement("article");
    card.className = "card";

    addText(card, "h2", s.name);
    addText(card, "small", s.service_id);
    addText(card, "p", "Price: " + s.price);
    addText(card, "p", "Duration: " + s.duration_min + " min");
    addText(card, "p", "Available slot: " + s.available_slot);

    const button = addText(card, "button", "Book Now");
    button.addEventListener("click", () => openForm(s));

    $("services").appendChild(card);
  });
}

// ---------- 3. Booking form ----------
function openForm(service) {
  selected = service;
  $("bookingForm").reset();
  $("bookingForm").hidden = false;
  $("confirmation").hidden = true;
  $("formError").textContent = "";
  $("formTitle").textContent = "Book " + service.name + " (" + service.service_id + ")";

  // Dropdown mein saare slots. Galat slot chunne par server reject karega.
  const slots = [...new Set(services.map((s) => s.available_slot))].sort();
  $("slot").replaceChildren(new Option("-- Select slot --", ""));
  slots.forEach((t) => $("slot").add(new Option(t, t)));

  $("bookingDialog").showModal();
}

function setLoading(isLoading) {
  submitting = isLoading;
  $("confirm").disabled = isLoading;
  $("cancel").disabled = isLoading;
  $("confirm").textContent = isLoading ? "Booking..." : "Confirm booking";
}

// ---------- 4. Booking submit ----------
$("bookingForm").addEventListener("submit", async (event) => {
  event.preventDefault(); // page reload roko
  if (submitting) return; // double click se do booking na ho

  const name = $("customerName").value.trim();
  const slot = $("slot").value;
  $("formError").textContent = "";

  // Browser mein pehla check (server bhi dobara check karta hai)
  if (!name) return ($("formError").textContent = "Please enter your name.");
  if (!slot) return ($("formError").textContent = "Please select a time slot.");

  setLoading(true);
  try {
    const res = await fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ customer_name: name, service_id: selected.service_id, slot }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);

    const b = data.booking;
    $("confirmationText").textContent =
      `${b.booking_id}: ${b.customer_name}, ${b.service_name} (${b.service_id}) at ${b.slot}. Price: ${b.price}`;
    $("bookingForm").hidden = true;
    $("confirmation").hidden = false;
  } catch (err) {
    $("formError").textContent = err.message;
  } finally {
    setLoading(false);
  }
});

$("cancel").addEventListener("click", () => $("bookingDialog").close());
$("done").addEventListener("click", () => $("bookingDialog").close());
$("retry").addEventListener("click", loadServices);
// Booking chalte waqt Esc se popup band na ho
$("bookingDialog").addEventListener("cancel", (e) => { if (submitting) e.preventDefault(); });

loadServices();
