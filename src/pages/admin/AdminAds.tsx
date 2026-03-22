import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BarChart3, Megaphone, Image as ImageIcon, LayoutTemplate, Users, MessageSquare, Image, LineChart, CalendarDays, DollarSign, Settings, ImagePlus } from "lucide-react";
import { DashboardTab } from "@/components/admin/ads/DashboardTab";
import { CampaignsTab } from "@/components/admin/ads/CampaignsTab";
import { CreativesTab } from "@/components/admin/ads/CreativesTab";
import { PlacementsTab } from "@/components/admin/ads/PlacementsTab";
import { PartnersTab } from "@/components/admin/ads/PartnersTab";
import { InquiriesTab } from "@/components/admin/ads/InquiriesTab";
import { PartnerLogosTab } from "@/components/admin/ads/PartnerLogosTab";
import { StatisticsTab } from "@/components/admin/ads/StatisticsTab";
import { ReservationsTab } from "@/components/admin/ads/ReservationsTab";
import { PricingTab } from "@/components/admin/ads/PricingTab";
import { GraphicsLibraryTab } from "@/components/admin/ads/GraphicsLibraryTab";
import { SettingsTab } from "@/components/admin/ads/SettingsTab";

export default function AdminAds() {
  const [activeTab, setActiveTab] = useState("dashboard");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Centrum Reklamy</h1>
        <p className="text-muted-foreground">Zarządzaj kampaniami, przestrzenią reklamową i partnerami.</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="bg-white border border-slate-200 p-1 h-auto flex-wrap gap-1 justify-start">
          <TabsTrigger value="dashboard" className="gap-2 data-[state=active]:bg-blue-50 data-[state=active]:text-blue-700"><BarChart3 className="w-4 h-4" /> Dashboard</TabsTrigger>
          <TabsTrigger value="kampanie" className="gap-2 data-[state=active]:bg-blue-50 data-[state=active]:text-blue-700"><Megaphone className="w-4 h-4" /> Kampanie</TabsTrigger>
          <TabsTrigger value="reklamy" className="gap-2 data-[state=active]:bg-blue-50 data-[state=active]:text-blue-700"><ImageIcon className="w-4 h-4" /> Reklamy / Kreacje</TabsTrigger>
          <TabsTrigger value="miejsca" className="gap-2 data-[state=active]:bg-blue-50 data-[state=active]:text-blue-700"><LayoutTemplate className="w-4 h-4" /> Miejsca reklamowe</TabsTrigger>
          <TabsTrigger value="partnerzy" className="gap-2 data-[state=active]:bg-blue-50 data-[state=active]:text-blue-700"><Users className="w-4 h-4" /> Partnerzy</TabsTrigger>
          <TabsTrigger value="logotypy" className="gap-2 data-[state=active]:bg-blue-50 data-[state=active]:text-blue-700"><Image className="w-4 h-4" /> Logotypy partnerów</TabsTrigger>
          <TabsTrigger value="statystyki" className="gap-2 data-[state=active]:bg-blue-50 data-[state=active]:text-blue-700"><LineChart className="w-4 h-4" /> Statystyki</TabsTrigger>
          <TabsTrigger value="rezerwacje" className="gap-2 data-[state=active]:bg-blue-50 data-[state=active]:text-blue-700"><CalendarDays className="w-4 h-4" /> Rezerwacje</TabsTrigger>
          <TabsTrigger value="zapytania" className="gap-2 data-[state=active]:bg-blue-50 data-[state=active]:text-blue-700"><MessageSquare className="w-4 h-4" /> Zapytania</TabsTrigger>
          <TabsTrigger value="cennik" className="gap-2 data-[state=active]:bg-blue-50 data-[state=active]:text-blue-700"><DollarSign className="w-4 h-4" /> Cennik</TabsTrigger>
          <TabsTrigger value="biblioteka" className="gap-2 data-[state=active]:bg-blue-50 data-[state=active]:text-blue-700"><ImagePlus className="w-4 h-4" /> Biblioteka grafik</TabsTrigger>
          <TabsTrigger value="ustawienia" className="gap-2 data-[state=active]:bg-blue-50 data-[state=active]:text-blue-700"><Settings className="w-4 h-4" /> Ustawienia</TabsTrigger>
        </TabsList>

        <TabsContent forceMount value="dashboard" className="data-[state=inactive]:hidden"><DashboardTab /></TabsContent>
        <TabsContent forceMount value="kampanie" className="data-[state=inactive]:hidden"><CampaignsTab /></TabsContent>
        <TabsContent forceMount value="reklamy" className="data-[state=inactive]:hidden"><CreativesTab /></TabsContent>
        <TabsContent forceMount value="miejsca" className="data-[state=inactive]:hidden"><PlacementsTab /></TabsContent>
        <TabsContent forceMount value="partnerzy" className="data-[state=inactive]:hidden"><PartnersTab /></TabsContent>
        <TabsContent forceMount value="logotypy" className="data-[state=inactive]:hidden"><PartnerLogosTab /></TabsContent>
        <TabsContent forceMount value="statystyki" className="data-[state=inactive]:hidden"><StatisticsTab /></TabsContent>
        <TabsContent forceMount value="rezerwacje" className="data-[state=inactive]:hidden"><ReservationsTab /></TabsContent>
        <TabsContent forceMount value="zapytania" className="data-[state=inactive]:hidden"><InquiriesTab /></TabsContent>
        <TabsContent forceMount value="cennik" className="data-[state=inactive]:hidden"><PricingTab /></TabsContent>
        <TabsContent forceMount value="biblioteka" className="data-[state=inactive]:hidden"><GraphicsLibraryTab /></TabsContent>
        <TabsContent forceMount value="ustawienia" className="data-[state=inactive]:hidden"><SettingsTab /></TabsContent>
      </Tabs>
    </div>
  );
}