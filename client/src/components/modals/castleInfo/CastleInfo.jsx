import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { GiCastle, GiCrown } from "react-icons/gi";
import { useFetchCastleInfoQuery } from "../../../services/castleApi";
import { useFetchServerTimeQuery } from "../../../services/serverTimeApi";
import GuildEmblem from "../../GuildEmblem";
import { GUILD_CARD_ROUTE } from "../../../utils/constants";

const HOUR_MS = 3600 * 1000;
const DAY_MS = 24 * HOUR_MS;
const WARNING_MS = 30 * 60 * 1000; // Подсветка за 30 минут до осады

const formatCountdown = (diffMs) => {
  if (diffMs <= 0) return "00h 00m 00s";
  const days = Math.floor(diffMs / DAY_MS);
  const hours = Math.floor((diffMs % DAY_MS) / HOUR_MS);
  const minutes = Math.floor((diffMs % HOUR_MS) / (60 * 1000));
  const seconds = Math.floor((diffMs % (60 * 1000)) / 1000);

  const pad = (n) => String(n).padStart(2, "0");
  return days > 0
    ? `${days}d ${pad(hours)}h ${pad(minutes)}m ${pad(seconds)}s`
    : `${pad(hours)}h ${pad(minutes)}m ${pad(seconds)}s`;
};

// Расчет 7-дневного цикла OpenMU по серверному времени:
// Вс (0) 00:00 -> Пн (1) 00:00: Idle / Break
// Пн (1) 00:00 -> Вт (2) 00:00: Registration (State 1)
// Вт (2) 00:00 -> Ср (3) 00:00: Sign Prep (State 2)
// Ср (3) 00:00 -> Пт (5) 00:00: Sign of Lord (State 3-4)
// Пт (5) 00:00 -> Сб (6) 18:00: Guilds Selection / Prep (State 5)
// Сб (6) 18:00 -> Сб (6) 20:00: Battle Ongoing! (State 6)
// Сб (6) 20:00 -> Сб (6) 22:05: Cycle Ending (State 7-8)
// Сб (6) 22:05 -> Вс (0) 00:00: Cycle Ended (State 9)
const computeWeeklySiegeState = (serverMs) => {
  const now = new Date(serverMs);
  const day = now.getDay(); // 0 = Sun, 1 = Mon, ..., 6 = Sat

  // Начало текущего понедельника 00:00:00.000
  const daysSinceMonday = (day + 6) % 7;
  const mondayStart = new Date(now);
  mondayStart.setHours(0, 0, 0, 0);
  mondayStart.setDate(mondayStart.getDate() - daysSinceMonday);
  const mondayMs = mondayStart.getTime();

  const tuesdayMs = mondayMs + 1 * DAY_MS;
  const wednesdayMs = mondayMs + 2 * DAY_MS;
  const fridayMs = mondayMs + 4 * DAY_MS;
  const battleStartMs = mondayMs + 5 * DAY_MS + 18 * HOUR_MS; // Суббота 18:00
  const battleEndMs = mondayMs + 5 * DAY_MS + 20 * HOUR_MS;   // Суббота 20:00
  const cycleEndMs = mondayMs + 5 * DAY_MS + 22 * HOUR_MS + 5 * 60 * 1000; // Суббота 22:05
  const nextMondayMs = mondayMs + 7 * DAY_MS;

  if (serverMs < tuesdayMs) {
    const diff = battleStartMs - serverMs;
    return {
      stage: "Registration",
      label: "Battle Starts:",
      timer: formatCountdown(diff),
      isSoon: false,
      isLive: false,
    };
  }
  if (serverMs < wednesdayMs) {
    const diff = battleStartMs - serverMs;
    return {
      stage: "Sign Prep",
      label: "Battle Starts:",
      timer: formatCountdown(diff),
      isSoon: false,
      isLive: false,
    };
  }
  if (serverMs < fridayMs) {
    const diff = battleStartMs - serverMs;
    return {
      stage: "Sign of Lord",
      label: "Battle Starts:",
      timer: formatCountdown(diff),
      isSoon: false,
      isLive: false,
    };
  }
  if (serverMs < battleStartMs) {
    const diff = battleStartMs - serverMs;
    return {
      stage: diff <= WARNING_MS ? "Preparation" : "Guilds Selection",
      label: "Battle Starts:",
      timer: formatCountdown(diff),
      isSoon: diff > 0 && diff <= WARNING_MS,
      isLive: false,
    };
  }
  if (serverMs < battleEndMs) {
    const diff = battleEndMs - serverMs;
    return {
      stage: "Battle Ongoing!",
      label: "Battle Ends:",
      timer: formatCountdown(diff),
      isSoon: false,
      isLive: true,
    };
  }
  if (serverMs < cycleEndMs) {
    const diff = cycleEndMs - serverMs;
    return {
      stage: "Cycle Ending",
      label: "Results In:",
      timer: formatCountdown(diff),
      isSoon: false,
      isLive: false,
    };
  }

  // Суббота после 22:05 и всё Воскресенье — ожидание нового цикла в Понедельник 00:00
  const diffToNextCycle = nextMondayMs - serverMs;
  return {
    stage: "Idle / Break",
    label: "Next Cycle:",
    timer: formatCountdown(diffToNextCycle),
    isSoon: false,
    isLive: false,
  };
};

const CastleInfo = () => {
  const { data: castleInfo, isSuccess } = useFetchCastleInfoQuery();
  const { data: serverTime, isSuccess: isTimeSuccess } = useFetchServerTimeQuery();
  const navigate = useNavigate();

  const [offset, setOffset] = useState(0);
  const [siegeState, setSiegeState] = useState({
    stage: "Loading...",
    label: "Battle Starts:",
    timer: "00h 00m 00s",
    isSoon: false,
    isLive: false,
  });

  useEffect(() => {
    if (isTimeSuccess && serverTime) {
      setOffset(Date.now() - Date.parse(serverTime));
    }
  }, [isTimeSuccess, serverTime]);

  useEffect(() => {
    const updateTimer = () => {
      const currentServerMs = Date.now() - offset;
      setSiegeState(computeWeeklySiegeState(currentServerMs));
    };

    updateTimer();
    const intervalId = setInterval(updateTimer, 1000);
    return () => clearInterval(intervalId);
  }, [offset]);

  const containerClasses = [
    "castle_info_container",
    siegeState.isSoon ? "siege_soon" : "",
    siegeState.isLive ? "siege_live" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <>
      {isSuccess && castleInfo && (
        <div className={containerClasses}>
          <div className="castle_header_wrapper">
            <GiCastle className="castle_emblem" />
            <h4>Castle Siege</h4>
          </div>

          <div className="cs_info_wrapper">
            <div className="cs_title">Stage:</div>
            <div
              className={`cs_stage_badge ${
                siegeState.isLive ? "live" : siegeState.isSoon ? "soon" : ""
              }`}
            >
              {siegeState.stage}
            </div>
          </div>

          <div className="cs_info_wrapper">
            <div className="cs_title">{siegeState.label}</div>
            <div
              className={`cs_timer_badge ${
                siegeState.isLive ? "live" : siegeState.isSoon ? "soon" : ""
              }`}
            >
              {siegeState.timer}
            </div>
          </div>

          <div className="cs_info_wrapper owner_row">
            <div className="cs_title_owner">
              <span>CS Owner:</span>
            </div>
            {castleInfo.occupy ? (
              <div
                className="cs_info_owner"
                style={{ cursor: "pointer" }}
                onClick={() => navigate(`${GUILD_CARD_ROUTE}/${castleInfo.ownerGuild}`)}
              >
                <GuildEmblem logo={castleInfo.ownerLogo} size={20} />
                <span>{castleInfo.ownerGuild}</span>
                <GiCrown className="owner_guild_emblem" />
              </div>
            ) : (
              <div className="cs_info_owner unoccupied">N/A</div>
            )}
          </div>

          {/* Список зарегистрированных на осаду гильдий */}
          <div className="cs_registered_section">
            <div className="cs_registered_header">
              <span>Registered Guilds:</span>
              <span className="cs_registered_count">
                {castleInfo.registeredGuilds?.length || 0}
              </span>
            </div>

            {castleInfo.registeredGuilds && castleInfo.registeredGuilds.length > 0 ? (
              <div className="cs_registered_logos">
                {castleInfo.registeredGuilds.map((guild) => (
                  <div
                    key={guild.id || guild.name}
                    className="cs_reg_guild_item"
                    title={`${guild.name} (Signs: ${guild.marks ?? 0})`}
                    onClick={() => navigate(`${GUILD_CARD_ROUTE}/${guild.name}`)}
                  >
                    <GuildEmblem logo={guild.logo} size={22} />
                  </div>
                ))}
              </div>
            ) : (
              <div className="cs_registered_empty">No guilds registered yet</div>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default CastleInfo;
