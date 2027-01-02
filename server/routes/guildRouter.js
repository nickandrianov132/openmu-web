const Router = require('express');
const router = new Router();
const guildController = require('../controllers/guildController');

router.get('/', guildController.getGuildsRanking);
router.get('/:identifier', guildController.getOneGuild);

module.exports = router;
