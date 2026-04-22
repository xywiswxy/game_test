/**
 * Created by jeren on 10-12-17.
 */

import Utils from './Utils'

var Stats = {
    hpmax: {
        min: 0,
        max: 999999,
        default: 99,
        noModifier: true,
        hidden: true
    },
    hp: {
        name: '生命值',
        desc: '表示角色当前生命。降为0时会死亡，可通过药品恢复。',
        min: 0,
        max: 999999,
        default: 99,
        frame: 'heart',
        hasMax: 'hpmax',
        noModifier: true,
        hidden: true
    },
    vigor: {
        name: '体力',
        desc: '执行动作会消耗体力。体力过低会影响角色状态，可在安全地点休息恢复。',
        min: 0,
        max: 100,
        default: 100,
        noModifier: true,
        frame: 'goldenheart',
        suffix: '%',
        hidden: true
    },
    food: {
        name: '饱腹',
        desc: '会随时间降低。饱腹越低，体力衰减越快；可通过进食恢复。',
        min: 0,
        max: 100,
        default: 100,
        noModifier: true,
        frame: 'bread',
        suffix: '%',
        hidden: true
    },
    Experience_26: {
        name: '经验',
        desc: '用来计量玩家捡拾知识信息的次数。',
        min: 0,
        max: 999999,
        default: 0,
        noModifier: true,
        frame: 'goldenheart'
    },
    Submissions_26: {
        name: '提交次数',
        desc: '用来计量提交作业的次数。',
        min: 0,
        max: 999999,
        default: 0,
        noModifier: true,
        frame: 'heart'
    },
    Hours_26: {
        name: '游戏时间',
        desc: '用来记录游戏时间（小时）。',
        min: 0,
        max: 999999,
        default: 0,
        noModifier: true,
        frame: 'bread',
        suffix: 'h'
    },
    dmg: {
        name: 'Damage',
        desc: 'Offensive power of your attacks. Depends on the currently equipped weapon (melee or ranged).',
        min: 0,
        max: 1000,
        frame: 'sword'
    },
    def: {
        name: 'Defense',
        desc: 'Resistance to all types of damage. Can be increased by several pieces of equipment.',
        min: 0,
        max: 1000,
        frame: 'armor'
    },
    acc: {
        name: 'Accuracy',
        desc: 'Base chances to hit a target with a ranged weapon. Depends on the currently equipped ranged weapon. In battle, this number decreases based on the distance to the target.',
        min: 0,
        max: 100,
        default: 50,
        frame: 'bullseye',
        suffix: '%'
    },
    respawnhp: {
        name: 'Respawn health',
        desc: 'Amount of health remaining after respawning.',
        min: 10,
        max: 400,
        default: 10,
        frame: 'heart', // TODO: change
        hidden: true
    },
    walkfatigue: {
        name :'Fatigue from walking',
        desc: 'Your resistance to fatigue accumulation from walking',
        min: 0,
        max: 100,
        default: 0,
        frame: 'goldenheart', // TODO: change
        hidden: true,
        suffix: '%'
    },
    shopfatigue: {
        name :'Fatigue from commercial activities',
        desc: 'Your resistance to fatigue accumulation from buying and selling items',
        min: 0,
        max: 100,
        default: 0,
        frame: 'goldenheart', // TODO: change
        hidden: true,
        suffix: '%'
    },
    forageluck: {
        name :'Foraging luck',
        desc: 'Chance of acquiring more ingredients when foraging plants.',
        min: 0,
        max: 100,
        default: 10,
        frame: 'goldenheart', // TODO: change
        hidden: true,
        suffix: '%'
    },
    scavengeluck: {
        name :'Scavenging luck',
        desc: 'Chance of acquiring more ingredients when scavenging from dead animals.',
        min: 0,
        max: 100,
        default: 10,
        frame: 'goldenheart', // TODO: change
        hidden: true,
        suffix: '%'
    },
    shopluck: {
        name :'Discount luck',
        desc: 'Chance of having a discount when buying or selling items.',
        min: 0,
        max: 100,
        default: 10,
        frame: 'goldenheart', // TODO: change
        hidden: true,
        suffix: '%'
    }
};

function StatsContainer(){
    for(var statKey in Stats){
        if(!Stats.hasOwnProperty(statKey)) return;
        var statData = Stats[statKey];
        var max = (statData.hasMax ? this[statData.hasMax] : null);
        this[statKey] = new Stat(statKey,statData.default,max);
    }
}

StatsContainer.prototype.toList = function(){
    var list = [];
    for(var statKey in Stats){
        if(!Stats.hasOwnProperty(statKey)) return;
        list.push({stat:statKey,value:this[statKey].getBaseValue()});
    }
    return list;
};


function Stat(key,value,max){
    this.key = key;
    this.maxStat = max;
    this.absoluteModifiers = [];
    this.relativeModifiers = [];
    this.setBaseValue(value || 0);
}

Stat.prototype.getBaseValue = function(){
    return this.baseValue;
};

Stat.prototype.getCap = function(){
    var statData = Stats[this.key];
    return (this.maxStat ? Math.min(this.maxStat.getValue(),statData.max) : statData.max);
};

Stat.prototype.clamp = function(v){
    var statData = Stats[this.key];
    //console.warn('clamping',this.key,'between',statData.min,this.getCap());
    var c = Utils.clamp(v,statData.min,this.getCap());
    //console.warn('#',c,v,statData.min,this.getCap());
    return c;
};

Stat.prototype.getValue = function(){
    var base = this.getBaseValue();
    this.absoluteModifiers.forEach(function(m){
        base += m;
    });
    this.relativeModifiers.forEach(function(m){
        base *= (1+(m/100));
    });
    return this.clamp(Math.round(base));
};

Stat.prototype.setBaseValue = function(value,force){
    var v = (force ? value : this.clamp(value));
    this.baseValue = v;
};

Stat.prototype.increment = function(inc){
    var base = this.clamp(this.getBaseValue());
    var newvalue = base + inc;
    // console.warn('base = ',base,'new = ',newvalue);
    this.setBaseValue(newvalue);
    return (this.getBaseValue() != base); // has the value actually changed or not
};

Stat.prototype.addAbsoluteModifier = function(modifier){
    if(isNaN(modifier)) return;
    this.absoluteModifiers.push(modifier);
};

Stat.prototype.addRelativeModifier = function(modifier){
    if(isNaN(modifier)) return;
    this.relativeModifiers.push(modifier);
};

/*Stat.prototype.maximize = function(){
    //console.warn('Maximizing ',this.key,' to',this.maxStat.getValue());
    this.setBaseValue(this.maxStat.getValue());
};*/

Stat.prototype.removeAbsoluteModifier = function(modifier){
    var idx = this.absoluteModifiers.indexOf(modifier);
    if(idx > -1) this.absoluteModifiers.splice(idx,1);
};

Stat.prototype.removeRelativeModifier = function(modifier){
    var idx = this.relativeModifiers.indexOf(modifier);
    if(idx > -1) this.relativeModifiers.splice(idx,1);
};

Stat.prototype.clearRelativeModifiers = function(){
    this.relativeModifiers = [];
};

Stat.prototype.trim = function(){
      var obj = {
          k: this.key,
          v: this.getBaseValue(),
          r: this.relativeModifiers,
          a: this.absoluteModifiers
      };
      if(obj.r.length == 0) obj.r = undefined;
      if(obj.a.length == 0) obj.a = undefined;
      return obj;
};

export {Stat, Stats, StatsContainer}
