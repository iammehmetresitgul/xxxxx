import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { Footprints, Loader2, CheckCircle, X } from 'lucide-react';

const expertiseOptions = [
  'Fintech', 'SaaS', 'AI', 'E-ticaret', 'EdTech',
  'HealthTech', 'Deep Tech', 'Sustainability', 'Marketing',
  'Product Management', 'Engineering', 'Design'
];

const titleOptions = [
  'Kurucu Ortak',
  'Yazılım Geliştirici',
  'Ürün Yöneticisi',
  'Pazarlama Yöneticisi',
  'Tasarımcı',
  'Veri Analisti',
  'İş Geliştirme',
  'Diğer'
];

const Onboarding = () => {
  const navigate = useNavigate();
  const { profile, updateProfile, refreshProfile, loading: authLoading } = useAuth();
  const { toast } = useToast();

  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    customTitle: '',
    expertise: '',
    customExpertise: '',
    linkedin_url: '',
  });

  useEffect(() => {
    if (!authLoading && profile?.onboarding_completed) {
      navigate('/events');
    }
  }, [profile, authLoading, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    const finalTitle = formData.title === 'Diğer' ? formData.customTitle : formData.title;
    const finalExpertise = formData.expertise === 'Diğer' ? formData.customExpertise : formData.expertise;

    if (!finalTitle || !finalExpertise) {
      toast({
        title: 'Eksik Bilgi',
        description: 'Lütfen tüm alanları doldurun.',
        variant: 'destructive',
      });
      setIsLoading(false);
      return;
    }

    try {
      const { error } = await updateProfile({
        title: finalTitle,
        expertise: finalExpertise,
        linkedin_url: formData.linkedin_url || null,
        onboarding_completed: true,
      });

      if (error) {
        toast({
          title: 'Hata',
          description: 'Profil güncellenirken bir hata oluştu.',
          variant: 'destructive',
        });
        return;
      }

      await refreshProfile();

      toast({
        title: 'Profil Tamamlandı',
        description: 'Hoş geldiniz! Şimdi etkinliklere göz atabilirsiniz.',
      });

      navigate('/events');
    } catch (error) {
      toast({
        title: 'Hata',
        description: 'Bir hata oluştu. Lütfen tekrar deneyin.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSkip = async () => {
    try {
      await updateProfile({ onboarding_completed: true });
      await refreshProfile();
      navigate('/events');
    } catch (error) {
      console.error('Skip error:', error);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen gradient-hero flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen gradient-hero flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        <div className="flex items-center justify-center gap-2 mb-8">
          <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center">
            <Footprints className="w-6 h-6 text-primary-foreground" />
          </div>
          <span className="font-display font-bold text-2xl text-foreground">Co-Walk</span>
        </div>

        <Card>
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 rounded-full gradient-primary flex items-center justify-center">
                <CheckCircle className="w-8 h-8 text-primary-foreground" />
              </div>
            </div>
            <CardTitle className="text-2xl">Profilinizi Tamamlayın</CardTitle>
            <CardDescription>
              Girişimci topluluğuna hoş geldiniz! Profilinizi tamamlayarak daha iyi eşleşmeler bulun.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="title">Ünvanınız</Label>
                <div className="flex flex-wrap gap-2 mb-2">
                  {titleOptions.map((option) => (
                    <Badge
                      key={option}
                      variant={formData.title === option ? 'default' : 'outline'}
                      className="cursor-pointer hover:bg-primary/10 transition-colors"
                      onClick={() => setFormData({ ...formData, title: option })}
                    >
                      {option}
                      {formData.title === option && (
                        <X className="w-3 h-3 ml-1" onClick={(e) => {
                          e.stopPropagation();
                          setFormData({ ...formData, title: '' });
                        }} />
                      )}
                    </Badge>
                  ))}
                </div>
                {formData.title === 'Diğer' && (
                  <Input
                    placeholder="Ünvanınızı yazın"
                    value={formData.customTitle}
                    onChange={(e) => setFormData({ ...formData, customTitle: e.target.value })}
                    required
                  />
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="expertise">Uzmanlık Alanınız</Label>
                <div className="flex flex-wrap gap-2 mb-2">
                  {expertiseOptions.map((option) => (
                    <Badge
                      key={option}
                      variant={formData.expertise === option ? 'default' : 'outline'}
                      className="cursor-pointer hover:bg-primary/10 transition-colors"
                      onClick={() => setFormData({ ...formData, expertise: option })}
                    >
                      {option}
                      {formData.expertise === option && (
                        <X className="w-3 h-3 ml-1" onClick={(e) => {
                          e.stopPropagation();
                          setFormData({ ...formData, expertise: '' });
                        }} />
                      )}
                    </Badge>
                  ))}
                  <Badge
                    variant={formData.expertise === 'Diğer' ? 'default' : 'outline'}
                    className="cursor-pointer hover:bg-primary/10 transition-colors"
                    onClick={() => setFormData({ ...formData, expertise: 'Diğer' })}
                  >
                    Diğer
                  </Badge>
                </div>
                {formData.expertise === 'Diğer' && (
                  <Input
                    placeholder="Uzmanlık alanınızı yazın"
                    value={formData.customExpertise}
                    onChange={(e) => setFormData({ ...formData, customExpertise: e.target.value })}
                    required
                  />
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="linkedin">LinkedIn Profil Linki (Opsiyonel)</Label>
                <Input
                  id="linkedin"
                  type="url"
                  placeholder="https://linkedin.com/in/..."
                  value={formData.linkedin_url}
                  onChange={(e) => setFormData({ ...formData, linkedin_url: e.target.value })}
                />
                <p className="text-xs text-muted-foreground">
                  LinkedIn profilinizi ekleyerek diğer kullanıcılarla daha kolay bağlantı kurabilirsiniz.
                </p>
              </div>

              <div className="flex gap-3 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1"
                  onClick={handleSkip}
                  disabled={isLoading}
                >
                  Daha Sonra
                </Button>
                <Button
                  type="submit"
                  variant="hero"
                  className="flex-1"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Kaydediliyor...
                    </>
                  ) : (
                    'Tamamla'
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Onboarding;
