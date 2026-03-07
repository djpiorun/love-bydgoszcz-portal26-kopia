import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Upload, Image as ImageIcon, FileText, Trash2 } from "lucide-react";

export function GraphicsLibraryTab() {
  const files = [
    { id: 1, name: "baner_wiosna_1140x200.jpg", size: "245 KB", date: "2024-03-15", type: "image" },
    { id: 2, name: "logo_helios.png", size: "45 KB", date: "2024-03-10", type: "image" },
    { id: 3, name: "oferta_reklamowa_2024.pdf", size: "1.2 MB", date: "2024-02-28", type: "document" },
    { id: 4, name: "kwadrat_sowa_300x250.jpg", size: "120 KB", date: "2024-03-18", type: "image" },
  ];

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Biblioteka grafik</CardTitle>
          <CardDescription>Centralne repozytorium materiałów reklamowych.</CardDescription>
        </div>
        <Button className="gap-2"><Upload className="w-4 h-4" /> Wgraj plik</Button>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {files.map(f => (
            <div key={f.id} className="border rounded-lg p-4 flex flex-col items-center text-center gap-3 hover:bg-slate-50 transition-colors group relative">
              <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center text-slate-400">
                {f.type === 'image' ? <ImageIcon className="w-8 h-8" /> : <FileText className="w-8 h-8" />}
              </div>
              <div className="w-full">
                <p className="text-sm font-medium truncate" title={f.name}>{f.name}</p>
                <p className="text-xs text-muted-foreground">{f.size} • {f.date}</p>
              </div>
              <Button variant="destructive" size="icon" className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 h-8 w-8 transition-opacity">
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
