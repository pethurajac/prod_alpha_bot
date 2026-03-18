import { useEffect } from "react";
import { getBot } from "../store/slices/botSlice";
export const useBots = (dispatch: any, setCommon: any, setStrategic: any, setAI: any) => {
  useEffect(() => {
    (async () => {
      const result: any = await dispatch(getBot()).unwrap();
      const bots = result?.result || [];
      setCommon(bots.filter((b: any) => b.category === "commonbot"));
      setStrategic(bots.filter((b: any) => b.category === "strategybot"));
      setAI(bots.filter((b: any) => b.category === "aibot"));
    })();
  }, [dispatch]);
};
