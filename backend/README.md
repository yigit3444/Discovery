# Backend (pdf-quiz-backend)

Bu backend, PDF'ten metin çıkarır, çıkardığı kelimeler içinden yerel sözlükte bulunanları seçer ve quiz (soru) JSON'u üretir. Tasarım: tamamen çevrimdışı, hiçbir harici API kullanılmaz — çeviriler `data/dictionary.json` içinden sağlanır.

Hızlı kurulum (Windows PowerShell):

```powershell
cd c:\Users\user\Desktop\Discovery\backend
npm install
npm start
```

Endpoints:
- POST /upload  -> form-data 'file' alanı ile PDF yükle, response: { text, words }
- POST /quiz    -> JSON { words: [...] } bekler, response: { count, quiz } (her item: {word, options: [..], correctIndex})

Notlar:
- Varsayılan dictionary küçük, genişletmeniz gerekir. `backend/data/dictionary.json` dosyasına daha fazla İngilizce:Türkçe çeviri ekleyin.
- UI tarafı önce /upload ile PDF'ten kelimeleri alacak, sonra /quiz ile sınav alacak.

OCR (PDF içinde screenshot/resim şeklinde bulunan kelimeler):

Bu backend, önce `pdf-parse` ile metin çıkarmayı dener. Eğer elde edilen kelime sayısı düşükse, sunucu `pdftoppm` (Poppler) ile PDF sayfalarını PNG'ye çevirip `tesseract` ile OCR denemesi yapabilir. Bu yol tamamen yerel/çevrimdışı çalışır fakat çalışması için iki dış bağımlılık gerektirir:

Windows için kurulum önerileri:

- Poppler (pdftoppm):
	1. https://github.com/oschwartz10612/poppler-windows/releases adresinden `poppler-xx_xx_xx.zip` paketini indirin.
	2. ZIP'i açıp içindeki `bin` klasörünün yolunu sistem PATH'ine ekleyin (örn. C:\\tools\\poppler-xx\\bin).

- Tesseract OCR:
	1. Windows için hazır kurucuyu kullanabilirsiniz: https://github.com/UB-Mannheim/tesseract/wiki
	2. Kurulumdan sonra `tesseract.exe`'nin PATH'te olduğundan emin olun veya yükleme dizinini PATH'e ekleyin.

Not: Her iki araç da PATH'te bulunduğunda backend otomatik olarak OCR denemesi yapacaktır. Eğer bu araçlar yoksa sadece `pdf-parse` ile çıkartılan metin kullanılacaktır ve PDF içindeki resimlerden gelen kelimeler yakalanmayabilir.
