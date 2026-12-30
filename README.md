# busify-client

The web app for the staff of a bus company: ticket counter, fleet and workshop, employees and payroll. It uses the API of [busify](https://github.com/roysitumorang/busify).

Plain HTML, CSS and JavaScript modules: no framework, no build step, nothing to install. The browser loads the files as they are here. The app is in Indonesian, and works on a phone and a computer.

## What each role gets

| Role | Pages |
|---|---|
| Loket (`ticketing`) | selling seats, bookings, online payments, trips, sales reports |
| Mekanik (`mechanic`) | buses, documents, regular services, work orders, spare parts |
| HRD (`hr`) | employees, rosters, leaves, payroll |
| Kru & staf (`driver`) | their own trips and passengers, clocking in and out, leaves, payslips |
| Pemilik (`owner`) | everything, and routes, fares, bus types, places, accounts, settings |

An account that belongs to an employee also has "Saya": the own attendance, leaves and payslips.

## Running it

1. Start the API of busify, with `CORS_ORIGINS=http://localhost:8081` in its `.env`.
2. `cp config.js.example config.js`, and change what is different for you.
3. `python3 -m http.server 8081`, or any other server of files. Opening `index.html` from the disk doesn't work: browsers load modules only from a server.
4. Open http://localhost:8081 and sign in. The first account is made with busify's `account create_owner`.

For production see [nginx.conf.example](nginx.conf.example): with the app and the API on one address, `CORS_ORIGINS` isn't needed. Push notifications need HTTPS (or localhost).

## Push notifications

They need a Firebase project, the same one that `FIREBASE_PROJECT_ID` of the API names. Copy its web config and its public VAPID key into `config.js`. Then everyone turns them on under their own name in the menu.

On an iPhone the app must first be added to the home screen; that is a rule of iOS.

## Where to look

```
index.html              the only page, with the rules of what may run (Content-Security-Policy)
config.js.example       the settings of a server
js/app.js               starts the app: signing in, the menu, opening pages
js/routes.js            every page: its address, its file, who may open it. Start here
js/pages/               one file per page
js/api.js               calls the API
js/session.js           who is signed in, and with which role
js/html.js              html`…`: templates that escape what people typed
js/ui.js                messages, dialogs, tables, buttons
js/forms.js             forms described by a list of fields
js/list.js              pages with filters, a table and page numbers
js/simple-list.js       lists whose records are added, changed and removed in a dialog
js/format.js            money, dates and times
js/labels.js            the Indonesian words for the API's codes, and the colours of a status
js/messages.js          the Indonesian for the API's error messages
js/seat-plan.js         the seats of a bus; js/route-line.js: the stops of a route; js/qr.js: QR codes
js/push.js              push notifications, with firebase-messaging-sw.js and js/notification-links.js
css/                    base: colours and type; shell: menu; parts: what every page uses; ticketing: seats, tickets
```

### Adding a page

1. Write `js/pages/<name>.js` with a default function `(view, { params, query })` that fills `view`. `positions.js` is the shortest example of a list, `part.js` of a record.
2. Add a line to `js/routes.js`.

### Rules

- Put HTML on the page only with `` html`…` `` and `render`. It escapes everything, so a passenger called `<script>` is just a strange name.
- The menu hides what a role may not do, but only the API decides. Never rely on a hidden button.
- Times are always in the company's zone. Use `js/format.js`, never `toLocaleString` of a page.
- A new error message in busify gets a line in `tests/api-messages.txt` and its Indonesian in `js/messages.js`.

## Tests

`npm test`, or `node --test`: needs Node 22 and nothing else.
