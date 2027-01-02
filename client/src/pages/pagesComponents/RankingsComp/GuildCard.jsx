import { useParams, useNavigate } from "react-router-dom";
import { GiCastle, GiCrown, GiShield } from "react-icons/gi";
import { useFetchOneGuildQuery } from "../../../services/guildApi";
import { CHARACTER_CARD_ROUTE, RANKINGS_ROUTE } from "../../../utils/constants";
import { checkCharClass } from "../../../utils/functions";
import GuildEmblem from "../../../components/GuildEmblem";
import OnlineIndicator from "./OnlineIndicator";
import Spinner from "../../../components/Spinner";

const GuildCard = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: guild, isLoading, isError } = useFetchOneGuildQuery(id);

  if (isLoading) return <Spinner />;
  if (isError || !guild) {
    return (
      <div className="char_card_container" style={{ textAlign: "center", padding: "2em" }}>
        <h3>Guild not found</h3>
        <button
          type="button"
          className="sort_btn"
          style={{ marginTop: "1em" }}
          onClick={() => navigate(RANKINGS_ROUTE)}
        >
          Back to Rankings
        </button>
      </div>
    );
  }

  return (
    <div className="char_card_container">
      {/* Шапка карточки гильдии */}
      <div className="char_card_info_wrapper">
        <div
          className="char_card_img_div"
          style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: "1.5em" }}
        >
          <GuildEmblem logo={guild.logo} size={112} />
        </div>

        <div className="char_card_details_div">
          <div className="char_card_header">
            <div className="char_title_group">
              <h4 className="char_name">{guild.name}</h4>
              {guild.isCastleOwner && (
                <span className="char_class" style={{ display: "inline-flex", alignItems: "center", gap: "0.35em" }}>
                  <GiCastle /> Castle Owner
                </span>
              )}
            </div>

            <div className="char_meta_group">
              <span className="cm_char_guild">
                <GiCrown /> GM: {guild.guildMaster}
              </span>
              {guild.allianceGuild && (
                <span className="cm_char_guild">
                  <GiShield /> Alliance: {guild.allianceGuild}
                </span>
              )}
            </div>
          </div>

          <div className="char_stats_grid">
            <div className="stat_cell highlight">
              <span className="stat_label">Members</span>
              <span className="stat_val">{guild.memberCount}</span>
            </div>
            <div className="stat_cell highlight">
              <span className="stat_label">Guild Score</span>
              <span className="stat_val">{guild.score}</span>
            </div>
            <div className="stat_cell">
              <span className="stat_label">Hostility</span>
              <span className="stat_val">{guild.hostilityGuild || "None"}</span>
            </div>
          </div>

          {/* {guild.notice && (
            <div
              style={{
                marginTop: "0.9em",
                padding: "0.65em 0.9em",
                borderRadius: "8px",
                background: "rgba(255, 255, 255, 0.04)",
                fontSize: "0.9em",
                opacity: 0.85,
              }}
            >
              <b>Guild Notice:</b> {guild.notice}
            </div>
          )} */}
        </div>
      </div>

      {/* Таблица состава гильдии */}
      <div style={{ marginTop: "1.5em" }}>
        <table className="rankings_table">
          <thead>
            <tr>
              <th className="th_num">#</th>
              <th className="th_name">Member</th>
              <th className="th_guild">Position</th>
              <th className="th_class">Class</th>
              <th className="th_lvl">
                Level<sup className="sup_mLevel">ML</sup>
              </th>
              <th className="th_reset">Reset</th>
            </tr>
          </thead>
          <tbody className="rankings_tbody">
            {guild.members.map((member, idx) => (
              <tr
                key={member.id}
                onClick={() => navigate(`${CHARACTER_CARD_ROUTE}/${encodeURIComponent(member.name)}`)}
              >
                <td>{idx + 1}</td>
                <td className="td_name">
                  <div className="player_cell">
                    <OnlineIndicator online={member.online} />
                    <span>{member.name}</span>
                  </div>
                </td>
                <td className="td_guild">
                  <span style={{ fontWeight: member.isMaster ? 700 : 500, color: member.isMaster ? "#ffd166" : "inherit" }}>
                    {member.roleTitle}
                  </span>
                </td>
                <td className="td_class">
                  <span className={`class_badge class_${member.class}`}>
                    {checkCharClass(member.class)}
                  </span>
                </td>
                <td className="td_lvl">
                  {member.cLevel}
                  <sup className="sup_mLevel">{member.masterLevel}</sup>
                </td>
                <td className="td_reset">
                  <span className="reset_num">{member.reset}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default GuildCard;
