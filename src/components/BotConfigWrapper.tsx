import { useParams, useNavigate } from "react-router-dom";
import { BotConfig } from "./BotConfig";

export function BotConfigWrapper() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  return (
    <BotConfig
      botType={id || "natural-brush"}
      onBack={() => navigate(-1)}
    />
  );
}
