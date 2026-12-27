const Router = require('express')
const characterController = require('../controllers/characterController')
const router = new Router()

router.get('/', characterController.getCharacter)
router.get('/sorted', characterController.getSortedCharacter)
router.get('/top3', characterController.getTop5Character)
router.get('/:id', characterController.getOneCharacter)
router.get('/inventory/:id', characterController.getCharInventory)



module.exports = router

// std::string url = "http://127.0.0.1:7000/api/character/ + charName;