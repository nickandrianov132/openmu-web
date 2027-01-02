import { GiCrown } from 'react-icons/gi';
import { checkCharClass } from '../../../utils/functions';
import { useNavigate } from 'react-router';
import { CHARACTER_CARD_ROUTE } from '../../../utils/constants';
import OnlineIndicator from './OnlineIndicator';
import VipBadge from './VipBadge';

const RankingsPodium = ({topThree}) => {
    const navigate = useNavigate();

    const handleRowClick = (name) => {
        navigate(`${CHARACTER_CARD_ROUTE}/${name}`);
    };
    return (
        <div className="podium_wrapper">
          {topThree.map((char, index) => {
            const rank = index + 1;
            return (
              <div
                key={char.name}
                className={`podium_card rank_${rank}`}
                onClick={() => handleRowClick(char.name)}
              >
                <div className="podium_crown">
                  {rank === 1 ? <GiCrown /> : `#${rank}`}
                </div>
                <div className="podium_header">
                  <OnlineIndicator online={char.online} />
                  <span className="podium_name">{char.name}</span>
                  {/* VIP-значок на подиуме */}
                  <VipBadge
                    vipType={char.vipType}
                    vipDateExpire={char.vipDateExpire}
                  />
                </div>
                <div className="podium_class">{checkCharClass(char.class)}</div>
                <div className="podium_guild">
                  {char.charGuild ? `[${char.charGuild}]` : "No Guild"}
                </div>
                <div className="podium_stats">
                  <div className="stat_box">
                    <span className="stat_label">LVL / ML</span>
                    <span className="stat_val">
                      {char.cLevel}
                      <sup>{char.masterLevel}</sup>
                    </span>
                  </div>
                  <div className="stat_box">
                    <span className="stat_label">RESET</span>
                    <span className="stat_val highlight">
                      {char.reset}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
    );
}

export default RankingsPodium;
