# Minmoy Dhara — Portfolio Website

## What's in this folder

| Folder / file | What it is | Upload it? |
|---|---|---|
| `site/` | **The website.** This is the only folder you upload to Vercel. | YES |
| `site/index.html` | All the text on the page: headline, bio, services, prices, FAQ, contact links | — |
| `site/styles.css` | Colours, fonts and layout | — |
| `site/script.js` | The list of reels and all the motion effects | — |
| `site/assets/` | Your two portraits + all reel videos and their cover images | — |
| `make_videos.py` | Re-makes the web videos and the showreel from your original exports | no |
| `gen/` | Your 3 selfies + the full-size AI portraits | no |
| `src_videos/` | Reels downloaded from Instagram/YouTube | no |

---

## Put it online with Vercel (first time)

1. Make a free account at https://vercel.com (sign up with GitHub or email).
2. Open PowerShell and run:
   ```powershell
   cd "E:\AI VIDEO EDITOR\Portfolio_Website\site"
   ```
   ```powershell
   npx vercel
   ```
3. It asks you to log in (a browser opens), then asks a few questions. Press **Enter** for each one to accept the default.
4. It gives you a preview link. When you're happy, publish it to your main link:
   ```powershell
   npx vercel --prod
   ```
   Your site is now at something like `minmoy-dhara.vercel.app`. You can rename it or add your own domain in the Vercel dashboard under **Settings → Domains**.

## Update the live site after any change

Save your edits, then run the same command again from the `site` folder:
```powershell
cd "E:\AI VIDEO EDITOR\Portfolio_Website\site"; npx vercel --prod
```

## Look at your changes before uploading

Double-click `site/index.html` to open it in your browser. If the videos don't play that way, run the following and then open http://localhost:8000:
```powershell
cd "E:\AI VIDEO EDITOR\Portfolio_Website\site"; python -m http.server 8000
```

---

## Common edits

Open the files in Notepad or VS Code, use **Ctrl+F** to find the text, change it and save.

**Change any text** (headline, bio, services, FAQ): edit `site/index.html`. Find the sentence and type over it.

**Change prices**: in `site/index.html`, search for `₹800–1,200`, `Custom quote`, `₹17,999` or `₹1,500`.

**Change phone, email or Instagram**: in `site/index.html`, search for `7890999875`, `minmoydhara16@gmail.com` or `minmoy.dhara`. The phone number also appears in `site/script.js` (contact form), so search there too.

**Change the big numbers** (22M+, 8.9M, 17K, 2024): in `site/index.html`, search for `data-count`. Change the number inside `data-count="..."`.

**Change colours**: at the top of `site/styles.css`, change `--accent: #ff4d2e;` (the orange-red) to any colour code.

**Change your photos**: replace `site/assets/hero-portrait.jpg` (top of the page) or `site/assets/about.jpg` (About section) with a new photo of the same name. Portrait shape (4:5) looks best.

### Add a new reel

1. Put the exported reel in `site/assets/video/` and make the web version and cover image. Replace `NAME` with a short name with no spaces, such as `tanvi_500K`:
   ```powershell
   cd "E:\AI VIDEO EDITOR\Portfolio_Website\site\assets\video"
   ```
   ```powershell
   ffmpeg -i "C:\path\to\your reel.mp4" -vf "scale=540:960:force_original_aspect_ratio=increase,crop=540:960,fps=30" -c:v libx264 -crf 28 -preset slow -c:a aac -b:a 96k -movflags +faststart NAME.mp4
   ```
   ```powershell
   ffmpeg -ss 2 -i NAME.mp4 -frames:v 1 -q:v 4 NAME.jpg
   ```
2. Open `site/script.js`. At the top is the `REELS` list. Copy one line and change it:
   ```js
   { key: 'NAME', views: '500K', title: 'Reel title', client: '@clientpage', tag: 'Fitness', link: 'https://www.instagram.com/reel/...' },
   ```
   - `link` is optional. Leave it out if you don't want a "Watch the original post" button.
   - The order of the lines is the order on the page.
3. If the total views changed, update `22M+` in `index.html` (search `data-count="22"`).

**Remove a reel**: delete its line in `script.js`.

### Add testimonials (later)

Send them to Claude with the client's name, handle and photo, and a testimonial section will be added above Pricing.
