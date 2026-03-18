import { useMemo } from "react";
import { useAppSelector } from "../store/hooks";

export const useCategorizedBots = () => {
  const { botDetails } = useAppSelector((state) => state.bot);

  return useMemo(() => {
    if (!botDetails?.result)
      return { CommonBot: [], StrategyBot: [], AIBot: [] };

    const bots = botDetails.result.flatMap((category: any) =>
      category.subCategories?.flatMap((sub: any) =>
        sub.templates?.map((tmp: any) => ({
          _id: tmp._id,
          title: tmp.title,
          strategy: category.categoryName,
          strategyKey: tmp.strategyKey,
          fields: tmp.fields ?? {},
          supportedExchanges: tmp.supportedExchanges ?? ["binance"],
        })) ?? []
      )
    );

    return {
      CommonBot: bots.filter((b: any) =>
        b.strategy?.toLowerCase().includes("common")
      ),
      StrategyBot: bots.filter((b: any) =>
        b.strategy?.toLowerCase().includes("strategic")
      ),
      AIBot: bots.filter((b: any) =>
        b.strategy?.toLowerCase().includes("ai")
      ),
    };
  }, [botDetails]);
};
