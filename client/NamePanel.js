/**
 * Created by Jerome Renaux (jerome.renaux@gmail.com) on 01-09-19.
 */
import BigButton from './BigButton'
import Panel from './Panel'
import Utils from '../shared/Utils'

function NamePanel(x,y,width,height,title){
    Panel.call(this,x,y,width,height,title);
    this.addInterface();
}

NamePanel.prototype = Object.create(Panel.prototype);
NamePanel.prototype.constructor = NamePanel;

NamePanel.prototype.addInterface = function(){
    this.input = this.addInput(220,40,50);
    this.input.background = 'transparent';
    this.input.id = 'name';
    this.input.maxLength = 20;
    this.warntext = this.addText(this.width/2, 85,'Invalid character name',Utils.colors.lightred,12);
    this.warntext.setOrigin(0.5);
    this.bigButtons = [];
};

NamePanel.prototype.displayError = function(){
    this.warntext.setVisible(true);
};

NamePanel.prototype.getValue = function(){
    return this.input.value;
};

NamePanel.prototype.toggle = function(){
    if(this.displayed){
        this.handleInput();
        this.hide();
    }else{
        this.display();
    }
};

NamePanel.prototype.display = function(){
    Panel.prototype.display.call(this);
    this.input.style.display = "inline";
    this.input.focus();
    this.bigButtons.forEach(btn => btn.display());
    this.displayTexts();
    this.warntext.setVisible(false);
};

NamePanel.prototype.hide = function(){
    Panel.prototype.hide.call(this);
    this.input.style.display = "none";
    this.input.value = "";
    this.bigButtons.forEach(btn => btn.hide());
    this.hideTexts();
};

NamePanel.prototype.addBigButton = function(text, cb, xOffset, yOffset){
    var x = this.x + (this.width / 2) + (xOffset || 0);
    var y = this.y + this.height - 25 + (yOffset || 0);
    var callback = cb || this.hide.bind(this);
    var btn = new BigButton(x, y, text, callback);
    this.bigButtons.push(btn);
    return btn;
};

export default NamePanel
