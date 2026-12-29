import {
  GiArmorUpgrade,
  GiArrowsShield,
  GiAxeSwing,
  GiBouncingSword,
  GiCrackedShield,
  GiDrippingBlade,
  GiDrippingKnife,
  GiEnergyArrow,
  GiGlassHeart,
  GiHealthPotion,
  GiPointySword,
  GiPotionBall,
  GiShieldReflect,
  GiSpinningSword,
  GiTwoCoins,
} from "react-icons/gi";
import { formatItemOptionText, isWings, isCapeDL } from "../../../utils/muItemsFunctions";

const RANK_SLUGS = {
  1: "uncommon",
  2: "common",
  3: "rare",
  4: "mystic",
  5: "epic",
};

function getExcOptionIcon(opt, index, hasRanks) {
  const fullText = formatItemOptionText(opt);
  const text = `${opt.attribute || ""} ${fullText}`.toLowerCase();
  const rankClass = hasRanks ? ` exc_opt_rank--${RANK_SLUGS[opt.level || 1] || "uncommon"}` : "";

  // Крылья
  if (text.includes("ignore")) {
    return <GiCrackedShield key={index} className={`exc_opt_icon_ignore${rankClass}`} title={fullText} />;
  }
  if (text.includes("return")) {
    return <GiBouncingSword key={index} className={`exc_opt_icon_return${rankClass}`} title={fullText} />;
  }

  // Оружие / Пенданты
  if (text.includes("mana") && (text.includes("hunt") || text.includes("monster") || text.includes("/8"))) {
    return <GiDrippingBlade key={index} className={`exc_opt_icon_manaHunt${rankClass}`} title={fullText} />;
  }
  if ((text.includes("life") || text.includes("hp")) && (text.includes("hunt") || text.includes("monster") || text.includes("/8"))) {
    return <GiDrippingKnife key={index} className={`exc_opt_icon_lifeHunt${rankClass}`} title={fullText} />;
  }
  if (text.includes("speed")) {
    return <GiEnergyArrow key={index} className={`exc_opt_icon_speed${rankClass}`} title={fullText} />;
  }
  if (text.includes("level") || text.includes("/20")) {
    return <GiAxeSwing key={index} className={`exc_opt_icon_dmglvl${rankClass}`} title={fullText} />;
  }
  if (text.includes("excellent damage")) {
    return <GiPointySword key={index} className={`exc_opt_icon_edr${rankClass}`} title={fullText} />;
  }
  if (text.includes("damage") || text.includes("wizardry")) {
    return <GiSpinningSword key={index} className={`exc_opt_icon_dmg${rankClass}`} title={fullText} />;
  }

  // Броня / Кольца
  if (text.includes("money")) {
    return <GiTwoCoins key={index} className={`exc_opt_icon_zen${rankClass}`} title={fullText} />;
  }
  if (text.includes("defense success") || text.includes("defense rate")) {
    return <GiArmorUpgrade key={index} className={`exc_opt_icon_rate${rankClass}`} title={fullText} />;
  }
  if (text.includes("reflect")) {
    return <GiShieldReflect key={index} className={`exc_opt_icon_ref${rankClass}`} title={fullText} />;
  }
  if (text.includes("decrease") || text.includes("absorb")) {
    return <GiArrowsShield key={index} className={`exc_opt_icon_dd${rankClass}`} title={fullText} />;
  }
  if (text.includes("mana")) {
    return <GiPotionBall key={index} className={`exc_opt_icon_mana${rankClass}`} title={fullText} />;
  }
  if (text.includes("life") || text.includes("hp")) {
    return <GiHealthPotion key={index} className={`exc_opt_icon_life${rankClass}`} title={fullText} />;
  }

  return <GiGlassHeart key={index} className={`exc_opt_icon_hp${rankClass}`} title={fullText} />;
}

const MarketItemDesc = ({ itemData }) => {
  if (!itemData) return null;

  const hasRanks = !isWings(itemData.cat, itemData.id) && !isCapeDL(itemData.cat, itemData.id);

  // Собираем вместе Excellent-опции и опции крыльев
  const displayOptions = [
    ...(itemData.excOptions || []),
    ...(itemData.wingOptions || []),
  ];

  return (
    <div className="market_item_decription_container">
      {displayOptions.length > 0 && (
        <div className="item_exc_opt_wrapper">
          {displayOptions.map((opt, idx) => getExcOptionIcon(opt, idx, hasRanks))}
        </div>
      )}
    </div>
  );
};

export default MarketItemDesc;
