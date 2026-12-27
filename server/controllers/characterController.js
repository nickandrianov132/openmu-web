const { pool } = require('../db');
const { getOnlineData } = require('../services/onlineService');

const ATTR = {
  LEVEL: '560931ad-0901-4342-b7f4-fd2e2fcc0563',
  MASTER_LEVEL: '70cd8c10-391a-4c51-9aa4-a854600e3a9f',
  RESETS: '89a891a7-f9f9-4ab5-af36-12056e53a5f7',
  STRENGTH: '123282fe-fead-448e-ad2c-baece939b4b1',
  AGILITY: '1ae9c014-e3cd-4703-bd05-1b65f5f94ceb',
  VITALITY: '6ca5c3a6-b109-45a5-87a7-fdcb107b4982',
  ENERGY: '01b0ef28-f7a0-46b5-97ba-2b624a54cd75',
  COMMAND: '6af2c9df-3ae4-4721-8462-9a8ec7f56fe4',
};

const BASE_RANKING_SELECT = `
  SELECT 
    a."LoginName" AS "id",
    c."Name" AS "name",
    cc."Number"::int AS "class",
    g."Name" AS "charGuild",
    COALESCE(MAX(CASE WHEN sa."DefinitionId" = '${ATTR.LEVEL}' THEN sa."Value" END), 1)::int AS "cLevel",
    COALESCE(MAX(CASE WHEN sa."DefinitionId" = '${ATTR.MASTER_LEVEL}' THEN sa."Value" END), 0)::int AS "masterLevel",
    COALESCE(MAX(CASE WHEN sa."DefinitionId" = '${ATTR.RESETS}' THEN sa."Value" END), 0)::int AS "reset",
    0::int AS "gReset"
  FROM data."Character" c
  LEFT JOIN data."Account" a ON c."AccountId" = a."Id"
  LEFT JOIN config."CharacterClass" cc ON c."CharacterClassId" = cc."Id"
  LEFT JOIN guild."GuildMember" gm ON gm."Id" = c."Id"
  LEFT JOIN guild."Guild" g ON gm."GuildId" = g."Id"
  LEFT JOIN data."StatAttribute" sa ON sa."CharacterId" = c."Id"
    AND sa."DefinitionId" = ANY($1::uuid[])
`;

class CharacterController {
  // 1. GET /api/character — общий рейтинг (ТОП-100)
  async getCharacter(req, res, next) {
    try {
      const attrIds = [ATTR.LEVEL, ATTR.MASTER_LEVEL, ATTR.RESETS];
      const query = `
        ${BASE_RANKING_SELECT}
        GROUP BY a."LoginName", c."Id", c."Name", cc."Number", g."Name"
        ORDER BY "reset" DESC, "masterLevel" DESC, "cLevel" DESC
        LIMIT 100;
      `;

      const { rows } = await pool.query(query, [attrIds]);
      const { onlineSet } = getOnlineData();

      return res.json(
        rows.map((char) => ({
          ...char,
          online: onlineSet.has(char.name) ? 1 : 0,
        }))
      );
    } catch (err) {
      console.error('Error in getCharacter:', err);
      return next(err);
    }
  }

  // 2. GET /api/character/sorted?class=... — сортировка/фильтр по базовому классу
  async getSortedCharacter(req, res, next) {
    try {
      const classId = Number(req.query.class);
      const attrIds = [ATTR.LEVEL, ATTR.MASTER_LEVEL, ATTR.RESETS];

      // Фильтруем по семейству класса (0..2 = DW, 16..18 = DK, 32..34 = Elf и т.д.)
      const hasClassFilter = !Number.isNaN(classId);
      const query = `
        ${BASE_RANKING_SELECT}
        ${hasClassFilter ? 'WHERE cc."Number" BETWEEN $2 AND $2 + 3' : ''}
        GROUP BY a."LoginName", c."Id", c."Name", cc."Number", g."Name"
        ORDER BY "reset" DESC, "masterLevel" DESC, "cLevel" DESC
        LIMIT 100;
      `;

      const params = hasClassFilter ? [attrIds, classId] : [attrIds];
      const { rows } = await pool.query(query, params);
      const { onlineSet } = getOnlineData();

      return res.json(
        rows.map((char) => ({
          ...char,
          online: onlineSet.has(char.name) ? 1 : 0,
        }))
      );
    } catch (err) {
      console.error('Error in getSortedCharacter:', err);
      return next(err);
    }
  }

  // 3. GET /api/character/top3 — ТОП-5 для виджета TopPlayers.jsx
  async getTop5Character(req, res, next) {
    try {
      const attrIds = [ATTR.LEVEL, ATTR.MASTER_LEVEL, ATTR.RESETS];
      const query = `
        ${BASE_RANKING_SELECT}
        WHERE LOWER(a."LoginName") NOT IN ('admin', 'admin1', 'admin2')
        GROUP BY a."LoginName", c."Id", c."Name", cc."Number", g."Name"
        ORDER BY "reset" DESC, "masterLevel" DESC, "cLevel" DESC
        LIMIT 5;
      `;

      const { rows } = await pool.query(query, [attrIds]);
      const { onlineSet } = getOnlineData();

      return res.json(
        rows.map((char) => ({
          ...char,
          online: onlineSet.has(char.name) ? 1 : 0,
        }))
      );
    } catch (err) {
      console.error('Error in getTop5Character:', err);
      return next(err);
    }
  }

  // 4. GET /api/character/:id — полная карточка персонажа
  async getOneCharacter(req, res, next) {
    try {
      const name = req.params.id;
      const attrIds = Object.values(ATTR);

      const query = `
        SELECT 
          c."Name" AS "cName",
          cc."Number"::int AS "cClass",
          g."Name" AS "charGuild",
          gm_def."Number"::int AS "mapNumber",
          c."PositionX"::int AS "mapX",
          c."PositionY"::int AS "mapY",
          0::int AS "cGrandReset",
          COALESCE(MAX(CASE WHEN sa."DefinitionId" = '${ATTR.LEVEL}' THEN sa."Value" END), 1)::int AS "cLevel",
          COALESCE(MAX(CASE WHEN sa."DefinitionId" = '${ATTR.MASTER_LEVEL}' THEN sa."Value" END), 0)::int AS "masterLevel",
          COALESCE(MAX(CASE WHEN sa."DefinitionId" = '${ATTR.RESETS}' THEN sa."Value" END), 0)::int AS "cReset",
          COALESCE(MAX(CASE WHEN sa."DefinitionId" = '${ATTR.STRENGTH}' THEN sa."Value" END), 0)::int AS "cStr",
          COALESCE(MAX(CASE WHEN sa."DefinitionId" = '${ATTR.AGILITY}' THEN sa."Value" END), 0)::int AS "cAgi",
          COALESCE(MAX(CASE WHEN sa."DefinitionId" = '${ATTR.VITALITY}' THEN sa."Value" END), 0)::int AS "cVit",
          COALESCE(MAX(CASE WHEN sa."DefinitionId" = '${ATTR.ENERGY}' THEN sa."Value" END), 0)::int AS "cEne",
          COALESCE(MAX(CASE WHEN sa."DefinitionId" = '${ATTR.COMMAND}' THEN sa."Value" END), 0)::int AS "cCmd"
        FROM data."Character" c
        LEFT JOIN config."CharacterClass" cc ON c."CharacterClassId" = cc."Id"
        LEFT JOIN config."GameMapDefinition" gm_def ON c."CurrentMapId" = gm_def."Id"
        LEFT JOIN guild."GuildMember" gm ON gm."Id" = c."Id"
        LEFT JOIN guild."Guild" g ON gm."GuildId" = g."Id"
        LEFT JOIN data."StatAttribute" sa ON sa."CharacterId" = c."Id"
          AND sa."DefinitionId" = ANY($2::uuid[])
        WHERE LOWER(c."Name") = LOWER($1)
        GROUP BY c."Id", c."Name", cc."Number", g."Name", gm_def."Number", c."PositionX", c."PositionY"
        LIMIT 1;
      `;

      const { rows } = await pool.query(query, [name, attrIds]);
      if (rows.length === 0) {
        return res.status(404).json({ message: 'Character not found' });
      }

      const { onlineSet } = getOnlineData();
      return res.json({
        ...rows[0],
        online: onlineSet.has(rows[0].cName) ? 1 : 0,
      });
    } catch (err) {
      console.error('Error in getOneCharacter:', err);
      return next(err);
    }
  }

   // 5. GET /api/character/inventory/:id — 12 слотов экипировки с опциями и Ancient-сетами
 async getCharInventory(req, res, next) {
    try {
      const id = req.params.id;
      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);

      const query = `
        SELECT 
          i."ItemSlot"::int AS "slot",
          i."Level"::int AS "level",
          i."Durability"::int AS "durability",
          id_def."Durability"::int AS "maxDurability",
          (
            SELECT COALESCE(
              json_agg(
                json_build_object(
                  'attribute', split_part(req_ad."Designation", '||', 1),
                  'value', ar."MinimumValue"::int
                )
              ),
              '[]'::json
            )
            FROM config."AttributeRequirement" ar
            JOIN config."AttributeDefinition" req_ad ON ar."AttributeId" = req_ad."Id"
            WHERE ar."ItemDefinitionId" = id_def."Id"
              AND ar."MinimumItemLevel" <= i."Level"
          ) AS "requirements",
          (
            SELECT COALESCE(
              json_agg(split_part(qcc."Name", '||', 1) ORDER BY qcc."Number" ASC),
              '[]'::json
            )
            FROM config."ItemDefinitionCharacterClass" idcc
            JOIN config."CharacterClass" qcc ON idcc."CharacterClassId" = qcc."Id"
            WHERE idcc."ItemDefinitionId" = id_def."Id"
              AND qcc."CanGetCreated" = true
          ) AS "qualifiedClasses",
          i."SocketCount"::int AS "socketCount",
          i."HasSkill" AS "hasSkill",
          id_def."Group"::int AS "cat",
          id_def."Number"::int AS "id",
          split_part(id_def."Name", '||', 1) AS "name",
          MAX(split_part(isg."Name", '||', 1)) AS "ancSetName",
          (
            SELECT COALESCE(
              json_agg(
                json_build_object(
                  'number', set_opt."Number",
                  'attribute', split_part(COALESCE(set_ad_lvl."Designation", set_ad."Designation"), '||', 1),
                  'value', COALESCE(set_cve_lvl."Value", set_cve."Value"),
                  'aggregateType', COALESCE(set_cve_lvl."AggregateType", set_cve."AggregateType")
                )
                ORDER BY set_opt."Number" ASC
              ),
              '[]'::json
            )
            FROM config."IncreasableItemOption" set_opt
            LEFT JOIN config."PowerUpDefinition" set_pud ON set_opt."PowerUpDefinitionId" = set_pud."Id"
            LEFT JOIN config."AttributeDefinition" set_ad ON set_pud."TargetAttributeId" = set_ad."Id"
            LEFT JOIN config."PowerUpDefinitionValue" set_cve ON set_pud."BoostId" = set_cve."Id"
            LEFT JOIN config."ItemOptionOfLevel" set_iool ON set_iool."IncreasableItemOptionId" = set_opt."Id" AND set_iool."Level" = 1
            LEFT JOIN config."PowerUpDefinition" set_pud_lvl ON set_iool."PowerUpDefinitionId" = set_pud_lvl."Id"
            LEFT JOIN config."AttributeDefinition" set_ad_lvl ON set_pud_lvl."TargetAttributeId" = set_ad_lvl."Id"
            LEFT JOIN config."PowerUpDefinitionValue" set_cve_lvl ON set_pud_lvl."BoostId" = set_cve_lvl."Id"
            WHERE set_opt."ItemOptionDefinitionId" = (array_agg(isg."OptionsId") FILTER (WHERE isg."OptionsId" IS NOT NULL))[1]
          ) AS "ancSetOptions",
          COALESCE(
            json_agg(
              json_build_object(
                'type', split_part(iopt."Name", '||', 1),
                'number', io_def."Number",
                'level', iol."Level",
                'attribute', split_part(COALESCE(ad_lvl."Designation", ad."Designation"), '||', 1),
                'value', COALESCE(cve_lvl."Value", cve."Value"),
                'aggregateType', COALESCE(cve_lvl."AggregateType", cve."AggregateType")
              )
              ORDER BY iopt."Name", io_def."Number"
            ) FILTER (WHERE iol."Id" IS NOT NULL),
            '[]'
          ) AS "options"
        FROM data."Character" c
        JOIN data."Item" i ON i."ItemStorageId" = c."InventoryId"
        JOIN config."ItemDefinition" id_def ON i."DefinitionId" = id_def."Id"
        -- Прямая связь предмета в инвентаре с Ancient-сетом
        LEFT JOIN data."ItemItemOfItemSet" iiois ON iiois."ItemId" = i."Id"
        LEFT JOIN config."ItemOfItemSet" iois ON iiois."ItemOfItemSetId" = iois."Id"
        LEFT JOIN config."ItemSetGroup" isg ON iois."ItemSetGroupId" = isg."Id"
        -- Остальные опции предмета (Excellent, Luck, Option, Wing, Harmony)
        LEFT JOIN data."ItemOptionLink" iol ON iol."ItemId" = i."Id"
        LEFT JOIN config."IncreasableItemOption" io_def ON iol."ItemOptionId" = io_def."Id"
        LEFT JOIN config."ItemOptionType" iopt ON io_def."OptionTypeId" = iopt."Id"
        -- Базовый буст опции
        LEFT JOIN config."PowerUpDefinition" pud ON io_def."PowerUpDefinitionId" = pud."Id"
        LEFT JOIN config."AttributeDefinition" ad ON pud."TargetAttributeId" = ad."Id"
        LEFT JOIN config."PowerUpDefinitionValue" cve ON pud."BoostId" = cve."Id"
        -- Уровневый/ранговый буст опции
        LEFT JOIN config."ItemOptionOfLevel" iool ON iool."IncreasableItemOptionId" = io_def."Id" AND iool."Level" = iol."Level"
        LEFT JOIN config."PowerUpDefinition" pud_lvl ON iool."PowerUpDefinitionId" = pud_lvl."Id"
        LEFT JOIN config."AttributeDefinition" ad_lvl ON pud_lvl."TargetAttributeId" = ad_lvl."Id"
        LEFT JOIN config."PowerUpDefinitionValue" cve_lvl ON pud_lvl."BoostId" = cve_lvl."Id"
        WHERE ${isUuid ? 'c."Id" = $1' : 'LOWER(c."Name") = LOWER($1)'}
          AND i."ItemSlot" BETWEEN 0 AND 11
        GROUP BY i."Id", i."ItemSlot", i."Level", i."Durability", id_def."Durability", i."SocketCount", i."HasSkill",
                id_def."Id", id_def."Group", id_def."Number", id_def."Name"
        ORDER BY i."ItemSlot" ASC;
      `;

      const { rows } = await pool.query(query, [id]);

      const formatted = rows.map((item) => {
        const excOptions = item.options.filter((o) => o.type?.includes('Excellent'));
        const ancOptions = item.options.filter((o) => o.type?.includes('Ancient'));
        const harmonyOptions = item.options.filter((o) => o.type?.includes('Harmony'));
        const wingOptions = item.options.filter((o) => o.type?.includes('Wing'));
        const addOptions = item.options.filter((o) => o.type === 'Option');
        const hasLuck = item.options.some((o) => o.type?.includes('Luck'));

        return {
          ...item,
          isExc: excOptions.length > 0,
          isAncient: Boolean(item.ancSetName) || ancOptions.length > 0,
          hasLuck,
          excOptions,
          ancOptions,
          harmonyOptions,
          wingOptions,
          addOptions,
        };

      });

      const equippedMap = new Map(formatted.map((item) => [item.slot, item]));
      const slots = Array.from({ length: 12 }, (_, slot) =>
        equippedMap.has(slot) ? equippedMap.get(slot) : { slot, cat: null, id: null }
      );

      return res.json(slots);
    } catch (err) {
      console.error('Error in getCharInventory:', err);
      return next(err);
    }
  }


    // 2. GET /api/character/sorted?class=DW|DK|FE|Summ|MG|DL|RF — ТОП-100 по классу
  async getSortedCharacter(req, res, next) {
    try {
      const CLASS_MAP = {
        DW: Array.of(0, 2, 3),
        DK: Array.of(4, 6, 7),
        FE: Array.of(8, 10, 11),
        MG: Array.of(12, 13),
        DL: Array.of(16, 17),
        Summ: Array.of(20, 22, 23),
        RF: Array.of(24, 25),
      };

      const classKey = req.query.class;
      const classNumbers = CLASS_MAP[classKey] || null;
      const attrIds = [ATTR.LEVEL, ATTR.MASTER_LEVEL, ATTR.RESETS];

      const query = `
        ${BASE_RANKING_SELECT}
        ${classNumbers ? 'WHERE cc."Number" = ANY($2::int[])' : ''}
        GROUP BY a."LoginName", c."Id", c."Name", cc."Number", g."Name"
        ORDER BY "reset" DESC, "masterLevel" DESC, "cLevel" DESC
        LIMIT 100;
      `;

      const params = classNumbers ? [attrIds, classNumbers] : [attrIds];
      const { rows } = await pool.query(query, params);
      const { onlineSet } = getOnlineData();

      return res.json(
        rows.map((char) => ({
          ...char,
          online: onlineSet.has(char.name) ? 1 : 0,
        }))
      );
    } catch (err) {
      console.error('Error in getSortedCharacter:', err);
      return next(err);
    }
  }

}

module.exports = new CharacterController();

