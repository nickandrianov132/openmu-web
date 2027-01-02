const { pool } = require('../db');
const { logoBufferToHex } = require('../services/guildLogoService');
const { getOnlineData } = require('../services/onlineService');

const LEVEL_ATTR_ID = '560931ad-0901-4342-b7f4-fd2e2fcc0563';
const MASTER_LEVEL_ATTR_ID = '70cd8c10-391a-4c51-9aa4-a854600e3a9f';
const RESETS_ATTR_ID = '89a891a7-f9f9-4ab5-af36-12056e53a5f7';

function mapGuildRole(status) {
  const code = Number(status);
  if (code === 2) return { code, title: 'Guild Master', isMaster: true };
  if (code === 4) return { code, title: 'Assistant Master', isMaster: false };
  if (code === 1) return { code, title: 'Battle Master', isMaster: false };
  return { code, title: 'Member', isMaster: false };
}

class GuildController {
  // GET /api/guild — ТОП-100 гильдий по количеству участников (и Score)
  async getGuildsRanking(req, res) {
    try {
      const query = `
        SELECT
          g."Id" AS id,
          g."Name" AS name,
          g."Score" AS score,
          g."Logo" AS logo,
          ag."Name" AS "allianceGuild",
          COUNT(gm."Id")::int AS "memberCount",
          gm_master."Name" AS "guildMaster",
          gm_master."Id" AS "guildMasterId"
        FROM guild."Guild" g
        LEFT JOIN guild."Guild" ag ON ag."Id" = g."AllianceGuildId"
        LEFT JOIN guild."GuildMember" gm ON gm."GuildId" = g."Id"
        LEFT JOIN LATERAL (
          SELECT c."Id", c."Name"
          FROM guild."GuildMember" m
          JOIN data."Character" c ON c."Id" = m."Id"
          WHERE m."GuildId" = g."Id"
          ORDER BY
            CASE m."Status"
              WHEN 2 THEN 1
              WHEN 4 THEN 2
              WHEN 1 THEN 3
              ELSE 4
            END,
            c."Name" ASC
          LIMIT 1
        ) gm_master ON true
        GROUP BY g."Id", g."Name", g."Score", g."Logo", ag."Name", gm_master."Name", gm_master."Id"
        ORDER BY "memberCount" DESC, g."Score" DESC, g."Name" ASC
        LIMIT 100
      `;
      const { rows } = await pool.query(query);
      const { onlineSet } = getOnlineData();

      const guilds = rows.map((row) => ({
        id: row.id,
        name: row.name,
        score: row.score || 0,
        logo: logoBufferToHex(row.logo),
        allianceGuild: row.allianceGuild || null,
        memberCount: row.memberCount || 0,
        guildMaster: row.guildMaster || 'Unknown',
        guildMasterOnline: row.guildMaster ? onlineSet.has(row.guildMaster) : false,
      }));

      return res.json(guilds);
    } catch (e) {
      console.error('getGuildsRanking error:', e);
      return res.status(500).json({ message: 'Failed to load guilds ranking' });
    }
  }

  // GET /api/guild/:identifier — подробная карточка гильдии по Name или UUID
  async getOneGuild(req, res) {
    try {
      const { identifier } = req.params;
      if (!identifier) {
        return res.status(400).json({ message: 'Guild identifier is required' });
      }

      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(identifier);

      const guildQuery = `
        SELECT
          g."Id" AS id,
          g."Name" AS name,
          g."Score" AS score,
          g."Notice" AS notice,
          g."Logo" AS logo,
          ag."Name" AS "allianceGuild",
          hg."Name" AS "hostilityGuild",
          EXISTS (
            SELECT 1 FROM data."CastleSiegeData" csd
            WHERE csd."OwnerGuildId" = g."Id" AND csd."IsOccupied" = true
          ) AS "isCastleOwner"
        FROM guild."Guild" g
        LEFT JOIN guild."Guild" ag ON ag."Id" = g."AllianceGuildId"
        LEFT JOIN guild."Guild" hg ON hg."Id" = g."HostilityId"
        WHERE ${isUuid ? 'g."Id" = $1::uuid' : 'LOWER(g."Name") = LOWER($1)'}
        LIMIT 1
      `;
      const guildRes = await pool.query(guildQuery, [identifier]);
      if (guildRes.rows.length === 0) {
        return res.status(404).json({ message: 'Guild not found' });
      }

      const guild = guildRes.rows[0];

      const membersQuery = `
        SELECT
          c."Id" AS id,
          c."Name" AS name,
          cc."Number" AS "class",
          gm."Status" AS status,
          COALESCE(lvl."Value", 1)::int AS "cLevel",
          COALESCE(mlvl."Value", 0)::int AS "masterLevel",
          COALESCE(rst."Value", 0)::int AS reset
        FROM guild."GuildMember" gm
        JOIN data."Character" c ON c."Id" = gm."Id"
        LEFT JOIN config."CharacterClass" cc ON cc."Id" = c."CharacterClassId"
        LEFT JOIN data."StatAttribute" lvl
          ON lvl."CharacterId" = c."Id" AND lvl."DefinitionId" = '${LEVEL_ATTR_ID}'
        LEFT JOIN data."StatAttribute" mlvl
          ON mlvl."CharacterId" = c."Id" AND mlvl."DefinitionId" = '${MASTER_LEVEL_ATTR_ID}'
        LEFT JOIN data."StatAttribute" rst
          ON rst."CharacterId" = c."Id" AND rst."DefinitionId" = '${RESETS_ATTR_ID}'
        WHERE gm."GuildId" = $1
        ORDER BY
          CASE gm."Status"
            WHEN 2 THEN 1
            WHEN 4 THEN 2
            WHEN 1 THEN 3
            ELSE 4
          END,
          reset DESC,
          "cLevel" DESC,
          c."Name" ASC
      `;
      const { onlineSet } = getOnlineData();
      const membersRes = await pool.query(membersQuery, [guild.id]);

      const members = membersRes.rows.map((m) => {
        const role = mapGuildRole(m.status);
        return {
          id: m.id,
          name: m.name,
          class: m.class,
          roleCode: role.code,
          roleTitle: role.title,
          isMaster: role.isMaster,
          cLevel: m.cLevel,
          masterLevel: m.masterLevel,
          reset: m.reset,
          online: onlineSet.has(m.name) ? 1 : 0,
        };
      });

      const master = members.find((m) => m.isMaster) || members[0] || null;

      return res.json({
        id: guild.id,
        name: guild.name,
        score: guild.score || 0,
        notice: guild.notice || '',
        logo: logoBufferToHex(guild.logo),
        allianceGuild: guild.allianceGuild || null,
        hostilityGuild: guild.hostilityGuild || null,
        isCastleOwner: Boolean(guild.isCastleOwner),
        guildMaster: master ? master.name : 'Unknown',
        memberCount: members.length,
        members,
      });
    } catch (e) {
      console.error('getOneGuild error:', e);
      return res.status(500).json({ message: 'Failed to load guild info' });
    }
  }
}

module.exports = new GuildController();
