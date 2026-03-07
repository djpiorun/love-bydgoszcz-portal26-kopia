import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useState, useEffect } from "react";
import { Loader2 } from "lucide-react";

export function SettingsTab() {
  const settings = useQuery(api.ads.getSettings);
  const updateSettings = useMutation(api.ads.updateSettings);

  const [formData, setFormData] = useState({
    isModuleEnabled: true,
    autoRotation: true,
    notificationEmail: "reklama@lovebydgoszcz.pl",
  });

  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (settings) {
      setFormData({
        isModuleEnabled: settings.isModuleEnabled,
        autoRotation: settings.autoRotation,
        notificationEmail: settings.notificationEmail,
      });
    }
  }, [settings]);

  const handleSave = async () => {
    try {
      setIsSaving(true);
      await updateSettings(formData);
      toast.success("Ustawienia zapisane");
    } catch (error) {
      toast.error("Błąd podczas zapisywania ustawień");
    } finally {
      setIsSaving(false);
    }
  };

  if (settings === undefined) {
    return (
      <Card>
        <CardContent className="flex justify-center p-8">
          <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Ustawienia modułu</CardTitle>
        <CardDescription>Konfiguracja techniczna systemu reklamowego.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6 max-w-2xl">
        <div className="space-y-4">
          <h3 className="text-lg font-medium">Ogólne</h3>
          
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Włącz moduł reklamowy</Label>
              <p className="text-sm text-muted-foreground">Globalny przełącznik wyświetlania reklam na stronie.</p>
            </div>
            <Switch 
              checked={formData.isModuleEnabled} 
              onCheckedChange={(v) => setFormData({ ...formData, isModuleEnabled: v })} 
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Rotacja reklam</Label>
              <p className="text-sm text-muted-foreground">Automatycznie zmieniaj reklamy przy każdym odświeżeniu strony.</p>
            </div>
            <Switch 
              checked={formData.autoRotation} 
              onCheckedChange={(v) => setFormData({ ...formData, autoRotation: v })} 
            />
          </div>
        </div>

        <div className="space-y-4 pt-4 border-t">
          <h3 className="text-lg font-medium">Powiadomienia</h3>
          
          <div className="space-y-2">
            <Label>Email do powiadomień o zapytaniach</Label>
            <Input 
              value={formData.notificationEmail} 
              onChange={(e) => setFormData({ ...formData, notificationEmail: e.target.value })} 
            />
            <p className="text-xs text-muted-foreground">Na ten adres będą wysyłane nowe zapytania z formularza kontaktowego.</p>
          </div>
        </div>

        <Button onClick={handleSave} disabled={isSaving}>
          {isSaving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
          Zapisz ustawienia
        </Button>
      </CardContent>
    </Card>
  );
}