const { pool } = require('../db')
const { getOnlineData } = require('../services/onlineService');
const ApiError = require('../error/ApiError')
const jwt = require('jsonwebtoken')
const allowed380Items = require('../utiles/allowed380Items');
const itemsList = require('../utiles/item_list.json');
const getClassReward = require('../utiles/functions');
const bcrypt = require('bcrypt');
const path = require('path');
const fs = require('fs');

const MARKET_STORAGE_ID = '00000000-0000-0000-0000-000000000001';

const { checkAccountOnlineLive } = require('../services/onlineService');
const {
  getStorageItems,
  findFreeSlotForItem,
  ensureAccountStorages,
  getStorageItemsByIds,
} = require('../services/itemStorageService');



const generateJwt = (login, password, email) => {
    return  jwt.sign(
              {login, password, email}, 
              process.env.SECRET_KEY,
              {expiresIn: '1h'}
            )
}
// async function checkUserOnline(accId, next) {
//     try{
//         const pool = await poolPromise
//         const request = pool.request()
//         const accountStatus = await request
//         .input('accountId', sql.VarChar(10), accId)
//         .query('SELECT ConnectStat FROM dbo.MEMB_STAT ms WHERE ms.memb___id = @accountId')
//         if (accountStatus.recordset.length === 0) {
//             return next(ApiError.badRequest("User not found, please log-in the game at least once!"));
//         }
//         return accountStatus.recordset[0].ConnectStat
//     } catch(err) {
//         return next(ApiError.badRequest(err.message));
//     }
// }
// const md5Pass = (pass, login) => {
//     const passHash = md5(pass + login)
//     console.log(`passHash: ${passHash}`)
//     const shortPassHash = passHash.slice(0,20)
//     console.log(`shortPassHassh: ${shortPassHash}`)
//     return shortPassHash
// } 

// const passMD5Check = async (pass, login) => {
//     const hashPass = md5(pass + login)
//     const shortHash =  hashPass.slice(0,20)
//     const pool = await poolPromise
//     const request = pool.request()
//     const acc = await request
//     .input('memb___id', sql.VarChar(10), login)
//     .query('SELECT memb.memb__pwd AS userPass FROM dbo.MEMB_INFO memb WHERE memb.memb___id = @memb___id')
//     if(acc.recordset.length != 0) {
//             console.log(`shortHash from check: ${shortHash}`);
//             console.log(acc.recordset);
//             const checkPwd = shortHash === acc.recordset[0].userPass
//             console.log(`checkPwd:${checkPwd}`)
//             return checkPwd
//     }
// }
// const ITEM_SIZE = 32;
// const GRID_WIDTH = 8; // Сетка склада: 8 колонок
// const GRID_HEIGHT = 15; // Сетка склада: 15 строк
// const TOTAL_SLOTS = 120;
// const MAX_SLOTS = 120; // Ограничение основного склада
// function getExcOptions(excByte) {
//     return {
//         firstOpt: !!(excByte & 1),
//         secondOpt: !!(excByte & 2),
//         thirdOpt: !!(excByte & 4),
//         fourthOpt: !!(excByte & 8),
//         fifthOpt: !!(excByte & 16),
//         sixthOpt: !!(excByte & 32),
//     }
// }
// function getIsExc(excOptObj) {
//     if ( excOptObj.firstOpt || excOptObj.secondOpt || excOptObj.thirdOpt || excOptObj.fourthOpt || excOptObj.fifthOpt || excOptObj.sixthOpt) {
//         return true
//     } else {
//         return false
//     }
// }
// function parseInventory(rawData) {
//     if (!rawData) return [];
//     const buffer = Buffer.isBuffer(rawData) ? rawData : Buffer.from(rawData.replace('0x', ''), 'hex');
//     const inventory = [];
//     const maxBytes = Math.min(buffer.length, 120 * ITEM_SIZE);

//     for (let i = 0; i < maxBytes; i += ITEM_SIZE) {
//         const item = buffer.subarray(i, i + ITEM_SIZE);
//         const  slotIndex = i / ITEM_SIZE;
//         // если первый байт 0xFF, значит слот пуст
//         if (item.length < ITEM_SIZE) continue;
//         if (item[0] === 0xFF) {
//             inventory.push({
//             slot: slotIndex,
//             cat: null
//         })
//         }
//         else {
//             inventory.push({
//                 slot: slotIndex,
//                 ...decodeIGCNItem(item)
//             })

//         }
//     }
//     return inventory;
// }
// function decodeIGCNItem(buf) {
//     // Базовый ID и Группа (Category)
//     // console.log([...buf.subarray(0,16)]);
//     const itemCategory = (buf[9] >> 4) & 0x0F;
//     let itemIndex = buf[0];
//     // let hotByte = buf;
//     // console.log(hotByte);
//     if ((buf[7] & 0x80) !== 0) {
//         itemIndex += 256;
//     }
//     const fullId = (itemCategory * 512) + itemIndex;
//     // Уровень предмета (Level)
//     const levelByte = buf[1];
//     const level = (levelByte >> 3) & 15; // Биты 3,4,5,6
//     // Опции
//     const hasSkill = !!(levelByte & 128);
//     const hasLuck = !!(levelByte & 4);
//     // Excellent опции (Байт 7)
//     const excOption = buf[7];
//     // Серийный номер (Serial) - для удаления/перемещения/проверки итема важно для аукциона!
//     const serial = buf.readUInt32LE(16);
//     // Socket / Elementsl статы (начинаются с 11 байта в S9)
//     const sockets = [buf[11], buf[12], buf[13], buf[14], buf[15]];
//     // Ancient 
//     const categoryByte = buf[8];
//     const ancientValue = categoryByte & 0x0F; // Маска для младших 4 бит
//     const isAncient = ancientValue > 0;
//     const byte1 = buf[1];
//     const byte7 = buf[7];

//     let is380pvpOpt = false;
//     const canHave380 = allowed380Items.some(x => x.cat === itemCategory && x.index === itemIndex);
//     if (canHave380) {
//         const hasAnyPvpBit = (buf[8] > 0 && buf[8] !== 0xff) ||
//                              (buf[9] > 0 && buf[9] !== 0xff) ||
//                              (buf[10] > 0 && buf[10] !== 0xff);
//         if (hasAnyPvpBit) {
//             is380pvpOpt = true;
//         }
//     }
//     // harmony options (старшие 4 бита - ID опции, младшие 4 бита - Level опции )
//     const harmonyByte = buf[10]; // 11-й байт
//     const hasHarmony =  harmonyByte !== 0 && harmonyByte !== 255;
//     const harmonyType = hasHarmony ? (harmonyByte & 0xF0) >> 4 : 0;  // ID опции
//     const harmonyLevel = hasHarmony ? (harmonyByte & 0x0F) : 0;     // уровень опции
//     const harmonyTypeGroup = getHarmonyTypeGroup(itemCategory);
//     // add Options
//     let addOption = (byte1 & 3); 
//     if (byte7 & 64) {
//         addOption += 4;
//     }
//     const addValue = addOption * 4;
//     let addName = "";
//     if (addValue > 0) {
//         if (itemCategory >= 0 && itemCategory <= 5) addName = `Additional Damage +${addValue}`;
//         else if (itemCategory === 6) addName = `Additional Defense Rate +${addValue}`;
//         else if (itemCategory > 6 && itemCategory <= 12) addName = `Additional Defense +${addValue}`;
//         else if (itemCategory === 13) addName = `Automatic Hp recovery +${addValue / 4}%`;
//         else addName = `Additional +${addValue}`;
//     }
//     function getHarmonyTypeGroup(category) {
//         if (category >= 0 && category <= 4) return 1;    // Physical
//         if (category === 5) return 2;                   // Magical
//         if (category >=6 && category <= 12) return 3;   // Defensive
//         else return null
//     }
//     const width = getItemSizes(itemCategory, itemIndex).width
//     const height = getItemSizes(itemCategory, itemIndex).height

//     return {
//         cat: itemCategory,
//         id: itemIndex,
//         is380Opt: is380pvpOpt,
//         fullId: fullId,
//         level: level,
//         addOpt: addName,
//         hasHarmony: hasHarmony,
//         harmonyTypeGroup: harmonyTypeGroup,
//         harmonyType: harmonyType,
//         harmonyLevel: harmonyLevel,
//         skill: hasSkill,
//         luck: hasLuck,
//         isExc: getIsExc(getExcOptions(excOption)),
//         exc: getExcOptions(excOption),
//         serial: serial.toString(16).toUpperCase(),
//         sockets: sockets,
//         isAncient: isAncient, 
//         ancGroup: isAncient ? ancientValue : null,
//         isPentagram: itemCategory === 12 && itemIndex >= 200, // Пример логики
//         hex: buf.toString('hex'),
//         width: width,
//         height: height,
//         itemCategory: getCategoryId(itemCategory, itemIndex)
//     }
// }

// async function createRewardItemByName(itemName) {
//     try {
//         // 1. Загружаем ваш откорректированный JSON-склад
//         const jsonPath = path.join(__dirname, '../reward_templates.json');
//         const fileData = fs.readFileSync(jsonPath, 'utf-8');
//         const templates = JSON.parse(fileData);

//         // 2. Ищем предмет по имени
//         const itemTemplate = templates.find(item => item.name === itemName);
//         if (!itemTemplate) {
//             console.error(`[Ошибка]: Предмет с именем "${itemName}" не найден в reward_templates.json`);
//             return null;
//         }

//         // 3. Вызываем процедуру WZ_GetItemSerial для получения уникального серийника
//         const pool = await poolPromise
//         const request = pool.request()
//         const serialResult = await request.query('EXEC dbo.WZ_GetItemSerial');
        
//         if (!serialResult.recordset.length) {
//             throw new Error("Serial was not created on DB");
//         }

//         // Забираем числовое значение серийника (используя ваш проверенный метод Object.values)
//         const rawSerial = Object.values(serialResult.recordset[0])[0];
//         const newSerial = Number(rawSerial);

//         console.log(`[Успех]: Сгенерирован серийный номер ${newSerial} для предмета ${itemName}`);

//         // 4. Собираем финальный 32-байтный буфер предмета
//         // Убираем '0x', если вдруг он есть в начале строки шаблона
//         const cleanHex = itemTemplate.hexTemplate.replace(/^0x/i, '');
//         const itemBuffer = Buffer.from(cleanHex, 'hex');

//         // Вшиваем новый серийный номер (UInt32LE) строго на 16-й байт (как требует S9 сборка)
//         itemBuffer.writeUInt32LE(newSerial, 16);
//         // console.log(decodeIGCNItem(itemBuffer));
//         return itemBuffer;

//     } catch (err) {
//         console.error("Ошибка при генерации призового предмета:", err);
//         throw err;
//     }
// }
// createRewardItemByName('Bone Blade')

// function moveItemToMarket(originalBuffer, slotId, expectedSerial) {
//     // 1. Проверяем, что запрашиваемый слот входит в разрешенные первые 120 слотов
//     console.log(`expectedSerial: ${expectedSerial}`);
//     if (slotId < 0 || slotId >= MAX_SLOTS) {
//         return { success: false, error: 'Доступны для продажи только предметы из основного склада(слоты 0-119)'};
//     } 
//     const offset = slotId * ITEM_SIZE;
//     // 2. Вырезаем 32 байта конкретного предмета
//     const itemBuffer = originalBuffer.subarray(offset, offset + ITEM_SIZE);
//     // Надежная проверка, слот пуст только если все 32 байта пустые (0xFF)
//     if (itemBuffer.every(byte => byte === 0xFF)) {
//         return { success: false, error:'Выбранный слот на складе пуст'}; 
//     }
//     // Проверяем на пустоту: если первый байт 0xFF, или весь буфер в 0xFF
//     // if (itemBuffer[0] === 0xFF) {
//     // throw new Error('Выбранный слот на складе пуст'); 
//     // }
//     //3. Декодируем предмет  функцией (создаем чистую копию буфера)
//     const decodedItem = decodeIGCNItem(Buffer.from(itemBuffer));
//     // 4. Проверка безопасности по серийному номеру
//     // Приводим обе строки к верхнему регистру, чтобы избежать ошибок регистра ('e71c1600' vs 'E71C1600')
//     if (!decodedItem.serial || decodedItem.serial.toUpperCase() !== expectedSerial.toUpperCase()) {
//         return { success: false, error: 'Анти-чит: Серийный номер предмета в базе данных не совпадает с запросом фронтенда'};
//     } 
//     //5. Генерируем HEX-строку предмета для записи в таблицу dbo.market
//     const itemHex = itemBuffer.toString('hex').toUpperCase();
//     // 6. Вырезаем предмет: создаем копию всего буфера склада (все 7680 байт)
//     const newWarehouseBuffer = Buffer.from(originalBuffer);
//     // Забиваем 32 байта этого слота значениями 0xFF (удаляем вещь со склада)
//     newWarehouseBuffer.fill(0xFF, offset, offset + ITEM_SIZE);
//     return {
//     success: true,
//     itemHex,
//     expectedSerial: decodedItem.serial,
//     newWarehouseBuffer
//     };
// }

// function getItemSizes(cat, id) {
//     let item = `${cat}_${id}`
//     console.log(item);
//     return { width: itemsList[item].Width, height: itemsList[item].Height}
// }
// function getCategoryId(cat, id) {
//     if (cat === 0 ) return 18
//     if (cat === 1) return 1
//     if (cat === 2) {
//         if (id <=6) {
//             return 1
//         } 
//         else if (id > 6) {
//             return 2
//         } else {
//             return 17
//         }   
//     }
//     if (cat === 3) return 3
//     if (cat === 4) return 4
//     if (cat === 5) return 5
//     if (cat === 6) return 6
//     if (cat === 7) return 7
//     if (cat === 8) return 8
//     if (cat === 9) return 9
//     if (cat === 10) return 10
//     if (cat === 11) return 11
//     if (cat === 12) {
//         if (id === 0 || id === 1 || id === 2 || id === 3 || id === 4 || id === 5 || id === 6 || id === 36 || id === 37 || id === 38 || id === 39 || id === 40 || id === 41 || id === 42 || id === 43 || id === 49 || id === 130 || id === 131 || id === 132 || id === 133 || id === 134 || id === 135 || id === 262 || id === 263 || id === 264 || id === 265 || id === 266 || id === 267 || id === 268) {
//             return 12
//         } else if (id === 7 || id === 8 || id === 9 || id === 10 || id === 11 || id === 12 || id === 13 || id === 14 || id === 16 || id === 17 || id === 18 || id === 19 || id === 21 || id === 22 || id === 23 || id === 24 || id === 35 || id === 44 || id === 45 || id === 46 || id === 47 || id === 48) {
//             return 15
//         } else if (id === 15 || id === 30 || id === 31 || id === 136 || id === 137 || id === 138 || id === 139 || id === 140 || id === 141 || id === 142 || id === 143) {
//             return 16
//         } else {
//             return 17
//         }
//     }
//     if (cat === 13 ) {
//         if (id === 30) {
//             return 12
//         }
//         else if (id === 8 || id === 9 || id === 20 || id === 21 || id === 22 || id === 23 || id === 24 || id === 38) {
//             return 13
//         }
//         else if (id === 12 || id === 13 || id === 25 || id === 26 || id === 27 || id === 28) {
//             return 14
//         }
//         else {
//             return 17
//         }
//     }
//     if (cat === 14) {
//         if (id === 13 || id === 14 || id === 16 || id === 22 || id === 31 || id === 41 || id === 42 || id === 43 || id === 44) {
//             return 16
//         }
//     }
//     if (cat === 15) return 15
//     return 17
// }

// function findFreeSlotForItem(parsedInventory, newItemWidth, newItemHeight) {
//     // 1. Создаем пустую виртуальную матрицу 8x15, заполненную нулями (0 - свободно)
//     const grid = Array(GRID_HEIGHT).fill(null).map(() => Array(GRID_WIDTH).fill(0));
//     // 2. Размечаем (закрашиваем) матрицу предметами, которые УЖЕ лежат на складе
//     for (const item of parsedInventory) {
//         if (item.cat === null || item.cat === undefined) continue; // Пропускаем пустыеслоты
//         // Вычисляем координаты верхнего левого угла предмета в сетке
//         const itemX = item.slot % GRID_WIDTH;
//         const itemY = Math.floor(item.slot / GRID_WIDTH);
//         // Получаем реальные размеры этого предмета из справочника
//         const { width, height } = getItemSizes(item.cat, item.id);
//         // Помечаем все клетки, которые занимает этот предмет, единицей (1 - занято)
//         for (let y = itemY; y < itemY + height; y++) {
//             for (let x = itemX; x < itemX + width; x++) {
//             // Защита от выхода за границы (на случай багнутых предметов в БД)
//                 if (y < GRID_HEIGHT && x < GRID_WIDTH) {
//                     grid[y][x] = 1;
//                 }
//             }
//         }
//     }
//     // 3. Ищем место для НОВОГО предмета (сканируем сетку сверху вниз, слева направо)
//     for (let y = 0; y <= GRID_HEIGHT - newItemHeight; y++) {
//         for (let x = 0; x <= GRID_WIDTH - newItemWidth; x++) {
//             let canFit = true;
//             // Проверяем, свободен ли прямоугольник размером (newItemWidth x newItemHeight)
//             for (let checkY = y; checkY < y + newItemHeight; checkY++) {
//                 for (let checkX = x; checkX < x + newItemWidth; checkX++) {
//                     if (grid[checkY][checkX] === 1) {
//                         canFit = false; // Наткнулись на занятую клетку
//                         break;
//                     }
//                 }
//                 if(!canFit) break;
//             }
//             // Если весь прямоугольник оказался свободным — мы нашли идеальныйслот!
//             if (canFit) {
//                 // Переводим координаты (X, Y) обратно в плоский ID слота (0-119)
//                 const targetSlotId = (y * GRID_WIDTH) + x;
//                 return targetSlotId;
//             }
//         }
//     } // Если прошли всю сетку и никуда не влезло
//     return null;
// }


// async function findOneUserEmail(email) {
//     const pool = await poolPromise
//     const request = pool.request()
//     const acc = await request
//     .input('mail_addr', sql.VarChar(50), email)
//     .query('SELECT memb.mail_addr AS user_email FROM dbo.MEMB_INFO memb WHERE memb.mail_addr = @mail_addr')
//     return acc
// }
// async function findOneUserLogin(login) {
//     const pool = await poolPromise
//     const request = pool.request()
//     const acc = await request
//     .input('memb___id', sql.VarChar(10), login)
//     .query('SELECT memb.memb___id AS user_login FROM dbo.MEMB_INFO memb WHERE memb.memb___id = @memb___id')
//     return acc
// }
async function findUserInvoice(uuid) {
    const pool = await poolPromise
    const request = pool.request()
    const invoice = await request
    .input('uuid', sql.VarChar(50), uuid)
    .query('SELECT cp.accLogin FROM dbo.cryptocloud_payment cp  WHERE cp.uuid = @uuid')
    return invoice
}
// async function findUserAnswer(answer) {
//     const pool = await poolPromise
//     const request = pool.request()
//     const acc = await request
//     .input('fpas_answ', sql.VarChar(10), answer)
//     .query('SELECT memb.memb___id AS user_login FROM dbo.MEMB_INFO memb WHERE memb.fpas_answ = @fpas_answ')
//     return acc
// }

async function findVoteUserMUOGG(login, site) {
    const pool = await poolPromise
    const request = pool.request()
    const voteUserDate = await request
    .input('accName', sql.VarChar(10), login)
    .input('voteSite', sql.VarChar(20), site)
    .query('SELECT v.voteDate FROM dbo.Vote_Acc_Info_muogg v WHERE v.accName = @accName AND v.voteSite = @voteSite')
    console.log(voteUserDate.recordset)
    return voteUserDate 
}
async function addVoteUserMUOGG(login, site, date, ip) {
        const pool = await poolPromise
        const request = pool.request()
            const addVoteUser = await request
            .input('accName', sql.VarChar(10), login)
            .input('voteSite', sql.VarChar(20), site)
            .input('voteIp', sql.VarChar(15), ip)
            .input('voteDate', sql.SmallDateTime(), date)
            .query('INSERT INTO dbo.Vote_Acc_Info_muogg (accName, voteSite, voteDate, voteIp) VALUES (@accName, @voteSite, @voteDate, @voteIp)')
            console.log("Voted from addVoteUserMUOGG")
            return addVoteUser
}
async function updateVoteUserMUOGG(login, site, date, ip) {
            const pool = await poolPromise
            const request = pool.request()
                const updateVoteUser = await request
                .input('accName', sql.VarChar(10), login)
                .input('voteSite', sql.VarChar(20), site)
                .input('voteDate', sql.SmallDateTime(), date)
                .input('voteIp', sql.VarChar(15), ip)
                .query('UPDATE dbo.Vote_Acc_Info SET voteDate = @voteDate WHERE accName = @accName AND voteSite = @voteSite')
                console.log("Voted from updateVoteUser")
                return updateVoteUser
}
async function findVoteUser(login, site) {
    const pool = await poolPromise
    const request = pool.request()
    const voteUserDate = await request
    .input('accName', sql.VarChar(10), login)
    .input('voteSite', sql.VarChar(20), site)
    .query('SELECT v.voteDate FROM dbo.Vote_Acc_Info v WHERE v.accName = @accName AND v.voteSite = @voteSite')
    console.log(voteUserDate.recordset)
    return voteUserDate 
}
// async function findVoteUser(login, site) {
//     const pool = await poolPromise
//     const request = pool.request()
//     const voteUserDate = await request
//     .input('accName', sql.VarChar(10), login)
//     .input('voteSite', sql.VarChar(20), site)
//     .query('SELECT v.voteDate FROM dbo.Vote_Acc_Info v WHERE v.accName = @accName AND v.voteSite = @voteSite')
//     console.log(voteUserDate.recordset)
//     return voteUserDate 
// }

async function addVoteUser(login, site, date, ip) {
        const pool = await poolPromise
        const request = pool.request()
            const addVoteUser = await request
            .input('accName', sql.VarChar(10), login)
            .input('voteSite', sql.VarChar(20), site)
            .input('voteIp', sql.VarChar(15), ip)
            .input('voteDate', sql.SmallDateTime(), date)
            .query('INSERT INTO dbo.Vote_Acc_Info (accName, voteSite, voteDate, voteIp) VALUES (@accName, @voteSite, @voteDate, @voteIp)')
            console.log("Voted from addVoteUser")
            return addVoteUser
}

async function updateVoteUser(login, site, date, ip) {
            const pool = await poolPromise
            const request = pool.request()
                const updateVoteUser = await request
                .input('accName', sql.VarChar(10), login)
                .input('voteSite', sql.VarChar(20), site)
                .input('voteDate', sql.SmallDateTime(), date)
                .input('voteIp', sql.VarChar(15), ip)
                .query('UPDATE dbo.Vote_Acc_Info SET voteDate = @voteDate WHERE accName = @accName AND voteSite = @voteSite')
                console.log("Voted from updateVoteUser")
                return updateVoteUser
}

async function findVoteUserTop100Arena(login, site) {
    const pool = await poolPromise
    const request = pool.request()
    const voteUserDate = await request
    .input('accName', sql.VarChar(10), login)
    .input('voteSite', sql.VarChar(20), site)
    .query('SELECT v.voteDate FROM dbo.Vote_Acc_Info_Top100Arena v WHERE v.accName = @accName AND v.voteSite = @voteSite')
    console.log(voteUserDate.recordset)
    return voteUserDate 
}
async function addVoteUserTop100Arena(login, site, date, ip) {
        const pool = await poolPromise
        const request = pool.request()
            const addVoteUser = await request
            .input('accName', sql.VarChar(10), login)
            .input('voteSite', sql.VarChar(20), site)
            .input('voteDate', sql.SmallDateTime(), date)
            .query('INSERT INTO dbo.Vote_Acc_Info_Top100Arena (accName, voteSite, voteDate) VALUES (@accName, @voteSite, @voteDate)')
            console.log("Voted from addVoteUserTop100Arena")
            return addVoteUser
}

async function updateVoteUserTop100Arena(login, site, date) {
            const pool = await poolPromise
            const request = pool.request()
                const updateVoteUser = await request
                .input('accName', sql.VarChar(10), login)
                .input('voteSite', sql.VarChar(20), site)
                .input('voteDate', sql.SmallDateTime(), date)
                .query('UPDATE dbo.Vote_Acc_Info_Top100Arena SET voteDate = @voteDate WHERE accName = @accName AND voteSite = @voteSite')
                console.log("Voted from updateVoteUserTop100Arena")
                return updateVoteUser
}

class UserController {
async getNewItemSerial(req, res) {
    try {
        // Выполняем процедуру
        const result = await sql.query`EXEC dbo.WZ_GetItemSerial`;
        
        // Процедура возвращает результат в виде селекта.
        // Название колонки в MS SQL по умолчанию может быть пустым 
        // или называться по имени переменной, поэтому забираем первое значение из первой строки:
        const row = result.recordset[0];
        const newSerial = Object.values(row)[0]; 
        console.log(`New Serial: ${Number(newSerial)}`);
        return res.json(Number(newSerial)); // Приводим bigint к обычному числу JS
    } catch (err) {
        return next(ApiError.badRequest(err.message));
    }
}
async checkUserOnline(req, res, next) {
    try{
        const pool = await poolPromise
        const request = pool.request()
        const accountStatus = await request
        .input('accountId', sql.VarChar(10), req.body.login)
        .query('SELECT ConnectStat FROM dbo.MEMB_STAT ms WHERE ms.memb___id = @accountId')
        if (accountStatus.recordset.length === 0) {
            return next(ApiError.badRequest("User not found"));
        }
        return res.json(accountStatus.recordset[0].ConnectStat)
    } catch(err) {
        return next(ApiError.badRequest(err.message));
    }
}
    async insertCryptoInvoice(req, res, next) {
        const {accLogin, uuid, wcoins} = req.body
        const pool = await poolPromise
        const request = pool.request()
        const insertCyptoCloudPayment = await request
        .input('accLogin', sql.VarChar(10), accLogin)
        .input('uuid', sql.VarChar(50), uuid)
        .input('wcoins', sql.Int(), wcoins)
        .execute('dbo.add_cryptocloud_payment')
        return res.json(insertCyptoCloudPayment.recordset[0])
    }

    async cryptoCloudPayment(req, res, next) {
        const {status, amount_crypto, invoice_info} = req.body
        console.log(invoice_info.uuid);
        const pool = await poolPromise
        const request = pool.request()
        const isInvoiceExist = await findUserInvoice(invoice_info.uuid)
        let accName;
        if(isInvoiceExist.recordset.length == 0) {
            return next(ApiError.internal("Invoice not exist!"))
        } else {
            accName = isInvoiceExist.recordset[0].accLogin
            console.log(`Account: ${accName}`);
            console.log(accName);
        }
        console.log(isInvoiceExist.recordset[0].accLogin);
        if(status == "success") {
            console.log("success");
            console.log(invoice_info.amount_usd);
            if(amount_crypto == 10) {
                const buyWcoins = await request
                .input('AccountID', sql.VarChar(10), accName)
                .input('Type', sql.Int(), 0)
                .input('Coin', sql.Float(), amount_crypto * 20)
                .execute('dbo.WZ_IBS_AddCoin')
                return res.json(buyWcoins.recordset[0].RESULT)
            }
            return res.json(1)
        } else {
            // console.log(req.body);
            console.log("error");
            return res.json(0)
        }
    }
    //// Vote links Rewards Functions - set back reward wcoins (now is 0)
    async  userVoteTOPG(req, res, next) {
        const {p_resp, ip} = req.query
        if (!p_resp || !ip) {
            return res.status(400).send('Missing parameters');
        }
        const pool = await poolPromise
        const request = pool.request()
        const voteDate = await findVoteUser(p_resp, "TOPG")
        const d = new Date()
        if(voteDate.recordset.length == 0) {
            await addVoteUser(p_resp, "TOPG", d, ip)
            const vote = await request
            .input('AccountID', sql.VarChar(10), p_resp)
            .input('Type', sql.Int(), 0)
            .input('Coin', sql.Float(), 3)
            .execute('dbo.WZ_IBS_AddCoin')
            // console.log("vote 1st if");
            // return res.json(vote.recordset[0].RESULT)
            return res.status(200).send('OK')
        }
        else if(voteDate.recordset.length != 0) {
            const dateNowInMS = Date.now()
            const voteDateInMS = Date.parse(voteDate.recordset[0].voteDate)
            const dateDifference = dateNowInMS - voteDateInMS
            if(dateDifference > 21600000) {
                await updateVoteUser(p_resp, "TOPG", d, ip)
                const vote = await request
                .input('AccountID', sql.VarChar(10), p_resp)
                .input('Type', sql.Int(), 0)
                .input('Coin', sql.Float(), 3)
                .execute('dbo.WZ_IBS_AddCoin')
                // console.log("vote 2nd if");
                return res.status(200).send('OK')
                // return res.json(vote.recordset[0].RESULT)
            } else{
            return next(ApiError.internal("you have already voted!"))
        }
        }
        else{
            return next(ApiError.internal("ooops... something went wrong"))
        }
    }
    async  userVoteMUOGG(req, res, next) {
        const {userId, ip} = req.body
        const pool = await poolPromise
        const request = pool.request()
        const voteDate = await findVoteUserMUOGG(userId, "MUOGG")
        const d = new Date()
        if(voteDate.recordset.length == 0) {
            await addVoteUserMUOGG(userId, "MUOGG", d, ip)
            const vote = await request
            .input('AccountID', sql.VarChar(10), userId)
            .input('Type', sql.Int(), 0)
            .input('Coin', sql.Float(), 5)
            .execute('dbo.WZ_IBS_AddCoin')
            // console.log("vote 1st if");
            return res.json(vote.recordset[0].RESULT)
        }
        else if(voteDate.recordset.length != 0) {
            const dateNowInMS = Date.now()
            const voteDateInMS = Date.parse(voteDate.recordset[0].voteDate)
            const dateDifference = dateNowInMS - voteDateInMS
            if(dateDifference > 43200000) {
                await updateVoteUserMUOGG(userId, "MUOGG", d, ip)
                const vote = await request
                .input('AccountID', sql.VarChar(10), userId)
                .input('Type', sql.Int(), 0)
                .input('Coin', sql.Float(), 5)
                .execute('dbo.WZ_IBS_AddCoin')
                // console.log("vote 2nd if");
                return res.json(vote.recordset[0].RESULT)
            } else{
            return next(ApiError.internal("you have already voted!"))
        }
        }
        else{
            return next(ApiError.internal("ooops... something went wrong"))
        }
    }
    async  userVoteTop100arena(req, res, next) {
        const {postback} = req.query
        const pool = await poolPromise
        const request = pool.request()
        const voteDate = await findVoteUserTop100Arena(postback, "Top100Arena")
        const d = new Date()
        if(voteDate.recordset.length == 0) {
            await addVoteUserTop100Arena(postback, "Top100Arena", d)
            const vote = await request
            .input('AccountID', sql.VarChar(10), postback)
            .input('Type', sql.Int(), 0)
            .input('Coin', sql.Float(), 10)
            .execute('dbo.WZ_IBS_AddCoin')
            console.log("vote 1st if");
            return res.json(vote.recordset[0].RESULT)
        }
        else if(voteDate.recordset.length != 0) {
            const now = new Date();
            const lastVoteDate = new Date(voteDate.recordset[0].voteDate);
            const isSameDay = 
                lastVoteDate.getFullYear() === now.getFullYear() &&
                lastVoteDate.getMonth() === now.getMonth() &&
                lastVoteDate.getDate() === now.getDate();
            if(!isSameDay) {
                await updateVoteUserTop100Arena(postback, "Top100Arena", d)
                const vote = await request
                .input('AccountID', sql.VarChar(10), postback)
                .input('Type', sql.Int(), 0)
                .input('Coin', sql.Float(), 10)
                .execute('dbo.WZ_IBS_AddCoin')
                console.log("vote 2nd if");
                return res.json(vote.recordset[0].RESULT)
            } else{
            return next(ApiError.internal("you have already voted!"))
        }
        }
        else{
            return next(ApiError.internal("ooops... something went wrong"))
        }
    }
    async  userVoteExtremetop100(req, res) {
        const {custom} = req.query
        const pool = await poolPromise
        const request = pool.request()
        const vote = await request
        .input('AccountID', sql.VarChar(10), custom)
        .input('Type', sql.Int(), 0)
        .input('Coin', sql.Float(), 5)
        .execute('dbo.WZ_IBS_AddCoin')
        console.log(vote.recordset[0]);
        return res.json(vote.recordset[0].RESULT)
    }
    async  userVoteMMTOP200(req, res) {
        const {custom} = req.query
        const pool = await poolPromise
        const request = pool.request()
        const vote = await request
        .input('AccountID', sql.VarChar(10), custom)
        .input('Type', sql.Int(), 0)
        .input('Coin', sql.Float(), 5)
        .execute('dbo.WZ_IBS_AddCoin')
        console.log(vote.recordset[0]);
        return res.json(vote.recordset[0].RESULT)
    }
    // async  userVoteTop100arena(req, res) {
    //     const {postback} = req.query
    //     const pool = await poolPromise
    //     const request = pool.request()
    //     const vote = await request
    //     .input('AccountID', sql.VarChar(10), postback)
    //     .input('Type', sql.Int(), 0)
    //     .input('Coin', sql.Float(), 0)
    //     .execute('dbo.WZ_IBS_AddCoin')
    //     console.log(vote.recordset[0]);
    //     return res.json(vote.recordset[0].RESULT)
    // }
    async  userVoteArenaTop100(req, res, next) {
        const {voted, userid, userip} = req.query
        if(voted == 1) {
            const pool = await poolPromise
            const request = pool.request()
            const vote = await request
            .input('AccountID', sql.VarChar(10), userid)
            .input('Type', sql.Int(), 0)
            .input('Coin', sql.Float(), 5)
            .execute('dbo.WZ_IBS_AddCoin')
            console.log(vote.recordset[0].RESULT);
            return res.json(vote.recordset[0].RESULT)
        } else {
            return next(ApiError.internal("Something went wrong..."))
        }
    }

    // async  userVoteGamesTop100(req, res) {
    //     console.log(req);
    //     const {pingUsername} = req.query
    //     const pool = await poolPromise
    //     const request = pool.request()
    //     const vote = await request
    //     .input('AccountID', sql.VarChar(10), custom)
    //     .input('Type', sql.Int(), 0)
    //     .input('Coin', sql.Float(), 5)
    //     .execute('dbo.WZ_IBS_AddCoin')
    //     console.log(vote.recordset[0]);
    //     return res.json(vote.recordset[0].RESULT)
    // }

    async createAccount(req, res, next) {
        const { loginName, password, email, securityCode } = req.body
        if (!loginName || !password || !email || !securityCode) {
        return next(ApiError.badRequest("All registration fields are required!"));
        }
        // Проверка уникальности email в PostgreSQL (data."Account")
        const existingCheck = await pool.query(
        'SELECT "LoginName", "EMail" FROM data."Account" WHERE LOWER("LoginName") = LOWER($1) OR LOWER("EMail") = LOWER($2) LIMIT 1',
        [loginName, email]
        );

        if (existingCheck.rows.length > 0) {
        const row = existingCheck.rows[0];
        if (row.LoginName.toLowerCase() === loginName.toLowerCase()) {
            return next(ApiError.badRequest("Account with this login already exists!"));
        }
        return next(ApiError.badRequest("User with this E-mail already exists!"));
        }
        // Регистрация через новый эндпоинт OpenMU API
        try {
            const registerRes = await fetch(`${process.env.OPENMU_API_URL}/api/public/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-Api-Key': process.env.OPENMU_API_KEY,
                },
                body: JSON.stringify({
                    loginName,
                    password,
                    email,
                    securityCode,
                }),
            })
            if (!registerRes.ok) {
                const errText = await registerRes.text()
                return next(ApiError.internal("OpenMU registration failed: " + errText))
            }
            const registerData = await registerRes.json()
            const token = generateJwt(
                registerData.login || loginName,
                registerData.password || password,
                email
            )
            return res.json({ token })
        } catch (err) {
            return next(ApiError.internal("Registration error: " + err.message))
        }
    }

    async regainAccountQuestion(req, res, next) {
        const {login, email} = req.body
        if(!email || !login) {
            return next(ApiError.badRequest("Wrong password or email!"))
        }
        const candidateEmail = await findOneUserEmail(email)
        console.log(candidateEmail.recordset.length);
        if(candidateEmail.recordset.length == 0) {
            return next(ApiError.internal("User with this E-mail not found!"))
        }
        const candidateLogin = await findOneUserLogin(login)
        if(candidateLogin.recordset.length == 0) {
            return next(ApiError.internal("User with this Login not found!"))
        }
        const pool = await poolPromise
        const request = pool.request()
        const accQuestion = await request
            .input('memb___id', sql.VarChar(10), login)
            .input('mail_addr', sql.VarChar(50), email)
            .query(`SELECT fpas_ques as question FROM dbo.MEMB_INFO mi WHERE mi.memb___id = @memb___id AND mi.mail_addr = @mail_addr`)
        const question = accQuestion.recordset[0]
        console.log(question)
        return res.json(question)
    }

    async regainAccountAnswer(req, res, next) {
        // console.log(req.body);
        const {login, email, answer} = req.body
        if(!email || !login || !answer) {
            return next(ApiError.badRequest("Wrong answer!"))
        }
        const candidateEmail = await findOneUserEmail(email)
        console.log(candidateEmail.recordset.length);
        if(candidateEmail.recordset.length == 0) {
            return next(ApiError.internal("User with this E-mail not found!"))
        }
        const candidateLogin = await findOneUserLogin(login)
        if(candidateLogin.recordset.length == 0) {
            return next(ApiError.internal("User with this Login not found!"))
        }
        const candidateQuestionAnswer = await findUserAnswer(answer)
        if(candidateQuestionAnswer.recordset.length == 0){
            return next(ApiError.internal("Wrong answer!"))
        }
        const pool = await poolPromise
        const request = pool.request()
        const accAnswer = await request
            .input('memb___id', sql.VarChar(10), login)
            .input('mail_addr', sql.VarChar(50), email)
            .input('fpas_answ', sql.VarChar(50), answer)
            .query(`SELECT memb__pwd as password FROM dbo.MEMB_INFO mi WHERE mi.memb___id = @memb___id AND mi.mail_addr =@mail_addr AND mi.fpas_answ = @fpas_answ`)
        const regainPassword = accAnswer.recordset[0]
        console.log(regainPassword)
        return res.json(regainPassword)
    }

    async login(req, res, next) {
        try {
            const { login, password } = req.body;
            if (!login || !password) {
                return next(ApiError.badRequest('Login and password are required!'));
            }

            const { rows } = await pool.query(
                `SELECT "Id" AS id, "LoginName" AS login, "PasswordHash" AS "passwordHash", "EMail" AS email, "State" AS state
                FROM data."Account"
                WHERE LOWER("LoginName") = LOWER($1)
                LIMIT 1`,
                [login.trim()]
            );

            const userData = rows[0];
            if (!userData) {
                return next(ApiError.badRequest('User with this login not found!'));
            }

            if (userData.state === 1) {
                return next(ApiError.forbidden('This account is blocked!'));
            }

            const comparePassword = await bcrypt.compare(password, userData.passwordHash);
            if (!comparePassword) {
                return next(ApiError.forbidden('Wrong password!'));
            }

            const token = generateJwt(userData.login, '', userData.email);
            return res.json({ token });
        } catch (err) {
            console.error('Login error:', err);
            return next(ApiError.internal('Authorization error'));
        }
    }

    async check(req, res, next) {
        const token = generateJwt(req.user.login, '', req.user.email);
        return res.json({ token });
    }

    async getAccountCharacters(req, res, next) {
        try {
            const login = req.user.login;

            const { rows } = await pool.query(
                `SELECT 
                    c."Id" AS id,
                    c."Name" AS "cName",
                    c."CharacterSlot" AS slot,
                    cc."Number" AS "cClass",
                    COALESCE(lvl."Value", 1)::int AS "cLevel",
                    COALESCE(mlvl."Value", 0)::int AS "mLevel",
                    COALESCE(res."Value", 0)::int AS "cReset",
                    0 AS "cGrandReset",
                    COALESCE(str."Value", 0)::int AS "cStr",
                    COALESCE(agi."Value", 0)::int AS "cAgi",
                    COALESCE(vit."Value", 0)::int AS "cVit",
                    COALESCE(ene."Value", 0)::int AS "cEne",
                    COALESCE(cmd."Value", 0)::int AS "cCmd",
                    COALESCE(inv."Money", 0)::bigint AS "cZen",
                    COALESCE(gm."Number", 0)::int AS "mapNumber",
                    c."PositionX"::int AS "mapX",
                    c."PositionY"::int AS "mapY",
                    g."Name" AS "charGuild"
                FROM data."Character" c
                INNER JOIN data."Account" a ON a."Id" = c."AccountId"
                INNER JOIN config."CharacterClass" cc ON cc."Id" = c."CharacterClassId"
                LEFT JOIN config."GameMapDefinition" gm ON gm."Id" = c."CurrentMapId"
                LEFT JOIN data."ItemStorage" inv ON inv."Id" = c."InventoryId"
                LEFT JOIN guild."GuildMember" gmem ON gmem."Id" = c."Id"
                LEFT JOIN guild."Guild" g ON g."Id" = gmem."GuildId"
                LEFT JOIN data."StatAttribute" lvl 
                    ON lvl."CharacterId" = c."Id" AND lvl."DefinitionId" = '560931ad-0901-4342-b7f4-fd2e2fcc0563'
                LEFT JOIN data."StatAttribute" mlvl 
                    ON mlvl."CharacterId" = c."Id" AND mlvl."DefinitionId" = '70cd8c10-391a-4c51-9aa4-a854600e3a9f'
                LEFT JOIN data."StatAttribute" res 
                    ON res."CharacterId" = c."Id" AND res."DefinitionId" = '89a891a7-f9f9-4ab5-af36-12056e53a5f7'
                LEFT JOIN data."StatAttribute" str 
                    ON str."CharacterId" = c."Id" AND str."DefinitionId" = '123282fe-fead-448e-ad2c-baece939b4b1'
                LEFT JOIN data."StatAttribute" agi 
                    ON agi."CharacterId" = c."Id" AND agi."DefinitionId" = '1ae9c014-e3cd-4703-bd05-1b65f5f94ceb'
                LEFT JOIN data."StatAttribute" vit 
                    ON vit."CharacterId" = c."Id" AND vit."DefinitionId" = '6ca5c3a6-b109-45a5-87a7-fdcb107b4982'
                LEFT JOIN data."StatAttribute" ene 
                    ON ene."CharacterId" = c."Id" AND ene."DefinitionId" = '01b0ef28-f7a0-46b5-97ba-2b624a54cd75'
                LEFT JOIN data."StatAttribute" cmd 
                    ON cmd."CharacterId" = c."Id" AND cmd."DefinitionId" = '6af2c9df-3ae4-4721-8462-9a8ec7f56fe4'
                WHERE LOWER(a."LoginName") = LOWER($1)
                ORDER BY c."CharacterSlot" ASC`,
                [login]
            );

            const { onlineSet } = getOnlineData();
            const characters = rows.map((char) => ({
                ...char,
                online: onlineSet.has(char.cName) ? 1 : 0,
            }));

            return res.json(characters);
        } catch (err) {
            console.error('getAccountCharacters error:', err);
            return next(ApiError.internal('Failed to load account characters'));
        }
    }
    
    async getAccountInfo(req, res, next) {
        try {
            const login = req.user.login;

            const { rows } = await pool.query(
                `SELECT 
                    a."LoginName" AS "accName",
                    a."EMail" AS "eMail",
                    a."RegistrationDate" AS "joinDate",
                    a."SecurityCode" AS "securityCode",
                    COALESCE(s."Money", 0) AS "accZen"
                FROM data."Account" a
                LEFT JOIN data."ItemStorage" s ON s."Id" = a."VaultId"
                WHERE LOWER(a."LoginName") = LOWER($1)
                LIMIT 1`,
                [login]
            );

            const acc = rows[0];
            if (!acc) {
                return next(ApiError.badRequest('Account not found'));
            }

            const formattedJoinDate = acc.joinDate
                ? new Date(acc.joinDate).toLocaleDateString('en-GB', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                })
                : 'N/A';
            
            const storages = await ensureAccountStorages(req.user.login);
            return res.json({
            accName: acc.accName || acc.LoginName,
            eMail: acc.eMail || acc.EMail,
            joinDate: formattedJoinDate,
            securityCode: acc.securityCode || acc.SecurityCode,
            accZen: Number(storages?.webZen || 0),     // Веб-Zen для покупок на маркете
            vaultZen: Number(storages?.vaultZen || 0), // игровой Zen в сундуке
            wCoinsC: Number(storages?.wCoin || 0),
            goblinPoints: Number(storages?.goblinPoints || 0),
            });

        } catch (err) {
            console.error('getAccountInfo error:', err);
            return next(ApiError.internal('Failed to load account info'));
        }
    }

  // 1. GET /api/user/auth/accountvault
  async getAccountVaultInfo(req, res, next) {
    try {
      const storages = await ensureAccountStorages(req.user.login);
      if (!storages) {
        return next(ApiError.badRequest('Account not found!'));
      }
      if (!storages.vaultId) {
        return next(ApiError.badRequest('Your Vault/Warehouse not found! Open your Vault in the game at least once.'));
      }

      const items = await getStorageItems(storages.vaultId, [0, 119]);
      return res.json({
        items,
        zen: Number(storages.vaultZen),
      });
    } catch (err) {
      console.error('Error in getAccountVaultInfo:', err);
      return next(ApiError.badRequest(err.message));
    }
  }

  // 2. GET /api/user/auth/accountwebstore
  async getAccountWebstore(req, res, next) {
    try {
      const storages = await ensureAccountStorages(req.user.login);
      if (!storages) {
        return next(ApiError.badRequest('Account not found!'));
      }

      const items = await getStorageItems(storages.webstoreStorageId, [0, 119]);
      return res.json({
        items,
        zen: Number(storages.webZen),
      });
    } catch (err) {
      console.error('Error in getAccountWebstore:', err);
      return next(ApiError.badRequest(err.message));
    }
  }

  // 3. POST /api/user/auth/accountvault/moveItemToWebstore
  async moveItemToWebstore(req, res, next) {
    const { itemId, serial, slotId } = req.body;
    const targetItemId = itemId || serial;
    const loginName = req.user.login;

    if (!targetItemId && slotId === undefined) {
      return next(ApiError.badRequest('Item identifier is required!'));
    }

    const client = await pool.connect();
    try {
      const isOnline = await checkAccountOnlineLive(loginName);
      if (isOnline) {
        return next(ApiError.badRequest('Please log-out from the game!'));
      }

      await client.query('BEGIN');

      const storages = await ensureAccountStorages(loginName, client);
      if (!storages || !storages.vaultId) {
        await client.query('ROLLBACK');
        return next(ApiError.badRequest('Vault/Warehouse not found!'));
      }

      // Находим предмет в игровом Vault (блокируем строку FOR UPDATE)
      const itemQuery = targetItemId
        ? `SELECT i."Id", i."ItemSlot", id_def."Width"::int AS "width", id_def."Height"::int AS "height"
           FROM data."Item" i
           JOIN config."ItemDefinition" id_def ON i."DefinitionId" = id_def."Id"
           WHERE i."Id" = $1 AND i."ItemStorageId" = $2
           FOR UPDATE OF i`
        : `SELECT i."Id", i."ItemSlot", id_def."Width"::int AS "width", id_def."Height"::int AS "height"
           FROM data."Item" i
           JOIN config."ItemDefinition" id_def ON i."DefinitionId" = id_def."Id"
           WHERE i."ItemSlot" = $1 AND i."ItemStorageId" = $2
           FOR UPDATE OF i`;

      const itemRes = await client.query(itemQuery, [targetItemId || slotId, storages.vaultId]);
      if (itemRes.rows.length === 0) {
        await client.query('ROLLBACK');
        return next(ApiError.badRequest('Item not found in your Vault!'));
      }

      const targetItem = itemRes.rows[0];

      // Читаем занятые слоты в WebStore
      const webItemsRes = await client.query(
        `SELECT i."ItemSlot"::int AS "slot", id_def."Width"::int AS "width", id_def."Height"::int AS "height"
         FROM data."Item" i
         JOIN config."ItemDefinition" id_def ON i."DefinitionId" = id_def."Id"
         WHERE i."ItemStorageId" = $1`,
        [storages.webstoreStorageId]
      );

      const freeSlot = findFreeSlotForItem(webItemsRes.rows, targetItem.width, targetItem.height);
      if (freeSlot === null) {
        await client.query('ROLLBACK');
        return next(
          ApiError.badRequest(
            `Not enough space in your Web-store for this item (${targetItem.width}x${targetItem.height})!`
          )
        );
      }

      // Переносим предмет: просто меняем ItemStorageId и ItemSlot!
      await client.query(
        `UPDATE data."Item"
         SET "ItemStorageId" = $1, "ItemSlot" = $2
         WHERE "Id" = $3`,
        [storages.webstoreStorageId, freeSlot, targetItem.Id]
      );

      await client.query('COMMIT');
      return res.json({
        success: true,
        message: 'Item successfully moved to Web-store!',
      });
    } catch (err) {
      await client.query('ROLLBACK');
      console.error('Error in moveItemToWebstore:', err);
      return next(ApiError.internal(err.message));
    } finally {
      client.release();
    }
  }

  // 4. POST /api/user/auth/accountvault/moveItemToVault
  async moveItemToVault(req, res, next) {
    const { itemId, serial, slotId } = req.body;
    const targetItemId = itemId || serial;
    const loginName = req.user.login;

    if (!targetItemId && slotId === undefined) {
      return next(ApiError.badRequest('Item identifier is required!'));
    }

    const client = await pool.connect();
    try {
      const isOnline = await checkAccountOnlineLive(loginName);
      if (isOnline) {
        return next(ApiError.badRequest('Please log-out from the game!'));
      }

      await client.query('BEGIN');

      const storages = await ensureAccountStorages(loginName, client);
      if (!storages || !storages.vaultId) {
        await client.query('ROLLBACK');
        return next(ApiError.badRequest('Vault/Warehouse not found! Open your Vault in the game at least once.'));
      }

      const itemQuery = targetItemId
        ? `SELECT i."Id", i."ItemSlot", id_def."Width"::int AS "width", id_def."Height"::int AS "height"
           FROM data."Item" i
           JOIN config."ItemDefinition" id_def ON i."DefinitionId" = id_def."Id"
           WHERE i."Id" = $1 AND i."ItemStorageId" = $2
           FOR UPDATE OF i`
        : `SELECT i."Id", i."ItemSlot", id_def."Width"::int AS "width", id_def."Height"::int AS "height"
           FROM data."Item" i
           JOIN config."ItemDefinition" id_def ON i."DefinitionId" = id_def."Id"
           WHERE i."ItemSlot" = $1 AND i."ItemStorageId" = $2
           FOR UPDATE OF i`;

      const itemRes = await client.query(itemQuery, [targetItemId || slotId, storages.webstoreStorageId]);
      if (itemRes.rows.length === 0) {
        await client.query('ROLLBACK');
        return next(ApiError.badRequest('Item not found in your Web-store!'));
      }

      const targetItem = itemRes.rows[0];

      // Читаем занятые слоты в игровом Vault (0..119)
      const vaultItemsRes = await client.query(
        `SELECT i."ItemSlot"::int AS "slot", id_def."Width"::int AS "width", id_def."Height"::int AS "height"
         FROM data."Item" i
         JOIN config."ItemDefinition" id_def ON i."DefinitionId" = id_def."Id"
         WHERE i."ItemStorageId" = $1 AND i."ItemSlot" BETWEEN 0 AND 119`,
        [storages.vaultId]
      );

      const freeSlot = findFreeSlotForItem(vaultItemsRes.rows, targetItem.width, targetItem.height);
      if (freeSlot === null) {
        await client.query('ROLLBACK');
        return next(ApiError.badRequest('Not enough space in your Vault/Warehouse!'));
      }

      await client.query(
        `UPDATE data."Item"
         SET "ItemStorageId" = $1, "ItemSlot" = $2
         WHERE "Id" = $3`,
        [storages.vaultId, freeSlot, targetItem.Id]
      );

      await client.query('COMMIT');
      return res.json({
        success: true,
        message: 'Item successfully sent to Vault/Warehouse!',
      });
    } catch (err) {
      await client.query('ROLLBACK');
      console.error('Error in moveItemToVault:', err);
      return next(ApiError.internal(err.message));
    } finally {
      client.release();
    }
  }

  // 5. POST /api/user/auth/accountvault/moveZen
    async moveZen(req, res, next) {
        const { amount, direction } = req.body; // 'to_web' | 'to_game'
        const loginName = req.user.login;
        const GAME_ZEN_LIMIT = 999999999; // или 2000000000 в зависимости от настроек сервера
        const zenAmount = parseInt(amount, 10);

        if (isNaN(zenAmount) || zenAmount <= 0) {
        return next(ApiError.badRequest('Wrong Zen amount for transferring!'));
        }
        if (direction !== 'to_web' && direction !== 'to_game') {
        return next(ApiError.badRequest('Wrong Zen transfer direction!'));
        }

        const client = await pool.connect();
        try {
            const isOnline = await checkAccountOnlineLive(loginName);
            if (isOnline) {
            return next(ApiError.badRequest('Please log-out from the game for Zen transferring.'));
            }

            await client.query('BEGIN');

            const storages = await ensureAccountStorages(loginName, client);
            if (!storages || !storages.vaultId) {
            await client.query('ROLLBACK');
            return next(
            ApiError.badRequest('Your Vault/Warehouse is not yet created, please log-in to the game and open your Vault at least once.')
            );
            }

            if (direction === 'to_web') {
            // Из игры (data."ItemStorage"."Money") -> на сайт (web.account_storage."WebZen")
            const deductRes = await client.query(
            `UPDATE data."ItemStorage"
            SET "Money" = "Money" - $1
            WHERE "Id" = $2 AND "Money" >= $1
            RETURNING "Money"`,
            [zenAmount, storages.vaultId]
            );

            if (deductRes.rows.length === 0) {
            await client.query('ROLLBACK');
            return next(ApiError.badRequest('Not enough Zen in your Vault/Warehouse for transfer!'));
            }

            await client.query(
            `UPDATE web.account_storage
            SET "WebZen" = "WebZen" + $1
            WHERE "AccountId" = $2`,
            [zenAmount, storages.accountId]
            );
            } else {
            // С сайта (web.account_storage."WebZen") -> в игру (data."ItemStorage"."Money")
            const vaultRes = await client.query(
            `SELECT "Money"::bigint AS "money"
            FROM data."ItemStorage"
            WHERE "Id" = $1
            FOR UPDATE`,
            [storages.vaultId]
            );

            const currentGameZen = Number(vaultRes.rows[0]?.money || 0);
            if (currentGameZen + zenAmount > GAME_ZEN_LIMIT) {
                await client.query('ROLLBACK');
                return next(ApiError.badRequest(`Transfer rejected. Limit for Vault/Warehouse is ${GAME_ZEN_LIMIT.toLocaleString()} Zen (your Zen amount will be: ${(currentGameZen + zenAmount).toLocaleString()}`))
            }
            const deductWebRes = await client.query(
            'UPDATE web.account_storage SET "WebZen" = "WebZen" - $1 WHERE "AccountId" = $2 AND "WebZen" >= $1 RETURNING "WebZen"',[zenAmount, storages.accountId]);
            if (deductWebRes.rows.length === 0) {
                await client.query('ROLLBACK');
                return next(ApiError.badRequest('Not enough Zen on your Web-store for transfer!'));
            }
            await client.query('UPDATE data."ItemStorage" SET "Money" = "Money" + $1 WHERE "Id" = $2', [zenAmount, storages.vaultId]);
            }
            await client.query('COMMIT');
            return res.json({
                success: true,
                message: 'Zen transfer completed successfully!',
            });
        } catch (err) {
            await client.query('ROLLBACK');
            console.error('Error in moveZen:', err);
            return next(ApiError.internal('Internal server error during Zen transfer'));
        } finally {
            client.release();
        }
    }

    async buyVip(req, res) {
        const {name, days, type} = req.body
        const pool = await poolPromise
        const request = pool.request()
        const data = await request
        .input('accName', sql.VarChar(10), name)
        .input('vipDays', sql.Int(), days)
        .input('vipType', sql.SmallInt(), type)
        .execute('dbo.Buy_vip')
        return res.json(data.recordset)
    }

  // 1. GET /api/user/market (или /api/market — проверь свой роутер!)
  async getMarketItems(req, res, next) {
    try {
        const page = Math.max(1, parseInt(req.query.page, 10) || 1);
        const limit = Math.max(1, parseInt(req.query.limit, 10) || 12);
        const search = (req.query.search || '').trim();
    //   const categoryId =
    //     req.query.catId !== undefined && req.query.catId !== '' && req.query.catId !== 'null'
    //       ? parseInt(req.query.catId, 10)
    //       : null;
        const offset = (page - 1) * limit;

    //   // Считаем общее количество лотов по фильтру
    //   const countRes = await pool.query(
    //     `SELECT COUNT(*)::int AS total
    //      FROM web.market m
    //      WHERE ($1::text = '' OR m."SellerLogin" ILIKE '%' || $1 || '%')
    //        AND ($2::int IS NULL OR m."CategoryId" = $2)`,
    //     [search, categoryId]
    //   );
        const categoryId =
            req.query.catId !== undefined && req.query.catId !== '' && req.query.catId !== 'null'
            ? parseInt(req.query.catId, 10)
            : null;

        // Условие фильтрации по реальным Group и Number предмета из config."ItemDefinition"
                const categoryFilterSql = `
            (
            $2::int IS NULL
            OR ($2::int BETWEEN 0 AND 11 AND id_def."Group" = $2::int)
            OR ($2::int = 12 AND id_def."Group" = 12
                AND id_def."Number" NOT IN (15, 30, 31, 136, 137, 138, 139, 140, 141, 142, 143)
                AND split_part(id_def."Name", '||', 1) NOT ILIKE '%Jewel%'
                AND split_part(id_def."Name", '||', 1) NOT ILIKE '%Refining Stone%'
                AND split_part(id_def."Name", '||', 1) NOT ILIKE 'Orb of %'
                AND split_part(id_def."Name", '||', 1) NOT ILIKE 'Crystal of %'
                AND id_def."Number" NOT IN (7, 8, 9, 10, 11, 12, 13, 14, 16, 17, 18, 19, 20, 21, 22, 23, 24, 35, 44, 45, 46, 47, 48)
            )
            OR ($2::int = 13 AND id_def."Group" = 13 AND id_def."Number" IN (8, 9, 21, 22, 23, 24, 38, 39, 40, 41, 42, 107, 171, 172, 173, 174, 175, 176))
            OR ($2::int = 14 AND id_def."Group" = 13 AND id_def."Number" IN (12, 13, 25, 26, 27, 28, 108))
            OR ($2::int = 15 AND (
                    id_def."Group" = 15
                    OR (id_def."Group" = 12 AND (
                        split_part(id_def."Name", '||', 1) ILIKE 'Orb of %'
                        OR split_part(id_def."Name", '||', 1) ILIKE 'Crystal of %'
                        OR id_def."Number" IN (7, 8, 9, 10, 11, 12, 13, 14, 16, 17, 18, 19, 20, 21, 22, 23, 24, 35, 44, 45, 46, 47, 48)
                    ))
                ))
            OR ($2::int = 16 AND (
                    (id_def."Group" = 14 AND (
                        id_def."Number" IN (13, 14, 16, 22, 31, 41, 42, 43, 44)
                        OR split_part(id_def."Name", '||', 1) ILIKE '%Jewel%'
                    ))
                    OR (id_def."Group" = 12 AND (
                        id_def."Number" IN (15, 30, 31, 136, 137, 138, 139, 140, 141, 142, 143)
                        OR split_part(id_def."Name", '||', 1) ILIKE '%Jewel%'
                        OR split_part(id_def."Name", '||', 1) ILIKE '%Refining Stone%'
                    ))
                ))
            OR ($2::int = 17 AND (
                    (id_def."Group" = 13 AND id_def."Number" NOT IN (8, 9, 12, 13, 21, 22, 23, 24, 25, 26, 27, 28, 38, 39, 40, 41, 42, 107, 108, 171, 172, 173, 174, 175, 176))
                    OR (id_def."Group" = 14
                        AND id_def."Number" NOT IN (13, 14, 16, 22, 31, 41, 42, 43, 44)
                        AND split_part(id_def."Name", '||', 1) NOT ILIKE '%Jewel%'
                    )
                ))
            )
        `;

        // const categoryFilterSql = `
        //     (
        //     $2::int IS NULL
        //     OR ($2::int BETWEEN 0 AND 11 AND id_def."Group" = $2::int)
        //     OR ($2::int = 12 AND id_def."Group" = 12 AND id_def."Number" NOT IN (15, 30, 31))
        //     OR ($2::int = 13 AND id_def."Group" = 13 AND id_def."Number" IN (8, 9, 21, 22, 23, 24, 38, 39, 40, 41, 42, 107, 171, 172, 173, 174, 175, 176))
        //     OR ($2::int = 14 AND id_def."Group" = 13 AND id_def."Number" IN (12, 13, 25, 26, 27, 28, 108))
        //     OR ($2::int = 15 AND id_def."Group" = 15)
        //     OR ($2::int = 16 AND (
        //             (id_def."Group" = 14 AND id_def."Number" IN (13, 14, 16, 22, 31, 41, 42, 43, 44))
        //             OR (id_def."Group" = 12 AND id_def."Number" IN (15, 30, 31))
        //         ))
        //     OR ($2::int = 17 AND (
        //             (id_def."Group" = 13 AND id_def."Number" NOT IN (8, 9, 12, 13, 21, 22, 23, 24, 25, 26, 27, 28, 38, 39, 40, 41, 42, 107, 108, 171, 172, 173, 174, 175, 176))
        //             OR (id_def."Group" = 14 AND id_def."Number" NOT IN (13, 14, 16, 22, 31, 41, 42, 43, 44))
        //         ))
        //     )
        // `;

      const searchFilterSql = `
        (
          $1::text = ''
          OR m."SellerLogin" ILIKE '%' || $1 || '%'
          OR split_part(id_def."Name", '||', 1) ILIKE '%' || $1 || '%'
          OR EXISTS (
            SELECT 1
            FROM data."ItemItemOfItemSet" iiois
            JOIN config."ItemOfItemSet" iois ON iiois."ItemOfItemSetId" = iois."Id"
            JOIN config."ItemSetGroup" isg ON iois."ItemSetGroupId" = isg."Id"
            WHERE iiois."ItemId" = i."Id"
              AND split_part(isg."Name", '||', 1) ILIKE '%' || $1 || '%'
          )
        )
      `;

      const countRes = await pool.query(
        `SELECT COUNT(*)::int AS total
         FROM web.market m
         JOIN data."Item" i ON i."Id" = m."ItemId"
         JOIN config."ItemDefinition" id_def ON i."DefinitionId" = id_def."Id"
         WHERE ${searchFilterSql}
           AND ${categoryFilterSql}`,
        [search, categoryId]
      );

      const totalItems = countRes.rows[0]?.total || 0;
      const totalPages = Math.ceil(totalItems / limit);

      const lotsRes = await pool.query(
        `SELECT
           m."Id" AS "marketId",
           m."SellerLogin" AS "seller",
           m."ItemId" AS "itemId",
           m."CategoryId" AS "CategoryId",
           m."PriceZen"::bigint AS "PriceZen",
           m."PriceWCoin"::bigint AS "PriceWCoin",
           m."PriceGP"::bigint AS "PriceGP",
           m."DateAdded" AS "DateAdded"
         FROM web.market m
         JOIN data."Item" i ON i."Id" = m."ItemId"
         JOIN config."ItemDefinition" id_def ON i."DefinitionId" = id_def."Id"
         WHERE ${searchFilterSql}
           AND ${categoryFilterSql}
         ORDER BY m."DateAdded" DESC, m."Id" DESC
         LIMIT $3 OFFSET $4`,
        [search, categoryId, limit, offset]
      );

      if (lotsRes.rows.length === 0) {
        return res.json({
          success: true,
          meta: { totalItems, totalPages, currentPage: page, itemsPerPage: limit },
          items: [],
        });
      }

      // Загружаем опции строго для лотов текущей страницы (например, 12 шт.)
      const pageItemIds = lotsRes.rows.map((lot) => lot.itemId);
      const pageItems = await getStorageItemsByIds(pageItemIds);
      const itemsById = new Map(pageItems.map((it) => [it.itemId, it]));


      const processedItems = lotsRes.rows.map((lot) => ({
        ...lot,
        PriceZen: Number(lot.PriceZen),
        PriceWCoin: Number(lot.PriceWCoin),
        PriceGP: Number(lot.PriceGP),
        itemData: itemsById.get(lot.itemId) || null,
      }));

      return res.json({
        success: true,
        meta: {
          totalItems,
          totalPages,
          currentPage: page,
          itemsPerPage: limit,
        },
        items: processedItems,
      });
    } catch (err) {
      console.error('Error in getMarketItems:', err);
      return next(ApiError.internal('Не удалось загрузить товары веб-рынка'));
    }
  }

  // 2. POST /api/user/auth/accountvault/moveItemToMarket
  async moveItemToMarket(req, res, next) {
    const { itemId, serial, slotId, priceZen, priceWCoin, priceGP, categoryId } = req.body;
    const targetItemId = itemId || serial;
    const loginName = req.user.login;

    const zenPrice = parseInt(priceZen, 10) || 0;
    const wcoinPrice = parseInt(priceWCoin, 10) || 0;
    const gpPrice = parseInt(priceGP, 10) || 0;
    const MAX_ZEN_LIMIT = 10000000000;

    if (zenPrice <= 0 && wcoinPrice <= 0 && gpPrice <= 0) {
      return next(ApiError.badRequest('Item price not selected, please set item price!'));
    }
    if (zenPrice < 0 || zenPrice > MAX_ZEN_LIMIT) {
      return next(ApiError.badRequest('Wrong Zen amount: maximum limit is 10kkk!'));
    }
    if (wcoinPrice < 0 || gpPrice < 0) {
      return next(ApiError.badRequest('Price cannot be negative!'));
    }

    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      const storages = await ensureAccountStorages(loginName, client);
      if (!storages) {
        await client.query('ROLLBACK');
        return next(ApiError.badRequest('Can not find account webstore!'));
      }

      // Находим предмет в WebStore аккаунта и блокируем строку
      const itemQuery = targetItemId
        ? `SELECT i."Id", i."ItemSlot"::int AS "slot", id_def."Group"::int AS "cat"
           FROM data."Item" i
           JOIN config."ItemDefinition" id_def ON i."DefinitionId" = id_def."Id"
           WHERE i."Id" = $1 AND i."ItemStorageId" = $2
           FOR UPDATE OF i`
        : `SELECT i."Id", i."ItemSlot"::int AS "slot", id_def."Group"::int AS "cat"
           FROM data."Item" i
           JOIN config."ItemDefinition" id_def ON i."DefinitionId" = id_def."Id"
           WHERE i."ItemSlot" = $1 AND i."ItemStorageId" = $2
           FOR UPDATE OF i`;

      const itemRes = await client.query(itemQuery, [targetItemId || slotId, storages.webstoreStorageId]);
      if (itemRes.rows.length === 0) {
        await client.query('ROLLBACK');
        return next(ApiError.badRequest('Item not found in your Web-store!'));
      }

      const targetItem = itemRes.rows[0];
      const finalCategory = categoryId !== undefined && categoryId !== null ? parseInt(categoryId, 10) : targetItem.cat;

      // Переводим предмет из WebStore в системное хранилище Market
      await client.query(
        `UPDATE data."Item"
         SET "ItemStorageId" = $1, "ItemSlot" = 0
         WHERE "Id" = $2`,
        [MARKET_STORAGE_ID, targetItem.Id]
      );

      // Создаем лот в web.market
      await client.query(
        `INSERT INTO web.market ("AccountId", "SellerLogin", "ItemId", "CategoryId", "OriginalSlot", "PriceZen", "PriceWCoin", "PriceGP")
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [
          storages.accountId,
          loginName,
          targetItem.Id,
          finalCategory,
          targetItem.slot,
          zenPrice,
          wcoinPrice,
          gpPrice,
        ]
      );

      await client.query('COMMIT');
      return res.json({ success: true, message: 'Item successfully sent on Market!' });
    } catch (err) {
      await client.query('ROLLBACK');
      console.error('Error in moveItemToMarket:', err);
      return next(ApiError.badRequest(err.message));
    } finally {
      client.release();
    }
  }

  // 3. POST /api/user/auth/market/getBackMarketItem (проверь URL в userRouter/userApi!)
  async getBackMarketItem(req, res, next) {
    const { marketId } = req.body;
    const loginName = req.user.login;

    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      // Блокируем лот FOR UPDATE (защита от одновременной покупки и снятия)
      const lotRes = await client.query(
        `SELECT m.*, id_def."Width"::int AS "width", id_def."Height"::int AS "height"
         FROM web.market m
         JOIN data."Item" i ON i."Id" = m."ItemId"
         JOIN config."ItemDefinition" id_def ON i."DefinitionId" = id_def."Id"
         WHERE m."Id" = $1
         FOR UPDATE OF m`,
        [marketId]
      );

      if (lotRes.rows.length === 0) {
        await client.query('ROLLBACK');
        return next(ApiError.badRequest('Указанный лот не найден или уже продан'));
      }

      const lot = lotRes.rows[0];
      if (lot.SellerLogin.toLowerCase() !== loginName.toLowerCase()) {
        await client.query('ROLLBACK');
        return next(ApiError.badRequest('Вы не являетесь владельцем этого предмета'));
      }

      const storages = await ensureAccountStorages(loginName, client);

      // Ищем свободный слот в WebStore владельца
      const webItemsRes = await client.query(
        `SELECT i."ItemSlot"::int AS "slot", id_def."Width"::int AS "width", id_def."Height"::int AS "height"
         FROM data."Item" i
         JOIN config."ItemDefinition" id_def ON i."DefinitionId" = id_def."Id"
         WHERE i."ItemStorageId" = $1`,
        [storages.webstoreStorageId]
      );

      const targetSlot = findFreeSlotForItem(webItemsRes.rows, lot.width, lot.height);
      if (targetSlot === null) {
        await client.query('ROLLBACK');
        return next(
          ApiError.badRequest('Недостаточно свободного места на вашем веб-складе сайта для возврата предмета')
        );
      }

      // Пишем в историю со статусом 2 (Снят с продажи)
      await client.query(
        `INSERT INTO web.market_history
           ("Id", "AccountId", "SellerLogin", "ItemId", "CategoryId", "OriginalSlot", "PriceZen", "PriceWCoin", "PriceGP", "Status", "DateAdded")
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 2, $10)`,
        [
          lot.Id,
          lot.AccountId,
          lot.SellerLogin,
          lot.ItemId,
          lot.CategoryId,
          lot.OriginalSlot,
          lot.PriceZen,
          lot.PriceWCoin,
          lot.PriceGP,
          lot.DateAdded,
        ]
      );

      // Удаляем активный лот
      await client.query(`DELETE FROM web.market WHERE "Id" = $1`, [lot.Id]);

      // Возвращаем предмет в WebStore владельца
      await client.query(
        `UPDATE data."Item"
         SET "ItemStorageId" = $1, "ItemSlot" = $2
         WHERE "Id" = $3`,
        [storages.webstoreStorageId, targetSlot, lot.ItemId]
      );

      await client.query('COMMIT');
      return res.json({
        success: true,
        message: 'Предмет успешно снят с продажи и возвращен в ваш Веб-склад!',
      });
    } catch (err) {
      await client.query('ROLLBACK');
      console.error('Error in getBackMarketItem:', err);
      return next(ApiError.badRequest(err.message));
    } finally {
      client.release();
    }
  }

  // 4. POST /api/user/auth/market/buyMarketItem (проверь URL в userRouter/userApi!)
  async buyMarketItem(req, res, next) {
    const { marketId } = req.body;
    const buyerLogin = req.user.login;

    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      // Блокируем лот FOR UPDATE (защита от Race Condition)
      const lotRes = await client.query(
        `SELECT m.*, id_def."Width"::int AS "width", id_def."Height"::int AS "height"
         FROM web.market m
        JOIN data."Item" i ON i."Id" = m."ItemId"
        JOIN config."ItemDefinition" id_def ON i."DefinitionId" = id_def."Id"
        WHERE m."Id" = $1
        FOR UPDATE OF m`,
       [marketId]
     );
    if (lotRes.rows.length === 0) {
        await client.query('ROLLBACK');
        return next(ApiError.badRequest('Указанный лот не найден или уже продан'));
    }
    const lot = lotRes.rows[0];
    if (lot.SellerLogin.toLowerCase() === buyerLogin.toLowerCase()) {
        await client.query('ROLLBACK');
        return next(ApiError.badRequest('Вы не можете купить свой собственный предмет'));
    }
    const buyerStorages = await ensureAccountStorages(buyerLogin, client);
    const sellerStorages = await ensureAccountStorages(lot.SellerLogin, client);
    if (!buyerStorages) {
        await client.query('ROLLBACK');
        return next(ApiError.badRequest('Веб-склад покупателя не найден'));
    }
    if (!sellerStorages) {
        await client.query('ROLLBACK');
        return next(ApiError.badRequest('Веб-склад продавца не найден'));
    }
    // Проверяем свободное место в WebStore покупателя
    const buyerItemsRes = await client.query('SELECT i."ItemSlot"::int AS "slot", id_def."Width"::int AS "width", id_def."Height"::int AS "height" FROM data."Item" i JOIN config."ItemDefinition" id_def ON i."DefinitionId" = id_def."Id" WHERE i."ItemStorageId" = $1', [buyerStorages.webstoreStorageId]);
    const targetSlot = findFreeSlotForItem(buyerItemsRes.rows, lot.width, lot.height);
    if (targetSlot === null) {
        await client.query('ROLLBACK');
        return next(ApiError.badRequest('Недостаточно свободного места на вашем веб-складе сайта для этого предмета'));
    }
    const priceZen = BigInt(lot.PriceZen || 0);
    const priceWCoin = BigInt(lot.PriceWCoin || 0);
    const priceGP = BigInt(lot.PriceGP || 0);
    // Блокируем балансы покупателя и продавца
    const buyerBalRes = await client.query('SELECT "WebZen", "WCoin", "GoblinPoints" FROM web.account_storage WHERE "AccountId" = $1 FOR UPDATE', [buyerStorages.accountId]);
    const buyerBal = buyerBalRes.rows[0];
    if (priceZen > 0n && BigInt(buyerBal.WebZen) < priceZen) {
        await client.query('ROLLBACK');
        return next(ApiError.badRequest('Недостаточно Zen на вашем веб-кошельке для совершения покупки'));
    }
    if (priceWCoin > 0n && BigInt(buyerBal.WCoin) < priceWCoin) {
        await client.query('ROLLBACK');
        return next(ApiError.badRequest('Недостаточно wCoins на вашем аккаунте для совершения покупки'));
    }
    if (priceGP > 0n && BigInt(buyerBal.GoblinPoints) < priceGP) {
        await client.query('ROLLBACK');
        return next(ApiError.badRequest('Недостаточно Goblin Points на вашем аккаунте для совершения покупки'));
    }
    // Списываем валюты у покупателя
    await client.query('UPDATE web.account_storage SET "WebZen" = "WebZen" - $1, "WCoin" = "WCoin" - $2, "GoblinPoints" = "GoblinPoints" - $3 WHERE "AccountId" = $4',[priceZen.toString(), priceWCoin.toString(), priceGP.toString(), buyerStorages.accountId]);
    // Начисляем валюты продавцу
    await client.query('UPDATE web.account_storage SET "WebZen" = "WebZen" + $1, "WCoin" = "WCoin" + $2, "GoblinPoints" = "GoblinPoints" + $3 WHERE "AccountId" = $4',[priceZen.toString(), priceWCoin.toString(), priceGP.toString(), sellerStorages.accountId]);
    // Пишем сделку в историю со статусом 1 (Куплен)
    await client.query('INSERT INTO web.market_history ("Id", "AccountId", "SellerLogin", "BuyerAccountId", "BuyerLogin", "ItemId", "CategoryId", "OriginalSlot", "PriceZen", "PriceWCoin", "PriceGP", "Status", "DateAdded") VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, 1, $12)',
      [
        lot.Id,
        lot.AccountId,
        lot.SellerLogin,
        buyerStorages.accountId,
        buyerLogin,
        lot.ItemId,
        lot.CategoryId,
        lot.OriginalSlot,
        lot.PriceZen,
        lot.PriceWCoin,
        lot.PriceGP,
        lot.DateAdded,
      ]
    );
    // Удаляем лот из активного маркета
    await client.query('DELETE FROM web.market WHERE "Id" = $1', [lot.Id]);
    // Передаём предмет в WebStore покупателя
    await client.query('UPDATE data."Item" SET "ItemStorageId" = $1, "ItemSlot" = $2 WHERE "Id" = $3', [buyerStorages.webstoreStorageId, targetSlot, lot.ItemId]);
    await client.query('COMMIT');
    return res.json({
        success: true,
        message: 'Предмет успешно куплен и отправлен в ваш Веб-склад на сайте!',
    });
    } catch (err) {
        await client.query('ROLLBACK');
        console.error('Error in buyMarketItem:', err);
        return next(ApiError.badRequest(err.message));
    } finally {
        client.release();
    }
}





    // async getMarketItems(req, res, next) {
    //     // Получаем параметры из запроса, задаем дефолтные значения
    //     const page = parseInt(req.query.page) || 1;
    //     const limit = parseInt(req.query.limit) || 12; // по 12 товаров на плитку фронтенда
    //     const search = req.query.search || ''; // поиск по AccountID продавца
    //     const categoryId = req.query.catId !== undefined && req.query.catId !== ''
    //             ? parseInt(req.query.catId)
    //             : null
    //             ;
    //     // Рассчитываем смещение для SQL-запроса (сколько строк пропустить)
    //     const offset = (page - 1) * limit;
    //     try {
    //         const pool = await poolPromise;
    //         const request = pool.request();
    //         // Передаем параметры для пагинации и поиска
    //         request.input('offset', sql.Int(), offset);
    //         request.input('limit', sql.Int(), limit);
    //         request.input('search', sql.VarChar(12), `%${search}%`);
    //         request.input('status', sql.Int(), 0);
    //         // Передаем categoryId в SQL, это будет либо число либо NULL
    //         request.input('categoryId', sql.Int(), categoryId);
    //         // Запрос 1: Получаем общее количество подходящих лотов (нужно фронтенду для отрисовки страниц 1, 2, 3...)
    //         // Конструкция (@categoryId IS NULL OR CategoryID = @categoryId) делает фильтр опциональным
    //         // const countResult = await request.query('SELECT COUNT(*) as total FROM dbo.market WHERE Status = @status AND AccountID LIKE @search');
    //         const countResult = await request.query(`
    //             SELECT COUNT(*) as total
    //             FROM dbo.market 
    //             WHERE Status = @status 
    //                 AND AccountID LIKE @search
    //                 AND (@categoryId IS NULL OR CategoryID = @categoryId)
    //             `);
    //         const totalItems = countResult.recordset[0].total;
    //         const totalPages = Math.ceil(totalItems / limit);
    //         // Запрос 2: Вытаскиваем саму порцию товаров (благодаря индексу IX_market_Status запрос отработает за 1-2 мс)
    //         const itemsResult = await request.query(`
    //             SELECT * FROM (
    //             SELECT ID as marketId, AccountID as seller, ItemHex,
    //             ItemSerial, ItemWidth, ItemHeight, PriceZen, PriceWCoin, PriceGP,
    //             DateAdded,
    //             ROW_NUMBER() OVER (ORDER BY DateAdded DESC) as
    //             RowNum
    //             FROM dbo.market
    //             WHERE Status = @status
    //                 AND AccountID LIKE @search
    //                 AND (@categoryId IS NULL OR CategoryID = @categoryId)
    //             ) as RowConstrainedResult
    //             WHERE RowNum > @offset AND RowNum <= (@offset + @limit)
    //             ORDER BY RowNum
    //             `);

    //         const processedItems = itemsResult.recordset.map(item => {
    //             let itemData = null;

    //             if (item.ItemHex) {
    //                 try {
    //                     // 1. Переводим НЕХ-строку обратно в Buffer
    //                     const itemBuffer = Buffer.from(item.ItemHex, 'hex');

    //                     // 2. Парсим буфер 
    //                     itemData = decodeIGCNItem(itemBuffer);
    //                 } catch (parseError) {
    //                     console.log(`parging Error with HEX: ${item.ItemHex}`, parseError);
    //                     itemData = {name: "Unknown item (Parsing Error)"}
    //                 }
    //             }
    //             return {
    //                 ...item,
    //                 itemData: itemData
    //             };
    //         });

    //         // Возвращаем структурированный ответ
    //         return res.json({
    //             success: true,
    //             meta: {
    //                 totalItems,
    //                 totalPages,
    //                 currentPage: page,
    //                 itemsPerPage: limit
    //             },
    //             items: processedItems
    //         });
    //     } catch (error) {
    //         console.error('Ошибка при получении товаров маркета:', error);
    //         return next(ApiError.internal('Не удалось загрузить товарывеб-рынка'));
    //     }
    // }


    // async moveItemToMarket(req, res, next) {
    //     const { slotId, serial, priceZen, priceWCoin, priceGP, itemWidth, itemHeight, categoryId } = req.body;
    //     const accountId = req.user.login;
    //     const zenAmount = BigInt(priceZen);
    //     const MAX_ZEN_LIMIT = 10000000000n
    //     // Валидация цен
    //     if (!priceZen && !priceWCoin && !priceGP) {
    //         return next(ApiError.badRequest('Item price not selected, please set item price!'))
    //     }
    //     if ( zenAmount  > MAX_ZEN_LIMIT) {
    //         console.log(priceZen);
    //         console.log(zenAmount);
    //         return next(ApiError.badRequest('Wrong Zen anount: maximum limit is 10kkk!'))
    //     }
    //     try {
    //         const pool = await poolPromise;
    //         // 1. Загружаем Буфер из Веб Склада dbo.account_webstore
    //         const request = pool.request();
    //         request.input('id', sql.VarChar(10), req.user.login);
    //         const dataWebstore = await request.query('SELECT Items FROM dbo.account_webstore WHERE AccountID = @id');
            
    //         if (dataWebstore.recordset.length === 0) {
    //             return next(ApiError.badRequest('Can not find acoount webstore!'))
    //         }
    //         const originalBuffer = dataWebstore.recordset[0].Items;
    //         // 2. Валидация и вырезание предмета из буфера веб-склада
    //         const validation = moveItemToMarket(originalBuffer, slotId, serial);
            
    //         if (!validation.success) {
    //             return next(ApiError.badRequest(validation.error));
    //         }
    //         const { itemHex, newWarehouseBuffer, expectedSerial } = validation;
    //         const serialAsBigInt = BigInt(`0x${expectedSerial}`);

    //         // 3. ЗАПУСК SQL-ТРАНЗАКЦИИ
    //         let transaction;
    //         try {
    //             transaction = new sql.Transaction(pool);
    //             await transaction.begin();
    //             // Обновляем буфер ВЕБ-СКЛАДА сайта (стираем вещь оттуда)
    //             const updateWebstore = new sql.Request(transaction);
    //             updateWebstore.input('accountId', sql.VarChar(10), accountId);
    //             updateWebstore.input('webstoreBuffer', sql.VarBinary(7680), newWarehouseBuffer);
    //             await updateWebstore.query('UPDATE dbo.account_webstore SET Items = @webstoreBuffer WHERE AccountID = @accountId');
    //             // Вставляем лот на маркет
    //             const insertMarket = new sql.Request(transaction);
    //             insertMarket.input('accountId', sql.VarChar(10), accountId);
    //             insertMarket.input('itemHex', sql.VarChar(64), itemHex);
    //             insertMarket.input('itemSerial', sql.BigInt(), serialAsBigInt);
    //             insertMarket.input('itemWidth', sql.TinyInt(), itemWidth);
    //             insertMarket.input('itemHeight', sql.TinyInt(), itemHeight);
    //             insertMarket.input('categoryId', sql.Int(), categoryId || null);
    //             insertMarket.input('slotId', sql.Int(), slotId);
    //             insertMarket.input('priceZen', sql.Int(), zenAmount || null);
    //             insertMarket.input('priceWCoin', sql.Int(), priceWCoin || null);
    //             insertMarket.input('priceGP', sql.Int(), priceGP || null);
    //             await insertMarket.query('INSERT INTO dbo.market (AccountID, ItemHex, ItemSerial, ItemWidth, ItemHeight, OriginalSlot, PriceZen, PriceWCoin, PriceGP, CategoryID) VALUES (@accountId, @itemHex, @itemSerial, @itemWidth, @itemHeight, @slotId, @priceZen, @priceWCoin, @priceGP, @categoryId);');
    //             await transaction.commit();
    //             return res.json({ success: true, message: "Item successfully sent on Market!" });
    //         } catch (error) {
    //             console.error('❌ ОШИБКА ТРАНЗАКЦИИ ВЫСТАВЛЕНИЯ:', error);
    //             if (transaction && transaction._active) {
    //                 await transaction.rollback();
    //             }
    //             return next(ApiError.badRequest(error.message));
    //         }
    //     } catch (error) {
    //        console.error('Глобальная ошибка:', error);
    //         return next(ApiError.internal('Internal server error'));
    //     }
    // }

    // async getBackMarketItem(req, res, next) {
    //     const { marketId } = req.body;
    //     const accountId = req.user.login;
    //     const ITEM_SIZE = 32;
    //     let transaction;

    //     try {
    //         const pool = await poolPromise;
    //         // Открываем транзакцию:
    //         transaction = new sql.Transaction(pool);
    //         // 1. Получаем данные лота из таблицы dbo.market
    //         // const marketRequest = pool.request();
    //         const marketRequest = pool.request(transaction); // передаем транзакцию
    //         marketRequest.input('marketId', sql.Int(), marketId);
    //         const marketResult = await marketRequest.query(`SELECT AccountID as sellerAccountId, ItemHex, ItemWidth, ItemHeight, Status FROM dbo.market WHERE ID = @marketId`);
    //         if (marketResult.recordset.length === 0) {
    //             return next(ApiError.badRequest('Указанный лот не найден'));
    //         } 
    //         // console.log(accountId);
    //         // console.log(marketResult.recordset[0].sellerAccountId);
    //         const lot = marketResult.recordset[0];
    //         // Проверяем, что этот лот принадлежит именно этому пользователю
    //         if (lot.sellerAccountId !== accountId) {
    //             return next(ApiError.badRequest('Вы не являетесь владельцем этого предмета'));
    //         }
    //         if (lot.Status !== 0) {
    //             return next(ApiError.badRequest('Этот предмет уже продан или снят с продажи'));
    //         }
    //         // 2. Загружаем буфер Веб-склада владельца
    //         // const webstoreRequest = pool.request();
    //         const webstoreRequest = pool.request(transaction);  // передаем транзакцию
    //         webstoreRequest.input('accountId', sql.VarChar(10), accountId);
    //         const wsResult = await webstoreRequest.query('SELECT Items FROM dbo.account_webstore WHERE AccountID = @accountId');
    //         const currentWebstoreBuffer = wsResult.recordset[0].Items;
    //         // 3. ПАРСИНГ ВЕБ-СКЛАДА И ПОИСК МЕСТА ДЛЯ ВОЗВРАТА
    //         const parsedInventory = [];
    //         for (let slot = 0; slot < 120; slot++) {
    //             const offset = slot * ITEM_SIZE;
    //             const itemBuffer = currentWebstoreBuffer.subarray(offset, offset + ITEM_SIZE);
    //             if (!itemBuffer.every(byte => byte === 0xFF)) {
    //                 const decoded = decodeIGCNItem(Buffer.from(itemBuffer));
    //                 decoded.slot = slot;
    //                 parsedInventory.push(decoded);
    //             }   
    //         } 
    //         // Ищем свободное место под габариты возвращаемой вещи
    //         const targetSlot = findFreeSlotForItem(parsedInventory, lot.ItemWidth, lot.ItemHeight);
    //         if (targetSlot === null) {
    //             // throw new Error('Недостаточно свободного места на вашем веб-складе сайта для возврата предмета');
    //             return next(ApiError.badRequest('Недостаточно свободного места на вашем веб-складе сайта для возврата предмета'));
    //         } 
    //         // 4. Подготавливаем обновленный буфер веб-склада (вписываем вещь обратно)
    //         const updatedWebBuffer = Buffer.from(currentWebstoreBuffer);
    //         const itemBufferToWrite = Buffer.from(lot.ItemHex, 'hex');
    //         itemBufferToWrite.copy(updatedWebBuffer, targetSlot * ITEM_SIZE);
    //         // 5. ТРАНЗАКЦИЯ ОТЗЫВА ЛОТА
    //         // let transaction;
    //         // try {
    //             transaction = new sql.Transaction(pool);
    //             await transaction.begin();
    //             // Переводим статус в 2 (Отозван / Снят с продажи)
    //             const updateMarket = new sql.Request(transaction);
    //             updateMarket.input('marketId', sql.Int(), marketId);
    //             // const updateMarketResult = await updateMarket.query('UPDATE dbo.market SET Status = 2 WHERE ID = @marketId AND Status = 0;');
    //             await updateMarket.query(`
    //                 INSERT INTO dbo.market_history (
    //                     ID, AccountID, ItemHex, ItemSerial, ItemWidth, ItemHeight, 
    //                     OriginalSlot, DateAdded, Status, PriceZen, PriceWCoin, PriceGP, CategoryID
    //                 )
    //                 SELECT 
    //                     ID, AccountID, ItemHex, ItemSerial, ItemWidth, ItemHeight,
    //                     OriginalSlot, DateAdded, 2, PriceZen, PriceWCoin, PriceGP, CategoryID
    //                 FROM dbo.market 
    //                 WHERE ID = @marketId AND Status = 0;
    //             `);
    //                 // 2. Удаляем запись из таблицы маркета
    //             const updateMarketResult = await updateMarket.query(`
    //                 DELETE FROM dbo.market
    //                 WHERE ID = @marketId AND Status = 0;
    //             `)
    //             if (updateMarketResult.rowsAffected === 0) {
    //                 throw new Error('Не удалось снять предмет с продажи (возможно, его только что купили)');
    //             } 
    //             // 6. Записываем обновленный буфер в веб-склад
    //             const saveWebstore = new sql.Request(transaction);
    //             saveWebstore.input('accountId', sql.VarChar(10), accountId);
    //             saveWebstore.input('wsBuffer', sql.VarBinary(7680), updatedWebBuffer);
    //             await saveWebstore.query('UPDATE dbo.account_webstore SET Items = @wsBuffer WHERE AccountID = @accountId;');
    //             await transaction.commit();
    //             return res.json({ success: true, message: 'Предмет успешно снят с продажи и возвращен в ваш Веб-склад!' });
    //         } catch (error) {
    //             if (transaction) {
    //                 try { 
    //                     await transaction.rollback(); 
    //                 } catch (rbErr){
    //                     console.error(rbErr); 
    //                 }
    //                 return next(ApiError.badRequest(error.message));
    //             }
    //         }
    // }

    // async buyMarketItem(req, res, next) {
    //     const { marketId } = req.body;
    //     const buyerAccountId = req.user.login;
    //     const ITEM_SIZE = 32;
    //     let transaction;
    //     try {
    //         const pool = await poolPromise;
    //         // ОТКРЫВАЕМ ТРАНЗАКЦИЮ 
    //         transaction = new sql.Transaction(pool);
    //         await transaction.begin();
    //         // 1. Достаем данные лота из таблицы dbo.market
    //         // const marketRequest = pool.request(); 
    //         const marketRequest = new sql.Request(transaction);  // transaction added
    //         marketRequest.input('marketId', sql.Int(), marketId);
    //         const marketResult = await marketRequest.query(`
    //             SELECT AccountID as sellerAccountId, ItemHex,
    //             ItemWidth, ItemHeight, PriceZen, PriceWCoin, PriceGP, Status
    //             FROM dbo.market WHERE ID = @marketId
    //         `);
    //         if (marketResult.recordset.length === 0) {
    //             // return next(ApiError.badRequest('Указанный лот не найден на рынке'));
    //             throw new Error('Указанный лот не найден на рынке');
    //         }
    //         const lot = marketResult.recordset[0];
    //         if (lot.Status !== 0) {
    //             return next(ApiError.badRequest('Этот предмет уже продан или снят с продажи'));
    //         }
    //         if (lot.sellerAccountId === buyerAccountId) {
    //             return next(ApiError.badRequest('Вы не можете купить свой собственный предмет'));
    //         }
    //         // 2. Загружаем данные ВЕБ-СКЛАДОВ покупателя и продавца (вместо игровых складов)
    //         // const dataRequest = pool.request(transaction);
    //         const dataRequest = new sql.Request(transaction); // ЧЕРЕЗ ТРАНЗАКЦИЮ
    //         dataRequest.input('buyerId', sql.VarChar(10), buyerAccountId);
    //         dataRequest.input('sellerId', sql.VarChar(10), lot.sellerAccountId);
    //         const dbData = await dataRequest.query(`SELECT AccountID, Items, Money FROM dbo.account_webstore WHERE AccountID IN (@buyerId, @sellerId)`);
    //         const buyerData = dbData.recordset.find(row => row.AccountID === buyerAccountId);
    //         const sellerData = dbData.recordset.find(row => row.AccountID === lot.sellerAccountId);
    //         if (!buyerData) return next(ApiError.badRequest('Веб-склад покупателя не найден'));
    //         if (!sellerData) return next(ApiError.badRequest('Веб-склад продавца не найден'));
    //         // 3. ПАРСИНГ ВЕБ-СКЛАДА И ПОИСК СВОБОДНОЙ СЕТКИ (8х15)
    //         const buyerWebstoreBuffer = buyerData.Items;
    //         const parsedInventory = [];
    //         for (let slot = 0; slot < 120; slot++) {
    //             const offset = slot * ITEM_SIZE;
    //             const itemBuffer = buyerWebstoreBuffer.subarray(offset, offset + ITEM_SIZE);
    //             if (!itemBuffer.every(byte => byte === 0xFF)) {
    //                 const decoded = decodeIGCNItem(Buffer.from(itemBuffer));
    //                 decoded.slot = slot;
    //                 parsedInventory.push(decoded);
    //             }
    //         }
    //         // Запуск алгоритма findFreeSlotForItem
    //         const targetSlot = findFreeSlotForItem(parsedInventory, lot.ItemWidth, lot.ItemHeight);
    //         if (targetSlot === null) {
    //             return next(ApiError.badRequest('Недостаточносвободного места на вашем веб-складе сайта для этого предмета'));
    //         }
    //         // 4. Подготавливаем обновленный буфер веб-склада покупателя (вписываем вещь)
    //         const updatedBuyerBuffer = Buffer.from(buyerWebstoreBuffer);
    //         const itemBufferToWrite = Buffer.from(lot.ItemHex, 'hex');
    //         itemBufferToWrite.copy(updatedBuyerBuffer, targetSlot * ITEM_SIZE);

    //         // ШАГ А: Защита от Race Condition. Меняем статус лота на "Продано" (1)
    //         const updateMarket = new sql.Request(transaction);
    //         updateMarket.input('marketId', sql.Int(), marketId);
    //         const updateMarketResult = await updateMarket.query(`UPDATE dbo.market SET Status = 1 WHERE ID = @marketId AND Status = 0;`);
    //         if (updateMarketResult.rowsAffected === 0) {
    //                 throw new Error('Этот предмет только что перекупил другой игрок');
    //         } 
                    
    //         const historyRequest = new sql.Request(transaction);
    //         historyRequest.input('marketId', sql.Int(), marketId);
    //         historyRequest.input('buyerAccountId', sql.VarChar(10), buyerAccountId);
    //              // 1. Копируем лот в историю со статусом 1 (Куплен) и логируем покупателя
    //         await historyRequest.query(`
    //             INSERT INTO dbo.market_history (
    //                 ID, AccountID, ItemHex, ItemSerial, ItemWidth, ItemHeight,
    //                 OriginalSlot, DateAdded, Status, PriceZen, PriceWCoin, PriceGP, categoryID, BuyerAccountID
    //             )
    //             SELECT
    //                 ID, AccountID, ItemHex, ItemSerial, ItemWidth, ItemHeight,
    //                 OriginalSlot, DateAdded, 1, PriceZen, PriceWCoin, PriceGP, CategoryID, @buyerAccountId
    //             FROM dbo.market
    //             WHERE ID = @marketId AND Status = 0;    
    //             `);
                
    //             // 2. Безвозвратно удаляем из маркетаб так как копия уже в истории
    //         const deleteResult = await historyRequest.query(`
    //             DELETE FROM dbo.market
    //             WHERE ID = @marketId AND Status = 0;
    //             `)
    //             // Если rowAffected === 0, значит лот уже забран, куплен или отсутствует
    //         if (deleteResult.rowsAffected === 0) {
    //             throw new Error('Этот предмет только что перекупил другой игрок, или снят с продажи!')
    //         }
    //         // ШАГ Б: Работа с экономикой (Веб-кошелек Zen + игровая валюта через @@ROWCOUNT)
    //             const economyRequest = new sql.Request(transaction);
    //             economyRequest.input('buyerId', sql.VarChar(10), buyerAccountId);
    //             economyRequest.input('sellerId', sql.VarChar(10), lot.sellerAccountId);
    //             // 1. Списание/Начисление Zen в новой таблице dbo.account_webstore
    //             if (lot.PriceZen) {
    //                 economyRequest.input('priceZen', sql.BigInt(), BigInt(lot.PriceZen));
    //                 const zenTransaction = await economyRequest.query(`UPDATE dbo.account_webstore SET Money = Money - @priceZen WHERE AccountID = @buyerId AND Money >= @priceZen; 
    //                     IF @@ROWCOUNT > 0
    //                     UPDATE dbo.account_webstore SET Money =
    //                     Money + @priceZen WHERE AccountID = @sellerId;
    //                 `);
    //                 if (zenTransaction.rowsAffected === 0) {
    //                     throw new Error('Недостаточно Zen на вашем веб-кошельке для совершения покупки');
    //                 }
    //             }
    //             // 2. Списание/Начисление WCoinC в dbo.T_InGameShop_Point
    //             if (lot.PriceWCoin) {
    //                 economyRequest.input('priceWCoin', sql.Int(), lot.PriceWCoin);
    //                 const wcoinTransaction = await
    //                 economyRequest.query(`
    //                     UPDATE dbo.T_InGameShop_Point
    //                     SET WCoinC = WCoinC - @priceWCoin
    //                     WHERE AccountID = @buyerId AND WCoinC >=
    //                     @priceWCoin;
    //                     IF @@ROWCOUNT > 0
    //                     UPDATE dbo.T_InGameShop_Point SET WCoinC = WCoinC +
    //                     @priceWCoin WHERE AccountID = @sellerId;
    //                 `);
    //                 if (wcoinTransaction.rowsAffected === 0) {
    //                     throw new Error('Недостаточно wCoins на вашем аккаунте для совершения покупки');
    //                 }
    //             }
    //             // 3. Списание/Начисление GoblinPoint в dbo.T_InGameShop_Point
    //             if (lot.PriceGP) {
    //                 economyRequest.input('priceGP', sql.Int(), lot.PriceGP);
    //                 const gpTransaction = await economyRequest.query(`
    //                     UPDATE dbo.T_InGameShop_Point
    //                     SET GoblinPoint = GoblinPoint - @priceGP
    //                     WHERE AccountID = @buyerId AND GoblinPoint >=
    //                     @priceGP;
    //                     IF @@ROWCOUNT > 0
    //                     UPDATE dbo.T_InGameShop_Point SET GoblinPoint =GoblinPoint + @priceGP WHERE AccountID = @sellerId;
    //                 `);
    //                 if (gpTransaction.rowsAffected === 0) {
    //                     throw new Error('Недостаточно Goblin Points на вашем аккаунте для совершения покупки');
    //                 }
    //             }
    //             // ШАГ В: Запись готового буфера со вшитой вещью в ВЕБ-СКЛАД покупателя
    //             const saveWebstore = new sql.Request(transaction);
    //             saveWebstore.input('buyerId', sql.VarChar(10), buyerAccountId);
    //             saveWebstore.input('wsBuffer', sql.VarBinary(7680), updatedBuyerBuffer);
    //             await saveWebstore.query(`
    //                 UPDATE dbo.account_webstore SET Items = @wsBuffer
    //                 WHERE AccountID = @buyerId;
    //             `);
    //             // Успешный коммит
    //             await transaction.commit();
    //             return res.json({ success: true, message: 'Предмет успешно куплен и отправлен в ваш Веб-склад на сайте!' });
    //         }
    //         catch (error) {
    //             if (transaction) {
    //                 try {
    //                     await transaction.rollback();
    //                 } catch (rberr) {
    //                     console.error('Глобальный сбой в контроллере buyItem:', rberr);
    //                 }
    //             }
    //             return next(ApiError.badRequest(error.message));
    //         }
    // }

}


module.exports = new UserController();