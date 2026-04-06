import { Id } from "@/convex/_generated/dataModel";

export type ArticleElement = {
  id: string;
  label: string;
  icon: string;
  enabled: boolean;
  locked: boolean;
};

export type PublicationUpdateDraft = {
  id?: Id<"article_updates">;
  content: string;
  publishedAt: number;
};

export type ArticleBydgoszczanieDraft = {
  displayName?: string;
  aboutHero?: string;
  portraitUrl?: string;
  storyTitle?: string;
  storyDescription?: string;
  gallery?: string[];
};

export type SportTeamDraft = {
  id: string;
  name: string;
  shortName?: string;
  logo?: string;
  color?: string;
  type: "home" | "away";
};

export type SportPlayerDraft = {
  id: string;
  name: string;
  number?: string;
  position?: string;
  rating?: number;
};

export type SportMatchStatDraft = {
  label: string;
  homeValue: string;
  awayValue: string;
};

export type ArticleSportDraft = {
  enabled: boolean;
  sportType: "pilka_nozna" | "zuzel" | "siatkowka" | "inne";
  teamIds?: string[];
  playerIds?: string[];
  leagueId?: string;
  seasonId?: string;
  tableId?: string;
  eventId?: string;
  isMatchReport?: boolean;
  matchDate?: string;
  matchLocation?: string;
  league?: string;
  round?: string;
  homeTeam?: SportTeamDraft;
  awayTeam?: SportTeamDraft;
  homeScore?: string;
  awayScore?: string;
  matchStatus?: "zaplanowany" | "trwa" | "zakonczony" | "odwolany";
  homeLineup?: SportPlayerDraft[];
  awayLineup?: SportPlayerDraft[];
  matchStats?: SportMatchStatDraft[];
  scorers?: string[];
  yellowCards?: string[];
  redCards?: string[];
  matchHighlights?: string[];
  leagueTableUrl?: string;
  styleVariant: "dynamic" | "modern" | "classic";
};

export type ArticlePoliticsDraft = {
  enabled: boolean;
  politicianIds?: string[];
  groupIds?: string[];
  positionIds?: string[];
  materialTypeId?: string;
  eventIds?: string[];
  politicians?: Array<{
    id: string;
    fullName: string;
    firstName?: string;
    lastName?: string;
    photo?: string;
    party?: string;
    position?: string;
    bio?: string;
    facebookUrl?: string;
    twitterUrl?: string;
    websiteUrl?: string;
  }>;
  mainPoliticianId?: string;
  politicalContext?: string;
  parties?: string[];
  topic?: string;
  timeline?: Array<{
    id: string;
    date: string;
    title: string;
    description?: string;
    type?: "wypowiedz" | "decyzja" | "glosowanie" | "inne";
  }>;
  relatedLegislation?: string;
  party?: string;
  styleVariant: "editorial" | "news" | "analysis";
};

export type ArticleInvestmentDraft = {
  enabled: boolean;
  investmentIds?: string[];
  contractorIds?: string[];
  locationIds?: string[];
  statusIds?: string[];
  phaseIds?: string[];
  typeIds?: string[];
  linkedInvestmentId?: string;
  district?: string;
  projectName: string;
  projectStatus: "planowana" | "w_trakcie" | "zakonczona" | "wstrzymana";
  location?: string;
  startDate?: string;
  endDate?: string;
  estimatedEndDate?: string;
  budget?: string;
  contractor?: string;
  investor?: string;
  progressPercent?: number;
  timeline?: Array<{
    id: string;
    date: string;
    title: string;
    description?: string;
    status: "completed" | "current" | "upcoming";
  }>;
  mapUrl?: string;
  beforeImages?: string[];
  afterImages?: string[];
  impactDescription?: string;
  styleVariant: "technical" | "visual" | "report";
};

export type ArticleOurActionsDraft = {
  enabled: boolean;
  partnerIds?: string[];
  projectIds?: string[];
  campaignIds?: string[];
  actionTypeId?: string;
  resultIds?: string[];
  actionType: "akcja" | "projekt" | "kampania" | "wspolpraca";
  actionStatus: "aktywna" | "zakonczona" | "planowana";
  startDate?: string;
  endDate?: string;
  partners?: Array<{ id: string; name: string; logo?: string; url?: string }>;
  milestones?: Array<{ id: string; date: string; title: string; description?: string; imageUrl?: string }>;
  results?: string;
  participants?: string;
  impact?: string;
  gallery?: string[];
  ctaLabel?: string;
  ctaUrl?: string;
  videoUrl?: string;
  styleVariant: "storytelling" | "brand" | "impact";
};

export type PollOptionDraft = {
  id: string;
  label: string;
  description?: string;
  icon?: string;
  imageUrl?: string;
  color?: string;
};

export type ArticlePollDraft = {
  enabled: boolean;
  pollId: string;
  title: string;
  lead?: string;
  type: "single" | "multiple" | "scale" | "duel";
  status: "active" | "hidden" | "closed";
  options: PollOptionDraft[];
  scaleMin?: number;
  scaleMax?: number;
  scaleLabels?: { min?: string; max?: string };
  allowMultiple?: boolean;
  maxSelections?: number;
  voteLimitMode: "single_device" | "single_user" | "revote_after_time" | "none";
  revoteAfterHours?: number;
  allowAnonymous: boolean;
  requireLogin: boolean;
  showResultsAfterVote: boolean;
  hideResultsUntilEnd: boolean;
  showPercentages: boolean;
  showVoteCount: boolean;
  showProgressBars: boolean;
  showWinner: boolean;
  showAverageRating: boolean;
  startDate?: number;
  endDate?: number;
  autoCloseAfterEnd: boolean;
  endMessage?: string;
  styleVariant: "portal" | "minimal" | "featured" | "editorial";
  width: "full" | "container" | "narrow";
  borderRadius?: number;
  shadow: boolean;
  backgroundColor?: string;
  accentColor?: string;
  buttonColor?: string;
  resultStyle: "bars" | "compact" | "cards";
  answerCardStyle: "soft" | "outline" | "solid";
  voteButtonLabel?: string;
  afterVoteLabel?: string;
  resultsLabel?: string;
  closedLabel?: string;
  repeatVoteError?: string;
  showBelowArticleWhenNoShortcode: boolean;
};

export type QuizAnswerDraft = {
  id: string;
  label: string;
  description?: string;
  icon?: string;
  imageUrl?: string;
  color?: string;
  isCorrect?: boolean;
  points?: number;
  resultKey?: string;
};

export type QuizQuestionDraft = {
  id: string;
  question: string;
  description?: string;
  imageUrl?: string;
  answerType: "single" | "multiple" | "image" | "yes_no" | "choices";
  maxSelections?: number;
  answers: QuizAnswerDraft[];
};

export type QuizResultDraft = {
  id: string;
  key: string;
  title: string;
  description: string;
  imageUrl?: string;
  ctaLabel?: string;
  ctaUrl?: string;
  minScore?: number;
  maxScore?: number;
  minPercent?: number;
  maxPercent?: number;
};

export type ArticleQuizDraft = {
  enabled: boolean;
  quizId: string;
  status: "active" | "draft" | "hidden" | "template" | "archived" | "preview";
  type: "single" | "multiple" | "image" | "personality" | "scored" | "yes_no" | "choices";
  title: string;
  description?: string;
  badgeLabel?: string;
  subtitle?: string;
  intro?: string;
  startButtonLabel?: string;
  showQuestionNumbers: boolean;
  showProgress: boolean;
  showQuestionCount: boolean;
  randomizeQuestions: boolean;
  randomizeAnswers: boolean;
  allowBack: boolean;
  singlePage: boolean;
  autoAdvance: boolean;
  showResultImmediately: boolean;
  questions: QuizQuestionDraft[];
  results: QuizResultDraft[];
  styleVariant: "lifestyle" | "editorial" | "magazine" | "news" | "soft" | "urban";
  answerCardStyle: "soft" | "outline" | "solid" | "glass";
  width: "narrow" | "container" | "full";
  layout: "column" | "grid" | "two_column" | "full_width";
  borderRadius?: number;
  shadow: boolean;
  accentColor?: string;
  buttonColor?: string;
  backgroundColor?: string;
  progressStyle: "line" | "steps" | "minimal";
  headerStyle: "classic" | "hero" | "split";
  resultStyle: "card" | "editorial" | "minimal";
  headerImageUrl?: string;
  headerGradient?: string;
  showCoverImage: boolean;
  showBadge: boolean;
  isPublic: boolean;
  adminPreview: boolean;
};

export type InterviewParticipantDraft = {
  id: string;
  name: string;
  role?: string;
  imageUrl?: string;
  bio?: string;
  color?: string;
  shortLabel?: string;
  isHost?: boolean;
};

export type InterviewBlockDraft = {
  id: string;
  type: "question" | "answer" | "commentary" | "heading" | "quote" | "teaser" | "info_box";
  content: string;
  title?: string;
  speakerId?: string;
  hidden?: boolean;
};

export type ArticleInterviewDraft = {
  enabled: boolean;
  status: "active" | "draft" | "hidden";
  intro?: string;
  participants: InterviewParticipantDraft[];
  blocks: InterviewBlockDraft[];
  styleVariant: "classic" | "magazine" | "portal" | "minimal" | "lifestyle";
  questionStyle: "accent" | "boxed" | "inline";
  answerStyle: "plain" | "boxed" | "bubble";
  speakerLabelStyle: "pill" | "minimal" | "editorial";
  width: "narrow" | "container" | "wide";
  showSeparators: boolean;
  quoteStyle: "accent" | "magazine" | "minimal";
  showBioPanel: boolean;
};

export type AnalysisMetricDraft = {
  id: string;
  label: string;
  value: string;
  note?: string;
};

export type AnalysisBlockDraft = {
  id: string;
  type: "argument" | "counterargument" | "chart" | "data_box" | "expert_quote" | "partial_conclusion" | "sources" | "recommendations";
  title?: string;
  content: string;
  value?: string;
  sourceLabel?: string;
  hidden?: boolean;
};

export type ArticleAnalysisDraft = {
  enabled: boolean;
  thesis?: string;
  summary?: string;
  expertLevel: "podstawowy" | "średni" | "zaawansowany" | "ekspercki";
  mainQuestion?: string;
  context?: string;
  arguments: string[];
  counterarguments: string[];
  sources: string[];
  bibliography?: string;
  conclusions?: string;
  recommendations?: string;
  metrics: AnalysisMetricDraft[];
  blocks: AnalysisBlockDraft[];
  styleVariant: "expert" | "economic" | "political" | "report" | "minimal";
};

export type ReportCharacterDraft = {
  id: string;
  name: string;
  role?: string;
  bio?: string;
  imageUrl?: string;
  isPrimary?: boolean;
};

export type ReportPlaceDraft = {
  id: string;
  name: string;
  description?: string;
  imageUrl?: string;
};

export type ReportBlockDraft = {
  id: string;
  type: "scene" | "place_description" | "hero_quote" | "reporter_note" | "turning_point" | "timeline" | "context_box" | "gallery";
  title?: string;
  content: string;
  imageUrl?: string;
  extra?: string;
  hidden?: boolean;
};

export type ArticleReportDraft = {
  enabled: boolean;
  intro?: string;
  mainHero?: string;
  characters: ReportCharacterDraft[];
  places: ReportPlaceDraft[];
  eventPeriod?: string;
  tone: "spokojny" | "emocjonalny" | "surowy" | "lokalny" | "immersyjny";
  theme?: string;
  whatToKnow?: string;
  materials: string[];
  ending?: string;
  blocks: ReportBlockDraft[];
  styleVariant: "classic" | "magazine" | "field" | "human" | "visual";
};

export type OpinionBlockDraft = {
  id: string;
  type: "argument" | "counterpoint" | "lead_quote" | "author_note" | "summary";
  title?: string;
  content: string;
  hidden?: boolean;
};

export type ArticleOpinionDraft = {
  enabled: boolean;
  thesis?: string;
  position?: string;
  authorNote?: string;
  authorBio?: string;
  leadQuote?: string;
  counterpoint?: string;
  closingPoint?: string;
  arguments: string[];
  blocks: OpinionBlockDraft[];
  styleVariant: "classic" | "premium" | "polemics" | "column" | "news";
};

export type DialogParticipantDraft = {
  id: string;
  name: string;
  role?: string;
  color?: string;
};

export type DialogBlockDraft = {
  id: string;
  type: "speaker_a" | "speaker_b" | "speaker_c" | "narrator" | "highlight_quote" | "editor_note";
  speakerId?: string;
  content: string;
  title?: string;
  hidden?: boolean;
};

export type ArticleDialogDraft = {
  enabled: boolean;
  description?: string;
  context?: string;
  conversationStyle: "swobodny" | "dynamiczny" | "formalny" | "emocjonalny" | "miejski";
  place?: string;
  ending?: string;
  participants: DialogParticipantDraft[];
  blocks: DialogBlockDraft[];
};

export type ArticleAnnouncementDraft = {
  enabled: boolean;
  noticeType?: string;
  priority: "niski" | "standard" | "wazny" | "pilny";
  validUntil?: string;
  institution?: string;
  noticeStatus: "aktywny" | "archiwalny" | "zakonczony" | "obowiazujacy";
  ctaLabel?: string;
  ctaUrl?: string;
  mustKnow?: string;
  styleVariant: "neutral" | "alert" | "official" | "info" | "local";
};

export type ArticleSponsoredDraft = {
  enabled: boolean;
  sponsorLabel?: string;
  partnerName?: string;
  partnerLogo?: string;
  partnerUrl?: string;
  partnerDescription?: string;
  partnerCtaLabel?: string;
  partnerCtaUrl?: string;
  sponsorBoxTitle?: string;
  sponsorDisclaimer?: string;
  contactOffer?: string;
  sectionPlacement: "start" | "end";
  styleVariant: "classic" | "premium" | "lifestyle" | "business" | "magazine";
};

export type ArticleType = {
  _id?: Id<"articles">;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  imageUrl?: string;
  imageAuthor?: string;
  author: string;
  coauthor?: string;
  coauthor2?: string;
  coauthor3?: string;
  corrector?: string;
  publisher?: string;
  publishedAt: number;
  updatedAt?: number;
  featured?: boolean;
  isPatronage?: boolean;
  tags?: string[];
  hideInReels?: boolean;
  skipHomepage?: boolean;
  personName?: string;
  bydgoszczanie?: ArticleBydgoszczanieDraft;
  sport?: ArticleSportDraft;
  politics?: ArticlePoliticsDraft;
  investment?: ArticleInvestmentDraft;
  ourActions?: ArticleOurActionsDraft;
  sourceName?: string;
  sourceUrl?: string;
  expertQuote?: string;
  slug?: string;
  articleType?: string;
  status?: string;
  layout?: string;
  partnerName?: string;
  partnerUrl?: string;
  partnerLogoUrl?: string;
  partnerLabel?: string;
  seoTitle?: string;
  seoDescription?: string;
  allowComments?: boolean;
  showUpdates?: boolean;
  labelUrgent?: boolean;
  labelImportant?: boolean;
  labelOurNews?: boolean;
  labelMustKnow?: boolean;
  labelAuthorArticle?: boolean;
  label18Plus?: boolean;
  bibliography?: string;
  sources?: string;
  footerInfo?: string;
  sourceFromContact?: string;
  graphicsLayout?: string;
  categoryLayout?: string;
  authorFooterStyle?: "graphic" | "business" | "classic" | "none";
  articleElements?: ArticleElement[];
  poll?: ArticlePollDraft;
  quiz?: ArticleQuizDraft;
  interview?: ArticleInterviewDraft;
  analysis?: ArticleAnalysisDraft;
  report?: ArticleReportDraft;
  opinion?: ArticleOpinionDraft;
  dialog?: ArticleDialogDraft;
  announcement?: ArticleAnnouncementDraft;
  sponsored?: ArticleSponsoredDraft;
};
