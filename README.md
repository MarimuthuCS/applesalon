# Apple Mens Saloon

The Salon Manager demo set up for Apple Mens Saloon (A/C men's saloon). It is available in English and Tamil.

**Live demo:** https://marimuthucs.github.io/applesalon/

**Android app (APK):** https://marimuthucs.github.io/applesalon/apple-saloon.apk

## Demo sign-in

On the sign-in page, tap a name, or type the PIN.

| Who | PIN |
|---|---|
| Owner | 1234 |
| Counter phone | 0000 |
| Hari | 1111 |
| Karthick | 2222 |
| Siva | 3333 |

Customer app (`/me`): mobile 9840012345, OTP 1234.

## Run

```bash
cd applesaloon-fe
npm install
npm run dev
npm run deploy     # build and publish to GitHub Pages (gh-pages branch)
```

This is a prototype with demo data. Everything is saved in the browser, and nothing is sent to a server.
