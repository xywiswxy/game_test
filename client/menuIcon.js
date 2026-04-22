import Engine from './Engine'
import UI from './UI'

var menuIcon = function(x,y,icon,menu,tox,toy){
    this.fromx = x;
    this.fromy = y;
    this.tox = tox;
    this.toy = toy;
    this.bg = UI.scene.add.sprite(x,y,'UI','holder').setScrollFactor(0).setInteractive();
    this.icon = UI.scene.add.sprite(x,y,'items2',icon).setScrollFactor(0); // not interactive:bubble down to bg
    this.bg.setDepth(5);
    this.icon.setDepth(6);
    this.bg.on('pointerup',function(){
        menu.toggle();
        if(Engine.bldRect) Engine.bldUnclick(true);
    });
    var bg_ = this.bg;
    this.bg.on('pointerover',function(){
        UI.tooltip.updateInfo('free',{title:(menu && menu.name) ? menu.name : '菜单'});
        UI.tooltip.display();
        bg_.setFrame('holder_over');
    });
    //this.bg.on('pointerout',UI.tooltip.hide.bind(UI.tooltip));
    this.bg.on('pointerout',function(){
        UI.tooltip.hide();
        bg_.setFrame('holder');
    });
    this.displayed = true;
};

menuIcon.prototype.toggle = function(){
    if(this.displayed){
        if(Engine.inBuilding || (Engine.currentMenu && Engine.currentMenu.fullHide)){
            this.fullhide();
        }else {
            this.setExpanded(false, false);
        }
    }else{
        this.setExpanded(true, false);
    }
};

menuIcon.prototype.display = function(){
    this.setExpanded(true, false);
};

menuIcon.prototype.hide = function(){
    this.setExpanded(false, false);
};

menuIcon.prototype.fullhide = function(){
    this.bg.setVisible(false);
    this.icon.setVisible(false);
    this.displayed = false;
};

menuIcon.prototype.setExpanded = function(expanded, instant){
    this.bg.setVisible(true);
    this.icon.setVisible(true);
    this.displayed = !!expanded;
    var tx = expanded ? this.fromx : this.tox;
    var ty = expanded ? this.fromy : this.toy;
    if(instant){
        this.bg.setPosition(tx,ty);
        this.icon.setPosition(tx,ty);
        return;
    }
    UI.scene.tweens.add({
        targets: [this.bg,this.icon],
        x: tx,
        y: ty,
        duration: expanded ? 200 : 300
    });
};

export default menuIcon;
