# Mobile (Expo) - PDF Quiz

Bu klasör hızlı bir Expo (React Native) iskeleti içerir. Amaç: mobil cihazınızda ayrı bir uygulama olarak quiz oynayabilmek.

Hızlı başlangıç (gereksinimler)
- Node.js
- Expo CLI (isteğe bağlı; `npm install -g expo-cli`)
- Mobil cihaz ile geliştirici makinenizin aynı Wi‑Fi ağına bağlı olması (sunucu bağlantısı için)

Kurulum ve çalıştırma (geliştirici makinesinde):

```powershell
cd C:\\Users\\user\\Desktop\\Discovery\\mobile
npm install
npm start
```

Notlar:
- `App.js` içinde `serverUrl` alanını bilgisayarınızın yerel IP adresi ile değiştirin (ör: `http://192.168.1.100:3000`) — telefon tarayıcınızdan bu URL'ye erişebildiğinizden emin olun.
- Mobil uygulama artık cihazdan PDF seçip backend'e yükleyebiliyor ("PDF Yükle (Cihazdan)" butonu). Yükleme sırasında backend `ocr`/`pdf-parse` işlemlerini çalıştırır.
- Eğer telefon ve geliştirme makinesi aynı Wi‑Fi ağında değilse, backend'e public bir URL vermeniz gerekir (aşağıda hosting seçenekleri ve hızlı alternatifler var).

App ikonu (hazır):
- `mobile/assets/icon.svg` ve `mobile/assets/icon-maskable.svg` eklendi. Bunlar vektör SVG ikonlardır — Expo için PNG'ye dönüştürmeniz gerekir (aşağıda dönüşüm ve yerleştirme adımları).

Expo / icon ayarları:
1. Dönüştürme: SVG'yi PNG'ye dönüştürmek için (örnek) Inkscape veya ImageMagick kullanabilirsiniz:

```powershell
# Inkscape örneği (Windows):
inkscape mobile\assets\icon.svg --export-type=png --export-filename=mobile\assets\icon.png --export-width=1024 --export-height=1024

# ImageMagick örneği:
magick convert mobile\assets\icon.svg -resize 1024x1024 mobile\assets\icon.png
```

2. `app.json` veya `app.config.js` içinde icon yolunu gösterin (örn. `"icon": "./assets/icon.png"`). Expo otomatik kullanacaktır.

Hosting / Public URL seçenekleri (kısa):

- Lokal ağ ile test (en hızlı): Geliştirme makinenizin LAN IP'sini bulun (`ipconfig`) ve `serverUrl`'i `http://<LAN-IP>:3000` yapın. Telefon aynı Wi‑Fi ağındaysa doğrudan çalışır.
- Tunneling (geçici/public): `ngrok` kullanabilirsiniz — hızlı ve ücretsiz bir yol. Örnek:

```powershell
# arkaplanda node server çalışıyor olmalı
ngrok http 3000
# ngrok size https://xxxx.ngrok.io verecek; bunu App.js içindeki serverUrl olarak kullanın
```

- Cloud deploy (kalıcı, production-like): Backend’i public yapmak için Railway, Render veya Heroku/Render kullanabilirsiniz. Adımlar genel hatlarıyla:
	1. Repoyu GitHub'a pushlayın.
	2. Railway/Render panelinden yeni proje oluşturup GitHub repo’yu bağlayın.
	3. `PORT` ayarını otomatik bırakın; deploy sonrası size verilen `https://...` URL'sini `serverUrl` olarak kullanın.

Not: Vercel genelde frontend / serverless için uygundur; tam Node process (uzun süre çalışan) backend için Railway/Render/Heroku daha kolay olabilir.

Hızlı öneriler:
- Hemen test etmek için önce `ngrok` ile hızlı bir public URL alın. Daha sonra isterseniz Railway/Render ile kalıcı deploy yapalım.

İkon/visual tweak isterseniz: renkleri, gradient'i veya badge (check) boyutunu değiştirebilirim — hangi stil istersiniz? (modern/flat/neon/dark)
