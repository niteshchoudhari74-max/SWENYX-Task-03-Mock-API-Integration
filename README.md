# Service Booking Website (SWYNEX Web Development, Task 03: Integrate Mock API)

Practice project. Saara data synthetic (fictional) hai. Koi real API, database ya customer record use nahi hua.

## Tools
HTML, CSS, JavaScript, Node.js (built-in `http`, `fs`, `path`), VS Code. Koi npm package nahi chahiye.

## Setup aur run (VS Code)
1. Node.js 18 ya naya install karein (nodejs.org, LTS). Check: `node -v`
2. Zip extract karein.
3. VS Code > File > Open Folder > `service-booking` folder chunein.
4. Terminal > New Terminal.
5. `node server.js` likh kar Enter.
6. Browser mein `http://localhost:3000` kholein.
7. Server band karne ke liye terminal mein `Ctrl + C`.
8. Tests: `node tests/run-tests.js` (result `evidence/api-test-log.txt` mein likha jaata hai).

`index.html` ko double-click ya Live Server se mat kholein: API sirf `server.js` deta hai.
Port busy ho to PowerShell mein: `$env:PORT=3001; node server.js`

## Workflow (original se output tak)
`data/practice-data.csv` (read only) > `server.js` `loadServices()` > `GET /api/services` > `public/app.js` cards > Book Now > `POST /api/bookings` > rules check > confirmation

## Folder structure
```
service-booking/
├── server.js                  mock API + static files
├── package.json
├── README.md
├── public/
│   ├── index.html
│   ├── style.css
│   └── app.js
├── data/
│   ├── practice-data.csv      original, unchanged
│   ├── data-dictionary.csv    original
│   └── mock-input.json        original (sirf test comparison ke liye)
├── tests/run-tests.js
├── validation/
│   ├── validation-template.csv  original blank template
│   ├── validation-results.csv   filled results
│   └── validation-report.md
└── evidence/                  test logs aur screenshots
```

## API
| Method | URL | Kaam |
|---|---|---|
| GET | /api/services | CSV se services |
| POST | /api/bookings | body: `{"customer_name":"Test User","service_id":"SERVICE-0001","slot":"11:00"}` |

Status codes: 201 booked, 400 missing/invalid input, 404 unknown service, 409 already booked, 422 wrong slot, 500 data file problem.

## Assumptions
- Har service ka ek hi slot hai aur ek hi baar book ho sakta hai.
- Slot mein date nahi hai, sirf time.
- `price` ki currency data dictionary mein nahi di, isliye koi currency symbol nahi lagaya.
- Names repeat hote hain (Sample A, B, C), isliye pehchaan `service_id` se hoti hai.
- Name: 2-50 characters, sirf English letters aur space.
- Dropdown mein jaan-bujh kar saare slots hain taaki galat booking case demo ho sake.
- Loading dikhane ke liye server 800 ms ka artificial delay deta hai.

## Limitations
- Bookings sirf memory mein hain; server restart karte hi mit jaati hain.
- Login, payment, cancel/edit booking nahi hai.
- Name mein Hindi/Marathi script, dot ya apostrophe allowed nahi.
- CSV parser simple hai: value ke andar comma support nahi.
- Sirf local computer ke liye; production ready nahi.
