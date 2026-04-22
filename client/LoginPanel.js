/**
 * LoginPanel for in-game login.
 */
import BigButton from './BigButton'
import Panel from './Panel'
import Utils from '../shared/Utils'
import Client from './Client'
import UI from './UI'

function LoginPanel(x, y, width, height, title) {
    Panel.call(this, x, y, width, height, title);
    this.addInterface();
}

LoginPanel.prototype = Object.create(Panel.prototype);
LoginPanel.prototype.constructor = LoginPanel;

LoginPanel.prototype.addInterface = function () {
    this.addText(10, 30, '用户名');
    this.usernameInput = this.addInput(200, 80, 25);
    this.usernameInput.background = 'transparent';
    this.usernameInput.id = 'login-username';
    
    this.addText(10, 75, '密码');
    this.passwordInput = this.addInput(200, 80, 70);
    this.passwordInput.type = 'password';
    this.passwordInput.background = 'transparent';
    this.passwordInput.id = 'login-password';

    this.warntext = this.addText(this.width / 2, 115, '登录失败', Utils.colors.lightred, 12);
    this.warntext.setOrigin(0.5);
    this.warntext.setVisible(false);

    this.bigButtons = [];
    var btn = new BigButton(this.x + this.width / 2, this.y + this.height - 25, '登录', this.submitLogin.bind(this));
    this.bigButtons.push(btn);
};

LoginPanel.prototype.displayError = function (msg) {
    this.warntext.setText(msg || '登录失败');
    this.warntext.setVisible(true);
};

LoginPanel.prototype.submitLogin = function () {
    var user = this.usernameInput.value;
    var pass = this.passwordInput.value;
    if (user && pass) {
        this.warntext.setVisible(false);
        Client.login(user, pass);
    } else {
        this.displayError('用户名和密码不能为空');
    }
};

LoginPanel.prototype.display = function () {
    Panel.prototype.display.call(this);
    this.usernameInput.style.display = "inline";
    this.passwordInput.style.display = "inline";
    this.usernameInput.focus();
    this.bigButtons.forEach(btn => btn.display());
    this.displayTexts();
    this.warntext.setVisible(false);

    // Bind Enter key
    this.enterListener = (e) => {
        if (e.key === 'Enter') {
            this.submitLogin();
        }
    };
    this.usernameInput.addEventListener('keypress', this.enterListener);
    this.passwordInput.addEventListener('keypress', this.enterListener);
};

LoginPanel.prototype.hide = function () {
    Panel.prototype.hide.call(this);
    this.usernameInput.style.display = "none";
    this.passwordInput.style.display = "none";
    this.bigButtons.forEach(btn => btn.hide());
    this.hideTexts();

    if (this.enterListener) {
        this.usernameInput.removeEventListener('keypress', this.enterListener);
        this.passwordInput.removeEventListener('keypress', this.enterListener);
    }
};

export default LoginPanel;
