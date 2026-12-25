// Chalane ke liye: node tests/run-tests.js
const fs = require("fs");
const path = require("path");
const { createServer, loadServices } = require("../server");

const log = [];
let failed = 0;

async function main() {
  const server = createServer({ delayMs: 0 });
  await new Promise((done) => server.listen(0, "127.0.0.1", done));
  const base = "http://127.0.0.1:" + server.address().port;

  async function call(url, body) {
    const res = await fetch(base + url, body === undefined ? {} : { method: "POST", body });
    return { status: res.status, data: await res.json() };
  }

  function check(id, title, ok, observed) {
    if (!ok) failed++;
    log.push(`${ok ? "PASS" : "FAIL"} | ${id} | ${title} | observed: ${observed}`);
  }

  async function book(id, title, payload, status) {
    const body = typeof payload === "string" ? payload : JSON.stringify(payload);
    const r = await call("/api/bookings", body);
    check(id, title, r.status === status, `HTTP ${r.status} ${JSON.stringify(r.data)}`);
  }

  const list = await call("/api/services");
  const mock = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "data", "mock-input.json"), "utf8"));
  check("T00", "24 services, mock-input.json se match",
    list.status === 200 && JSON.stringify(list.data.services) === JSON.stringify(mock),
    `HTTP ${list.status}, ${list.data.services.length} services`);
  check("T00b", "CSV loader chalta hai", loadServices().length === 24, `${loadServices().length} rows`);

  const good = { customer_name: "Test User", service_id: "SERVICE-0001", slot: "11:00" };
  await book("T01", "Normal booking", good, 201);
  await book("T02a", "Empty body", "", 400);
  await book("T02b", "Empty name", { ...good, customer_name: "   " }, 400);
  await book("T02c", "Missing slot", { customer_name: "Test User", service_id: "SERVICE-0002" }, 400);
  await book("T03a", "Wrong slot", { ...good, service_id: "SERVICE-0003", slot: "11:00" }, 422);
  await book("T03b", "Unknown service", { ...good, service_id: "SERVICE-9999" }, 404);
  await book("T03c", "Duplicate booking", good, 409);
  await book("T03d", "Invalid name", { ...good, customer_name: "1234", service_id: "SERVICE-0002" }, 400);
  await book("T03e", "null JSON", "null", 400);

  // T04: missing value wali CSV reject honi chahiye (temporary file, original safe)
  const bad = path.join(require("os").tmpdir(), "bad-services.csv");
  fs.writeFileSync(bad, "service_id,name,duration_min,price,available_slot\nSERVICE-0001,Sample A,,306,11:00\n");
  let message = "no error";
  try { loadServices(bad); } catch (err) { message = err.message; }
  fs.unlinkSync(bad);
  check("T04", "CSV missing value", message.includes("missing"), message);

  server.close();
  log.push(`Total: ${log.length}, Failed: ${failed}`);
  const out = `Run time: ${new Date().toISOString()}\nNode: ${process.version}\n${log.join("\n")}\n`;
  fs.writeFileSync(path.join(__dirname, "..", "evidence", "api-test-log.txt"), out);
  console.log(out);
  process.exitCode = failed ? 1 : 0;
}

main();
