const { pool } = require('../db');
const { logoBufferToHex } = require('../services/guildLogoService');

class CastleController {
  async getCastleInfo(req, res) {
    try {
      // 1. Владелец замка из data."CastleSiegeData" + гильдия + ГМ (Status = 255 или 100 в OpenMU — берем максимальный Status в гильдии)
      const castleQuery = `
        SELECT
          csd."IsOccupied" AS occupy,
          g."Id" AS "ownerGuildId",
          g."Name" AS "ownerGuild",
          g."Logo" AS "ownerLogo",
          gm_char."Name" AS "gMaster"
        FROM data."CastleSiegeData" csd
        LEFT JOIN guild."Guild" g ON g."Id" = csd."OwnerGuildId"
        LEFT JOIN LATERAL (
          SELECT c."Name"
          FROM guild."GuildMember" gm
          JOIN data."Character" c ON c."Id" = gm."Id"
          WHERE gm."GuildId" = g."Id"
          ORDER BY
            CASE gm."Status"
              WHEN 2 THEN 1
              WHEN 4 THEN 2
              WHEN 1 THEN 3
              ELSE 4
            END,
            c."Name" ASC
          LIMIT 1
        ) gm_char ON true
        LIMIT 1
      `;
      const castleRes = await pool.query(castleQuery);
      const row = castleRes.rows[0] || {};

      // 2. Зарегистрированные на осаду гильдии из data."CastleSiegeGuildRegistration"
      const regQuery = `
        SELECT
          r."GuildId" AS id,
          COALESCE(g."Name", r."GuildName") AS name,
          r."Marks" AS marks,
          r."RegistrationOrder" AS "registrationOrder",
          g."Logo" AS logo,
          (SELECT COUNT(*)::int FROM guild."GuildMember" gm WHERE gm."GuildId" = r."GuildId") AS "memberCount"
        FROM data."CastleSiegeGuildRegistration" r
        LEFT JOIN guild."Guild" g ON g."Id" = r."GuildId"
        ORDER BY r."Marks" DESC, r."RegistrationOrder" ASC
      `;
      const regRes = await pool.query(regQuery);

      const registeredGuilds = regRes.rows.map((g) => ({
        id: g.id,
        name: g.name,
        marks: g.marks || 0,
        registrationOrder: g.registrationOrder,
        memberCount: g.memberCount || 0,
        logo: logoBufferToHex(g.logo),
      }));

      return res.json({
        occupy: Boolean(row.occupy && row.ownerGuild),
        ownerGuildId: row.ownerGuildId || null,
        ownerGuild: row.ownerGuild || null,
        ownerLogo: logoBufferToHex(row.ownerLogo),
        gMaster: row.gMaster || null,
        registeredGuilds,
      });
    } catch (e) {
      console.error('getCastleInfo error:', e);
      return res.status(500).json({ message: 'Failed to load Castle Siege info' });
    }
  }
}

module.exports = new CastleController();
