# Nishant & Shalini wedding website

Next.js mein bani responsive wedding website. Photos Google Drive se aati hain aur guests ki uploads bhi Drive mein jaati hain.

## 1. Computer par chalana

[Node.js](https://nodejs.org) (version 20.9 ya naya) install karein. Phir is folder mein terminal kholkar:

```bash
npm install
npm run dev
```

Website http://localhost:3000 par khulegi. Drive connect karne se pehle photo tabs khaali dikhenge.

## 2. Apni photos aur details bharna

Jab tak photo nahi daalenge, wahan drawing dikhegi. Photo jpg, jpeg, png ya webp ho sakti hai.

| Kahan dikhegi | Folder | File ke naam |
| --- | --- | --- |
| Groom aur bride slider | `public/couple` | `groom.jpg`, `bride.jpg`, `together.jpg`. Zyada photos ke liye `groom-2.jpg`, `bride-2.jpg`, `together-2.jpg` |
| Family members | `public/family` | `father.jpg`, `mother.jpg`, `brother.jpg`, `sister.jpg`, `uncle.jpg`, `aunt.jpg` |
| Hero slider aur schedule (optional) | `public/slides` | `haldi.jpg`, `mehendi.jpg`, `wedding.jpg`, `vidai.jpg`, `sangeet.jpg` |

Yeh sab `lib/wedding.js` mein bharna hai:

- `family`: har member ka naam aur groom se relation. Naya member jodne ke liye ek line copy karein.
- `contact`: ghar ka address aur family ke mobile number. Number bharte hi call aur WhatsApp link ban jaate hain.
- `events`: Vidai ki jagah (`place: "..."`) likhni ho to yahin jodein.

Photo ya details badalne ke baad website dobara deploy karein.

## 3. Google Drive connect karna (ek baar)

1. https://console.cloud.google.com par us Google account se login karein jiske Drive mein photos rakhni hain. Naya project banayein.
2. "APIs & Services" > "Library" mein **Google Drive API** search karke **Enable** karein.
3. "Google Auth Platform" kholein, "Get started" karein, app ka naam aur email bharein, audience **External** chunein.
4. "Audience" page par **Publish app** dabayein. Yeh zaroori hai: "Testing" mode mein Google login 7 din baad band ho jaata hai aur photos dikhna ruk jaati hain.
5. "Clients" > "Create client" mein type **Desktop app** chunein. Client ID aur Client secret copy karein.
6. `.env.example` ki copy banakar naam `.env.local` rakhein. Usme `GOOGLE_CLIENT_ID` aur `GOOGLE_CLIENT_SECRET` bharein.
7. Terminal mein chalayein:

   ```bash
   npm run setup:drive
   ```

   Jo link dikhe use usi computer ke browser mein kholein. "Google hasn't verified this app" aaye to Advanced > Go to app karein (yeh aapki apni app hai). Dono Drive permissions **tick** karein.

Ek Desktop OAuth client use karein. Testing mode mein dono Gmail addresses ko Test users mein add karein. Setup pehle primary login ka link dega. Pehle folder wale Gmail se sign in karein. Terminal ka doosra link kholkar doosre folder wale alag Gmail se sign in karein. Setup dono accounts ki identity aur folder access check karke `GOOGLE_REFRESH_TOKEN` aur `GOOGLE_REFRESH_TOKEN_BACKUP` alag save karega. Dono root IDs lib/drive-folders.mjs mein hain. Script har root mein Haldi, Mehendi, Engagement & Wedding aur Sangeet folders reuse karti hai aur missing folders banati hai. Doosre folder ki settings ka suffix `_BACKUP` hai.

Har function ki gallery dono folders se files dikhati hai. All mein seedhe dono roots ki photos aur videos bhi dikhti hain. In folders mein sirf guest gallery ke liye media rakhein. Har upload pehle primary mein jaata hai. Session ya transfer fail hone par sirf failed file backup mein retry hoti hai. Har upload destination ke apne Gmail account se hota hai. Pehle se upload hui files move nahi hoti hain.

`npm run dev` band karke dobara chalayein.

**Photo daalna:** jis function ki photo hai, use usi folder mein daalein. Website par lagbhag 30 second mein aa jaati hai (page refresh karein). Folder ka naam badal sakte hain, par folder delete karke naya na banayein. Photo seedha folder mein rakhein, uske andar ke sub-folder mein nahi. Folders ko public share karne ki zaroorat nahi hai.

**Photo hatana:** Drive se delete karein. Gallery ki list se hat jaayegi.

## 4. Website online karna (Vercel)

1. Code ko GitHub ke **private** repository mein daalein. `.env.local` apne aap bahar rehti hai; use kabhi share na karein.
2. https://vercel.com par "Add New Project" se repository import karein.
3. "Environment Variables" mein `.env.local` ki saari lines paste karein.
4. Deploy dabayein. Jo link mile use guests ko bhej dein.

## Guest upload

- Ek baar mein 1 se 100 photos aur videos, har file 2 GB tak. 250 MB se badi files ZIP ke bahar download hoti hain.
- Upload hote hi photo sabko dikhti hai. Galat photo ho to Drive se delete kar dein.
- Website ka link jiske paas hai, woh photos dekh aur upload kar sakta hai. Upload sirf family aur guests tak rakhna ho to `GUEST_UPLOAD_CODE` mein koi code likhein aur guests ko batayein.
- Photos aapke Google Drive ki storage use karti hain. Shaadi se pehle khaali jagah check kar lein.

## Kya kahan badlein

| Kya | File |
| --- | --- |
| Naam, schedule, family, contact | `lib/wedding.js` |
| About section ka text | `components/Home.jsx` |
| Rang aur design | `app/globals.css` |
| Photo gallery | `components/Gallery.jsx` |
| Upload form | `components/UploadDialog.jsx` |
| Google Drive ka code | `lib/drive.js` |
