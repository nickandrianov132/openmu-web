const { getOnlineData } = require('../services/onlineService');

class OnlineController {
  async getOnline(req, res) {
    const { isServerOnline, totalOnline } = getOnlineData();
    return res.json({
      online: isServerOnline ? totalOnline : 0,
      isServerOnline,
    });
  }
}

module.exports = new OnlineController();