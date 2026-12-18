# 🚀 Deploy Guide — Central Data (Option B)

Frontend → **Netlify**, Backend → **Render** (free), Database → **MongoDB Atlas** (free).
Teeno free hain. Order isi tarah follow karo.

---

## STEP 1 — MongoDB Atlas (database)

1. https://www.mongodb.com/atlas par free account banao.
2. **Create** → **M0 (Free)** cluster banao.
3. **Database Access** → ek user banao (username + password yaad rakho).
4. **Network Access** → **Add IP** → `0.0.0.0/0` (sab jagah se allow — Render ke liye).
5. **Connect** → **Drivers** → connection string copy karo. Aisa dikhega:
   ```
   mongodb+srv://USER:PASSWORD@cluster0.xxxx.mongodb.net/locshare?retryWrites=true&w=majority
   ```
   `USER` aur `PASSWORD` apne wale daalo, aur `/locshare` db naam add kar do.

---

## STEP 2 — Code ko GitHub par daalo

Poora `testing` folder (frontend + backend) ek GitHub repo me push karo.

```bash
cd E:/Downloads/testing
git init
git add .
git commit -m "LocShare app"
# phir GitHub par repo banake:
git remote add origin https://github.com/<you>/<repo>.git
git push -u origin main
```

> `.env` files push nahi hongi (`.gitignore` me hain) — yeh sahi hai.

---

## STEP 3 — Render (backend)

1. https://render.com par account banao → **New** → **Web Service**.
2. Apni GitHub repo connect karo.
3. Settings:
   - **Root Directory:** `backend`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
4. **Environment** me yeh variables add karo:
   - `MONGO_URI` = STEP 1 wali connection string
   - `ADMIN_KEY` = koi strong password (yahi admin panel me daaloge)
5. Deploy karo. URL milega, jaise: `https://locshare-backend.onrender.com`
6. Test: browser me `https://locshare-backend.onrender.com/api/health` → `{"ok":true}` dikhe.

> Free Render service thodi der baad "sleep" ho jaati hai; pehli request par 30-50s
> lag sakte hain (normal hai).

---

## STEP 4 — Netlify (frontend)

1. https://netlify.com → **Add new site** → **Import from Git** → apni repo choose karo.
2. Build settings `netlify.toml` se auto aa jaayenge (base `frontend`, publish `dist`).
3. **Site settings → Environment variables** me add karo:
   - `VITE_API_URL` = STEP 3 wala Render URL (jaise `https://locshare-backend.onrender.com`)
4. **Deploy**. Site live ho jaayegi, jaise `https://your-site.netlify.app`

> VITE_API_URL add karne ke baad ek baar **re-deploy** karo (taaki build me aa jaaye).

---

## STEP 5 — Test (end to end)

1. `https://your-site.netlify.app/` kholo → **Allow** dabao → location backend me chali jaayegi.
2. `https://your-site.netlify.app/admin` kholo:
   - ID: `admin`
   - Password: STEP 3 wali `ADMIN_KEY`
3. Sabhi logon ki location (city/state/pincode/country) yahan 3D globe + table me dikhegi,
   har 5s auto-refresh. 🎯

Ab kisi bhi device/phone se koi link khole aur Allow kare — uski location aapke
is ek admin panel me aa jaayegi aur permanent save rahegi.

---

### Yaad rakhna
- Visitor ko hamesha ek "Location Allow" consent card dikhta hai — yeh zaroori hai.
- Geolocation sirf **https** par chalti hai — Netlify/Render dono https dete hain. ✅
- `ADMIN_KEY` strong rakho, kisi ko mat do.
