import { Tooltip } from "react-tooltip";
import {
  getItemDetails,
  getItemName,
  getItemTitleColor,
  isArmor,
  isCapeDL,
  isMagicWeapon,
  isWeapon,
  formatItemOptionText,
} from "../utils/muItemsFunctions";

const EXC_RANK_CONFIG = {
  1: { label: "Uncommon" },
  2: { label: "Common" },
  3: { label: "Rare" },
  4: { label: "Mystic" },
  5: { label: "Epic" },
};

const MuItemTooltip = ({ id = "main-tooltip" }) => {
  return (
    <Tooltip
      id={id}
      className="mu_tooltip_container"
      render={({ content }) => {
        if (!content) return null;
        const info = JSON.parse(content);
        const itemInfo = getItemDetails(
          info.cat,
          info.id,
          info.level,
          info.isExc,
          null,
          info.isAncient,
          null,
          info.harmonyOptions?.length > 0,
          0,
          0,
          0,
          false
        );

        const displayName = info.name || getItemName(info.cat, info.id);

        return (
          <div className="item_info_container">
            <h5
              className="item_header"
              style={{
                color: getItemTitleColor(
                  info.cat,
                  info.id,
                  info.level,
                  info.isExc,
                  info.isAncient
                ),
                backgroundColor: info.isAncient ? "#3240ff" : "transparent",
                fontSize: "1.12em",
              }}
            >
              {info.isExc && info.cat !== 12 && !isCapeDL(info.cat, info.id)
                ? "Excellent "
                : ""}
              {info.isAncient && info.ancSetName ? `${info.ancSetName} ` : ""}
              {displayName}
              {info.level > 0 && ` +${info.level}`}
            </h5>

            {isArmor(info.cat) && itemInfo?.defense && (
              <p>Armor: {itemInfo.defense}</p>
            )}
            {itemInfo?.wingDef && <p>Defense {itemInfo.wingDef}</p>}
            {itemInfo?.dmgInc && (
              <p>Increase of damage by {itemInfo.dmgInc}%</p>
            )}
            {itemInfo?.dmgAbsorb && (
              <p>Absorb of {itemInfo.dmgAbsorb}% damage</p>
            )}

            {isWeapon(info.cat) && itemInfo?.damage && (
              <p>
                {itemInfo.isTwoHanded
                  ? `Two-handed attack power: ${itemInfo.damage.min} - ${itemInfo.damage.max}`
                  : `One-handed attack power: ${itemInfo.damage.min} - ${itemInfo.damage.max}`}
              </p>
            )}

            {isMagicWeapon(info.cat, info.id) && itemInfo?.rise && (
              <p>Increases wizardry by {itemInfo.rise}%</p>
            )}

            {isWeapon(info.cat) && itemInfo?.attackSpeed && (
              <p>Attack speed: {itemInfo.attackSpeed}</p>
            )}

            {itemInfo?.reqLevel > 0 && (
              <p>Required level: {itemInfo.reqLevel}</p>
            )}

            {info.maxDurability > 0 && (
              <p>
                Durability: [{info.durability}/{info.maxDurability}]
              </p>
            )}

            {info.requirements?.length > 0 &&
              info.requirements.map((req, idx) => (
                <p key={`req-${idx}`}>
                  {req.attribute.replace("Total ", "")} Requirement: {req.value}
                </p>
              ))}

            {info.qualifiedClasses?.length > 0 &&
              info.qualifiedClasses.length < 7 && (
                <div className="qualified_classes_wrapper">
                  {info.qualifiedClasses.map((clsName, idx) => (
                    <p key={`cls-${idx}`} className="qualified_class_p">
                      Can be equipped by {clsName}
                    </p>
                  ))}
                </div>
              )}

            {info.hasSkill && isWeapon(info.cat) && (
              <p className="skill_luck_add_p">Skill</p>
            )}

            {info.harmonyOptions?.length > 0 &&
              info.harmonyOptions.map((opt, i) => (
                <p key={`harm-${i}`} className="harmony_opt_p">
                  {formatItemOptionText(opt)}
                </p>
              ))}

            {info.hasLuck && (
              <>
                <p className="skill_luck_add_p">
                  Luck (success rate of Jewel of Soul +25%)
                </p>
                <p className="skill_luck_add_p">
                  Luck (critical damage rate +5%)
                </p>
              </>
            )}

            {info.addOptions?.length > 0 &&
              info.addOptions.map((opt, i) => (
                <p key={`add-${i}`} className="skill_luck_add_p">
                  {formatItemOptionText(opt)}
                </p>
              ))}

            {info.wingOptions?.length > 0 &&
              info.wingOptions.map((opt, i) => (
                <p key={`wing-${i}`} className="skill_luck_add_p">
                  {formatItemOptionText(opt)}
                </p>
              ))}

            {info.excOptions?.length > 0 && (
              <div className="exc_opt_wrapper">
                {info.excOptions.map((opt, i) => {
                  const rankMeta = EXC_RANK_CONFIG[opt.level || 1];
                  const rankSlug =
                    rankMeta?.label?.toLowerCase() || "uncommon";

                  return (
                    <p
                      key={`exc-${i}`}
                      className={`exc_opt_p exc_opt_p--${rankSlug}`}
                    >
                      <span>{formatItemOptionText(opt)}</span>
                      {rankMeta && (
                        <span className="exc_rank_badge">{rankMeta.label}</span>
                      )}
                    </p>
                  );
                })}
              </div>
            )}

            {info.ancSetOptions?.length > 0 &&
              (() => {
                const count = info.equippedSetCount || 0;
                const activeOptionsLimit =
                  count >= 4
                    ? info.ancSetOptions.length
                    : count === 3
                    ? 2
                    : count === 2
                    ? 1
                    : 0;

                return (
                  <div className="anc_set_wrapper">
                    <p className="anc_set_title">
                      Set Option Info ({info.ancSetName}) [{count} pcs]
                    </p>
                    {info.ancSetOptions.map((opt, i) => {
                      const isActive = i < activeOptionsLimit;
                      return (
                        <p
                          key={`anc-set-${i}`}
                          className={
                            isActive ? "anc_opt_p_active" : "anc_opt_p_grey"
                          }
                        >
                          {formatItemOptionText(opt)}
                        </p>
                      );
                    })}
                  </div>
                );
              })()}
          </div>
        );
      }}
    />
  );
};

export default MuItemTooltip;
