# 🌍 LocShare — Frontend-Only (Testing)

Ek 3D-globe website jahan visitor **Allow** dabake apni location share karta hai,
jo ek **admin panel** (id/password) me 3D globe + table me dikhti hai.

**Stack:** React + Three.js. Koi backend / API / MongoDB nahi — sab kuch browser ke
`localStorage` me (testing ke liye).

> ⚠️ Location hamesha browser ke permission prompt se hi aati hai — visitor **Allow**
> dabaye tabhi. Chupke se / bina bataye location lena na possible hai na kiya gaya hai.

---

## Chalane ka tarika

```bash
cd frontend
npm install
npm run dev        # http://localhost:5173
```

- **Visitor page:** `http://localhost:5173/`  → "Allow & share my location" dabao
- **Admin panel:** `http://localhost:5173/admin`
  - **ID:** `admin`
  - **Password:** `admin123`

### Test flow
1. `/` kholo → Allow dabao → browser location prompt me Allow karo.
2. Aapki real location detect hoke save ho jaayegi (globe pe pin dikhega).
3. `/admin` kholo → login → wahi location globe + table me dikhegi (har 3s auto-refresh).

> Note: data usi browser me dikhega jisme site kholi, kyunki backend nahi hai
> (localStorage browser-local hota hai). Alag devices ka data ek jagah chahiye
> ho to backend wala version chahiye hoga.

---

## Files

```
frontend/src/
├── pages/Home.jsx        consent card + location detect + 3D globe
├── pages/Admin.jsx       id/pass login + globe + table
├── components/Globe.jsx  Three.js rotating 3D globe with pins
└── store.js              localStorage storage (ek device = ek entry)
```

> `backend/` folder is version me zaroori nahi — ignore kar sakte ho (ya delete).
> Agar baad me multi-device / real server chahiye to woh folder kaam aayega.

## Production ke liye
- `admin`/`admin123` sirf testing hai — real app me proper login lagana.
- HTTPS pe deploy karna (geolocation sirf https ya localhost pe chalti hai).
