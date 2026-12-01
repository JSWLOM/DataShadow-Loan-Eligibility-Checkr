# DataShadow — Zero-Trust Personal Data Architecture (SNH-WD-03)

A loan eligibility checker that keeps sensitive data on the device. The browser classifies every field,
decides whether it stays local, is turned into a derived value, or is sent as entered, and the server
only ever receives the minimum representation it needs.



## Architecture

| Piece | File | Job |
|---|---|---|
| Field schema | `src/engine/schema.js` | Sensitivity and server need for each field |
| Classifier | `src/engine/classifier.js` | Detects PAN, Aadhaar, phone, email in what the user types; validates formats locally |
| Router | `src/engine/router.js` | Chooses LOCAL / DERIVE / REMOTE per field, with a reason, and defers sends while offline |
| UI | `src/App.jsx` | Form plus a live "Privacy engine" panel |

