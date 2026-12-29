const { pool } = require('../db');
const { v4: uuidv4 } = require('uuid'); // или crypto.randomUUID() в Node 18+
const crypto = require('crypto');

const STORAGE_COLS = 8;
const STORAGE_ROWS = 15;
const TOTAL_SLOTS = STORAGE_COLS * STORAGE_ROWS; // 120


/**
 * Форматирует сырые строки из PostgreSQL в объект предмета для клиента
 */
function formatItemRows(rows) {
  return rows.map((item) => {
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
}

/**
 * Получает все предметы указанного ItemStorageId со всеми опциями, требованиями и размерами
 */
async function getStorageItems(storageId, slotRange = null, dbClient = pool) {
  const params = [storageId];
  let slotCondition = '';
  if (slotRange && Array.isArray(slotRange) && slotRange.length === 2) {
    params.push(slotRange[0], slotRange[1]);
    slotCondition = 'AND i."ItemSlot" BETWEEN $2 AND $3';
  }

  const query = `
    SELECT 
      i."Id" AS "itemId",
      i."ItemSlot"::int AS "slot",
      i."Level"::int AS "level",
      i."Durability"::int AS "durability",
      id_def."Durability"::int AS "maxDurability",
      id_def."Width"::int AS "width",
      id_def."Height"::int AS "height",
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
    FROM data."Item" i
    JOIN config."ItemDefinition" id_def ON i."DefinitionId" = id_def."Id"
    LEFT JOIN data."ItemItemOfItemSet" iiois ON iiois."ItemId" = i."Id"
    LEFT JOIN config."ItemOfItemSet" iois ON iiois."ItemOfItemSetId" = iois."Id"
    LEFT JOIN config."ItemSetGroup" isg ON iois."ItemSetGroupId" = isg."Id"
    LEFT JOIN data."ItemOptionLink" iol ON iol."ItemId" = i."Id"
    LEFT JOIN config."IncreasableItemOption" io_def ON iol."ItemOptionId" = io_def."Id"
    LEFT JOIN config."ItemOptionType" iopt ON io_def."OptionTypeId" = iopt."Id"
    LEFT JOIN config."PowerUpDefinition" pud ON io_def."PowerUpDefinitionId" = pud."Id"
    LEFT JOIN config."AttributeDefinition" ad ON pud."TargetAttributeId" = ad."Id"
    LEFT JOIN config."PowerUpDefinitionValue" cve ON pud."BoostId" = cve."Id"
    LEFT JOIN config."ItemOptionOfLevel" iool ON iool."IncreasableItemOptionId" = io_def."Id" AND iool."Level" = iol."Level"
    LEFT JOIN config."PowerUpDefinition" pud_lvl ON iool."PowerUpDefinitionId" = pud_lvl."Id"
    LEFT JOIN config."AttributeDefinition" ad_lvl ON pud_lvl."TargetAttributeId" = ad_lvl."Id"
    LEFT JOIN config."PowerUpDefinitionValue" cve_lvl ON pud_lvl."BoostId" = cve_lvl."Id"
    WHERE i."ItemStorageId" = $1
      ${slotCondition}
    GROUP BY i."Id", i."ItemSlot", i."Level", i."Durability", id_def."Durability", id_def."Width", id_def."Height",
             i."SocketCount", i."HasSkill", id_def."Id", id_def."Group", id_def."Number", id_def."Name"
    ORDER BY i."ItemSlot" ASC;
  `;

  const { rows } = await dbClient.query(query, params);
  return formatItemRows(rows);
  // return rows.map((item) => {
  //   const excOptions = item.options.filter((o) => o.type?.includes('Excellent'));
  //   const ancOptions = item.options.filter((o) => o.type?.includes('Ancient'));
  //   const harmonyOptions = item.options.filter((o) => o.type?.includes('Harmony'));
  //   const wingOptions = item.options.filter((o) => o.type?.includes('Wing'));
  //   const addOptions = item.options.filter((o) => o.type === 'Option');
  //   const hasLuck = item.options.some((o) => o.type?.includes('Luck'));

  //   return {
  //     ...item,
  //     isExc: excOptions.length > 0,
  //     isAncient: Boolean(item.ancSetName) || ancOptions.length > 0,
  //     hasLuck,
  //     excOptions,
  //     ancOptions,
  //     harmonyOptions,
  //     wingOptions,
  //     addOptions,
  //   };
  // });
}
/**
 * Получает полную информацию и опции строго для переданного массива UUID предметов (для страницы маркета)
 */
async function getStorageItemsByIds(itemIds, dbClient = pool) {
  if (!Array.isArray(itemIds) || itemIds.length === 0) {
    return [];
  }

  const query = `
    SELECT 
      i."Id" AS "itemId",
      i."ItemSlot"::int AS "slot",
      i."Level"::int AS "level",
      i."Durability"::int AS "durability",
      id_def."Durability"::int AS "maxDurability",
      id_def."Width"::int AS "width",
      id_def."Height"::int AS "height",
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
    FROM data."Item" i
    JOIN config."ItemDefinition" id_def ON i."DefinitionId" = id_def."Id"
    LEFT JOIN data."ItemItemOfItemSet" iiois ON iiois."ItemId" = i."Id"
    LEFT JOIN config."ItemOfItemSet" iois ON iiois."ItemOfItemSetId" = iois."Id"
    LEFT JOIN config."ItemSetGroup" isg ON iois."ItemSetGroupId" = isg."Id"
    LEFT JOIN data."ItemOptionLink" iol ON iol."ItemId" = i."Id"
    LEFT JOIN config."IncreasableItemOption" io_def ON iol."ItemOptionId" = io_def."Id"
    LEFT JOIN config."ItemOptionType" iopt ON io_def."OptionTypeId" = iopt."Id"
    LEFT JOIN config."PowerUpDefinition" pud ON io_def."PowerUpDefinitionId" = pud."Id"
    LEFT JOIN config."AttributeDefinition" ad ON pud."TargetAttributeId" = ad."Id"
    LEFT JOIN config."PowerUpDefinitionValue" cve ON pud."BoostId" = cve."Id"
    LEFT JOIN config."ItemOptionOfLevel" iool ON iool."IncreasableItemOptionId" = io_def."Id" AND iool."Level" = iol."Level"
    LEFT JOIN config."PowerUpDefinition" pud_lvl ON iool."PowerUpDefinitionId" = pud_lvl."Id"
    LEFT JOIN config."AttributeDefinition" ad_lvl ON pud_lvl."TargetAttributeId" = ad_lvl."Id"
    LEFT JOIN config."PowerUpDefinitionValue" cve_lvl ON pud_lvl."BoostId" = cve_lvl."Id"
    WHERE i."Id" = ANY($1::uuid[])
    GROUP BY i."Id", i."ItemSlot", i."Level", i."Durability", id_def."Durability", id_def."Width", id_def."Height",
             i."SocketCount", i."HasSkill", id_def."Id", id_def."Group", id_def."Number", id_def."Name";
  `;

  const { rows } = await dbClient.query(query, [itemIds]);
  return formatItemRows(rows);
}
/**
 * Ищет первый свободный слот в сетке 8x15 (120 слотов) для предмета размера width x height
 */
function findFreeSlotForItem(existingItems, width, height) {
  const grid = Array.from({ length: STORAGE_ROWS }, () => Array(STORAGE_COLS).fill(false));

  for (const item of existingItems) {
    const startCol = item.slot % STORAGE_COLS;
    const startRow = Math.floor(item.slot / STORAGE_COLS);
    const w = item.width || 1;
    const h = item.height || 1;

    for (let r = startRow; r < startRow + h && r < STORAGE_ROWS; r++) {
      for (let c = startCol; c < startCol + w && c < STORAGE_COLS; c++) {
        grid[r][c] = true;
      }
    }
  }

  for (let r = 0; r <= STORAGE_ROWS - height; r++) {
    for (let c = 0; c <= STORAGE_COLS - width; c++) {
      let fits = true;
      for (let dr = 0; dr < height; dr++) {
        for (let dc = 0; dc < width; dc++) {
          if (grid[r + dr][c + dc]) {
            fits = false;
            break;
          }
        }
        if (!fits) break;
      }
      if (fits) {
        return r * STORAGE_COLS + c;
      }
    }
  }

  return null;
}

/**
 * Гарантирует наличие web.account_storage для аккаунта и возвращает { accountId, vaultId, vaultZen, webstoreStorageId, webZen }
 */
async function ensureAccountStorages(loginName, dbClient = pool) {
  const accRes = await dbClient.query(
    `SELECT a."Id" AS "accountId", a."VaultId" AS "vaultId", COALESCE(vs."Money", 0)::bigint AS "vaultZen"
     FROM data."Account" a
     LEFT JOIN data."ItemStorage" vs ON vs."Id" = a."VaultId"
     WHERE LOWER(a."LoginName") = LOWER($1)`,
    [loginName]
  );

  if (accRes.rows.length === 0) {
    return null;
  }

  const acc = accRes.rows[0];

  const webRes = await dbClient.query(
    `SELECT "WebstoreStorageId" AS "webstoreStorageId",
            "WebZen"::bigint AS "webZen",
            "WCoin"::bigint AS "wCoin",
            "GoblinPoints"::bigint AS "goblinPoints"
     FROM web.account_storage
     WHERE "AccountId" = $1`,
    [acc.accountId]
  );

  if (webRes.rows.length > 0) {
    return {
      ...acc,
      webstoreStorageId: webRes.rows[0].webstoreStorageId,
      webZen: Number(webRes.rows[0].webZen),
      wCoin: Number(webRes.rows[0].wCoin),
      goblinPoints: Number(webRes.rows[0].goblinPoints),
    };
  }

  // Если web.account_storage еще не создан — создаем ItemStorage и привязываем
  const newStorageId = crypto.randomUUID();
  await dbClient.query(
    `INSERT INTO data."ItemStorage" ("Id", "Money") VALUES ($1, 0)`,
    [newStorageId]
  );
  await dbClient.query(
    `INSERT INTO web.account_storage ("AccountId", "WebstoreStorageId", "WebZen")
     VALUES ($1, $2, 0)
     ON CONFLICT ("AccountId") DO NOTHING`,
    [acc.accountId, newStorageId]
  );

  // Повторно читаем на случай гонки запросов
  const finalWebRes = await dbClient.query(
    `SELECT "WebstoreStorageId" AS "webstoreStorageId", "WebZen"::bigint AS "webZen"
     FROM web.account_storage
     WHERE "AccountId" = $1`,
    [acc.accountId]
  );

  return {
    ...acc,
    webstoreStorageId: finalWebRes.rows[0].webstoreStorageId,
    webZen: Number(finalWebRes.rows[0].webZen),
    wCoin: Number(webRes.rows[0].wCoin),
    goblinPoints: Number(webRes.rows[0].goblinPoints),
  };
}

module.exports = {
  getStorageItems,
  getStorageItemsByIds,
  findFreeSlotForItem,
  ensureAccountStorages,
};
