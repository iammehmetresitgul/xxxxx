/*
  # Kullanıcı Profilleri Tablosu

  1. Yeni Tablolar
    - `profiles`
      - `id` (uuid, primary key) - Supabase auth.users ile ilişkili
      - `full_name` (text) - Kullanıcının adı soyadı
      - `title` (text) - Ünvan (örn: Kurucu ortak, Yazılım geliştirici)
      - `expertise` (text) - Uzmanlık alanı (örn: Fintech, SaaS, AI)
      - `linkedin_url` (text, nullable) - LinkedIn profil linki
      - `avatar_url` (text, nullable) - Profil fotoğrafı URL
      - `onboarding_completed` (boolean) - Onboarding tamamlandı mı?
      - `created_at` (timestamptz) - Oluşturulma tarihi
      - `updated_at` (timestamptz) - Güncellenme tarihi

  2. Güvenlik
    - RLS etkin
    - Kullanıcılar sadece kendi profillerini görüp güncelleyebilir
    - Diğer kullanıcıların profillerini sadece okuyabilir
*/

-- Profiles tablosu oluştur
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  title text,
  expertise text,
  linkedin_url text,
  avatar_url text,
  onboarding_completed boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- RLS'i etkinleştir
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Kullanıcılar kendi profillerini görebilir
CREATE POLICY "Users can view own profile"
  ON profiles
  FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

-- Tüm authenticated kullanıcılar diğer profilleri okuyabilir
CREATE POLICY "Users can view other profiles"
  ON profiles
  FOR SELECT
  TO authenticated
  USING (true);

-- Kullanıcılar kendi profillerini oluşturabilir
CREATE POLICY "Users can insert own profile"
  ON profiles
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- Kullanıcılar kendi profillerini güncelleyebilir
CREATE POLICY "Users can update own profile"
  ON profiles
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Trigger: updated_at otomatik güncelleme
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Trigger: Yeni kullanıcı kaydolduğunda otomatik profil oluştur
CREATE OR REPLACE FUNCTION create_profile_for_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, full_name, avatar_url)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', 'Kullanıcı'),
    COALESCE(NEW.raw_user_meta_data->>'avatar_url', '')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION create_profile_for_user();