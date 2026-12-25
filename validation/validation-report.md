# Validation Report (Task 03)

Tested on 22 Dec 2026 in a Linux environment: Node 22.24.0 (API tests) and headless Chromium (browser tests). Not yet tested on your own computer or VS Code.

| ID | Test case | Expected | Observed | Result | Evidence |
|---|---|---|---|---|---|
| T01 | Normal input | POST valid name, SERVICE-0001, slot 11:00: HTTP 201 and confirmation | HTTP 201, BOOKING-0001; confirmation shown in browser | PASS | evidence/api-test-log.txt (T01); evidence/06-confirmation.png |
| T02 | Missing or empty input | Empty body/name/slot rejected (HTTP 400 or form message) | HTTP 400 for empty body, empty name, missing slot; form showed name and slot messages | PASS | evidence/api-test-log.txt (T02a-c); evidence/ui-test-log.txt (U03-U04); evidence/03-empty-input.png |
| T03 | Constraint violation | Wrong slot 422, unknown service 404, duplicate 409, invalid name 400 | HTTP 422, 404, 409, 400 as expected; wrong slot message shown in browser | PASS | evidence/api-test-log.txt (T03a-d); evidence/04-invalid-slot.png |

## Extra checks
| Check | Observed | Evidence |
|---|---|---|
| 24 services match mock-input.json | PASS | api-test-log.txt (T00) |
| CSV with a missing value is rejected | PASS | api-test-log.txt (T04) |
| Loading state while fetching | PASS | 01-loading.png, ui-test-log.txt (U01) |
| Loading state while booking (button disabled) | PASS | 05-submitting.png, ui-test-log.txt (U06) |
| 24 cards with Book Now | PASS | 02-services.png, ui-test-log.txt (U02) |
| Mobile width 375px, no sideways scroll | PASS | 07-mobile.png, ui-test-log.txt (U08) |

## Not tested
Firefox, Safari, a real phone, Windows, and the "Try again" button after a failed service load.
