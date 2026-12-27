import { useFetchOneCharInventoryQuery, useFetchOneCharQuery } from '../../../services/charApi';
import { useParams } from 'react-router';
import Images from '../../../assets/Images';
import { checkCharClass, checkLocation } from '../../../utils/functions';
import { getEmptySlotImage, getEnchItemGlowType, getItemDetails, getItemIconPath, getItemName, getItemTitleColor, isArmor, isCapeDL, isMagicWeapon, isWeapon } from '../../../utils/muItemsFunctions';
import { Tooltip } from 'react-tooltip';
import { useMemo } from 'react';

const EXC_RANK_CONFIG = {
  1: { label: 'Uncommon', color: '#8ef58e' }, // светло-зеленый
  2: { label: 'Common',   color: '#4ec970' }, // спокойный зеленый
  3: { label: 'Rare',     color: '#4dc3ff' }, // сине-голубой
  4: { label: 'Mystic',   color: '#d966ff' }, // фиолетово-розовый
  5: { label: 'Epic',     color: '#ff5c33' }, // оранжево-красный
};

const LEVEL_DIVISORS = { 1: 20, 2: 16, 3: 10, 4: 8, 5: 5 };
const KILL_DIVISORS = { 1: 25, 2: 20, 3: 15, 4: 10, 5: 5 };

function formatItemOptionText(opt) {
  const attr = opt.attribute || '';
  const val = Number(opt.value) || 0;
  const rank = opt.level > 0 ? opt.level : 1;

  // 1. Mana / Life after monster kill (+Mana/25 .. +Mana/5)
  if (attr.includes('Mana recover after Monster kill')) {
    const divisor = val > 0 ? Math.round(1 / val) : (KILL_DIVISORS[rank] || 20);
    return `Increases mana after hunting monsters +Mana/${divisor}`;
  }
  if (attr.includes('Health recover after Monster kill')) {
    const divisor = val > 0 ? Math.round(1 / val) : (KILL_DIVISORS[rank] || 20);
    return `Increases life after hunting monsters +Life/${divisor}`;
  }

  // 2. Increase Damage / Wizardry +level/20 .. +level/5 (ТОЛЬКО для Excellent опций!)
  if (opt.type?.includes('Excellent') && attr.includes('Physical Base Damage') && !attr.includes('Increase')) {
    const divisor = val > 0 && val < 1 ? Math.round(1 / val) : (LEVEL_DIVISORS[rank] || 20);
    return `Increase Damage +level/${divisor}`;
  }
  if (opt.type?.includes('Excellent') && attr.includes('Wizardry Base Damage') && !attr.includes('Increase')) {
    const divisor = val > 0 && val < 1 ? Math.round(1 / val) : (LEVEL_DIVISORS[rank] || 20);
    return `Increase Wizardry +level/${divisor}`;
  }

  // 3. Базовая неранговая Exc-опция (level === 0, value === 0)
  if (opt.type?.includes('Excellent') && val === 0 && opt.level === 0) {
    if (attr.includes('Excellent Damage Chance')) return `${attr} +4%`;
    if (attr.includes('Attack Speed')) return `${attr} +3`;
  }

  // 4. Множители вида 1.01 .. 1.25 -> +1% .. +25%
  if (val > 1 && val < 2 && opt.type !== 'Option') {
    const percent = Math.round((val - 1) * 100);
    return `${attr} +${percent}%`;
  }

  // 5. Дробные проценты вида 0.01 .. 0.5 -> +1% .. +50%
  if (val > 0 && val < 1) {
    const percent = Math.round(val * 1000) / 10;
    return `${attr} +${percent}%`;
  }
  if (opt.type?.includes('Ancient')) {
  const bonus = opt.level === 2 ? 10 : 5;
  return `${attr || 'Increase Stamina'} +${bonus}`;
  }

  // 6. Плоские числа (Attack Speed +15, Base Defense +8 и т.д.)
  return val > 0 ? `${attr} +${val}` : attr;
  
}

const CharacterCard = ({ characterData = null }) => {
    const { id: paramId } = useParams();
    const { data: fetchedData, isLoading: isFetchingChar } = useFetchOneCharQuery(paramId, {
        skip: Boolean(characterData),
    });

    const data = characterData || fetchedData;
    const isLoading = characterData ? false : isFetchingChar;
    const charId = data?.id || paramId;

    const { data: inventoryData } = useFetchOneCharInventoryQuery(charId, {
        skip: !charId,
    });

    const equippedSetCounts = useMemo(() => {
        const sets = {};
        if (!Array.isArray(inventoryData)) return sets;

        inventoryData.forEach((item) => {
            if (item?.isAncient && item?.ancSetName) {
            if (!sets[item.ancSetName]) {
                sets[item.ancSetName] = new Set();
            }
            // Уникальный предмет сета (чтобы 2 одинаковых кольца считались как 1 часть)
            sets[item.ancSetName].add(`${item.cat}_${item.id}`);
            }
        });

        const counts = {};
        Object.keys(sets).forEach((setName) => {
            counts[setName] = sets[setName].size;
        });
        return counts;
    }, [inventoryData]);

    // console.log(data);
    // console.log(inventoryData);
    function setImg() {
        if (isLoading || !data) return '';
        if (data.cClass === 4 || data.cClass === 6 || data.cClass === 7) return Images.dk;
        if (data.cClass === 0 || data.cClass === 2 || data.cClass === 3) return Images.wiz;
        if (data.cClass === 8 || data.cClass === 10 || data.cClass === 11) return Images.elf;
        if (data.cClass === 20 || data.cClass === 22 || data.cClass === 23 || data.cClass === 30) return Images.summ;
        if (data.cClass === 12 || data.cClass === 13) return Images.mg;
        if (data.cClass === 16 || data.cClass === 17) return Images.dl;
        if (data.cClass === 24 || data.cClass === 25) return Images.rf;
        return '';
    }
    
    let image = setImg();

    function pretyZen() {
        const arr = []
        const arrZen = char.zen.split('')
        for (let a =[], i = arrZen.length; i > 0; i--) {
            a.push(arrZen[i - 1])
            // console.log(a);
            if(a.length == 3) {
                arr.push(a.reverse().join(''))
                a = []
            }
            if(i < 2  && a.length !== 0) {
                arr.push(a.reverse().join(''))
            }
        }
        const pZen = arr.reverse().join(',')
        return pZen
    }
    return (
        <>
        {!isLoading && 
        <div className='char_card_container'>
            <div className='char_card_info_wrapper'>
                {/* Левая колонка: портрет персонажа */}
                <div className='char_card_img_div'>
                    <img className='char_img' src={image} alt={data.cName} />
                </div>

                {/* Правая колонка: шапка + сетка характеристик */}
                <div className='char_card_details_div'>
                    <div className='char_card_header'>
                        <div className='char_title_group'>
                            <h4 className='char_name'>{data.cName}</h4>
                            <span className='char_class'>{checkCharClass(data.cClass)}</span>
                        </div>

                        <div className='char_meta_group'>
                            {data.charGuild && (
                                <span className='em_char_guild'>🛡️ {data.charGuild}</span>
                            )}
                            {data.online == 1 ? (
                                <span className='status_badge online'>● Online</span>
                            ) : (
                                <span className='status_badge offline'>● Offline</span>
                            )}
                        </div>
                    </div>

                    <div className='char_stats_grid'>
                        <div className='stat_cell highlight'>
                            <span className='stat_label'>Grand Reset</span>
                            <span className='stat_val'>{data.cGrandReset || "0"}</span>
                        </div>
                        <div className='stat_cell highlight'>
                            <span className='stat_label'>Reset</span>
                            <span className='stat_val'>{data.cReset}</span>
                        </div>

                        <div className='stat_cell'>
                            <span className='stat_label'>Level</span>
                            <span className='stat_val level_val'>{data.cLevel}</span>
                        </div>
                        <div className='stat_cell'>
                            <span className='stat_label'>Location</span>
                            <span className='stat_val loc_val'>
                                {checkLocation(data.mapNumber)} ({data.mapX}×{data.mapY})
                            </span>
                        </div>

                        <div className='stat_cell'>
                            <span className='stat_label'>Strength</span>
                            <span className='stat_val'>{data.cStr}</span>
                        </div>
                        <div className='stat_cell'>
                            <span className='stat_label'>Agility</span>
                            <span className='stat_val'>{data.cAgi}</span>
                        </div>

                        <div className='stat_cell'>
                            <span className='stat_label'>Vitality</span>
                            <span className='stat_val'>{data.cVit}</span>
                        </div>
                        <div className='stat_cell'>
                            <span className='stat_label'>Energy</span>
                            <span className='stat_val'>{data.cEne}</span>
                        </div>

                        {data.cCmd !== 0 && (
                            <div className='stat_cell full_row'>
                                <span className='stat_label'>Command</span>
                                <span className='stat_val'>{data.cCmd}</span>
                            </div>
                        )}
                    </div>
                </div>
            </div>
            <div className='char_inventory_container'>
                <div className='equipment_section_container'>
                {inventoryData?.map((item) => {
                    if (item.slot < 12) {
                        if (item.cat != null) {
                            return (
                                <div 
                                key={item.slot} 
                                className={`item_wrapper item_${item.slot}`}
                                data-tooltip-id="main-tooltip"
                                // data-tooltip-content={JSON.stringify(item)}
                                data-tooltip-content={JSON.stringify({
                                    ...item,
                                    equippedSetCount: item.ancSetName ? (equippedSetCounts[item.ancSetName] || 0) : 0,
                                })}
                                style={{backgroundImage: `url(${getEmptySlotImage(item.slot)})`}}
                            >   
                                    <img className={`inventory_item_image ${getEnchItemGlowType(item.cat, item.id, item.level)}`} src={getItemIconPath(item.cat, item.id, item.level)}/> 
                            </div>
                            )
                        } else {
                            return (
                            <div 
                                key={item.slot} 
                                className={`item_wrapper item_${item.slot}`}
                            >
                                <img className='inventory_item_image_empty' src={getEmptySlotImage(item.slot)}/>
                            </div>

                            )
                        }
                    }
                }
                )}
                </div>


            <Tooltip
            id="main-tooltip"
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
                        color: getItemTitleColor(info.cat, info.id, info.level, info.isExc, info.isAncient),
                        backgroundColor: info.isAncient ? '#3240ff' : 'transparent',
                        fontSize: '1.12em',
                    }}
                    >
                    {info.isExc && info.cat !== 12 && !isCapeDL(info.cat, info.id) ? 'Excellent ' : ''}
                    {info.isAncient && info.ancSetName ? `${info.ancSetName} `  : ' '}
                    {displayName}
                    {info.level > 0 && ` +${info.level}`}
                    </h5>

                    {isArmor(info.cat) && itemInfo?.defense && <p>Armor: {itemInfo.defense}</p>}
                    {itemInfo?.wingDef && <p>Defense {itemInfo.wingDef}</p>}
                    {itemInfo?.dmgInc && <p>Increase of damage by {itemInfo.dmgInc}%</p>}
                    {itemInfo?.dmgAbsorb && <p>Absorb of {itemInfo.dmgAbsorb}% damage</p>}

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

                    {itemInfo?.reqLevel > 0 && <p>Required level: {itemInfo.reqLevel}</p>}
                    {/* Прочность */}
                    {info.maxDurability > 0 && (
                    <p>Durability: [{info.durability}/{info.maxDurability}]</p>
                    )}

                    {/* Требования по уровню и статам */}
                    {info.requirements?.length > 0 &&
                    info.requirements.map((req, idx) => (
                        <p key={`req-${idx}`}>
                        {req.attribute.replace('Total ', '')} Requirement: {req.value}
                        </p>
                    ))}

                    {/* Подходящие классы (не показываем, если вещь для всех 7 классов) */}
                    {info.qualifiedClasses?.length > 0 && info.qualifiedClasses.length < 7 && (
                    <div className="qualified_classes_wrapper">
                        {info.qualifiedClasses.map((clsName, idx) => (
                        <p key={`cls-${idx}`} className="qualified_class_p">
                            Can be equipped by {clsName}
                        </p>
                        ))}
                    </div>
                    )}

                    {/* Skill */}
                    {info.hasSkill && isWeapon(info.cat) && <p className="skill_luck_add_p">Skill</p>}

                    {/* Harmony Options */}
                    {info.harmonyOptions?.length > 0 &&
                    info.harmonyOptions.map((opt, i) => (
                        <p key={`harm-${i}`} className="harmony_opt_p">
                        {formatItemOptionText(opt)}
                        </p>
                    ))}

                    {/* Luck */}
                    {info.hasLuck && (
                    <>
                        <p className="skill_luck_add_p">Luck (success rate of Jewel of Soul +25%)</p>
                        <p className="skill_luck_add_p">Luck (critical damage rate +5%)</p>
                    </>
                    )}

                    {/* Additional Options (+4..+28) */}
                    {info.addOptions?.length > 0 &&
                    info.addOptions.map((opt, i) => (
                        <p key={`add-${i}`} className="skill_luck_add_p">
                        {formatItemOptionText(opt)}
                        </p>
                    ))}
                    
                    {/* Wing Options */}
                    {info.wingOptions?.length > 0 &&
                    info.wingOptions.map((opt, i) => (
                        <p key={`wing-${i}`} className="skill_luck_add_p">
                        {formatItemOptionText(opt)}
                        </p>
                    ))}

                    {/* Excellent Options с рангами 1-5 */}
                    {info.excOptions?.length > 0 && (
                    <div className="exc_opt_wrapper">
                        {info.excOptions.map((opt, i) => {
                        const rankMeta = EXC_RANK_CONFIG[opt.level || 1];
                        const rankSlug = rankMeta?.label?.toLowerCase() || 'uncommon';

                        return (
                            <p key={`exc-${i}`} className={`exc_opt_p exc_opt_p--${rankSlug}`}>
                            <span>{formatItemOptionText(opt)}</span>
                            {rankMeta && (
                                <span className="exc_rank_badge">
                                {rankMeta.label}
                                </span>
                            )}
                            </p>
                        );
                        })}
                    </div>
                    )}
                    {/* Ancient Options */}
                    {/* Список бонусов Ancient-комплекта с подсветкой активных опций */}
                    {info.ancSetOptions?.length > 0 && (() => {
                    const count = info.equippedSetCount || 0;
                    const activeOptionsLimit =
                        count >= 4 ? info.ancSetOptions.length :
                        count === 3 ? 2 :
                        count === 2 ? 1 : 0;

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
                                className={isActive ? 'anc_opt_p_active' : 'anc_opt_p_grey'}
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
            </div>                   
        </div>
    }
    </>
);
}


export default CharacterCard;
