TRI-Table - deploy folder
=========================

index.html        POS (staff). Install from the browser menu.
guest.html        Customer menu. Table QR: https://YOUR-SITE/guest.html?t=T3
data/menu.json    Menu the customer page reads. "Website par publish" writes it.
api/publish.js    Saves the menu to GitHub (Vercel then redeploys).
api/ai.js         Groq AI: menu photo to items.
start.bat         Windows: runs the POS on the shop PC (localhost).

ONE-TIME SETUP (owner or helper)
1. GitHub: make a new repository, upload every file in this folder.
2. Vercel: Add New Project, import that repository, Deploy.
3. Vercel > Project > Settings > Environment Variables, add:
   ADMIN_PASS      a password only the owner knows
   GITHUB_TOKEN    GitHub fine-grained token, repository Contents: Read and write
   GITHUB_REPO     owner/repository-name
   GROQ_API_KEY    key from console.groq.com
   GROQ_MODEL      optional (menu photo model)
   GROQ_TEXT_MODEL optional (AI waiter model)
   Then Redeploy.
4. POS > Setup > Restaurant: in the first-time box, type the admin password and the Groq key once (they are saved on that device). Then paste https://YOUR-SITE/guest.html as Customer page link, add WhatsApp number.

DAILY USE
- Change menu in POS, press "Website par publish karein". Customers see it in 1-2 minutes. QR codes stay the same.
- Customer orders go to the restaurant WhatsApp. Staff enters them in POS.

Never paste keys or tokens into chat, files, or the POS. Only Vercel Environment Variables.

CUSTOMER PAGE (guest.html) BUTTONS
- Waiter / Paani / Tissue / Bill: WhatsApp message to the restaurant with the table number.
- AI waiter: answers only from the menu. Needs GROQ_API_KEY in Vercel settings.
- Games: spin wheel and quiz. Points are saved on the customer phone only.
- Review: 4-5 stars opens the Google review link. 1-3 stars sends a private WhatsApp to the manager.

NOT YET (needs a database / payment provider)
- Live kitchen status on the customer phone.
- Pay at table online (JazzCash/EasyPaisa/card gateway).
- Loyalty points that follow the customer across visits.

LIVE ORDERS (customer -> POS kitchen)
1. Vercel > your project > Storage / Marketplace: add "Upstash Redis" (free plan). It adds
   UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN automatically. Redeploy.
2. Keep the POS page open on the kitchen device. It checks for new orders every 6 seconds.
3. Customer taps "Kitchen ko bhejein": the order appears in POS Orders and Kitchen tabs.
