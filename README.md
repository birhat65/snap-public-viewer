# Snap Public Viewer

Bu proje, **sadece herkese açık Snapchat profilleri** için hazırlanmış başlangıç uygulamasıdır.

## Ne yapar?
- Kullanıcı adı veya profil adı ile public profile araması yapar
- Profil adı, açıklama, website, kullanıcı adı ve abone sayısını gösterir
- Public içerikler için `saved_stories` ve `spotlights` uçlarını kullanacak şekilde hazırlanmıştır
- Tasarımı modern ve telefon uyumludur
- Demo modunda örnek veriyle hemen açılır

## Ne yapmaz?
- Özel hesapları göstermez
- Gizli hikayeleri çekmez
- İzinsiz veri toplamaz
- Snapchat girişini bypass etmez

## Gerekli şeyler

### 1) Bilgisayara Node.js kur
- Node.js 18 veya üstü önerilir

### 2) Dosyaları aç
- ZIP'i çıkar
- Terminali proje klasöründe aç

### 3) Paketleri kur
```bash
npm install
```

### 4) Ortam dosyasını hazırla
`.env.example` dosyasını `.env` olarak kopyala.

Örnek:
```env
PORT=3000
SNAP_ACCESS_TOKEN=
MOCK_MODE=true
```

## Hızlı deneme
Demo moduyla direkt çalıştır:
```bash
npm start
```
Sonra tarayıcıda:
```text
http://localhost:3000
```

## Canlı moda almak için gerekenler
Canlı Snapchat verisi için Snap geliştirici erişimi gerekir.

Gerekenler:
1. Snapchat hesabı
2. Snap Business Account / Organization
3. OAuth App
4. Public Profile API erişimi için allowlist onayı
5. `snapchat-profile-api` scope ile access token

Ardından `.env` içine:
```env
SNAP_ACCESS_TOKEN=buraya_token
MOCK_MODE=false
```

## Kullanılan resmi uçlar
Uygulama bu resmi uçlara göre hazırlanmıştır:
- `/public/v1/public_profiles/search`
- `/public/v1/public_profiles/{profile_id}/saved_stories`
- `/public/v1/public_profiles/{profile_id}/spotlights`

## Not
Snap tarafında allowlist yoksa veya token eksikse canlı mod çalışmaz. Bu durumda demo modunu açık bırak.
