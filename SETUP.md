# Co-Walk Authentication Setup

Bu dokümantasyon, Co-Walk uygulamasına eklenen kimlik doğrulama sisteminin kurulumu ve kullanımı hakkında bilgi içerir.

## Yapılan Değişiklikler

### 1. Yeni Renk Paleti
Uygulama, modern ve startup havasında yeni bir renk paletiyle güncellendi:
- **#689689** (Sage Green) - Primary renk
- **#83E8BA** (Light Mint) - Secondary renk
- **#B2E6D4** (Mint) - Accent renk
- **#A49E8D** (Warm Beige) - Arka plan
- **#504136** (Dark Brown) - Metin

### 2. Supabase Auth Entegrasyonu
- E-posta + Şifre ile giriş
- LinkedIn OAuth entegrasyonu (yapılandırılmalı)
- Otomatik profil oluşturma
- Row Level Security (RLS) politikaları

### 3. Veritabanı Yapısı
**profiles** tablosu oluşturuldu:
- `id` - Kullanıcı ID (auth.users ile ilişkili)
- `full_name` - Ad Soyad
- `title` - Ünvan
- `expertise` - Uzmanlık alanı
- `linkedin_url` - LinkedIn profil linki
- `avatar_url` - Profil fotoğrafı
- `onboarding_completed` - Onboarding durumu

### 4. Yeni Sayfalar
- **Login** (`/login`) - Giriş ve kayıt sayfası
- **Onboarding** (`/onboarding`) - Profil tamamlama sayfası
- **Protected Routes** - Etkinlikler sadece giriş yapanlara açık

### 5. Navbar Güncellemesi
- Giriş yapmamış kullanıcılar için: "Giriş Yap" ve "Kayıt Ol" butonları
- Giriş yapmış kullanıcılar için: Profil dropdown menüsü (Avatar, profil bilgileri, çıkış)

## Kurulum Adımları

### 1. Supabase Projesi Oluşturma
1. [Supabase](https://supabase.com) hesabı oluşturun
2. Yeni bir proje oluşturun
3. Project Settings > API'den URL ve anon key'i alın

### 2. Environment Variables
`.env` dosyasını aşağıdaki bilgilerle güncelleyin:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 3. Veritabanı Migration'ı Çalıştırma
Migration zaten Supabase'e uygulandı. Eğer manuel olarak uygulamanız gerekirse:

1. Supabase Dashboard > SQL Editor'e gidin
2. `supabase/migrations/` klasöründeki SQL dosyasını çalıştırın

### 4. LinkedIn OAuth Kurulumu (Opsiyonel)
LinkedIn ile giriş için:

1. [LinkedIn Developers](https://www.linkedin.com/developers/) hesabı oluşturun
2. Yeni bir uygulama oluşturun
3. Redirect URL'i ayarlayın: `https://your-project.supabase.co/auth/v1/callback`
4. Client ID ve Client Secret'ı Supabase Dashboard > Authentication > Providers > LinkedIn'e ekleyin

## Kullanım

### Yeni Kullanıcı Kaydı
1. `/login` sayfasına gidin
2. "Üye Ol" sekmesine tıklayın
3. Ad, e-posta ve şifre bilgilerini girin
4. Kayıt olduktan sonra `/onboarding` sayfasına yönlendirilir
5. Profil bilgilerini tamamlayın (Ünvan, Uzmanlık alanı, LinkedIn)

### Giriş Yapma
1. `/login` sayfasına gidin
2. E-posta ve şifre ile giriş yapın
3. veya "LinkedIn ile Devam Et" butonuna tıklayın

### Korumalı Sayfalara Erişim
- Etkinlikler (`/events`) - Sadece giriş yapmış ve onboarding tamamlamış kullanıcılar
- Etkinlik Detayları (`/events/:id`) - Sadece giriş yapmış kullanıcılar
- Etkinlik Oluşturma (`/create`) - Sadece giriş yapmış kullanıcılar

### Profil Yönetimi
Navbar'daki avatar'a tıklayarak:
- Profil bilgilerini görüntüleme
- "Profil Ayarları"na giderek bilgileri güncelleme
- Çıkış yapma

## Teknik Detaylar

### Auth Context
`src/contexts/AuthContext.tsx` - Kimlik doğrulama state yönetimi:
- `user` - Mevcut kullanıcı
- `profile` - Kullanıcı profili
- `signUp()` - Kayıt olma
- `signIn()` - Giriş yapma
- `signInWithLinkedIn()` - LinkedIn ile giriş
- `signOut()` - Çıkış yapma
- `updateProfile()` - Profil güncelleme

### Protected Route
`src/components/ProtectedRoute.tsx` - Route koruma:
- Giriş yapmamış kullanıcıları `/login` sayfasına yönlendirir
- `requireOnboarding` prop'u ile onboarding kontrolü yapar

### Supabase Client
`src/lib/supabase.ts` - Supabase client instance

## Güvenlik

### Row Level Security (RLS)
Tüm tablolar RLS ile korunmaktadır:
- Kullanıcılar sadece kendi profillerini güncelleyebilir
- Tüm authenticated kullanıcılar diğer profilleri okuyabilir
- Profiller otomatik olarak yeni kullanıcı kaydı sırasında oluşturulur

### Environment Variables
Hassas bilgiler (API keys) `.env` dosyasında saklanır ve versiyon kontrolüne eklenmez.

## Sorun Giderme

### "Missing Supabase environment variables" Hatası
`.env` dosyasında `VITE_SUPABASE_URL` ve `VITE_SUPABASE_ANON_KEY` değerlerinin ayarlı olduğundan emin olun.

### LinkedIn Giriş Çalışmıyor
1. Supabase Dashboard'da LinkedIn provider'ın etkin olduğunu kontrol edin
2. Redirect URL'in doğru ayarlandığını kontrol edin
3. Client ID ve Secret'ın doğru olduğunu kontrol edin

### Profil Bilgileri Görünmüyor
Tarayıcı console'unu kontrol edin. RLS politikalarının doğru ayarlandığından emin olun.

## Geliştirme

```bash
# Geliştirme sunucusunu başlat
npm run dev

# Build
npm run build

# Preview
npm run preview
```

## Önemli Notlar

1. LinkedIn OAuth için Supabase Dashboard'da provider yapılandırması gereklidir
2. Üretim ortamında environment variables'ları hosting platformunuzda ayarlayın
3. RLS politikaları veri güvenliği için kritiktir - değiştirmeden önce test edin
4. Profil onboarding adımı opsiyoneldir ("Daha Sonra" butonu ile atlanabilir)
