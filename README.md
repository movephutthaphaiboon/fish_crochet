# fish_crochet 🐟

A small website for **ประมงพื้นบ้านยายม่อม ตราด** — handmade crochet fish keychains made by women from the local fishing community of Ban Yai Mom, Trat, Thailand.

Customers design their own fish (yarn colors + ornaments), save the design as an image, and send it to the shop on LINE to order.

**Live site:** https://movephutthaphaiboon.github.io/fish_crochet/

## Features (MVP)

- Fish editor drawn in inline SVG
  - Signature multi-layer fish: cone head + 5 crochet bands + button eye
  - Classic side-view fish: body, stripe, fin, tail, eye
- Yarn color palette (16 colors) with a crochet-stitch texture
- Ornaments on the cord: wooden beads, dice bead, tube bead, bell, seashell, crochet leaves
- Optional name tag (Thai supported)
- Save as PNG (kraft paper background + shop name + design code)
- Share to LINE (Web Share API on mobile, download + LINE link as fallback)

Price: 159 บาท per keychain.

## Tech

Plain HTML + CSS + vanilla JavaScript. No build step, no backend. Hosted on GitHub Pages.

```
index.html      main page
css/            styles
js/             scripts
assets/         small images / icons used by the page
reference/      original product photos (kept in the repo, NOT loaded by the page)
```

## Run locally

```bash
python -m http.server 8000
```

Then open http://localhost:8000

---

## สรุปภาษาไทย

เว็บไซต์เล็ก ๆ ของ **ประมงพื้นบ้านยายม่อม ตราด** พวงกุญแจปลาถักโครเชต์ทำมือ โดยกลุ่มแม่ ๆ ชาวประมงบ้านยายม่อม

ลูกค้าเลือกสีไหมพรมและของตกแต่งเองได้ → กดบันทึกรูป → ส่งรูปมาทาง LINE เพื่อสั่งซื้อ (ราคา 159 บาท)

เว็บทำด้วย HTML + CSS + JavaScript ธรรมดา ไม่มีเซิร์ฟเวอร์หลังบ้าน เปิดผ่าน GitHub Pages
