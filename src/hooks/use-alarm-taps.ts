import { router, useNavigationContainerRef } from "expo-router";
import { useEffect } from "react";

import { type CookTarget, listenToAlarmTaps } from "@/lib/timer-alarms";

const COOK_ROUTE = "cook/[id]";

interface ShownRoute {
  name: string;
  params?: object;
}

const sameCook = (shown: ShownRoute, params: Record<string, string>) => {
  const current: Record<string, unknown> = { ...shown.params };
  return current.id === params.id && current.factor === params.factor && current.units === params.units;
};

// why: the route is read at tap time, since this layout is frozen under Cook mode; an open Cook screen switches in
export const useAlarmTaps = () => {
  const navigation = useNavigationContainerRef();

  useEffect(() => {
    const shownRoute = (): ShownRoute | undefined => navigation.getCurrentRoute();
    const open = (target: CookTarget) => {
      const params = { id: target.recipeId, factor: String(target.factor), units: target.system };
      const shown = shownRoute();
      if (shown?.name !== COOK_ROUTE) router.navigate({ pathname: "/cook/[id]", params });
      else if (!sameCook(shown, params)) router.setParams(params);
    };
    return listenToAlarmTaps(open);
  }, [navigation]);
};
