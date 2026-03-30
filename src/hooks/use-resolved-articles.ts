import { useMemo } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";

function uniq(values: Array<string | undefined | null>) {
  return Array.from(new Set(values.filter(Boolean) as string[]));
}

export function useResolvedArticles<T extends any[]>(articles: T | undefined) {
  const relationIds = useMemo(() => {
    const list = articles ?? [];
    return {
      teamIds: uniq(list.flatMap((article: any) => article.category === "sport" ? (article.sport?.teamIds ?? []) : [])),
      playerIds: uniq(list.flatMap((article: any) => article.category === "sport" ? (article.sport?.playerIds ?? []) : [])),
      politicianIds: uniq(list.flatMap((article: any) => article.category === "polityka" ? (article.politics?.politicianIds ?? []) : [])),
      entityIds: uniq(list.flatMap((article: any) => {
        if (article.category === "sport") {
          return [
            article.sport?.leagueId,
            article.sport?.seasonId,
            article.sport?.tableId,
            article.sport?.eventId,
          ];
        }
        if (article.category === "polityka") {
          return [
            ...(article.politics?.groupIds ?? []),
            ...(article.politics?.positionIds ?? []),
            ...(article.politics?.eventIds ?? []),
            article.politics?.materialTypeId,
          ];
        }
        if (article.category === "inwestycje") {
          return [
            ...(article.investment?.investmentIds ?? []),
            ...(article.investment?.contractorIds ?? []),
            ...(article.investment?.locationIds ?? []),
            ...(article.investment?.statusIds ?? []),
            ...(article.investment?.phaseIds ?? []),
            ...(article.investment?.typeIds ?? []),
          ];
        }
        if (article.category === "nasze_dzialania") {
          return [
            ...(article.ourActions?.partnerIds ?? []),
            ...(article.ourActions?.projectIds ?? []),
            ...(article.ourActions?.campaignIds ?? []),
            ...(article.ourActions?.resultIds ?? []),
            article.ourActions?.actionTypeId,
          ];
        }
        return [];
      })),
    };
  }, [articles]);

  const relatedTeams = useQuery((api as any).sportTeams.byIds, { ids: relationIds.teamIds }) as any[] | undefined;
  const relatedPlayers = useQuery((api as any).sportPlayers.byIds, { ids: relationIds.playerIds }) as any[] | undefined;
  const relatedPoliticians = useQuery((api as any).politicians.byIds, { ids: relationIds.politicianIds }) as any[] | undefined;
  const relatedEntities = useQuery((api as any).categoryEntities.byIds, { ids: relationIds.entityIds }) as any[] | undefined;

  return useMemo(() => {
    if (!articles) return articles;

    const teamMap = new Map((relatedTeams ?? []).map((item) => [item._id, item]));
    const playerMap = new Map((relatedPlayers ?? []).map((item) => [item._id, item]));
    const politicianMap = new Map((relatedPoliticians ?? []).map((item) => [item._id, item]));
    const entityMap = new Map((relatedEntities ?? []).map((item) => [item._id, item]));

    return articles.map((article: any) => {
      if (article.category === "sport" && article.sport) {
        const teams = (article.sport.teamIds ?? []).map((id: string) => teamMap.get(id)).filter(Boolean);
        const players = (article.sport.playerIds ?? []).map((id: string) => playerMap.get(id)).filter(Boolean);
        const league = entityMap.get(article.sport.leagueId);
        const season = entityMap.get(article.sport.seasonId);
        const event = entityMap.get(article.sport.eventId);
        const table = entityMap.get(article.sport.tableId);
        return {
          ...article,
          sport: {
            ...article.sport,
            teams,
            players,
            league: article.sport.league || league?.name,
            seasonName: season?.name,
            eventName: event?.name,
            tableName: table?.name,
          },
          __relationMeta: {
            ...(article.__relationMeta ?? {}),
            primarySportTeam: teams[0]?.name,
            secondarySportTeam: teams[1]?.name,
            sportLeague: article.sport.league || league?.name,
            sportEvent: event?.name,
          },
        };
      }

      if (article.category === "polityka" && article.politics) {
        const politicians = (article.politics.politicianIds ?? []).map((id: string) => politicianMap.get(id)).filter(Boolean);
        const groups = (article.politics.groupIds ?? []).map((id: string) => entityMap.get(id)?.name).filter(Boolean);
        const positions = (article.politics.positionIds ?? []).map((id: string) => entityMap.get(id)?.name).filter(Boolean);
        const materialType = entityMap.get(article.politics.materialTypeId)?.name;
        return {
          ...article,
          politics: {
            ...article.politics,
            politicians: politicians.length ? politicians.map((item: any) => ({
              id: item._id,
              fullName: item.fullName,
              firstName: item.firstName,
              lastName: item.lastName,
              photo: item.photo,
              party: item.party,
              position: item.position,
              bio: item.bio,
            })) : article.politics.politicians,
            parties: groups.length ? groups : article.politics.parties,
            positions,
            materialType,
          },
          __relationMeta: {
            ...(article.__relationMeta ?? {}),
            primaryParty: groups[0] || politicians[0]?.party,
            politicalMaterialType: materialType,
            politicalPositions: positions,
          },
        };
      }

      if (article.category === "inwestycje" && article.investment) {
        const investments = (article.investment.investmentIds ?? []).map((id: string) => entityMap.get(id)).filter(Boolean);
        const contractors = (article.investment.contractorIds ?? []).map((id: string) => entityMap.get(id)?.name).filter(Boolean);
        const locations = (article.investment.locationIds ?? []).map((id: string) => entityMap.get(id)?.name).filter(Boolean);
        const statuses = (article.investment.statusIds ?? []).map((id: string) => entityMap.get(id)?.name).filter(Boolean);
        const phases = (article.investment.phaseIds ?? []).map((id: string) => entityMap.get(id)?.name).filter(Boolean);
        const types = (article.investment.typeIds ?? []).map((id: string) => entityMap.get(id)?.name).filter(Boolean);
        return {
          ...article,
          investment: {
            ...article.investment,
            projectName: article.investment.projectName || investments[0]?.name,
            contractor: article.investment.contractor || contractors[0],
            location: article.investment.location || locations[0],
            relationStatuses: statuses,
            relationPhases: phases,
            relationTypes: types,
          },
          __relationMeta: {
            ...(article.__relationMeta ?? {}),
            investmentStatusLabel: statuses[0],
            investmentLocationLabel: article.investment.location || locations[0],
            investmentTypeLabel: types[0],
          },
        };
      }

      if (article.category === "nasze_dzialania" && article.ourActions) {
        const partners = (article.ourActions.partnerIds ?? []).map((id: string) => entityMap.get(id)).filter(Boolean);
        const projects = (article.ourActions.projectIds ?? []).map((id: string) => entityMap.get(id)?.name).filter(Boolean);
        const campaigns = (article.ourActions.campaignIds ?? []).map((id: string) => entityMap.get(id)?.name).filter(Boolean);
        const results = (article.ourActions.resultIds ?? []).map((id: string) => entityMap.get(id)?.name).filter(Boolean);
        const actionTypeName = entityMap.get(article.ourActions.actionTypeId)?.name;
        return {
          ...article,
          ourActions: {
            ...article.ourActions,
            partners: partners.length ? partners.map((item: any) => ({
              id: item._id,
              name: item.name,
              logo: undefined,
              url: item.externalRef,
            })) : article.ourActions.partners,
            results: article.ourActions.results || results.join(", "),
            relationProjects: projects,
            relationCampaigns: campaigns,
            actionTypeName,
          },
          __relationMeta: {
            ...(article.__relationMeta ?? {}),
            ourActionsTypeLabel: actionTypeName,
            ourActionsProjectLabel: projects[0],
            ourActionsCampaignLabel: campaigns[0],
          },
        };
      }

      return article;
    }) as T;
  }, [articles, relatedTeams, relatedPlayers, relatedPoliticians, relatedEntities]);
}
