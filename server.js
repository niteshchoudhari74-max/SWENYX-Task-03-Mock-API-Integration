// Mock API server. Sirf Node.js ke built-in modules, koi npm install nahi.
const http = require("http");
const fs = require("fs");
const path = require("path");

const CSV_FILE = path.join(__dirname, "data", "practice-data.csv");
const FIELDS = ["service_id", "name", "duration_min", "price", "available_slot"];

// Sirf yahi files browser ko di jaati hain
const PAGES = {
  "/": ["index.html", "text/html"],
  "/style.css": ["style.css", "text/css"],
  "/app.js": ["app.js", "text/javascript"],
};

// CSV ko read karke objects ki list banata hai (CSV sirf READ hoti hai, change nahi)
function loadServices(file = CSV_FILE) {
  const lines = fs.readFileSync(file, "utf8").split(/\r?\n/).filter((l) => l.trim() !== "");
  const header = (lines.shift() || "").split(",");
  if (header.join() !== FIELDS.join()) throw new Error("CSV header galat hai");

  return lines.map((line, i) => {
    const values = line.split(",");
    // Missing value ko chupke se replace nahi karte, error dete hain
    if (values.length !== FIELDS.length || values.some((v) => v.trim() === "")) {
      throw new Error("CSV row " + (i + 2) + " mein value missing hai");
    }
    const [service_id, name, duration, price, available_slot] = values;
    const duration_min = Number(duration);
    if (!(duration_min > 0) || !(Number(price) >= 0)) {
      throw new Error("CSV row " + (i + 2) + " mein number galat hai");
    }
    return { service_id, name, duration_min, price: Number(price), available_slot };
  });
}

function sendJson(res, status, data) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(data));
}

// Booking ke rules. Galti ho to { status, error } return hota hai.
function checkBooking(body, services, bookings) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { status: 400, error: "Request body ek JSON object honi chahiye." };
  }
  const missing = ["customer_name", "service_id", "slot"].filter(
    (f) => typeof body[f] !== "string" || body[f].trim() === ""
  );
  if (missing.length) return { status: 400, error: "Missing fields: " + missing.join(", ") };

  if (!/^[A-Za-z][A-Za-z ]{1,49}$/.test(body.customer_name.trim())) {
    return { status: 400, error: "Name 2-50 characters ka ho, sirf English letters aur space." };
  }
  const service = services.find((s) => s.service_id === body.service_id);
  if (!service) return { status: 404, error: "Ye service_id exist nahi karta." };
  if (body.slot !== service.available_slot) {
    return { status: 422, error: "Is service ka slot sirf " + service.available_slot + " hai." };
  }
  if (bookings.some((b) => b.service_id === service.service_id)) {
    return { status: 409, error: "Ye service ka slot pehle hi book ho chuka hai." };
  }
  return null;
}

function createServer({ delayMs = 800 } = {}) {
  const bookings = []; // memory mein rehta hai, server band = data gaya

  return http.createServer((req, res) => {
    const url = req.url.split("?")[0];
    // delay se loading state dikhti hai (asli network jaisa)
    const later = (fn) => setTimeout(fn, delayMs);

    // Mock endpoint 1: services
    if (req.method === "GET" && url === "/api/services") {
      return later(() => {
        try {
          sendJson(res, 200, { services: loadServices() });
        } catch (err) {
          sendJson(res, 500, { error: err.message });
        }
      });
    }

    // Mock endpoint 2: booking
    if (req.method === "POST" && url === "/api/bookings") {
      let text = "";
      req.on("data", (chunk) => {
        text += chunk;
        if (text.length > 10000) req.destroy(); // bahut bada request band
      });
      req.on("end", () => later(() => {
        let body;
        try {
          body = JSON.parse(text);
        } catch {
          return sendJson(res, 400, { error: "Body empty hai ya JSON galat hai." });
        }
        try {
          const services = loadServices();
          const problem = checkBooking(body, services, bookings);
          if (problem) return sendJson(res, problem.status, { error: problem.error });

          const service = services.find((s) => s.service_id === body.service_id);
          const booking = {
            booking_id: "BOOKING-" + String(bookings.length + 1).padStart(4, "0"),
            customer_name: body.customer_name.trim(),
            service_id: service.service_id,
            service_name: service.name,
            slot: service.available_slot,
            price: service.price,
          };
          bookings.push(booking);
          sendJson(res, 201, { booking });
        } catch (err) {
          sendJson(res, 500, { error: err.message });
        }
      }));
      return;
    }

    // Website ki files
    if (req.method === "GET" && Object.hasOwn(PAGES, url)) {
      const [file, type] = PAGES[url];
      res.writeHead(200, { "Content-Type": type + "; charset=utf-8" });
      return res.end(fs.readFileSync(path.join(__dirname, "public", file)));
    }

    sendJson(res, 404, { error: "Not found" });
  });
}

// "node server.js" chalane par hi server start hota hai (test file import bhi kar sakti hai)
if (require.main === module) {
  const PORT = process.env.PORT || 3000;
  createServer().listen(PORT, "127.0.0.1", () => {
    console.log("Server chal raha hai: http://localhost:" + PORT);
  });
}

module.exports = { createServer, loadServices };
