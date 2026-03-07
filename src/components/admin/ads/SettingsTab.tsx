import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";

export function SettingsTab() {
  const handleSave = () => {
    toast.success("Ustawienia zapisane");
  };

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
            <Switch defaultChecked />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Rotacja reklam</Label>
              <p className="text-sm text-muted-foreground">Automatycznie zmieniaj reklamy przy każdym odświeżeniu strony.</p>
            </div>
            <Switch defaultChecked />
          </div>
        </div>

        <div className="space-y-4 pt-4 border-t">
          <h3 className="text-lg font-medium">Powiadomienia</h3>
          
          <div className="space-y-2">
            <Label>Email do powiadomień o zapytaniach</Label>
            <Input defaultValue="reklama@lovebydgoszcz.pl" />
            <p className="text-xs text-muted-foreground">Na ten adres będą wysyłane nowe zapytania z formularza kontaktowego.</p>
          </div>
        </div>

        <Button onClick={handleSave}>Zapisz ustawienia</Button>
      </CardContent>
    </Card>
  );
}
