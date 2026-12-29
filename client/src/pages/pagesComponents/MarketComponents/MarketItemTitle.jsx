import { getItemName, getItemTitleColor, isCapeDL } from "../../../utils/muItemsFunctions";

const MarketItemTitle = ({ info }) => {
  if (!info) return null;
  const displayName = info.name || getItemName(info.cat, info.id);

  return (
    <h4
      className="market_item_title"
      style={{
        color: getItemTitleColor(info.cat, info.id, info.level, info.isExc, info.isAncient),
        background: info.isAncient
          ? "linear-gradient(120deg, rgb(55, 48, 181) 0%, rgb(13, 27, 100) 50%, rgb(33, 25, 175) 100%)"
          : "transparent",
      }}
    >
      {info.isExc && info.cat !== 12 && !isCapeDL(info.cat, info.id) ? "Exc. " : ""}
      {info.isAncient && info.ancSetName ? `${info.ancSetName} ` : ""}
      {displayName}
      {info.level > 0 && ` +${info.level}`}
    </h4>
  );
};

export default MarketItemTitle;
