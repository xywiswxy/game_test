import Panel from './Panel'

function MissionPanel(x, y, w, h, title) {
    Panel.call(this, x, y, w, h, title || '任务统计');
    this.lines = {};
    this.lines.submissions = this.addText(12, 28, '提交次数: 0', '#ffffff', 14);
    this.lines.market = this.addText(12, 52, '市场点数: 0', '#ffffff', 14);
    this.lines.learning = this.addText(12, 76, '学习经验: 0', '#ffffff', 14);
    this.lines.hours = this.addText(12, 100, '在线时长: 0.0h', '#ffffff', 14);
}

MissionPanel.prototype = Object.create(Panel.prototype);
MissionPanel.prototype.constructor = MissionPanel;

MissionPanel.prototype.updateMission = function (mission) {
    var m = mission || {};
    this.lines.submissions.setText('提交次数: ' + (m.submissions || 0));
    this.lines.market.setText('市场点数: ' + (m.marketPoints || 0));
    this.lines.learning.setText('学习经验: ' + (m.learningXP || 0));
    this.lines.hours.setText('在线时长: ' + (((m.onlineHours || 0) / 6).toFixed(1)) + 'h');
};

export default MissionPanel;
