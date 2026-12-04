# fish_crochet 🐟

A small website for **ประมงพื้นบ้านยายม่อม ตราด** — handmade crochet fish keychains made by women from the local fishing community of Ban Yai Mom, Trat, Thailand.

Customers design their own fish (yarn colors + ornaments), save the design as an image, and send it to the shop on LINE to order.

**Live site:** https://movephutthaphaiboon.github.io/fish_crochet/

> **Tip for sharing the link inside LINE:** add `?openExternalBrowser=1` so LINE opens it in Safari/Chrome,
> where the share button works best:
> `https://movephutthaphaiboon.github.io/fish_crochet/?openExternalBrowser=1`

## Features

- **Fish editor** (live SVG preview): tap a part of the fish, then tap a yarn color
  - Signature layer fish: cone head + 5 flared bands + button eye
  - Classic side-view fish: body, stripe, fins, tail, button eye
  - 16 yarn colors (codes Y01–Y16), 4 button colors (B1–B4), custom color picker
- **Ornaments** on two strands (main above the fish, side strand): wooden beads, dice, wooden tube, bell, seashell, crochet leaves; brass or silver clasp
- **Name tag** (optional, Thai OK, max 12 characters)
- **Save image**: 1080×1350 PNG on kraft paper with the shop name and an order summary (all color codes), so the shop can read the order from the picture
- **Send via LINE**: phone share sheet with the PNG; otherwise a dialog with download / long-press save + "open our LINE chat"
- **Works offline** after the first visit, and always loads the newest version when online (service worker, `sw.js`)
- Design is remembered on the customer's phone (localStorage)

## Where to change things

| What | File |
|---|---|
| Price, LINE OA ID, shop name | `js/config.js` |
| Yarn colors, button colors, default fish colors | `js/data.js` |
| Ornament types and their colors | `js/ornaments.js` (top of file) |
| Fish shapes | `js/draw.js` |
| Saved image layout | `js/export.js` |
| Look & feel | `css/style.css` |

If you add a new file that the page loads, also add it to the `PRECACHE` list in `sw.js` and bump `VERSION`.

## Tech

Plain HTML + CSS + vanilla JavaScript. No build step, no backend. Hosted on GitHub Pages (main branch, root).

```
index.html      main page
sw.js           service worker (offline + fresh updates)
css/            styles
js/             scripts (config, data, draw, ornaments, app, export)
assets/         doodle SVGs
reference/      original product photos (kept in the repo, NOT loaded by the page)
fonts.html      font comparison page (Itim / Mali / Sriracha)
```

## Run locally

```bash
python -m http.server 8000
```

Then open http://localhost:8000

## Deploy

Every push to `main` updates the live site automatically (about 1 minute).

```bash
git pull          # get changes made on GitHub first
git add .
git commit -m "Describe the change"
git push
```

---

## สรุปภาษาไทย

เว็บไซต์ของ **ประมงพื้นบ้านยายม่อม ตราด** พวงกุญแจปลาถักโครเชต์ทำมือ โดยกลุ่มแม่ ๆ ชาวประมงบ้านยายม่อม

**ลูกค้าใช้งานยังไง**
1. ออกแบบ — แตะส่วนของปลาแล้วเลือกสีไหมพรม เลือกของห้อย ใส่ป้ายชื่อได้
2. บันทึกรูป — ได้รูปพื้นกระดาษคราฟต์ พร้อมรหัสสีทุกส่วน ร้านอ่านออเดอร์จากรูปได้เลย
3. ส่งทาง LINE — ส่งรูปให้ร้านในแชต (ราคา 159 บาท)

**แก้ข้อมูลร้าน** (ราคา, LINE ID) ที่ไฟล์ `js/config.js`
**แก้สีไหมพรม** ที่ไฟล์ `js/data.js` · **แก้ของห้อย** ที่ไฟล์ `js/ornaments.js`

เวลาส่งลิงก์ในแชต LINE ให้เติม `?openExternalBrowser=1` ท้ายลิงก์ เพื่อให้เปิดในเบราว์เซอร์ปกติ ปุ่มแชร์รูปจะทำงานได้ดีที่สุด

เว็บทำด้วย HTML + CSS + JavaScript ธรรมดา ไม่มีเซิร์ฟเวอร์หลังบ้าน เปิดผ่าน GitHub Pages ใช้งานแบบออฟไลน์ได้หลังจากเปิดครั้งแรก
