import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery } from "convex/react";
import {
  AlertCircle, BarChart3, Building2, Check, ChevronDown, ChevronRight, ChevronUp, Globe, Layers,
  Pencil, Plus, Save, Settings2, Shield, Tag, Trash2, Trophy, Users, Archive, Eye, EyeOff,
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
    { type: "investment_contractor", label: "Wykonawcy", description: "Firmy i wykonawcy inwestycji." },
    { type: "investment_location", label: "Lokalizacje", description: "Adresy i obszary inwestycji." },
    { type: "investment_type", label: "Typy inwestycji", description: "Typy i segmenty inwestycyjne." },
    { type: "investment_status", label: "Statusy", description: "Statusy realizacji inwestycji." },
    { type: "investment_phase", label: "Etapy", description: "Etapy i fazy realizacji inwestycji." },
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

const ADVANCED_KEYS = new Set(["sport", "polityka", "inwestycje", "nasze_dzialania"]);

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
    <label className={`space-y-1.5 text-sm font-semibold text-slate-700 dark:text-slate-300 ${className}`}>
      <span>{label}</span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20 text-slate-900 dark:text-slate-100"
      />
    </label>
  );
}

function FieldTextarea({ label, value, onChange, placeholder, className = "" }: {
  label: string; value: string; onChange: (v: string) => void;
  placeholder?: string; className?: string;
}) {
  return (
    <label className={`space-y-1.5 text-sm font-semibold text-slate-700 dark:text-slate-300 ${className}`}>
      <span>{label}</span>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full min-h-[96px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20 text-slate-900 dark:text-slate-100"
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
  const [showNewCategoryForm, setShowNewCategoryForm] = useState(false);
  const [newCategoryDraft, setNewCategoryDraft] = useState<Partial<CategoryItem>>({ label: "", key: "", type: "basic", isActive: true, order: 99 });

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
  const seedSportTeams = useMutation(api.sportTeams.seedSportTeams);
  const seedSportPlayers = useMutation(api.sportPlayers.seedSportPlayers);
  const seedInvestments = useMutation(api.investments.seedInvestments);
  const seedPoliticians = useMutation(api.politicians.seedPoliticians);
  const seedCategoryEntities = useMutation(api.categoryEntities.seedCategoryEntities);
  const saveCategoryEntity = useMutation(api.categoryEntities.save);
  const removeCategoryEntity = useMutation(api.categoryEntities.remove);

  // Auto-seed all reference data on first mount
  useEffect(() => {
    void seedSportTeams({}).catch(() => {});
    void seedSportPlayers({}).catch(() => {});
    void seedPoliticians({}).catch(() => {});
    void seedInvestments({}).catch(() => {});
    void seedCategoryEntities({}).catch(() => {});
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const resolvedCategories = useMemo(() => {
    if (categories && categories.length > 0) return categories;
    return ADMIN_CATEGORY_DEFINITIONS.map((cat, i) => ({
      key: cat.value, label: cat.label, description: cat.description,
      color: cat.color, icon: "", type: cat.type, routeSlug: cat.routeSlug,
      subcategories: cat.subcategories, order: i + 1, isActive: true, isDefault: true,
    }));
  }, [categories]);

  const standardCategories = useMemo(() => resolvedCategories.filter(c => !ADVANCED_KEYS.has(c.key)), [resolvedCategories]);
  const advancedCategories = useMemo(() => resolvedCategories.filter(c => ADVANCED_KEYS.has(c.key)), [resolvedCategories]);

  useEffect(() => {
    if (!resolvedCategories.length) return;
    const current = resolvedCategories.find((c) => c.key === activeCategoryKey);
    const next = current ?? resolvedCategories[0];
    setActiveCategoryKey(next.key);
    setDraftCategory({ ...next, subcategories: next.subcategories ? [...next.subcategories] : [] });
  }, [activeCategoryKey, resolvedCategories]);

  // Auto-seed all reference data on first mount
  useEffect(() => {
    void seedSportTeams({}).catch(() => {});
    void seedSportPlayers({}).catch(() => {});
    void seedPoliticians({}).catch(() => {});
    void seedInvestments({}).catch(() => {});
    void seedCategoryEntities({}).catch(() => {});
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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

  const handleToggleActive = async (cat: CategoryItem) => {
    try {
      await saveCategory({
        id: cat._id,
        key: cat.key,
        label: cat.label,
        description: cat.description,
        color: cat.color,
        icon: cat.icon,
        type: cat.type,
        routeSlug: cat.routeSlug,
        subcategories: cat.subcategories,
        order: cat.order,
        isActive: !cat.isActive,
        isDefault: cat.isDefault,
      });
      toast.success(cat.isActive ? "Kategoria ukryta" : "Kategoria aktywowana");
    } catch { toast.error("Nie udało się zmienić statusu kategorii"); }
  };

  const handleMoveOrder = async (cat: CategoryItem, direction: "up" | "down") => {
    const sorted = [...resolvedCategories].sort((a, b) => a.order - b.order) as CategoryItem[];
    const idx = sorted.findIndex(c => c.key === cat.key);
    const swapIdx = direction === "up" ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= sorted.length) return;
    const swapCat = sorted[swapIdx];
    // Block reorder for fallback categories without a DB id
    if (!cat._id || !swapCat._id) {
      toast.error("Nie można zmienić kolejności kategorii systemowych bez zapisu w bazie. Najpierw zapisz ustawienia kategorii.");
      return;
    }
    try {
      await Promise.all([
        saveCategory({ id: cat._id, key: cat.key, label: cat.label, description: cat.description, color: cat.color, icon: cat.icon, type: cat.type, routeSlug: cat.routeSlug, subcategories: cat.subcategories, order: swapCat.order, isActive: cat.isActive, isDefault: cat.isDefault }),
        saveCategory({ id: swapCat._id, key: swapCat.key, label: swapCat.label, description: swapCat.description, color: swapCat.color, icon: swapCat.icon, type: swapCat.type, routeSlug: swapCat.routeSlug, subcategories: swapCat.subcategories, order: cat.order, isActive: swapCat.isActive, isDefault: swapCat.isDefault }),
      ]);
      toast.success("Kolejność zmieniona");
    } catch { toast.error("Nie udało się zmienić kolejności"); }
  };

  const handleDeleteCategory = async () => {
    if (!draftCategory?._id) return;
    if (draftCategory.isDefault) { toast.error("Systemowej kategorii nie można usunąć"); return; }
    try {
      await deleteCategory({ id: draftCategory._id });
      toast.success("Kategoria usunięta");
    } catch { toast.error("Nie udało się usunąć kategorii"); }
  };

  const handleAddNewCategory = async () => {
    if (!newCategoryDraft.label?.trim() || !newCategoryDraft.key?.trim()) {
      toast.error("Klucz i nazwa są wymagane"); return;
    }
    try {
      await saveCategory({
        key: newCategoryDraft.key!.trim(),
        label: newCategoryDraft.label!.trim(),
        description: newCategoryDraft.description?.trim() || undefined,
        color: newCategoryDraft.color || "#3b82f6",
        type: newCategoryDraft.type ?? "basic",
        order: newCategoryDraft.order ?? 99,
        isActive: true,
        isDefault: false,
      });
      setShowNewCategoryForm(false);
      setNewCategoryDraft({ label: "", key: "", type: "basic", isActive: true, order: 99 });
      toast.success("Kategoria dodana");
    } catch { toast.error("Nie udało się dodać kategorii"); }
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

  const handleSaveEntity = async (entityType: string) => {
    const draft = entityDrafts[entityType] ?? createEntityDraft(entityType);
    if (!draft.name.trim()) { toast.error("Nazwa encji jest wymagana"); return; }
    try {
      await saveCategoryEntity({
        id: draft.id,
        categoryKey: activeCategoryKey,
        entityType: draft.entityType || entityType,
        name: draft.name.trim(),
        slug: normalizeSlug(draft.slug || draft.name),
        description: draft.description.trim() || undefined,
        color: draft.color || undefined,
        icon: draft.icon.trim() || undefined,
        parentId: draft.parentId,
        externalRef: draft.externalRef.trim() || undefined,
        metadata: draft.metadata.trim() || undefined,
        isActive: draft.isActive,
        order: draft.order,
      });
      setEntityDrafts((prev) => ({ ...prev, [entityType]: createEntityDraft(entityType) }));
      toast.success("Encja zapisana");
    } catch { toast.error("Nie udało się zapisać encji"); }
  };

  const handleEditEntity = (entity: CategoryEntityItem) => {
    setEntityDrafts((prev) => ({
      ...prev,
      [entity.entityType]: {
        id: entity._id,
        entityType: entity.entityType,
        name: entity.name,
        slug: entity.slug,
        description: entity.description ?? "",
        color: entity.color ?? "#0f172a",
        icon: entity.icon ?? "",
        parentId: entity.parentId,
        externalRef: entity.externalRef ?? "",
        metadata: entity.metadata ?? "",
        isActive: entity.isActive !== false,
        order: entity.order ?? 0,
      },
    }));
  };

  const updateEntityDraft = (entityType: string, patch: Partial<CategoryEntityForm>) => {
    setEntityDrafts((prev) => ({
      ...prev,
      [entityType]: { ...(prev[entityType] ?? createEntityDraft(entityType)), ...patch },
    }));
  };

  const activeCategory = resolvedCategories.find((c) => c.key === activeCategoryKey);
  const isAdvanced = ADVANCED_KEYS.has(activeCategoryKey);
  const tabs = isAdvanced ? (ADVANCED_TABS[activeCategoryKey] ?? [{ key: "settings", label: "Ustawienia", icon: <Settings2 className="h-4 w-4" /> }]) : [];
  const entitySections = ENTITY_SECTION_CONFIG[activeCategoryKey] ?? [];

  // ── Render ───────────────────────────────────────────────────────────────────

  const renderCategoryList = (cats: CategoryItem[], groupLabel: string, groupColor: string) => (
    <div className="mb-4">
      <div className="px-3 py-1.5 mb-1">
        <span className="text-[10px] font-black uppercase tracking-widest" style={{ color: groupColor }}>{groupLabel}</span>
      </div>
      {cats.sort((a, b) => a.order - b.order).map((cat) => {
        const isActive = cat.key === activeCategoryKey;
        return (
          <div key={cat.key} className={`group flex items-center gap-2 rounded-xl px-3 py-2 cursor-pointer transition-all ${isActive ? "bg-primary/8 border border-primary/20" : "hover:bg-slate-50 dark:hover:bg-slate-800/50"}`}>
            <button
              type="button"
              className="flex-1 flex items-center gap-2.5 min-w-0 text-left"
              onClick={() => setActiveCategoryKey(cat.key)}
            >
              <span className="h-2.5 w-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: cat.color ?? "#94a3b8" }} />
              <span className={`flex-1 truncate text-sm font-semibold ${isActive ? "text-primary" : "text-slate-700 dark:text-slate-300"}`}>{cat.label}</span>
              {!cat.isActive && <EyeOff className="h-3 w-3 text-slate-400 flex-shrink-0" />}
            </button>
            <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
              <button type="button" onClick={() => handleMoveOrder(cat, "up")} className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-700" title="Przesuń wyżej">
                <ChevronUp className="h-3 w-3 text-slate-500" />
              </button>
              <button type="button" onClick={() => handleMoveOrder(cat, "down")} className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-700" title="Przesuń niżej">
                <ChevronDown className="h-3 w-3 text-slate-500" />
              </button>
              <button type="button" onClick={() => handleToggleActive(cat)} className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-700" title={cat.isActive ? "Ukryj" : "Aktywuj"}>
                {cat.isActive ? <Eye className="h-3 w-3 text-slate-500" /> : <EyeOff className="h-3 w-3 text-amber-500" />}
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );

  return (
    <div className="flex gap-6 min-h-[600px]">
      {/* ── Left sidebar: category list ── */}
      <div className="w-64 flex-shrink-0 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 p-3 flex flex-col">
        <div className="flex items-center justify-between mb-3 px-1">
          <span className="text-xs font-black uppercase tracking-widest text-slate-500">Kategorie</span>
          <button
            type="button"
            onClick={() => setShowNewCategoryForm(true)}
            className="flex items-center gap-1 rounded-lg bg-primary/10 px-2 py-1 text-xs font-bold text-primary hover:bg-primary/20 transition-colors"
          >
            <Plus className="h-3 w-3" />
            Nowa
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          {renderCategoryList(standardCategories, "Standardowe", "#64748b")}
          {renderCategoryList(advancedCategories, "Rozszerzone", "#2563eb")}
        </div>

        <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-700">
          <button
            type="button"
            onClick={() => void seedDefaultCategories().then(() => toast.success("Kategorie domyślne załadowane")).catch(() => toast.error("Błąd"))}
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
          >
            Załaduj domyślne
          </button>
        </div>
      </div>

      {/* ── Right panel ── */}
      <div className="flex-1 min-w-0">
        {/* New category form */}
        {showNewCategoryForm && (
          <div className="mb-6 rounded-2xl border border-primary/20 bg-primary/5 p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-black text-slate-900 dark:text-slate-100">Nowa kategoria</h3>
              <button type="button" onClick={() => setShowNewCategoryForm(false)} className="text-xs text-slate-500 hover:text-slate-700">Anuluj</button>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              <FieldInput label="Nazwa" value={newCategoryDraft.label ?? ""} onChange={(v) => setNewCategoryDraft(p => ({ ...p, label: v, key: p.key || normalizeSlug(v) }))} placeholder="np. Kultura" />
              <FieldInput label="Klucz (slug)" value={newCategoryDraft.key ?? ""} onChange={(v) => setNewCategoryDraft(p => ({ ...p, key: normalizeSlug(v) }))} placeholder="np. kultura" />
              <FieldInput label="Opis" value={newCategoryDraft.description ?? ""} onChange={(v) => setNewCategoryDraft(p => ({ ...p, description: v }))} placeholder="Krótki opis kategorii" className="md:col-span-2" />
              <label className="space-y-1.5 text-sm font-semibold text-slate-700 dark:text-slate-300">
                <span>Typ</span>
                <select value={newCategoryDraft.type ?? "basic"} onChange={(e) => setNewCategoryDraft(p => ({ ...p, type: e.target.value as "basic" | "advanced" }))} className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm outline-none">
                  <option value="basic">Standardowa</option>
                  <option value="advanced">Rozszerzona</option>
                </select>
              </label>
              <label className="space-y-1.5 text-sm font-semibold text-slate-700 dark:text-slate-300">
                <span>Kolor</span>
                <div className="flex items-center gap-2">
                  <input type="color" value={newCategoryDraft.color ?? "#3b82f6"} onChange={(e) => setNewCategoryDraft(p => ({ ...p, color: e.target.value }))} className="h-10 w-12 rounded-lg border border-slate-200 cursor-pointer" />
                  <input value={newCategoryDraft.color ?? "#3b82f6"} onChange={(e) => setNewCategoryDraft(p => ({ ...p, color: e.target.value }))} className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm outline-none" />
                </div>
              </label>
            </div>
            <div className="mt-4 flex justify-end">
              <button type="button" onClick={() => void handleAddNewCategory()} className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground hover:bg-primary/90 transition-colors">
                <Plus className="h-4 w-4" />
                Dodaj kategorię
              </button>
            </div>
          </div>
        )}

        {activeCategory && draftCategory && (
          <div>
            {/* Category header */}
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-3">
                <span className="h-4 w-4 rounded-full" style={{ backgroundColor: activeCategory.color ?? "#94a3b8" }} />
                <div>
                  <h2 className="text-xl font-black text-slate-900 dark:text-slate-100">{activeCategory.label}</h2>
                  <p className="text-xs text-slate-500">/{activeCategory.routeSlug ?? activeCategory.key} · {activeCategory.type === "advanced" ? "Rozszerzona" : "Standardowa"} · {activeCategory.isActive ? "Aktywna" : "Ukryta"}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleToggleActive(activeCategory)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition-colors ${activeCategory.isActive ? "bg-green-50 text-green-700 hover:bg-green-100" : "bg-amber-50 text-amber-700 hover:bg-amber-100"}`}
                >
                  {activeCategory.isActive ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                  {activeCategory.isActive ? "Aktywna" : "Ukryta"}
                </button>
                {!activeCategory.isDefault && !ADVANCED_KEYS.has(activeCategory.key) && (
                  <button
                    type="button"
                    onClick={() => void handleDeleteCategory()}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-red-50 px-3 py-2 text-xs font-bold text-red-700 hover:bg-red-100 transition-colors"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Usuń
                  </button>
                )}
              </div>
            </div>

            {/* Tabs for advanced categories */}
            {isAdvanced && tabs.length > 0 && (
              <div className="flex gap-1 mb-5 rounded-xl bg-slate-100 dark:bg-slate-800 p-1">
                {tabs.map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setActiveSubTab(tab.key)}
                    className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition-all ${activeSubTab === tab.key ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-sm" : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"}`}
                  >
                    {tab.icon}
                    {tab.label}
                  </button>
                ))}
              </div>
            )}

            {/* Settings tab (always shown for basic, or when settings tab active for advanced) */}
            {(!isAdvanced || activeSubTab === "settings") && (
              <div className="space-y-5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-5">
                <div className="grid gap-4 md:grid-cols-2">
                  <FieldInput label="Nazwa kategorii" value={draftCategory.label} onChange={(v) => setDraftCategory((d) => d ? { ...d, label: v } : d)} />
                  <FieldInput label="Klucz (key)" value={draftCategory.key} onChange={(v) => setDraftCategory((d) => d ? { ...d, key: v } : d)} />
                  <FieldInput label="Slug w URL" value={draftCategory.routeSlug ?? ""} onChange={(v) => setDraftCategory((d) => d ? { ...d, routeSlug: v } : d)} placeholder={draftCategory.key} />
                  <FieldInput label="Kolejność" value={String(draftCategory.order)} onChange={(v) => setDraftCategory((d) => d ? { ...d, order: Number(v) || 1 } : d)} type="number" />
                  <FieldTextarea label="Opis" value={draftCategory.description ?? ""} onChange={(v) => setDraftCategory((d) => d ? { ...d, description: v } : d)} className="md:col-span-2" />
                  <label className="space-y-1.5 text-sm font-semibold text-slate-700 dark:text-slate-300">
                    <span>Kolor</span>
                    <div className="flex items-center gap-2">
                      <input type="color" value={draftCategory.color ?? "#3b82f6"} onChange={(e) => setDraftCategory((d) => d ? { ...d, color: e.target.value } : d)} className="h-10 w-12 rounded-lg border border-slate-200 cursor-pointer" />
                      <input value={draftCategory.color ?? ""} onChange={(e) => setDraftCategory((d) => d ? { ...d, color: e.target.value } : d)} className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm outline-none" />
                    </div>
                  </label>
                  <label className="space-y-1.5 text-sm font-semibold text-slate-700 dark:text-slate-300">
                    <span>Typ</span>
                    <select value={draftCategory.type ?? "basic"} onChange={(e) => setDraftCategory((d) => d ? { ...d, type: e.target.value as "basic" | "advanced" } : d)} className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm outline-none">
                      <option value="basic">Standardowa</option>
                      <option value="advanced">Rozszerzona</option>
                    </select>
                  </label>
                  <div className="md:col-span-2 flex items-center gap-3">
                    <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
                      <input type="checkbox" checked={draftCategory.isActive} onChange={(e) => setDraftCategory((d) => d ? { ...d, isActive: e.target.checked } : d)} />
                      Aktywna / widoczna
                    </label>
                  </div>
                </div>

                {/* Subcategories */}
                {draftCategory.subcategories && draftCategory.subcategories.length > 0 && (
                  <div>
                    <p className="text-xs font-black uppercase tracking-widest text-slate-500 mb-2">Podkategorie</p>
                    <div className="space-y-2">
                      {draftCategory.subcategories.map((sub, i) => (
                        <div key={i} className="flex items-center gap-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-4 py-2.5">
                          <input
                            value={sub.label}
                            onChange={(e) => setDraftCategory((d) => {
                              if (!d) return d;
                              const subs = [...(d.subcategories ?? [])];
                              subs[i] = { ...subs[i], label: e.target.value };
                              return { ...d, subcategories: subs };
                            })}
                            className="flex-1 bg-transparent text-sm font-semibold text-slate-900 dark:text-slate-100 outline-none"
                          />
                          <span className="text-xs text-slate-400">{sub.key}</span>
                          <label className="flex items-center gap-1 text-xs text-slate-500 cursor-pointer">
                            <input type="checkbox" checked={sub.isActive !== false} onChange={(e) => setDraftCategory((d) => {
                              if (!d) return d;
                              const subs = [...(d.subcategories ?? [])];
                              subs[i] = { ...subs[i], isActive: e.target.checked };
                              return { ...d, subcategories: subs };
                            })} />
                            Aktywna
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex justify-end">
                  <button type="button" onClick={() => void handleSaveCategory()} className="inline-flex items-center gap-2 rounded-xl bg-slate-900 dark:bg-slate-100 px-5 py-2.5 text-sm font-bold text-white dark:text-slate-900 hover:bg-slate-700 dark:hover:bg-slate-200 transition-colors">
                    <Save className="h-4 w-4" />
                    Zapisz kategorię
                  </button>
                </div>
              </div>
            )}

            {/* Sport: Teams tab */}
            {isAdvanced && activeSubTab === "teams" && (
              <div className="space-y-5">
                <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-5">
                  <h4 className="text-sm font-black text-slate-900 dark:text-slate-100 mb-4">{teamDraft.id ? "Edytuj drużynę" : "Nowa drużyna"}</h4>
                  <div className="grid gap-3 md:grid-cols-2">
                    <FieldInput label="Nazwa drużyny" value={teamDraft.name} onChange={(v) => setTeamDraft((d) => ({ ...d, name: v, slug: normalizeSlug(v) }))} />
                    <FieldInput label="Skrót" value={teamDraft.shortName} onChange={(v) => setTeamDraft((d) => ({ ...d, shortName: v }))} placeholder="np. BKS" />
                    <FieldInput label="Slug" value={teamDraft.slug} onChange={(v) => setTeamDraft((d) => ({ ...d, slug: normalizeSlug(v) }))} />
                    <label className="space-y-1.5 text-sm font-semibold text-slate-700 dark:text-slate-300">
                      <span>Dyscyplina</span>
                      <select value={teamDraft.sportType} onChange={(e) => setTeamDraft((d) => ({ ...d, sportType: e.target.value as SportTeamForm["sportType"] }))} className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm outline-none">
                        <option value="pilka_nozna">Piłka nożna</option>
                        <option value="siatkowka">Siatkówka</option>
                        <option value="zuzel">Żużel</option>
                        <option value="inne">Inne</option>
                      </select>
                    </label>
                    <FieldInput label="Liga" value={teamDraft.league} onChange={(v) => setTeamDraft((d) => ({ ...d, league: v }))} placeholder="np. Ekstraklasa" />
                    <FieldInput label="Miasto" value={teamDraft.city} onChange={(v) => setTeamDraft((d) => ({ ...d, city: v }))} />
                    <FieldInput label="Stadion" value={teamDraft.stadium} onChange={(v) => setTeamDraft((d) => ({ ...d, stadium: v }))} />
                    <FieldInput label="Strona www" value={teamDraft.website} onChange={(v) => setTeamDraft((d) => ({ ...d, website: v }))} />
                    <div className="md:col-span-2 flex items-center justify-between">
                      <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
                        <input type="checkbox" checked={teamDraft.isActive} onChange={(e) => setTeamDraft((d) => ({ ...d, isActive: e.target.checked }))} />
                        Aktywna
                      </label>
                      <div className="flex gap-2">
                        {teamDraft.id && <button type="button" onClick={() => setTeamDraft(createTeamDraft())} className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50">Anuluj</button>}
                        <button type="button" onClick={() => void handleSaveTeam()} className="inline-flex items-center gap-2 rounded-xl bg-slate-900 dark:bg-slate-100 px-4 py-2 text-sm font-bold text-white dark:text-slate-900">
                          <Check className="h-4 w-4" />
                          Zapisz drużynę
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="space-y-2">
                  {(!teams || teams.length === 0) && <p className="rounded-xl border border-dashed border-slate-200 bg-white dark:bg-slate-900 px-4 py-6 text-sm text-slate-400 text-center">Brak drużyn. Dodaj pierwszą drużynę powyżej.</p>}
                  {(teams ?? []).map((team: any) => (
                    <div key={team._id} className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-3">
                      <div>
                        <p className="font-bold text-slate-900 dark:text-slate-100">{team.name} {team.shortName && <span className="text-slate-400 font-normal">({team.shortName})</span>}</p>
                        <p className="text-xs text-slate-500">{team.sportType} · {team.league ?? "—"} · {team.city ?? "—"}</p>
                      </div>
                      <div className="flex gap-2">
                        <button type="button" onClick={() => setTeamDraft({ id: team._id, name: team.name, shortName: team.shortName ?? "", slug: team.slug, sportType: team.sportType, league: team.league ?? "", city: team.city ?? "", stadium: team.stadium ?? "", website: team.website ?? "", isActive: team.isActive !== false })} className="rounded-lg bg-slate-100 dark:bg-slate-700 px-3 py-1.5 text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-200">
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button type="button" onClick={() => void removeTeam({ id: team._id }).then(() => toast.success("Drużyna usunięta")).catch(() => toast.error("Błąd"))} className="rounded-lg bg-red-50 px-3 py-1.5 text-xs font-bold text-red-700 hover:bg-red-100">
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="flex justify-end">
                  <button type="button" style={{display:"none"}} onClick={() => void seedInvestments().then(() => toast.success("Dane przykładowe załadowane")).catch(() => toast.error("Błąd"))} className="rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2 text-xs font-bold text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800">
                    Załaduj przykładowe drużyny
                  </button>
                </div>
              </div>
            )}

            {/* Sport: Players tab */}
            {isAdvanced && activeSubTab === "players" && (
              <div className="space-y-5">
                <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-5">
                  <h4 className="text-sm font-black text-slate-900 dark:text-slate-100 mb-4">{playerDraft.id ? "Edytuj zawodnika" : "Nowy zawodnik"}</h4>
                  <div className="grid gap-3 md:grid-cols-2">
                    <FieldInput label="Imię i nazwisko" value={playerDraft.fullName} onChange={(v) => setPlayerDraft((d) => ({ ...d, fullName: v, slug: normalizeSlug(v) }))} />
                    <FieldInput label="Slug" value={playerDraft.slug} onChange={(v) => setPlayerDraft((d) => ({ ...d, slug: normalizeSlug(v) }))} />
                    <label className="space-y-1.5 text-sm font-semibold text-slate-700 dark:text-slate-300">
                      <span>Drużyna</span>
                      <select value={playerDraft.teamId ?? ""} onChange={(e) => {
                        const team = (teams ?? []).find((t: any) => t._id === e.target.value);
                        setPlayerDraft((d) => ({ ...d, teamId: (e.target.value || undefined) as Id<"sport_teams"> | undefined, teamName: team?.name ?? "" }));
                      }} className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm outline-none">
                        <option value="">Bez drużyny</option>
                        {(teams ?? []).map((t: any) => <option key={t._id} value={t._id}>{t.name}</option>)}
                      </select>
                    </label>
                    <label className="space-y-1.5 text-sm font-semibold text-slate-700 dark:text-slate-300">
                      <span>Dyscyplina</span>
                      <select value={playerDraft.sportType} onChange={(e) => setPlayerDraft((d) => ({ ...d, sportType: e.target.value as SportPlayerForm["sportType"] }))} className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm outline-none">
                        <option value="pilka_nozna">Piłka nożna</option>
                        <option value="siatkowka">Siatkówka</option>
                        <option value="zuzel">Żużel</option>
                        <option value="inne">Inne</option>
                      </select>
                    </label>
                    <FieldInput label="Numer" value={playerDraft.number} onChange={(v) => setPlayerDraft((d) => ({ ...d, number: v }))} placeholder="np. 10" />
                    <FieldInput label="Pozycja" value={playerDraft.position} onChange={(v) => setPlayerDraft((d) => ({ ...d, position: v }))} placeholder="np. Napastnik" />
                    <FieldInput label="Zdjęcie (URL)" value={playerDraft.photo} onChange={(v) => setPlayerDraft((d) => ({ ...d, photo: v }))} className="md:col-span-2" />
                    <FieldTextarea label="Bio" value={playerDraft.bio} onChange={(v) => setPlayerDraft((d) => ({ ...d, bio: v }))} className="md:col-span-2" />
                    <div className="md:col-span-2 flex items-center justify-between">
                      <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
                        <input type="checkbox" checked={playerDraft.isActive} onChange={(e) => setPlayerDraft((d) => ({ ...d, isActive: e.target.checked }))} />
                        Aktywny
                      </label>
                      <div className="flex gap-2">
                        {playerDraft.id && <button type="button" onClick={() => setPlayerDraft(createPlayerDraft())} className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50">Anuluj</button>}
                        <button type="button" onClick={() => void handleSavePlayer()} className="inline-flex items-center gap-2 rounded-xl bg-slate-900 dark:bg-slate-100 px-4 py-2 text-sm font-bold text-white dark:text-slate-900">
                          <Check className="h-4 w-4" />
                          Zapisz zawodnika
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="space-y-2">
                  {(!players || players.length === 0) && <p className="rounded-xl border border-dashed border-slate-200 bg-white dark:bg-slate-900 px-4 py-6 text-sm text-slate-400 text-center">Brak zawodników. Dodaj pierwszego zawodnika powyżej.</p>}
                  {(players ?? []).map((player: any) => (
                    <div key={player._id} className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-3">
                      <div className="flex items-center gap-3">
                        {player.photo && <img src={player.photo} alt="" className="h-9 w-9 rounded-full object-cover" />}
                        <div>
                          <p className="font-bold text-slate-900 dark:text-slate-100">{player.fullName}</p>
                          <p className="text-xs text-slate-500">{player.position ?? "—"} · {player.teamName ?? "—"} · {player.sportType}</p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button type="button" onClick={() => setPlayerDraft({ id: player._id, fullName: player.fullName, slug: player.slug, teamId: player.teamId, teamName: player.teamName ?? "", sportType: player.sportType, number: player.number ?? "", position: player.position ?? "", photo: player.photo ?? "", bio: player.bio ?? "", isActive: player.isActive !== false })} className="rounded-lg bg-slate-100 dark:bg-slate-700 px-3 py-1.5 text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-200">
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

            {/* Polityka: Politicians tab */}
            {isAdvanced && activeSubTab === "politicians" && (
              <div className="space-y-5">
                <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-5">
                  <h4 className="text-sm font-black text-slate-900 dark:text-slate-100 mb-4">{politicianDraft.id ? "Edytuj polityka" : "Nowy polityk"}</h4>
                  <div className="grid gap-3 md:grid-cols-2">
                    <FieldInput label="Imię i nazwisko" value={politicianDraft.fullName} onChange={(v) => setPoliticianDraft((d) => ({ ...d, fullName: v, slug: normalizeSlug(v) }))} />
                    <FieldInput label="Slug" value={politicianDraft.slug} onChange={(v) => setPoliticianDraft((d) => ({ ...d, slug: normalizeSlug(v) }))} />
                    <FieldInput label="Ugrupowanie / Partia" value={politicianDraft.party} onChange={(v) => setPoliticianDraft((d) => ({ ...d, party: v }))} placeholder="np. Koalicja Obywatelska" />
                    <FieldInput label="Stanowisko / Funkcja" value={politicianDraft.position} onChange={(v) => setPoliticianDraft((d) => ({ ...d, position: v }))} placeholder="np. Radny Rady Miasta" />
                    <FieldInput label="Zdjęcie (URL)" value={politicianDraft.photo} onChange={(v) => setPoliticianDraft((d) => ({ ...d, photo: v }))} className="md:col-span-2" />
                    <FieldInput label="Strona www" value={politicianDraft.websiteUrl} onChange={(v) => setPoliticianDraft((d) => ({ ...d, websiteUrl: v }))} />
                    <FieldInput label="Facebook" value={politicianDraft.facebookUrl} onChange={(v) => setPoliticianDraft((d) => ({ ...d, facebookUrl: v }))} />
                    <FieldInput label="Twitter / X" value={politicianDraft.twitterUrl} onChange={(v) => setPoliticianDraft((d) => ({ ...d, twitterUrl: v }))} />
                    <FieldTextarea label="Bio" value={politicianDraft.bio} onChange={(v) => setPoliticianDraft((d) => ({ ...d, bio: v }))} className="md:col-span-2" />
                    <div className="md:col-span-2 flex items-center justify-between">
                      <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
                        <input type="checkbox" checked={politicianDraft.isActive} onChange={(e) => setPoliticianDraft((d) => ({ ...d, isActive: e.target.checked }))} />
                        Aktywny
                      </label>
                      <div className="flex gap-2">
                        {politicianDraft.id && <button type="button" onClick={() => setPoliticianDraft(createPoliticianDraft())} className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50">Anuluj</button>}
                        <button type="button" onClick={() => void handleSavePolitician()} className="inline-flex items-center gap-2 rounded-xl bg-slate-900 dark:bg-slate-100 px-4 py-2 text-sm font-bold text-white dark:text-slate-900">
                          <Check className="h-4 w-4" />
                          Zapisz polityka
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="space-y-2">
                  {(!politicians || politicians.length === 0) && (
                    <div className="rounded-xl border border-dashed border-slate-200 bg-white dark:bg-slate-900 px-4 py-6 text-center">
                      <p className="text-sm text-slate-400 mb-3">Brak polityków. Dodaj pierwszego polityka powyżej.</p>
                      <button type="button" style={{display:"none"}} onClick={() => void seedPoliticians().then(() => toast.success("Politycy załadowani")).catch(() => toast.error("Błąd"))} className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-500 hover:bg-slate-50">
                        Załaduj przykładowych polityków
                      </button>
                    </div>
                  )}
                  {(politicians ?? []).map((politician: any) => (
                    <div key={politician._id} className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-3">
                      <div className="flex items-center gap-3">
                        {politician.photo && <img src={politician.photo} alt="" className="h-9 w-9 rounded-full object-cover" />}
                        <div>
                          <p className="font-bold text-slate-900 dark:text-slate-100">{politician.fullName}</p>
                          <p className="text-xs text-slate-500">{politician.party ?? "—"} · {politician.position ?? "—"}</p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button type="button" onClick={() => setPoliticianDraft({ id: politician._id, fullName: politician.fullName, slug: politician.slug, party: politician.party ?? "", position: politician.position ?? "", photo: politician.photo ?? "", websiteUrl: politician.websiteUrl ?? "", facebookUrl: politician.facebookUrl ?? "", twitterUrl: politician.twitterUrl ?? "", bio: politician.bio ?? "", isActive: politician.isActive !== false })} className="rounded-lg bg-slate-100 dark:bg-slate-700 px-3 py-1.5 text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-200">
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button type="button" onClick={() => void removePolitician({ id: politician._id }).then(() => toast.success("Polityk usunięty")).catch(() => toast.error("Błąd"))} className="rounded-lg bg-red-50 px-3 py-1.5 text-xs font-bold text-red-700 hover:bg-red-100">
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Inwestycje: Investments tab */}
            {isAdvanced && activeSubTab === "investments" && (
              <div className="space-y-5">
                <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-5">
                  <h4 className="text-sm font-black text-slate-900 dark:text-slate-100 mb-4">{investmentDraft.id ? "Edytuj inwestycję" : "Nowa inwestycja"}</h4>
                  <div className="grid gap-3 md:grid-cols-2">
                    <FieldInput label="Nazwa projektu" value={investmentDraft.projectName} onChange={(v) => setInvestmentDraft((d) => ({ ...d, projectName: v, slug: normalizeSlug(v) }))} className="md:col-span-2" />
                    <FieldInput label="Slug" value={investmentDraft.slug} onChange={(v) => setInvestmentDraft((d) => ({ ...d, slug: normalizeSlug(v) }))} />
                    <label className="space-y-1.5 text-sm font-semibold text-slate-700 dark:text-slate-300">
                      <span>Status</span>
                      <select value={investmentDraft.projectStatus} onChange={(e) => setInvestmentDraft((d) => ({ ...d, projectStatus: e.target.value as InvestmentForm["projectStatus"] }))} className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm outline-none">
                        <option value="planowana">Planowana</option>
                        <option value="w_trakcie">W trakcie</option>
                        <option value="zakonczona">Zakończona</option>
                        <option value="wstrzymana">Wstrzymana</option>
                      </select>
                    </label>
                    <FieldInput label="Lokalizacja" value={investmentDraft.location} onChange={(v) => setInvestmentDraft((d) => ({ ...d, location: v }))} />
                    <FieldInput label="Budżet" value={investmentDraft.budget} onChange={(v) => setInvestmentDraft((d) => ({ ...d, budget: v }))} placeholder="np. 5 mln zł" />
                    <FieldInput label="Data startu" value={investmentDraft.startDate} onChange={(v) => setInvestmentDraft((d) => ({ ...d, startDate: v }))} placeholder="np. 2024-01" />
                    <FieldInput label="Data zakończenia" value={investmentDraft.endDate} onChange={(v) => setInvestmentDraft((d) => ({ ...d, endDate: v }))} placeholder="np. 2025-12" />
                    <FieldInput label="Wykonawca" value={investmentDraft.contractor} onChange={(v) => setInvestmentDraft((d) => ({ ...d, contractor: v }))} />
                    <FieldInput label="Inwestor" value={investmentDraft.investor} onChange={(v) => setInvestmentDraft((d) => ({ ...d, investor: v }))} />
                    <label className="space-y-1.5 text-sm font-semibold text-slate-700 dark:text-slate-300">
                      <span>Postęp (%)</span>
                      <input type="number" min={0} max={100} value={investmentDraft.progressPercent} onChange={(e) => setInvestmentDraft((d) => ({ ...d, progressPercent: Number(e.target.value) || 0 }))} className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm outline-none" />
                    </label>
                    <FieldInput label="Zdjęcie główne (URL)" value={investmentDraft.mainImageUrl} onChange={(v) => setInvestmentDraft((d) => ({ ...d, mainImageUrl: v }))} />
                    <FieldTextarea label="Opis" value={investmentDraft.description} onChange={(v) => setInvestmentDraft((d) => ({ ...d, description: v }))} className="md:col-span-2" />
                    <div className="md:col-span-2 flex items-center justify-between">
                      <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
                        <input type="checkbox" checked={investmentDraft.isActive} onChange={(e) => setInvestmentDraft((d) => ({ ...d, isActive: e.target.checked }))} />
                        Aktywna
                      </label>
                      <div className="flex gap-2">
                        {investmentDraft.id && <button type="button" onClick={() => setInvestmentDraft(createInvestmentDraft())} className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50">Anuluj</button>}
                        <button type="button" onClick={() => void handleSaveInvestment()} className="inline-flex items-center gap-2 rounded-xl bg-slate-900 dark:bg-slate-100 px-4 py-2 text-sm font-bold text-white dark:text-slate-900">
                          <Check className="h-4 w-4" />
                          Zapisz inwestycję
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="space-y-2">
                  {(!investments || investments.length === 0) && (
                    <div className="rounded-xl border border-dashed border-slate-200 bg-white dark:bg-slate-900 px-4 py-6 text-center">
                      <p className="text-sm text-slate-400 mb-3">Brak inwestycji. Dodaj pierwszą inwestycję powyżej.</p>
                      <button type="button" style={{display:"none"}} onClick={() => void seedInvestments().then(() => toast.success("Inwestycje załadowane")).catch(() => toast.error("Błąd"))} className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-500 hover:bg-slate-50">
                        Załaduj przykładowe inwestycje
                      </button>
                    </div>
                  )}
                  {(investments ?? []).map((inv: any) => (
                    <div key={inv._id} className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-3">
                      <div className="flex items-center gap-3">
                        {inv.mainImageUrl && <img src={inv.mainImageUrl} alt="" className="h-9 w-9 rounded-lg object-cover" />}
                        <div>
                          <p className="font-bold text-slate-900 dark:text-slate-100">{inv.projectName}</p>
                          <div className="flex items-center gap-2 mt-0.5">
                            <StatusBadge status={inv.projectStatus} />
                            <span className="text-xs text-slate-500">{inv.location ?? "—"}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button type="button" onClick={() => setInvestmentDraft({ id: inv._id, projectName: inv.projectName, slug: inv.slug, description: inv.description ?? "", projectStatus: inv.projectStatus, location: inv.location ?? "", startDate: inv.startDate ?? "", endDate: inv.endDate ?? "", budget: inv.budget ?? "", contractor: inv.contractor ?? "", investor: inv.investor ?? "", progressPercent: inv.progressPercent ?? 0, mainImageUrl: inv.mainImageUrl ?? "", isActive: inv.isActive !== false })} className="rounded-lg bg-slate-100 dark:bg-slate-700 px-3 py-1.5 text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-200">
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

            {/* Entities tab (for all advanced categories) */}
            {isAdvanced && activeSubTab === "entities" && entitySections.length > 0 && (
              <div className="space-y-6">
                {entitySections.map((section) => {
                  const items = (categoryEntities ?? []).filter((e) => e.entityType === section.type);
                  const draft = entityDrafts[section.type] ?? createEntityDraft(section.type);
                  const parentOptions = (categoryEntities ?? []).filter((e) => e.entityType !== section.type);
                  return (
                    <div key={section.type} className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <h5 className="font-bold text-slate-900 dark:text-slate-100">{section.label}</h5>
                            <span className="rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-2.5 py-0.5 text-xs font-bold text-slate-600 dark:text-slate-400">{items.length}</span>
                          </div>
                          <p className="text-xs text-slate-500 mt-0.5">{section.description}</p>
                        </div>
                      </div>
                      <div className="grid gap-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3 md:grid-cols-2">
                        <FieldInput label="Nazwa" value={draft.name} onChange={(v) => updateEntityDraft(section.type, { entityType: section.type, name: v, slug: normalizeSlug(v) })} />
                        <FieldInput label="Slug" value={draft.slug} onChange={(v) => updateEntityDraft(section.type, { entityType: section.type, slug: normalizeSlug(v) })} />
                        <FieldInput label="Ikona" value={draft.icon} onChange={(v) => updateEntityDraft(section.type, { entityType: section.type, icon: v })} placeholder="Lucide icon name" />
                        <label className="space-y-1.5 text-sm font-semibold text-slate-700 dark:text-slate-300">
                          <span>Kolor</span>
                          <div className="flex items-center gap-2">
                            <input type="color" value={draft.color || "#0f172a"} onChange={(e) => updateEntityDraft(section.type, { entityType: section.type, color: e.target.value })} className="h-10 w-12 rounded-lg border border-slate-200 cursor-pointer" />
                            <input value={draft.color} onChange={(e) => updateEntityDraft(section.type, { entityType: section.type, color: e.target.value })} className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm outline-none" />
                          </div>
                        </label>
                        <FieldInput label="External ref / kod" value={draft.externalRef} onChange={(v) => updateEntityDraft(section.type, { entityType: section.type, externalRef: v })} />
                        <FieldInput label="Kolejność" value={String(draft.order)} onChange={(v) => updateEntityDraft(section.type, { entityType: section.type, order: Number(v) || 0 })} />
                        {section.supportsParent && (
                          <label className="space-y-1.5 text-sm font-semibold text-slate-700 dark:text-slate-300 md:col-span-2">
                            <span>Powiązanie nadrzędne</span>
                            <select value={draft.parentId ?? ""} onChange={(e) => updateEntityDraft(section.type, { entityType: section.type, parentId: (e.target.value || undefined) as Id<"category_entities"> | undefined })} className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm outline-none">
                              <option value="">Bez powiązania</option>
                              {parentOptions.map((e) => <option key={e._id} value={e._id}>{e.name} ({e.entityType})</option>)}
                            </select>
                          </label>
                        )}
                        <FieldTextarea label="Opis" value={draft.description} onChange={(v) => updateEntityDraft(section.type, { entityType: section.type, description: v })} className="md:col-span-2" />
                        <div className="md:col-span-2 flex items-center justify-between">
                          <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
                            <input type="checkbox" checked={draft.isActive} onChange={(e) => updateEntityDraft(section.type, { entityType: section.type, isActive: e.target.checked })} />
                            Aktywna
                          </label>
                          <button type="button" onClick={() => void handleSaveEntity(section.type)} className="inline-flex items-center gap-2 rounded-xl bg-slate-900 dark:bg-slate-100 px-4 py-2 text-sm font-bold text-white dark:text-slate-900">
                            <Check className="h-4 w-4" />
                            Zapisz encję
                          </button>
                        </div>
                      </div>
                      <div className="mt-3 space-y-2">
                        {items.length === 0 && <p className="rounded-xl border border-dashed border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-4 text-sm text-slate-400 text-center">Brak wpisów w sekcji {section.label.toLowerCase()}.</p>}
                        {items.map((entity) => (
                          <div key={entity._id} className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-3">
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                {entity.color && <span className="h-2.5 w-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: entity.color }} />}
                                <p className="font-semibold text-slate-900 dark:text-slate-100">{entity.name}</p>
                              </div>
                              <p className="truncate text-xs text-slate-500">{entity.slug}{entity.externalRef ? ` · ${entity.externalRef}` : ""}</p>
                            </div>
                            <div className="flex gap-2">
                              <button type="button" onClick={() => handleEditEntity(entity)} className="rounded-lg bg-slate-100 dark:bg-slate-700 px-3 py-1.5 text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-200">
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
        )}
      </div>
    </div>
  );
}