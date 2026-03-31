import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery } from "convex/react";
import {
  AlertCircle, BarChart3, Building2, Check, ChevronRight, Globe, Layers,
  Pencil, Plus, Save, Settings2, Shield, Tag, Trash2, Trophy, Users,
} from "lucide-react";
import { toast } from "sonner";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { ADMIN_CATEGORY_DEFINITIONS, getAdminCategoryDefinition, type AdminCategorySubcategory } from "@/lib/adminCategories";

// ─── Types ────────────────────────────────────────────────────────────────────

type CategoryItem = {
  _id?: Id<"category_settings">;
  key: string;
  label: string;
  description?: string;
  color?: string;
  icon?: string;
  type?: "basic" | "advanced";
  routeSlug?: string;
  subcategories?: AdminCategorySubcategory[];
  order: number;
  isActive: boolean;
  isDefault?: boolean;
};

type SportTeamForm = {
  id?: Id<"sport_teams">;
  name: string; shortName: string; slug: string;
  sportType: "pilka_nozna" | "zuzel" | "siatkowka" | "inne";
  league: string; city: string; stadium: string; website: string; isActive: boolean;
};

type SportPlayerForm = {
  id?: Id<"sport_players">;
  fullName: string; slug: string; teamId?: Id<"sport_teams">; teamName: string;
  sportType: "pilka_nozna" | "zuzel" | "siatkowka" | "inne";
  number: string; position: string; photo: string; bio: string; isActive: boolean;
};

type PoliticianForm = {
  id?: Id<"politicians">;
  fullName: string; slug: string; party: string; position: string;
  photo: string; websiteUrl: string; facebookUrl: string; twitterUrl: string;
  bio: string; isActive: boolean;
};

type InvestmentForm = {
  id?: Id<"investments">;
  projectName: string; slug: string; description: string;
  projectStatus: "planowana" | "w_trakcie" | "zakonczona" | "wstrzymana";
  location: string; startDate: string; endDate: string;
  budget: string; contractor: string; investor: string;
  progressPercent: number; mainImageUrl: string; isActive: boolean;
};

type CategoryEntityItem = {
  _id: Id<"category_entities">;
  categoryKey: string; entityType: string; name: string; slug: string;
  description?: string; color?: string; icon?: string;
  parentId?: Id<"category_entities">; externalRef?: string;
  metadata?: string; isActive?: boolean; order?: number;
};

type CategoryEntityForm = {
  id?: Id<"category_entities">;
  entityType: string; name: string; slug: string; description: string;
  color: string; icon: string; parentId?: Id<"category_entities">;
  externalRef: string; metadata: string; isActive: boolean; order: number;
};

type EntitySectionConfig = {
  type: string; label: string; description: string; supportsParent?: boolean;
};

// ─── Config ───────────────────────────────────────────────────────────────────

const ENTITY_SECTION_CONFIG: Record<string, EntitySectionConfig[]> = {
  sport: [
    { type: "sport_league", label: "Ligi", description: "Rozgrywki ligowe dostępne do przypinania w artykułach." },
    { type: "sport_season", label: "Sezony", description: "Sezony powiązane z ligami i materiałami sportowymi.", supportsParent: true },
    { type: "sport_table", label: "Tabele i rankingi", description: "Ranking lub tabela ligowa dla artykułu.", supportsParent: true },
    { type: "sport_event", label: "Wydarzenia i mecze", description: "Mecze, kolejki i wydarzenia sportowe.", supportsParent: true },
  ],
  polityka: [
    { type: "political_group", label: "Ugrupowania", description: "Partie, komitety i kluby polityczne." },
    { type: "political_position", label: "Stanowiska", description: "Stanowiska i funkcje publiczne." },
    { type: "political_material_type", label: "Typy materiałów", description: "Format materiału politycznego." },
    { type: "political_event", label: "Wydarzenia polityczne", description: "Timeline, głosowania i wydarzenia.", supportsParent: true },
  ],
  inwestycje: [
    { type: "investment_contractor", label: "Wykonawcy", description: "Firmy i wykonawcy." },
    { type: "investment_location", label: "Lokalizacje", description: "Adresy i obszary inwestycji." },
    { type: "investment_type", label: "Typy inwestycji", description: "Typy i segmenty inwestycyjne." },
  ],
  nasze_dzialania: [
    { type: "action_partner", label: "Partnerzy", description: "Partnerzy akcji, projektów i kampanii." },
    { type: "action_project", label: "Projekty", description: "Projekty redakcyjne i społeczne." },
    { type: "action_campaign", label: "Kampanie", description: "Kampanie przypinane do artykułów." },
    { type: "action_type", label: "Typy działań", description: "Typy aktywności i formatów działań." },
    { type: "action_result", label: "Wyniki i efekty", description: "Rezultaty, KPI i efekty działań." },
  ],
};

const ADVANCED_TABS: Record<string, { key: string; label: string; icon: React.ReactNode }[]> = {
  sport: [
    { key: "settings", label: "Ustawienia", icon: <Settings2 className="h-4 w-4" /> },
    { key: "teams", label: "Drużyny", icon: <Trophy className="h-4 w-4" /> },
    { key: "players", label: "Zawodnicy", icon: <Users className="h-4 w-4" /> },
    { key: "entities", label: "Słowniki", icon: <Layers className="h-4 w-4" /> },
  ],
  polityka: [
    { key: "settings", label: "Ustawienia", icon: <Settings2 className="h-4 w-4" /> },
    { key: "politicians", label: "Politycy", icon: <Users className="h-4 w-4" /> },
    { key: "entities", label: "Słowniki", icon: <Layers className="h-4 w-4" /> },
  ],
  inwestycje: [
    { key: "settings", label: "Ustawienia", icon: <Settings2 className="h-4 w-4" /> },
    { key: "investments", label: "Inwestycje", icon: <Building2 className="h-4 w-4" /> },
    { key: "entities", label: "Słowniki", icon: <Layers className="h-4 w-4" /> },
  ],
  nasze_dzialania: [
    { key: "settings", label: "Ustawienia", icon: <Settings2 className="h-4 w-4" /> },
    { key: "entities", label: "Słowniki", icon: <Layers className="h-4 w-4" /> },
  ],
};

// ─── Draft factories ──────────────────────────────────────────────────────────

const createTeamDraft = (): SportTeamForm => ({ name: "", shortName: "", slug: "", sportType: "pilka_nozna", league: "", city: "Bydgoszcz", stadium: "", website: "", isActive: true });
const createPlayerDraft = (): SportPlayerForm => ({ fullName: "", slug: "", teamName: "", sportType: "pilka_nozna", number: "", position: "", photo: "", bio: "", isActive: true });
const createPoliticianDraft = (): PoliticianForm => ({ fullName: "", slug: "", party: "", position: "", photo: "", websiteUrl: "", facebookUrl: "", twitterUrl: "", bio: "", isActive: true });
const createInvestmentDraft = (): InvestmentForm => ({ projectName: "", slug: "", description: "", projectStatus: "planowana", location: "", startDate: "", endDate: "", budget: "", contractor: "", investor: "Miasto Bydgoszcz", progressPercent: 0, mainImageUrl: "", isActive: true });
const createEntityDraft = (entityType = ""): CategoryEntityForm => ({ entityType, name: "", slug: "", description: "", color: "#0f172a", icon: "", externalRef: "", metadata: "", isActive: true, order: 0 });

function normalizeSlug(value: string) {
  return value.toLowerCase()
    .replace(/[ąćęłńóśźż]/g, (c) => ({ ą: "a", ć: "c", ę: "e", ł: "l", ń: "n", ó: "o", ś: "s", ź: "z", ż: "z" }[c] ?? c))
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function FieldInput({ label, value, onChange, placeholder, type = "text", className = "" }: {
  label: string; value: string; onChange: (v: string) => void;
  placeholder?: string; type?: string; className?: string;
}) {
  return (
    <label className={`space-y-1.5 text-sm font-semibold text-slate-700 ${className}`}>
      <span>{label}</span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20"
      />
    </label>
  );
}

function FieldTextarea({ label, value, onChange, placeholder, className = "" }: {
  label: string; value: string; onChange: (v: string) => void;
  placeholder?: string; className?: string;
}) {
  return (
    <label className={`space-y-1.5 text-sm font-semibold text-slate-700 ${className}`}>
      <span>{label}</span>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full min-h-[96px] rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20"
      />
    </label>
  );
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; cls: string }> = {
    planowana: { label: "Planowana", cls: "bg-blue-50 text-blue-700" },
    w_trakcie: { label: "W trakcie", cls: "bg-amber-50 text-amber-700" },
    zakonczona: { label: "Zakończona", cls: "bg-green-50 text-green-700" },
    wstrzymana: { label: "Wstrzymana", cls: "bg-red-50 text-red-700" },
  };
  const s = map[status] ?? { label: status, cls: "bg-slate-100 text-slate-600" };
  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold ${s.cls}`}>{s.label}</span>;
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function CategorySettingsSection() {
  const [activeCategoryKey, setActiveCategoryKey] = useState("miasto");
  const [activeSubTab, setActiveSubTab] = useState("settings");
  const [draftCategory, setDraftCategory] = useState<CategoryItem | null>(null);
  const [teamDraft, setTeamDraft] = useState<SportTeamForm>(createTeamDraft());
  const [playerDraft, setPlayerDraft] = useState<SportPlayerForm>(createPlayerDraft());
  const [politicianDraft, setPoliticianDraft] = useState<PoliticianForm>(createPoliticianDraft());
  const [investmentDraft, setInvestmentDraft] = useState<InvestmentForm>(createInvestmentDraft());
  const [entityDrafts, setEntityDrafts] = useState<Record<string, CategoryEntityForm>>({});

  // Queries
  const categories = useQuery(api.settings.getCategories) as CategoryItem[] | undefined;
  const teams = useQuery(api.sportTeams.list, activeCategoryKey === "sport" ? {} : "skip") as any[] | undefined;
  const players = useQuery(api.sportPlayers.list, activeCategoryKey === "sport" ? {} : "skip") as any[] | undefined;
  const politicians = useQuery(api.politicians.list, activeCategoryKey === "polityka" ? {} : "skip") as any[] | undefined;
  const investments = useQuery(api.investments.list, activeCategoryKey === "inwestycje" ? {} : "skip") as any[] | undefined;
  const hasEntitySections = activeCategoryKey in ENTITY_SECTION_CONFIG;
  const categoryEntities = useQuery(
    api.categoryEntities.byCategory,
    hasEntitySections && activeCategoryKey !== "__new__" ? { categoryKey: activeCategoryKey } : "skip",
  ) as CategoryEntityItem[] | undefined;

  // Mutations
  const saveCategory = useMutation(api.settings.saveCategory);
  const deleteCategory = useMutation(api.settings.deleteCategory);
  const seedDefaultCategories = useMutation(api.settings.seedDefaultCategories);
  const saveTeam = useMutation(api.sportTeams.save);
  const removeTeam = useMutation(api.sportTeams.remove);
  const savePlayer = useMutation(api.sportPlayers.save);
  const removePlayer = useMutation(api.sportPlayers.remove);
  const savePolitician = useMutation(api.politicians.save);
  const removePolitician = useMutation(api.politicians.remove);
  const saveInvestment = useMutation(api.investments.save);
  const removeInvestment = useMutation(api.investments.remove);
  const seedInvestments = useMutation(api.investments.seedInvestments);
  const seedPoliticians = useMutation(api.politicians.seedPoliticians);
  const saveCategoryEntity = useMutation(api.categoryEntities.save);
  const removeCategoryEntity = useMutation(api.categoryEntities.remove);

  const resolvedCategories = useMemo(() => {
    if (categories && categories.length > 0) return categories;
    return ADMIN_CATEGORY_DEFINITIONS.map((cat, i) => ({
      key: cat.value, label: cat.label, description: cat.description,
      color: cat.color, icon: "", type: cat.type, routeSlug: cat.routeSlug,
      subcategories: cat.subcategories, order: i + 1, isActive: true, isDefault: true,
    }));
  }, [categories]);

  useEffect(() => {
    if (!resolvedCategories.length) return;
    const current = resolvedCategories.find((c) => c.key === activeCategoryKey);
    const next = current ?? resolvedCategories[0];
    setActiveCategoryKey(next.key);
    setDraftCategory({ ...next, subcategories: next.subcategories ? [...next.subcategories] : [] });
  }, [activeCategoryKey, resolvedCategories]);

  // Reset sub-tab when category changes
  useEffect(() => {
    setActiveSubTab("settings");
  }, [activeCategoryKey]);

  // ── Handlers ────────────────────────────────────────────────────────────────

  const handleSaveCategory = async () => {
    if (!draftCategory) return;
    if (!draftCategory.key.trim() || !draftCategory.label.trim()) {
      toast.error("Klucz i nazwa kategorii są wymagane"); return;
    }
    try {
      await saveCategory({
        id: draftCategory._id,
        key: draftCategory.key.trim(),
        label: draftCategory.label.trim(),
        description: draftCategory.description?.trim() || undefined,
        color: draftCategory.color || undefined,
        icon: draftCategory.icon?.trim() || undefined,
        type: draftCategory.type,
        routeSlug: draftCategory.routeSlug?.trim() || undefined,
        subcategories: draftCategory.subcategories?.filter((s) => s.label.trim()).map((s) => ({
          key: s.key.trim() || normalizeSlug(s.label),
          label: s.label.trim(),
          description: s.description?.trim() || undefined,
          isActive: s.isActive !== false,
        })),
        order: draftCategory.order,
        isActive: draftCategory.isActive,
        isDefault: draftCategory.isDefault,
      });
      toast.success("Kategoria zapisana");
    } catch { toast.error("Nie udało się zapisać kategorii"); }
  };

  const handleDeleteCategory = async () => {
    if (!draftCategory?._id) return;
    if (draftCategory.isDefault) { toast.error("Systemowej kategorii nie można usunąć"); return; }
    try {
      await deleteCategory({ id: draftCategory._id });
      toast.success("Kategoria usunięta");
    } catch { toast.error("Nie udało się usunąć kategorii"); }
  };

  const handleSaveTeam = async () => {
    if (!teamDraft.name.trim()) { toast.error("Nazwa drużyny jest wymagana"); return; }
    try {
      await saveTeam({
        id: teamDraft.id,
        name: teamDraft.name.trim(),
        shortName: teamDraft.shortName.trim() || undefined,
        slug: normalizeSlug(teamDraft.slug || teamDraft.name),
        sportType: teamDraft.sportType,
        league: teamDraft.league.trim() || undefined,
        city: teamDraft.city.trim() || undefined,
        stadium: teamDraft.stadium.trim() || undefined,
        website: teamDraft.website.trim() || undefined,
        logo: undefined, primaryColor: undefined, secondaryColor: undefined, founded: undefined,
        isActive: teamDraft.isActive,
      });
      setTeamDraft(createTeamDraft());
      toast.success("Drużyna zapisana");
    } catch { toast.error("Nie udało się zapisać drużyny"); }
  };

  const handleSavePlayer = async () => {
    if (!playerDraft.fullName.trim()) { toast.error("Imię i nazwisko zawodnika jest wymagane"); return; }
    try {
      await savePlayer({
        id: playerDraft.id,
        fullName: playerDraft.fullName.trim(),
        slug: normalizeSlug(playerDraft.slug || playerDraft.fullName),
        teamId: playerDraft.teamId,
        teamName: playerDraft.teamName.trim() || undefined,
        sportType: playerDraft.sportType,
        number: playerDraft.number.trim() || undefined,
        position: playerDraft.position.trim() || undefined,
        photo: playerDraft.photo.trim() || undefined,
        bio: playerDraft.bio.trim() || undefined,
        isActive: playerDraft.isActive,
      });
      setPlayerDraft(createPlayerDraft());
      toast.success("Zawodnik zapisany");
    } catch { toast.error("Nie udało się zapisać zawodnika"); }
  };

  const handleSavePolitician = async () => {
    if (!politicianDraft.fullName.trim()) { toast.error("Imię i nazwisko polityka jest wymagane"); return; }
    try {
      await savePolitician({
        id: politicianDraft.id,
        fullName: politicianDraft.fullName.trim(),
        slug: normalizeSlug(politicianDraft.slug || politicianDraft.fullName),
        firstName: politicianDraft.fullName.trim().split(" ")[0] || undefined,
        lastName: politicianDraft.fullName.trim().split(" ").slice(1).join(" ") || undefined,
        party: politicianDraft.party.trim() || undefined,
        position: politicianDraft.position.trim() || undefined,
        photo: politicianDraft.photo.trim() || undefined,
        websiteUrl: politicianDraft.websiteUrl.trim() || undefined,
        facebookUrl: politicianDraft.facebookUrl.trim() || undefined,
        twitterUrl: politicianDraft.twitterUrl.trim() || undefined,
        bio: politicianDraft.bio.trim() || undefined,
        isActive: politicianDraft.isActive,
      });
      setPoliticianDraft(createPoliticianDraft());
      toast.success("Polityk zapisany");
    } catch { toast.error("Nie udało się zapisać polityka"); }
  };

  const handleSaveInvestment = async () => {
    if (!investmentDraft.projectName.trim()) { toast.error("Nazwa projektu jest wymagana"); return; }
    try {
      await saveInvestment({
        id: investmentDraft.id,
        projectName: investmentDraft.projectName.trim(),
        slug: normalizeSlug(investmentDraft.slug || investmentDraft.projectName),
        description: investmentDraft.description.trim() || undefined,
        projectStatus: investmentDraft.projectStatus,
        location: investmentDraft.location.trim() || undefined,
        startDate: investmentDraft.startDate.trim() || undefined,
        endDate: investmentDraft.endDate.trim() || undefined,
        budget: investmentDraft.budget.trim() || undefined,
        contractor: investmentDraft.contractor.trim() || undefined,
        investor: investmentDraft.investor.trim() || undefined,
        progressPercent: investmentDraft.progressPercent || undefined,
        mainImageUrl: investmentDraft.mainImageUrl.trim() || undefined,
        isActive: investmentDraft.isActive,
      });
      setInvestmentDraft(createInvestmentDraft());
      toast.success("Inwestycja zapisana");
    } catch { toast.error("Nie udało się zapisać inwestycji"); }
  };

  const updateEntityDraft = (entityType: string, patch: Partial<CategoryEntityForm>) => {
    setEntityDrafts((cur) => ({
      ...cur,
      [entityType]: { ...(cur[entityType] ?? createEntityDraft(entityType)), ...patch },
    }));
  };

  const handleSaveEntity = async (entityType: string) => {
    const draft = entityDrafts[entityType] ?? createEntityDraft(entityType);
    if (!draftCategory?.key || !draft.name.trim()) { toast.error("Nazwa encji jest wymagana"); return; }
    try {
      await saveCategoryEntity({
        id: draft.id,
        categoryKey: draftCategory.key,
        entityType,
        name: draft.name.trim(),
        slug: normalizeSlug(draft.slug || draft.name),
        description: draft.description.trim() || undefined,
        color: draft.color.trim() || undefined,
        icon: draft.icon.trim() || undefined,
        parentId: draft.parentId,
        externalRef: draft.externalRef.trim() || undefined,
        metadata: draft.metadata.trim() || undefined,
        isActive: draft.isActive,
        order: draft.order || undefined,
      });
      setEntityDrafts((cur) => ({ ...cur, [entityType]: createEntityDraft(entityType) }));
      toast.success("Encja zapisana");
    } catch { toast.error("Nie udało się zapisać encji"); }
  };

  const handleEditEntity = (entity: CategoryEntityItem) => {
    setEntityDrafts((cur) => ({
      ...cur,
      [entity.entityType]: {
        id: entity._id, entityType: entity.entityType, name: entity.name, slug: entity.slug,
        description: entity.description ?? "", color: entity.color ?? "#0f172a",
        icon: entity.icon ?? "", parentId: entity.parentId,
        externalRef: entity.externalRef ?? "", metadata: entity.metadata ?? "",
        isActive: entity.isActive !== false, order: entity.order ?? 0,
      },
    }));
  };

  // ── Derived ──────────────────────────────────────────────────────────────────

  const activeDefinition = draftCategory ? getAdminCategoryDefinition(draftCategory.key) : undefined;
  const isAdvanced = draftCategory?.type === "advanced";
  const subTabs = draftCategory ? (ADVANCED_TABS[draftCategory.key] ?? [{ key: "settings", label: "Ustawienia", icon: <Settings2 className="h-4 w-4" /> }]) : [];
  const advancedEntitySections = draftCategory ? ENTITY_SECTION_CONFIG[draftCategory.key] ?? [] : [];

  // ── Render ───────────────────────────────────────────────────────────────────

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
              <Tag className="h-5 w-5 text-primary" />
              Zarządzanie kategoriami
            </h2>
            <p className="mt-0.5 text-sm text-slate-500">Konfiguracja kategorii, podkategorii i rozszerzeń danych.</p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => void seedDefaultCategories({}).then(() => toast.success("Kategorie zsynchronizowane")).catch(() => toast.error("Błąd synchronizacji"))}
              className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-100"
            >
              Synchronizuj
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveCategoryKey("__new__");
                setDraftCategory({ key: "", label: "Nowa kategoria", description: "", color: "#3b82f6", icon: "", type: "basic", routeSlug: "", subcategories: [], order: resolvedCategories.length + 1, isActive: true, isDefault: false });
              }}
              className="rounded-xl border border-dashed border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-700 transition-colors hover:bg-slate-50"
            >
              + Nowa
            </button>
          </div>
        </div>

        {/* Category tabs */}
        <div className="mt-4 flex flex-wrap gap-2">
          {resolvedCategories.map((cat) => {
            const isActive = activeCategoryKey === cat.key;
            return (
              <button
                key={cat.key}
                type="button"
                onClick={() => setActiveCategoryKey(cat.key)}
                className={`flex items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-bold transition-all ${
                  isActive
                    ? "border-slate-900 bg-slate-900 text-white shadow-sm"
                    : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                }`}
              >
                {cat.color && (
                  <span
                    className="h-2.5 w-2.5 rounded-full flex-shrink-0"
                    style={{ backgroundColor: isActive ? "white" : cat.color }}
                  />
                )}
                {cat.label}
                {cat.type === "advanced" && (
                  <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-black uppercase tracking-wide ${isActive ? "bg-white/20 text-white" : "bg-primary/10 text-primary"}`}>
                    ADV
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Category editor */}
      {draftCategory && (
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          {/* Category header bar */}
          <div className="flex items-center justify-between gap-4 border-b border-slate-100 px-5 py-4" style={{ borderLeftColor: draftCategory.color, borderLeftWidth: 4 }}>
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${draftCategory.color}20` }}>
                <span className="h-4 w-4 rounded-full" style={{ backgroundColor: draftCategory.color }} />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold text-slate-900">{draftCategory.label || "Nowa kategoria"}</h3>
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-black uppercase tracking-wide ${draftCategory.type === "advanced" ? "bg-primary/10 text-primary" : "bg-slate-100 text-slate-500"}`}>
                    {draftCategory.type === "advanced" ? "Zaawansowana" : "Podstawowa"}
                  </span>
                </div>
                <p className="text-xs text-slate-500">{activeDefinition?.description ?? draftCategory.description ?? "Brak opisu"}</p>
              </div>
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={handleSaveCategory} className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-bold text-primary-foreground">
                <Save className="h-4 w-4" />
                Zapisz
              </button>
              {!draftCategory.isDefault && draftCategory._id && (
                <button type="button" onClick={handleDeleteCategory} className="inline-flex items-center gap-2 rounded-xl bg-red-50 px-4 py-2 text-sm font-bold text-red-700">
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>

          {/* Sub-tabs for advanced categories */}
          {isAdvanced && subTabs.length > 1 && (
            <div className="flex gap-1 border-b border-slate-100 bg-slate-50 px-4 py-2">
              {subTabs.map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveSubTab(tab.key)}
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold transition-all ${
                    activeSubTab === tab.key
                      ? "bg-white text-slate-900 shadow-sm"
                      : "text-slate-500 hover:text-slate-700"
                  }`}
                >
                  {tab.icon}
                  {tab.label}
                </button>
              ))}
            </div>
          )}

          <div className="p-5">
            {/* Settings tab (always shown for basic, or when settings sub-tab active) */}
            {(!isAdvanced || activeSubTab === "settings") && (
              <div className="space-y-5">
                <div className="grid gap-4 md:grid-cols-2">
                  <FieldInput label="Nazwa kategorii" value={draftCategory.label} onChange={(v) => setDraftCategory({ ...draftCategory, label: v })} />
                  <FieldInput label="Klucz systemowy" value={draftCategory.key} onChange={(v) => setDraftCategory({ ...draftCategory, key: normalizeSlug(v) })} />
                  <FieldInput label="Opis" value={draftCategory.description ?? ""} onChange={(v) => setDraftCategory({ ...draftCategory, description: v })} />
                  <FieldInput label="Route slug (URL)" value={draftCategory.routeSlug ?? ""} onChange={(v) => setDraftCategory({ ...draftCategory, routeSlug: normalizeSlug(v) })} placeholder={draftCategory.key} />
                  <label className="space-y-1.5 text-sm font-semibold text-slate-700">
                    <span>Kolor</span>
                    <div className="flex items-center gap-3">
                      <input type="color" value={draftCategory.color || "#3b82f6"} onChange={(e) => setDraftCategory({ ...draftCategory, color: e.target.value })} className="h-11 w-14 rounded-lg border border-slate-200 cursor-pointer" />
                      <input value={draftCategory.color ?? ""} onChange={(e) => setDraftCategory({ ...draftCategory, color: e.target.value })} className="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20" />
                    </div>
                  </label>
                  <FieldInput label="Ikona (nazwa Lucide)" value={draftCategory.icon ?? ""} onChange={(v) => setDraftCategory({ ...draftCategory, icon: v })} placeholder="np. trophy, building, megaphone" />
                  <div className="flex items-end gap-6 pb-1">
                    <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 cursor-pointer">
                      <input type="checkbox" checked={draftCategory.isActive} onChange={(e) => setDraftCategory({ ...draftCategory, isActive: e.target.checked })} className="rounded" />
                      Aktywna
                    </label>
                    <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 cursor-pointer">
                      <input type="checkbox" checked={draftCategory.type === "advanced"} onChange={(e) => setDraftCategory({ ...draftCategory, type: e.target.checked ? "advanced" : "basic" })} className="rounded" />
                      Tryb zaawansowany
                    </label>
                  </div>
                </div>

                {/* Subcategories */}
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">Podkategorie i słowniki</h4>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {draftCategory.key === "sport" ? "Dyscypliny sportowe." : draftCategory.key === "polityka" ? "Ugrupowania polityczne." : "Słownik pomocniczy."}
                      </p>
                    </div>
                    <button type="button" onClick={() => setDraftCategory((cur) => cur ? { ...cur, subcategories: [...(cur.subcategories ?? []), { key: "", label: "", description: "", isActive: true }] } : cur)} className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm font-bold text-slate-700 hover:bg-slate-100">
                      <Plus className="h-3.5 w-3.5" />
                      Dodaj
                    </button>
                  </div>
                  <div className="space-y-2">
                    {(draftCategory.subcategories ?? []).length === 0 && (
                      <p className="rounded-xl border border-dashed border-slate-200 bg-white px-4 py-4 text-sm text-slate-400 text-center">Brak podkategorii</p>
                    )}
                    {(draftCategory.subcategories ?? []).map((sub, idx) => (
                      <div key={`${sub.key}-${idx}`} className="grid gap-2 rounded-xl border border-slate-200 bg-white p-3 md:grid-cols-[1fr_1fr_1.5fr_auto_auto]">
                        <input value={sub.label} onChange={(e) => { const next = [...(draftCategory.subcategories ?? [])]; next[idx] = { ...next[idx], label: e.target.value, key: normalizeSlug(e.target.value) }; setDraftCategory({ ...draftCategory, subcategories: next }); }} className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/20" placeholder="Nazwa" />
                        <input value={sub.key} onChange={(e) => { const next = [...(draftCategory.subcategories ?? [])]; next[idx] = { ...next[idx], key: normalizeSlug(e.target.value) }; setDraftCategory({ ...draftCategory, subcategories: next }); }} className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/20" placeholder="Klucz" />
                        <input value={sub.description ?? ""} onChange={(e) => { const next = [...(draftCategory.subcategories ?? [])]; next[idx] = { ...next[idx], description: e.target.value }; setDraftCategory({ ...draftCategory, subcategories: next }); }} className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/20" placeholder="Opis" />
                        <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 cursor-pointer">
                          <input type="checkbox" checked={sub.isActive !== false} onChange={(e) => { const next = [...(draftCategory.subcategories ?? [])]; next[idx] = { ...next[idx], isActive: e.target.checked }; setDraftCategory({ ...draftCategory, subcategories: next }); }} />
                          Aktywna
                        </label>
                        <button type="button" onClick={() => setDraftCategory({ ...draftCategory, subcategories: (draftCategory.subcategories ?? []).filter((_, i) => i !== idx) })} className="flex items-center justify-center rounded-lg bg-red-50 px-2.5 py-2 text-red-600 hover:bg-red-100">
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Sport: Teams tab */}
            {activeSubTab === "teams" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-bold text-slate-900">Baza drużyn</h4>
                    <p className="text-sm text-slate-500">Drużyny dostępne w edytorze artykułów sportowych.</p>
                  </div>
                  <span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-bold text-blue-700">{teams?.length ?? 0} drużyn</span>
                </div>
                <div className="grid gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 md:grid-cols-2">
                  <FieldInput label="Nazwa drużyny" value={teamDraft.name} onChange={(v) => setTeamDraft((c) => ({ ...c, name: v, slug: normalizeSlug(v) }))} placeholder="np. Zawisza Bydgoszcz" />
                  <FieldInput label="Skrót" value={teamDraft.shortName} onChange={(v) => setTeamDraft((c) => ({ ...c, shortName: v }))} placeholder="np. ZAW" />
                  <FieldInput label="Slug" value={teamDraft.slug} onChange={(v) => setTeamDraft((c) => ({ ...c, slug: normalizeSlug(v) }))} />
                  <label className="space-y-1.5 text-sm font-semibold text-slate-700">
                    <span>Dyscyplina</span>
                    <select value={teamDraft.sportType} onChange={(e) => setTeamDraft((c) => ({ ...c, sportType: e.target.value as SportTeamForm["sportType"] }))} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20">
                      <option value="pilka_nozna">Piłka nożna</option>
                      <option value="siatkowka">Siatkówka</option>
                      <option value="zuzel">Żużel</option>
                      <option value="inne">Inne</option>
                    </select>
                  </label>
                  <FieldInput label="Liga" value={teamDraft.league} onChange={(v) => setTeamDraft((c) => ({ ...c, league: v }))} placeholder="np. I liga" />
                  <FieldInput label="Miasto" value={teamDraft.city} onChange={(v) => setTeamDraft((c) => ({ ...c, city: v }))} />
                  <FieldInput label="Stadion / obiekt" value={teamDraft.stadium} onChange={(v) => setTeamDraft((c) => ({ ...c, stadium: v }))} />
                  <FieldInput label="Strona WWW" value={teamDraft.website} onChange={(v) => setTeamDraft((c) => ({ ...c, website: v }))} />
                  <div className="md:col-span-2 flex items-center justify-between">
                    <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 cursor-pointer">
                      <input type="checkbox" checked={teamDraft.isActive} onChange={(e) => setTeamDraft((c) => ({ ...c, isActive: e.target.checked }))} />
                      Aktywna
                    </label>
                    <button type="button" onClick={handleSaveTeam} className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-bold text-white">
                      <Check className="h-4 w-4" />
                      {teamDraft.id ? "Aktualizuj drużynę" : "Dodaj drużynę"}
                    </button>
                  </div>
                </div>
                <div className="space-y-2">
                  {(teams ?? []).length === 0 && <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-6 text-sm text-slate-400 text-center">Brak drużyn. Dodaj pierwszą drużynę powyżej.</p>}
                  {(teams ?? []).map((team: any) => (
                    <div key={team._id} className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                      <div>
                        <p className="font-semibold text-slate-900">{team.name} {team.shortName ? <span className="text-slate-400">({team.shortName})</span> : null}</p>
                        <p className="text-xs text-slate-500">{team.sportType.replace("_", " ")} {team.league ? `• ${team.league}` : ""} {team.city ? `• ${team.city}` : ""}</p>
                      </div>
                      <div className="flex gap-2">
                        <button type="button" onClick={() => setTeamDraft({ id: team._id, name: team.name, shortName: team.shortName ?? "", slug: team.slug, sportType: team.sportType, league: team.league ?? "", city: team.city ?? "", stadium: team.stadium ?? "", website: team.website ?? "", isActive: team.isActive !== false })} className="rounded-lg bg-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-300">
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button type="button" onClick={() => void removeTeam({ id: team._id }).then(() => toast.success("Drużyna usunięta")).catch(() => toast.error("Błąd"))} className="rounded-lg bg-red-50 px-3 py-1.5 text-xs font-bold text-red-700 hover:bg-red-100">
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Sport: Players tab */}
            {activeSubTab === "players" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-bold text-slate-900">Baza zawodników</h4>
                    <p className="text-sm text-slate-500">Zawodnicy dostępni w składach i relacjach meczowych.</p>
                  </div>
                  <span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-bold text-blue-700">{players?.length ?? 0} zawodników</span>
                </div>
                <div className="grid gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 md:grid-cols-2">
                  <FieldInput label="Imię i nazwisko" value={playerDraft.fullName} onChange={(v) => setPlayerDraft((c) => ({ ...c, fullName: v, slug: normalizeSlug(v) }))} />
                  <FieldInput label="Slug" value={playerDraft.slug} onChange={(v) => setPlayerDraft((c) => ({ ...c, slug: normalizeSlug(v) }))} />
                  <label className="space-y-1.5 text-sm font-semibold text-slate-700">
                    <span>Drużyna</span>
                    <select value={playerDraft.teamId ?? ""} onChange={(e) => { const t = teams?.find((x: any) => x._id === e.target.value); setPlayerDraft((c) => ({ ...c, teamId: t?._id, teamName: t?.name ?? "", sportType: t?.sportType ?? c.sportType })); }} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20">
                      <option value="">Bez przypisania</option>
                      {(teams ?? []).map((t: any) => <option key={t._id} value={t._id}>{t.name}</option>)}
                    </select>
                  </label>
                  <label className="space-y-1.5 text-sm font-semibold text-slate-700">
                    <span>Dyscyplina</span>
                    <select value={playerDraft.sportType} onChange={(e) => setPlayerDraft((c) => ({ ...c, sportType: e.target.value as SportPlayerForm["sportType"] }))} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20">
                      <option value="pilka_nozna">Piłka nożna</option>
                      <option value="siatkowka">Siatkówka</option>
                      <option value="zuzel">Żużel</option>
                      <option value="inne">Inne</option>
                    </select>
                  </label>
                  <FieldInput label="Numer" value={playerDraft.number} onChange={(v) => setPlayerDraft((c) => ({ ...c, number: v }))} placeholder="np. 9" />
                  <FieldInput label="Pozycja" value={playerDraft.position} onChange={(v) => setPlayerDraft((c) => ({ ...c, position: v }))} placeholder="np. Napastnik" />
                  <FieldInput label="URL zdjęcia" value={playerDraft.photo} onChange={(v) => setPlayerDraft((c) => ({ ...c, photo: v }))} className="md:col-span-2" />
                  <FieldTextarea label="Bio" value={playerDraft.bio} onChange={(v) => setPlayerDraft((c) => ({ ...c, bio: v }))} placeholder="Krótki opis zawodnika" className="md:col-span-2" />
                  <div className="md:col-span-2 flex items-center justify-between">
                    <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 cursor-pointer">
                      <input type="checkbox" checked={playerDraft.isActive} onChange={(e) => setPlayerDraft((c) => ({ ...c, isActive: e.target.checked }))} />
                      Aktywny
                    </label>
                    <button type="button" onClick={handleSavePlayer} className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-4 py-2 text-sm font-bold text-white">
                      <Check className="h-4 w-4" />
                      {playerDraft.id ? "Aktualizuj zawodnika" : "Dodaj zawodnika"}
                    </button>
                  </div>
                </div>
                <div className="space-y-2">
                  {(players ?? []).length === 0 && <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-6 text-sm text-slate-400 text-center">Brak zawodników.</p>}
                  {(players ?? []).map((player: any) => (
                    <div key={player._id} className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                      <div className="flex items-center gap-3">
                        {player.photo && <img src={player.photo} alt={player.fullName} className="h-9 w-9 rounded-full object-cover" />}
                        <div>
                          <p className="font-semibold text-slate-900">{player.fullName} {player.number ? <span className="text-slate-400">#{player.number}</span> : null}</p>
                          <p className="text-xs text-slate-500">{player.teamName || "Bez drużyny"} {player.position ? `• ${player.position}` : ""}</p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button type="button" onClick={() => setPlayerDraft({ id: player._id, fullName: player.fullName, slug: player.slug, teamId: player.teamId, teamName: player.teamName ?? "", sportType: player.sportType, number: player.number ?? "", position: player.position ?? "", photo: player.photo ?? "", bio: player.bio ?? "", isActive: player.isActive !== false })} className="rounded-lg bg-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-300">
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button type="button" onClick={() => void removePlayer({ id: player._id }).then(() => toast.success("Zawodnik usunięty")).catch(() => toast.error("Błąd"))} className="rounded-lg bg-red-50 px-3 py-1.5 text-xs font-bold text-red-700 hover:bg-red-100">
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Politics: Politicians tab */}
            {activeSubTab === "politicians" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-bold text-slate-900">Baza polityków</h4>
                    <p className="text-sm text-slate-500">Politycy dostępni do przypinania w artykułach politycznych.</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-sm font-bold text-slate-700">{politicians?.length ?? 0} polityków</span>
                    {(politicians?.length ?? 0) === 0 && (
                      <button type="button" onClick={() => void seedPoliticians({}).then(() => toast.success("Politycy dodani")).catch(() => toast.error("Błąd"))} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-100">
                        Seed polityków
                      </button>
                    )}
                  </div>
                </div>
                <div className="grid gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 md:grid-cols-2">
                  <FieldInput label="Imię i nazwisko" value={politicianDraft.fullName} onChange={(v) => setPoliticianDraft((c) => ({ ...c, fullName: v, slug: normalizeSlug(v) }))} />
                  <FieldInput label="Slug" value={politicianDraft.slug} onChange={(v) => setPoliticianDraft((c) => ({ ...c, slug: normalizeSlug(v) }))} />
                  <FieldInput label="Ugrupowanie" value={politicianDraft.party} onChange={(v) => setPoliticianDraft((c) => ({ ...c, party: v }))} placeholder="np. Koalicja Obywatelska" />
                  <FieldInput label="Funkcja / stanowisko" value={politicianDraft.position} onChange={(v) => setPoliticianDraft((c) => ({ ...c, position: v }))} placeholder="np. Prezydent Bydgoszczy" />
                  <FieldInput label="URL zdjęcia" value={politicianDraft.photo} onChange={(v) => setPoliticianDraft((c) => ({ ...c, photo: v }))} />
                  <FieldInput label="Strona WWW" value={politicianDraft.websiteUrl} onChange={(v) => setPoliticianDraft((c) => ({ ...c, websiteUrl: v }))} />
                  <FieldInput label="Facebook URL" value={politicianDraft.facebookUrl} onChange={(v) => setPoliticianDraft((c) => ({ ...c, facebookUrl: v }))} />
                  <FieldInput label="Twitter / X URL" value={politicianDraft.twitterUrl} onChange={(v) => setPoliticianDraft((c) => ({ ...c, twitterUrl: v }))} />
                  <FieldTextarea label="Bio" value={politicianDraft.bio} onChange={(v) => setPoliticianDraft((c) => ({ ...c, bio: v }))} placeholder="Krótki opis polityka" className="md:col-span-2" />
                  <div className="md:col-span-2 flex items-center justify-between">
                    <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 cursor-pointer">
                      <input type="checkbox" checked={politicianDraft.isActive} onChange={(e) => setPoliticianDraft((c) => ({ ...c, isActive: e.target.checked }))} />
                      Aktywny
                    </label>
                    <button type="button" onClick={handleSavePolitician} className="inline-flex items-center gap-2 rounded-xl bg-slate-800 px-4 py-2 text-sm font-bold text-white">
                      <Check className="h-4 w-4" />
                      {politicianDraft.id ? "Aktualizuj polityka" : "Dodaj polityka"}
                    </button>
                  </div>
                </div>
                <div className="space-y-2">
                  {(politicians ?? []).length === 0 && <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-6 text-sm text-slate-400 text-center">Brak polityków. Dodaj pierwszego polityka powyżej lub użyj przycisku Seed.</p>}
                  {(politicians ?? []).map((pol: any) => (
                    <div key={pol._id} className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                      <div className="flex items-center gap-3">
                        {pol.photo && <img src={pol.photo} alt={pol.fullName} className="h-9 w-9 rounded-full object-cover" />}
                        <div>
                          <p className="font-semibold text-slate-900">{pol.fullName}</p>
                          <p className="text-xs text-slate-500">{pol.party ?? "Brak ugrupowania"} {pol.position ? `• ${pol.position}` : ""}</p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button type="button" onClick={() => setPoliticianDraft({ id: pol._id, fullName: pol.fullName, slug: pol.slug, party: pol.party ?? "", position: pol.position ?? "", photo: pol.photo ?? "", websiteUrl: pol.websiteUrl ?? "", facebookUrl: pol.facebookUrl ?? "", twitterUrl: pol.twitterUrl ?? "", bio: pol.bio ?? "", isActive: pol.isActive !== false })} className="rounded-lg bg-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-300">
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button type="button" onClick={() => void removePolitician({ id: pol._id }).then(() => toast.success("Polityk usunięty")).catch(() => toast.error("Błąd"))} className="rounded-lg bg-red-50 px-3 py-1.5 text-xs font-bold text-red-700 hover:bg-red-100">
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Investments tab */}
            {activeSubTab === "investments" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-bold text-slate-900">Baza inwestycji</h4>
                    <p className="text-sm text-slate-500">Projekty inwestycyjne miasta Bydgoszczy.</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-amber-50 px-3 py-1 text-sm font-bold text-amber-700">{investments?.length ?? 0} projektów</span>
                    {(investments?.length ?? 0) === 0 && (
                      <button type="button" onClick={() => void seedInvestments({}).then(() => toast.success("Inwestycje dodane")).catch(() => toast.error("Błąd"))} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-100">
                        Seed inwestycji
                      </button>
                    )}
                  </div>
                </div>
                <div className="grid gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 md:grid-cols-2">
                  <FieldInput label="Nazwa projektu" value={investmentDraft.projectName} onChange={(v) => setInvestmentDraft((c) => ({ ...c, projectName: v, slug: normalizeSlug(v) }))} placeholder="np. Przebudowa ul. Fordońskiej" />
                  <FieldInput label="Slug" value={investmentDraft.slug} onChange={(v) => setInvestmentDraft((c) => ({ ...c, slug: normalizeSlug(v) }))} />
                  <label className="space-y-1.5 text-sm font-semibold text-slate-700">
                    <span>Status</span>
                    <select value={investmentDraft.projectStatus} onChange={(e) => setInvestmentDraft((c) => ({ ...c, projectStatus: e.target.value as InvestmentForm["projectStatus"] }))} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20">
                      <option value="planowana">Planowana</option>
                      <option value="w_trakcie">W trakcie</option>
                      <option value="zakonczona">Zakończona</option>
                      <option value="wstrzymana">Wstrzymana</option>
                    </select>
                  </label>
                  <FieldInput label="Lokalizacja" value={investmentDraft.location} onChange={(v) => setInvestmentDraft((c) => ({ ...c, location: v }))} placeholder="np. ul. Fordońska, Bydgoszcz" />
                  <FieldInput label="Data rozpoczęcia" value={investmentDraft.startDate} onChange={(v) => setInvestmentDraft((c) => ({ ...c, startDate: v }))} placeholder="RRRR-MM-DD" />
                  <FieldInput label="Data zakończenia" value={investmentDraft.endDate} onChange={(v) => setInvestmentDraft((c) => ({ ...c, endDate: v }))} placeholder="RRRR-MM-DD" />
                  <FieldInput label="Budżet" value={investmentDraft.budget} onChange={(v) => setInvestmentDraft((c) => ({ ...c, budget: v }))} placeholder="np. 45 mln zł" />
                  <FieldInput label="Wykonawca" value={investmentDraft.contractor} onChange={(v) => setInvestmentDraft((c) => ({ ...c, contractor: v }))} placeholder="np. Budimex S.A." />
                  <FieldInput label="Inwestor" value={investmentDraft.investor} onChange={(v) => setInvestmentDraft((c) => ({ ...c, investor: v }))} />
                  <label className="space-y-1.5 text-sm font-semibold text-slate-700">
                    <span>Postęp (%)</span>
                    <div className="flex items-center gap-3">
                      <input type="range" min={0} max={100} value={investmentDraft.progressPercent} onChange={(e) => setInvestmentDraft((c) => ({ ...c, progressPercent: Number(e.target.value) }))} className="flex-1" />
                      <span className="w-12 text-center font-bold text-slate-900">{investmentDraft.progressPercent}%</span>
                    </div>
                  </label>
                  <FieldInput label="URL zdjęcia głównego" value={investmentDraft.mainImageUrl} onChange={(v) => setInvestmentDraft((c) => ({ ...c, mainImageUrl: v }))} />
                  <FieldTextarea label="Opis" value={investmentDraft.description} onChange={(v) => setInvestmentDraft((c) => ({ ...c, description: v }))} placeholder="Opis projektu inwestycyjnego" className="md:col-span-2" />
                  <div className="md:col-span-2 flex items-center justify-between">
                    <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 cursor-pointer">
                      <input type="checkbox" checked={investmentDraft.isActive} onChange={(e) => setInvestmentDraft((c) => ({ ...c, isActive: e.target.checked }))} />
                      Aktywna
                    </label>
                    <button type="button" onClick={handleSaveInvestment} className="inline-flex items-center gap-2 rounded-xl bg-amber-600 px-4 py-2 text-sm font-bold text-white">
                      <Check className="h-4 w-4" />
                      {investmentDraft.id ? "Aktualizuj inwestycję" : "Dodaj inwestycję"}
                    </button>
                  </div>
                </div>
                <div className="space-y-2">
                  {(investments ?? []).length === 0 && <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-6 text-sm text-slate-400 text-center">Brak inwestycji. Dodaj pierwszą lub użyj przycisku Seed.</p>}
                  {(investments ?? []).map((inv: any) => (
                    <div key={inv._id} className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <p className="font-semibold text-slate-900 truncate">{inv.projectName}</p>
                          <StatusBadge status={inv.projectStatus} />
                        </div>
                        <p className="text-xs text-slate-500 truncate">{inv.location ?? ""} {inv.budget ? `• ${inv.budget}` : ""} {inv.progressPercent != null ? `• ${inv.progressPercent}%` : ""}</p>
                      </div>
                      <div className="flex gap-2 ml-3">
                        <button type="button" onClick={() => setInvestmentDraft({ id: inv._id, projectName: inv.projectName, slug: inv.slug, description: inv.description ?? "", projectStatus: inv.projectStatus, location: inv.location ?? "", startDate: inv.startDate ?? "", endDate: inv.endDate ?? "", budget: inv.budget ?? "", contractor: inv.contractor ?? "", investor: inv.investor ?? "", progressPercent: inv.progressPercent ?? 0, mainImageUrl: inv.mainImageUrl ?? "", isActive: inv.isActive !== false })} className="rounded-lg bg-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-300">
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button type="button" onClick={() => void removeInvestment({ id: inv._id }).then(() => toast.success("Inwestycja usunięta")).catch(() => toast.error("Błąd"))} className="rounded-lg bg-red-50 px-3 py-1.5 text-xs font-bold text-red-700 hover:bg-red-100">
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Entities / Dictionaries tab */}
            {activeSubTab === "entities" && advancedEntitySections.length > 0 && (
              <div className="space-y-6">
                <div>
                  <h4 className="font-bold text-slate-900">Słowniki i encje</h4>
                  <p className="text-sm text-slate-500">Dane pomocnicze dostępne w edytorze artykułów tej kategorii.</p>
                </div>
                {advancedEntitySections.map((section) => {
                  const items = (categoryEntities ?? []).filter((e) => e.entityType === section.type);
                  const draft = entityDrafts[section.type] ?? createEntityDraft(section.type);
                  const parentOptions = (categoryEntities ?? []).filter((e) => e.entityType !== section.type);
                  return (
                    <div key={section.type} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                      <div className="mb-3">
                        <div className="flex items-center justify-between">
                          <h5 className="font-bold text-slate-900">{section.label}</h5>
                          <span className="rounded-full bg-white border border-slate-200 px-2.5 py-0.5 text-xs font-bold text-slate-600">{items.length}</span>
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">{section.description}</p>
                      </div>
                      <div className="grid gap-3 rounded-xl border border-slate-200 bg-white p-3 md:grid-cols-2">
                        <FieldInput label="Nazwa" value={draft.name} onChange={(v) => updateEntityDraft(section.type, { entityType: section.type, name: v, slug: normalizeSlug(v) })} />
                        <FieldInput label="Slug" value={draft.slug} onChange={(v) => updateEntityDraft(section.type, { entityType: section.type, slug: normalizeSlug(v) })} />
                        <FieldInput label="Ikona" value={draft.icon} onChange={(v) => updateEntityDraft(section.type, { entityType: section.type, icon: v })} placeholder="Lucide icon name" />
                        <label className="space-y-1.5 text-sm font-semibold text-slate-700">
                          <span>Kolor</span>
                          <div className="flex items-center gap-2">
                            <input type="color" value={draft.color || "#0f172a"} onChange={(e) => updateEntityDraft(section.type, { entityType: section.type, color: e.target.value })} className="h-10 w-12 rounded-lg border border-slate-200 cursor-pointer" />
                            <input value={draft.color} onChange={(e) => updateEntityDraft(section.type, { entityType: section.type, color: e.target.value })} className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/20" />
                          </div>
                        </label>
                        <FieldInput label="External ref / kod" value={draft.externalRef} onChange={(v) => updateEntityDraft(section.type, { entityType: section.type, externalRef: v })} />
                        <FieldInput label="Kolejność" value={String(draft.order)} onChange={(v) => updateEntityDraft(section.type, { entityType: section.type, order: Number(v) || 0 })} />
                        {section.supportsParent && (
                          <label className="space-y-1.5 text-sm font-semibold text-slate-700 md:col-span-2">
                            <span>Powiązanie nadrzędne</span>
                            <select value={draft.parentId ?? ""} onChange={(e) => updateEntityDraft(section.type, { entityType: section.type, parentId: (e.target.value || undefined) as Id<"category_entities"> | undefined })} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20">
                              <option value="">Bez powiązania</option>
                              {parentOptions.map((e) => <option key={e._id} value={e._id}>{e.name} ({e.entityType})</option>)}
                            </select>
                          </label>
                        )}
                        <FieldTextarea label="Opis" value={draft.description} onChange={(v) => updateEntityDraft(section.type, { entityType: section.type, description: v })} className="md:col-span-2" />
                        <div className="md:col-span-2 flex items-center justify-between">
                          <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 cursor-pointer">
                            <input type="checkbox" checked={draft.isActive} onChange={(e) => updateEntityDraft(section.type, { entityType: section.type, isActive: e.target.checked })} />
                            Aktywna
                          </label>
                          <button type="button" onClick={() => void handleSaveEntity(section.type)} className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-sm font-bold text-white">
                            <Check className="h-4 w-4" />
                            Zapisz encję
                          </button>
                        </div>
                      </div>
                      <div className="mt-3 space-y-2">
                        {items.length === 0 && <p className="rounded-xl border border-dashed border-slate-200 bg-white px-4 py-4 text-sm text-slate-400 text-center">Brak wpisów w sekcji {section.label.toLowerCase()}.</p>}
                        {items.map((entity) => (
                          <div key={entity._id} className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3">
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                {entity.color && <span className="h-2.5 w-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: entity.color }} />}
                                <p className="font-semibold text-slate-900">{entity.name}</p>
                              </div>
                              <p className="truncate text-xs text-slate-500">{entity.slug}{entity.externalRef ? ` • ${entity.externalRef}` : ""}</p>
                            </div>
                            <div className="flex gap-2">
                              <button type="button" onClick={() => handleEditEntity(entity)} className="rounded-lg bg-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-300">
                                <Pencil className="h-3.5 w-3.5" />
                              </button>
                              <button type="button" onClick={() => void removeCategoryEntity({ id: entity._id }).then(() => toast.success("Encja usunięta")).catch(() => toast.error("Błąd"))} className="rounded-lg bg-red-50 px-3 py-1.5 text-xs font-bold text-red-700 hover:bg-red-100">
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}