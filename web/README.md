# Web (React + Vite)

Basit, sade bir React prototipi: PDF yükle -> backend ile /upload -> /quiz -> quiz oynama.

Çalıştırma (PowerShell):

```powershell
cd C:\\Users\\user\\Desktop\\Discovery\\web
npm install
npm run dev
```

Notlar:
- Backend'in `C:\\Users\\user\\Desktop\\Discovery\\backend` dizininde çalışıyor olması gerekiyor (varsayılan http://localhost:3000).
- Eğer backend farklı bir portta ise `src/components/Upload.jsx` içindeki URL'leri güncelleyin.
- Tasarım sade ve responsive olacak şekilde optimize edildi.
