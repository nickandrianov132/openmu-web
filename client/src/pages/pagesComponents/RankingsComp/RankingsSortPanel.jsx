import { useState } from "react";
import SortBtn from "./SortBtn";
import SortBtnAll from "./SortBtnAll";

const RankingsSortPanel = ({ isGuildsView, onSelectGuilds, onSelectPlayers }) => {
  const [activeType, setActiveType] = useState("ALL");

  const handleClassSelect = (type) => {
    setActiveType(type);
    if (onSelectPlayers) onSelectPlayers();
  };

  const handleGuildsSelect = () => {
    setActiveType("GUILDS");
    if (onSelectGuilds) onSelectGuilds();
  };

  return (
    <div className="rankings_sort_btns_container">
      <SortBtn
        title="Dark Wizard"
        sortType="DW"
        isActive={!isGuildsView && activeType === "DW"}
        onSelect={handleClassSelect}
      />
      <SortBtn
        title="Dark Knight"
        sortType="DK"
        isActive={!isGuildsView && activeType === "DK"}
        onSelect={handleClassSelect}
      />
      <SortBtn
        title="Elf"
        sortType="FE"
        isActive={!isGuildsView && activeType === "FE"}
        onSelect={handleClassSelect}
      />
      <SortBtn
        title="Summoner"
        sortType="Summ"
        isActive={!isGuildsView && activeType === "Summ"}
        onSelect={handleClassSelect}
      />
      <SortBtn
        title="Magic Gladiator"
        sortType="MG"
        isActive={!isGuildsView && activeType === "MG"}
        onSelect={handleClassSelect}
      />
      <SortBtn
        title="Dark Lord"
        sortType="DL"
        isActive={!isGuildsView && activeType === "DL"}
        onSelect={handleClassSelect}
      />
      <SortBtn
        title="Rage Fighter"
        sortType="RF"
        isActive={!isGuildsView && activeType === "RF"}
        onSelect={handleClassSelect}
      />
      <SortBtnAll
        title="ALL"
        sortType="ALL"
        isActive={!isGuildsView && activeType === "ALL"}
        onSelect={handleClassSelect}
      />

      {/* Кнопка переключения на рейтинг гильдий */}
      <button
        type="button"
        className={`sort_btn ${isGuildsView ? "active" : ""}`}
        onClick={handleGuildsSelect}
      >
        Guilds
      </button>
    </div>
  );
};

export default RankingsSortPanel;

