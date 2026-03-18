"use client";

import BotCard from "./ui/BotCard"; 

const RiskControl = () => {
  // --- Bot cards data ---
  const bots = [
    { title: "Balance Monitor", date: "3 Nov" },
    { title: "Price Monitor", date: "3 Nov" },
    { title: "Balance Scheduled Report", date: "3 Nov" },
    { title: "Emergency Brake", date: "3 Nov" },
    { title: "TG Scheduled Report", date: "3 Nov" },
    { title: "TG Alert", date: "3 Nov" },
  ];

  return (
    <div className="flex flex-col flex-1 p-4  min-h-screen text-white">
      <div className="flex justify-between items-center">
        <h2 className="text-lg font-semibold text-white mb-2 flex items-center">Risk Control Bot</h2>
      </div>

  
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
        {bots.map((bot, index) => (
          <BotCard key={index} title={bot.title} date={bot.date} />
        ))}
      </div>
    </div>
  );
};

export default RiskControl;
