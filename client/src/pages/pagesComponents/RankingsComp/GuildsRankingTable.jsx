import { useNavigate } from "react-router-dom";
import { GiAxeSword, GiCrown, GiStarsStack } from "react-icons/gi";
import { useFetchAllGuildsQuery } from "../../../services/guildApi";
import { GUILD_CARD_ROUTE } from "../../../utils/constants";
import GuildEmblem from "../../../components/GuildEmblem";
import OnlineIndicator from "./OnlineIndicator";
import Spinner from "../../../components/Spinner";

const renderRankBadge = (rank) => {
  if (rank === 1) return <div className="rank_star gold"><GiCrown /> {rank}</div>;
  if (rank === 2) return <div className="rank_star silver"><GiStarsStack /> {rank}</div>;
  if (rank === 3) return <div className="rank_star bronze"><GiStarsStack /> {rank}</div>;
  return <div className="rank_star default"><GiAxeSword /> {rank}</div>;
};

const GuildsRankingTable = () => {
  const { data: guilds = [], isLoading, isError } = useFetchAllGuildsQuery();
  const navigate = useNavigate();

  if (isLoading) return <Spinner />;
  if (isError) {
    return <div className="rankings_error">Failed to load guilds ranking. Try again later.</div>;
  }

  const handleGuildClick = (guildName) => {
    navigate(`${GUILD_CARD_ROUTE}/${encodeURIComponent(guildName)}`);
  };

  return (
    <table className="rankings_table">
      <thead>
        <tr>
          <th className="th_num"># Top</th>
          <th className="th_class">Emblem</th>
          <th className="th_name">Guild Name</th>
          <th className="th_guild">Guild Master</th>
          <th className="th_lvl">Score</th>
          <th className="th_reset">Members</th>
        </tr>
      </thead>
      <tbody className="rankings_tbody">
        {guilds.length === 0 ? (
          <tr>
            <td colSpan={6} style={{ textAlign: "center", padding: "1.5em", opacity: 0.7 }}>
              No guilds created yet
            </td>
          </tr>
        ) : (
          guilds.map((guild, index) => {
            const rank = index + 1;
            return (
              <tr key={guild.id} onClick={() => handleGuildClick(guild.name)}>
                <td>{renderRankBadge(rank)}</td>
                <td className="td_class">
                  <div style={{ display: "flex", justifyContent: "center" }}>
                    <GuildEmblem logo={guild.logo} size={32} />
                  </div>
                </td>
                <td className="td_name">
                  <div className="player_cell">
                    <span>{guild.name}</span>
                    {guild.allianceGuild && (
                      <span style={{ fontSize: "0.8em", opacity: 0.65 }}>
                        (Ally: {guild.allianceGuild})
                      </span>
                    )}
                  </div>
                </td>
                <td className="td_guild">
                  <div className="player_cell" style={{ justifyContent: "center" }}>
                    <OnlineIndicator online={guild.guildMasterOnline ? 1 : 0} />
                    <span>{guild.guildMaster}</span>
                  </div>
                </td>
                <td className="td_lvl">{guild.score}</td>
                <td className="td_reset">
                  <span className="reset_num">{guild.memberCount}</span>
                </td>
              </tr>
            );
          })
        )}
      </tbody>
      <tfoot>
        <tr>
          <td className="table_footer_td" colSpan={6}>
            Top Guilds • MU-Void
          </td>
        </tr>
      </tfoot>
    </table>
  );
};

export default GuildsRankingTable;
