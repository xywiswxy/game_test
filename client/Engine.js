/**
 * Created by Jerome on 26-06-17.
 */
import AbilitiesPanel from './AbilitiesPanel'
import BattleEquipmentPanel from './BattleEquipmentPanel'
import Animal from './Animal'
import BattleManager from './BattleManager'
import BattleTile from './BattleTile'
import BigButton from './BigButton'
import BuildingTitle from './BuildingTitle'
import BuildPanel from './BuildPanel'
import Capsule from './Capsule'
import Boot from './Boot';
import Building from './Building'
import CharacterPanel from './CharacterPanel'
import ChatPanel from './ChatPanel'
import Chunk from './Chunk'
import Civ from './Civ'
import ClassMiniPanel from './ClassMiniPanel'
import Client from './Client';
import ConstructionPanel from './ConstructionPanel'
import CraftingPanel from './CraftingPanel'
import EquipmentPanel from './EquipmentPanel'
import Hero from './Hero'
// import {HighlightPipeline, HollowPipeline} from './shaders'
import InfoPanel from './InfoPanel'
import Inventory from '../shared/Inventory'
import InventoryPanel from './InventoryPanel'
import Item from './Item'
import ItemActionPanel from './ItemActionPanel'
import JournalPanel from './JournalPanel'
import MapPanel from './MapPanel'
import Menu from './Menu'
import menuIcon from './menuIcon';
import MiniMap from './MiniMap'
import MissionsPanel from './MissionsPanel'
import MissionPanel from './MissionPanel'
import NamePanel from './NamePanel'
import Panel from './Panel'
import Pathfinder from '../shared/Pathfinder'
import PFUtils from '../shared/PFUtils'
import Player from './Player'
import PricesPanel from './PricesPanel'
import ProductionPanel from './ProductionPanel'
import RecipesPanel from './RecipesPanel'
import RegionStatusPanel from './RegionStatusPanel'
import Remains from './Remains'
import RepairPanel from './RepairPanel'
import RespawnPanel from './RespawnPanel'
import RestPanel from './RestPanel'
import ShopInventoryPanel from './ShopInventoryPanel'
import {ShopPanel, ShopGoldPanel} from './ShopPanel'
import {SpaceMap} from '../shared/SpaceMap';
import StatsPanel from './StatsPanel'
import TutorialManager from './TutorialManager'
import UI from './UI'
import Utils from '../shared/Utils'
import World from '../shared/World';

import animalsData from '../assets/data/animals.json'
import buildingsData from '../assets/data/buildings.json'
import regionsData from '../assets/data/regions.json'

var Engine = {
    // TODO: Move to conf?
    tileWidth: 32,
    tileHeight: 32,
    viewWidth: 32, // tiles; TODO: conf
    viewHeight: 18, // tiles

    markerDepth: 1,
    buildingsDepth: 2,
    playersDepth: 2,
    bubbleDepth: 11,

    UIDepth: 12,
    UIElementsDepth: 13,
    UIContentDepth: 14,
    UITextDepth: 15,

    tooltipDepth: 16,
    tooltipElementsDepth: 17,
    tooltipTextDepth: 18,

    // TODO: Move to conf
    maxPathLength: 36,

    debugMarker: true,
    debugCollisions: false,
    dummyUI: false,

    key: 'game', // key of the scene, for Phaser
    plugins: ['Clock','DataManagerPlugin','InputPlugin','Loader','TweenManager'], // 'LightsPlugin'
    playerIsInitialized: false
};

Engine.preload = function() {
    Engine.useTilemaps = false;

    this.load.json('tileset_data', 'assets/tilesets/tileset.json');
    this.load.atlas('tileset', 'assets/tilesets/tileset.png', 'assets/tilesets/tileset.json');
    this.load.atlas('tileset_wh', 'assets/tilesets/tileset_wh.png', 'assets/tilesets/tileset.json');

    this.load.atlas('remains', 'assets/sprites/remains.png','assets/sprites/remains.json');

    // Characters
    this.load.spritesheet('enemy', 'assets/sprites/enemy.png',{frameWidth:64,frameHeight:64});
    this.load.spritesheet('hero', 'assets/sprites/newhero.png',{frameWidth:64,frameHeight:64}); // http://gaurav.munjal.us/Universal-LPC-Spritesheet-Character-Generator/#
    this.load.spritesheet('enemy-wh', 'assets/sprites/enemy_wh.png',{frameWidth:64,frameHeight:64});
    this.load.spritesheet('hero-wh', 'assets/sprites/newhero_wh.png',{frameWidth:64,frameHeight:64}); // http://gaurav.munjal.us/Universal-LPC-Spritesheet-Character-Generator/#


    this.load.spritesheet('graywolf', 'assets/sprites/animals/graywolf.png',{frameWidth:43,frameHeight:32});
    this.load.spritesheet('blackwolf', 'assets/sprites/animals/blackwolf.png',{frameWidth:43,frameHeight:32});
    this.load.spritesheet('whitewolf', 'assets/sprites/animals/whitewolf.png',{frameWidth:43,frameHeight:32});
    this.load.spritesheet('graywolf-wh', 'assets/sprites/animals/graywolf_wh.png',{frameWidth:43,frameHeight:32});
    this.load.spritesheet('blackwolf-wh', 'assets/sprites/animals/blackwolf_wh.png',{frameWidth:43,frameHeight:32});
    this.load.spritesheet('whitewolf-wh', 'assets/sprites/animals/whitewolf_wh.png',{frameWidth:43,frameHeight:32});
    this.load.spritesheet('bear', 'assets/sprites/animals/bear.png',{frameWidth:64,frameHeight:64});
    this.load.spritesheet('bear-wh', 'assets/sprites/animals/bear_wh.png',{frameWidth:64,frameHeight:64});
    this.load.spritesheet('butterfly', 'assets/sprites/animals/butterfly.png',{frameWidth:9,frameHeight:7});

    // ###################

    // Misc
    this.load.spritesheet('3grid', 'assets/sprites/3grid.png',{frameWidth:32,frameHeight:32});
    this.load.spritesheet('bubble', 'assets/sprites/bubble2.png',{frameWidth:5,frameHeight:5});
    this.load.spritesheet('faces', 'assets/sprites/faces.png',{frameWidth:32,frameHeight:32});
    this.load.spritesheet('footsteps', 'assets/sprites/footstepssheet.png',{frameWidth:16,frameHeight:16});
    this.load.spritesheet('marker', 'assets/sprites/marker.png',{frameWidth:32,frameHeight:32});

    // Animations
    this.load.spritesheet('sword_anim', 'assets/sprites/Sword1.png',{frameWidth:96,frameHeight:96});
    this.load.spritesheet('explosion', 'assets/sprites/explosion.png',{frameWidth:100,frameHeight:100});

    // Buildings
    this.load.atlas('buildings_sprites', 'assets/sprites/buildings2OK.png', 'assets/sprites/buildings.json');

    // Icons
    this.load.atlas('mapicons', 'assets/sprites/mapicons.png', 'assets/sprites/mapicons.json');
    this.load.atlas('battleicons', 'assets/sprites/battleicons.png', 'assets/sprites/battleicons.json');
    this.load.atlas('buildingsicons', 'assets/sprites/buildingsicons.png', 'assets/sprites/buildingsicons.json');

    this.load.atlas('items', 'assets/sprites/items.png', 'assets/sprites/items.json');
    this.load.atlas('items2', 'assets/sprites/resources_full.png', 'assets/sprites/resources_full.json');
    this.load.atlas('items_gr', 'assets/sprites/items_gr.png', 'assets/sprites/items.json');
    this.load.atlas('items2_gr', 'assets/sprites/resources_full_gr.png', 'assets/sprites/resources_full.json');

    // Misc
    this.load.image('bug', 'assets/sprites/bug.png');
    this.load.image('camlock', 'assets/sprites/camlock.png');
    this.load.image('camunlock', 'assets/sprites/camunlock.png');
    this.load.atlas('orientation', 'assets/sprites/orientation.png', 'assets/sprites/orientation.json');
    this.load.image('tail', 'assets/sprites/tail.png');
    this.load.image('scrollbgh', 'assets/sprites/scroll.png');
    this.load.image('bigbg', 'assets/sprites/bigbg.png');
    this.load.image('bigbg_mask', 'assets/sprites/bigbg_mask.png');
    this.load.image('worldmap', 'maps/worldmap.png');

    // SFX
    Engine.audioFiles = [];
    this.load.audio('arrow','assets/sfx/arrow.wav');
    this.load.audio('arrow_miss','assets/sfx/arrow_miss.wav');
    this.load.audio('bomb','assets/sfx/bomb.wav');
    this.load.audio('footsteps','assets/sfx/footsteps.wav');
    this.load.audio('sellbuy','assets/sfx/sell_buy_item.wav');
    this.load.audio('speech','assets/sfx/speech.ogg');
    this.load.audio('inventory','assets/sfx/leather_inventory.wav');
    this.load.audio('crafting','assets/sfx/metal-clash.wav');
    this.load.audio('page_turn','assets/sfx/turn_page.wav');
    this.load.audio('page_turn2','assets/sfx/turn_page2.wav');
    this.load.audio('page_turn3','assets/sfx/turn_page3.wav');
    this.load.audio('book','assets/sfx/book.wav');
    this.load.audio('equip','assets/sfx/chainmail1.wav');
    this.load.audio('cloth','assets/sfx/cloth.wav');
    this.load.audio('woodsmall','assets/sfx/wood-small.wav');
    this.load.audio('alchemy','assets/sfx/alchemy.wav');
    this.load.audio('birds1','assets/sfx/birds1.wav');
    this.load.audio('birds2','assets/sfx/birds2.wav');
    this.load.audio('birds3','assets/sfx/birds3.wav');
    this.load.audio('bird','assets/sfx/bird.wav');
    this.load.audio('cricket','assets/sfx/cricket.wav');
    this.load.audio('raven','assets/sfx/raven.wav');
    this.load.audio('bubbles','assets/sfx/bubbles.wav');
    this.load.audio('powder','assets/sfx/powder.wav');
    this.load.audio('clank','assets/sfx/clank.wav');
    this.load.audio('sword','assets/sfx/sword.wav');
    this.load.audio('soft','assets/sfx/soft.ogg');
    this.load.audio('hit','assets/sfx/hit.wav');
    this.load.audio('wolfambient','assets/sfx/wolfambient1.wav');
    this.load.audio('wolfattack1','assets/sfx/wolfattack1.wav');
    this.load.audio('wind1','assets/sfx/wind1.wav');
    this.load.audio('wind2','assets/sfx/wind2.wav');
    this.load.audio('wind3','assets/sfx/wind3.wav');

    if(Client.tutorial) this.load.json('tutorials', 'assets/data/tutorials.json');
};

Engine.entityManager = {
    entities: [],
    constructors: {},
    maps: {},
    pools: {},
    displayLists: {},

    registerEntityType: function(key,constructor,map){
        Engine.entityManager.entities.push(key);
        Engine.entityManager.constructors[key] = constructor;
        Engine.entityManager.maps[key] = map;
        Engine.entityManager.pools[key] = [];
        Engine.entityManager.displayLists[key] = new Set();
    },

    addToDisplayList: function(entity){
        Engine.entityManager.displayLists[entity.entityType].add(entity.id);
    },

    addToPool: function(entity){
        Engine.entityManager.pools[entity.entityType].push(entity);
    },

    removeFromDisplayList: function(entity){
        Engine.entityManager.displayLists[entity.entityType].delete(entity.id);
    }
};

function Pool(type,texture,constructor){
    this.type = type;
    this.texture = texture;
    this.constructor = constructor;
    this.reserve = [];
}

Pool.prototype.getNext = function(){
    if(this.reserve.length > 0) return this.reserve.shift();
    //console.log('creating new element');
    var element;
    switch(this.type){
        case 'sprite':
            element = Engine.scene.add.sprite(0,0,this.texture);
            break;
        case 'image':
            element = Engine.scene.add.image(0,0,this.texture);
            break;
        case 'text':
            element = Engine.scene.add.text(0,0, '');
            break;
        case 'custom':
            return new this.constructor();
        default:
            console.warn('no type defined');
            break;
    }
    var _pool = this;
    element.recycle = function(){
        this.setVisible(false);
        _pool.recycle(this);
    };
    return element;
};

Pool.prototype.recycle = function(element){
    //console.warn('recycling element');
    this.reserve.push(element);
};

Engine.create = function(){
    Engine.scene = this;

    var masterData = Boot.masterData;
    World.readMasterData(masterData);
    Engine.mapDataLocation = Boot.mapDataLocation;

    Engine.tilesetData = {};
    Engine.tilesetData.atlas = Engine.scene.cache.json.get('tileset_data').frames;
    Engine.tilesetData.config = Engine.scene.cache.json.get('tileset_data').config;
    Engine.tilesetData.shorthands = Engine.scene.cache.json.get('tileset_data').shorthands;

    Engine.chunks = {}; // holds references to the containers containing the chunks
    Engine.displayedChunks = [];
    Engine.mapDataCache = {};

    var animations = ['explosion','sword'];
    Engine.animationsPools = {};
    animations.forEach(function(key){
        Engine.animationsPools[key] = new Pool('sprite',key);
    });
    Engine.footprintsPool = new Pool('image','footsteps');

    Engine.imagePool = new Pool('image','items');
    Engine.imagePool2 = new Pool('image','items2');
    // TODO why? - why not imageItemPool, imageItemPool2

    Engine.arrowsPool = new Pool('image','items');
    Engine.bombsPool = new Pool('image','items2');
    Engine.textPool = new Pool('text');

    Engine.players = {}; // player.id -> player object
    Engine.animals = {}; // animal.id -> building object
    Engine.buildings = {}; // building.id -> building object
    Engine.items = {};
    Engine.remains = {};
    Engine.civs = {};
    Engine.battleCells = {}; // cell.id -> cell object
    Engine.battleCellsMap = new SpaceMap();
    Engine.entityManager.registerEntityType('player',Player,Engine.players);
    Engine.entityManager.registerEntityType('animal',Animal,Engine.animals);
    Engine.entityManager.registerEntityType('building',Building,Engine.buildings);
    Engine.entityManager.registerEntityType('item',Item,Engine.items);
    Engine.entityManager.registerEntityType('cell',BattleTile,Engine.battleCells);
    Engine.entityManager.registerEntityType('civ',Civ,Engine.civs);
    Engine.entityManager.registerEntityType('remain',Remains,Engine.remains);

    Engine.orientationPins = [];

    Engine.debug = true;
    Engine.showHero = true;
    Engine.showGrid = false;
    Engine.qtQuads = []; // for debugging

    Engine.camera = Engine.scene.cameras.main;
    console.log('Engine.create: camera set up. World size: ', World.worldWidth, 'x', World.worldHeight);
    if (World.worldWidth && World.worldHeight) {
        Engine.camera.setBounds(0,0,World.worldWidth*Engine.tileWidth,World.worldHeight*Engine.tileHeight);
    } else {
        console.error('Engine.create: World dimensions are not initialized!');
    }

    Engine.createMarker();
    Engine.createAnimations();

    Engine.dragging = false;
    Engine.interrupt = false;
    Engine.scene.input.setTopOnly(false);
    Engine.scene.input.on('pointerdown', Engine.handleDown);
    Engine.scene.input.on('pointerup', Engine.handleClick);
    Engine.scene.input.on('pointermove', Engine.trackMouse);

    // TODO: move these to classes
    Engine.scene.input.setPollAlways();
    Engine.scene.input.on('pointerover', Engine.handleOver);
    Engine.scene.input.on('pointerout', Engine.handleOut);
    Engine.scene.input.on('drag', Engine.handleDrag);
    Engine.scene.input.keyboard.on('keydown', Engine.handleKeyboard);
    Engine.cursors = Engine.scene.input.keyboard.createCursorKeys();
    Engine.addWASD();
    Engine.camLock = false;

    Engine.mouseIn = true;
    Engine.scene.game.canvas.onmouseenter = function(){
        Engine.mouseIn = true;
    };
    Engine.scene.game.canvas.onmouseout = function(){
        Engine.mouseIn = false;
    };

    Engine.collisions = new SpaceMap();
    Engine.overlay = new SpaceMap();
    Engine.pathFinder = new Pathfinder(Engine.collisions,Engine.maxPathLength);

    Engine.resources = new SpaceMap();

    Engine.inMenu = false;
    UI.inPanel = false;
    Engine.dead = false;
    Engine.currentMenu = null;
    UI.currentPanel = null;

    Engine.useBlitters = false;
    if(Engine.useBlitters){
        /* * Blitters:
    * - 1 for ground tileset, depth 0
    * - 1 for trees tileset, depth 2
    * - 1 for canopies, depth 6*/
        Engine.blitters = [];
        Engine.blitters.push(Engine.scene.add.blitter(0,0,'ground_tiles').setDepth(0));
        Engine.blitters.push(Engine.scene.add.blitter(0,0,'trees').setDepth(2));
        Engine.blitters.push(Engine.scene.add.blitter(0,0,'trees').setDepth(4));
    }

    // Engine.getGameInstance().renderer.addPipeline('highlight', new HighlightPipeline(Engine.getGameInstance()));
    // Engine.getGameInstance().renderer.addPipeline('hollow_items', new HollowPipeline(Engine.getGameInstance()));
    // Engine.getGameInstance().renderer.addPipeline('hollow_moving', new HollowPipeline(Engine.getGameInstance()));

    Engine.created = true;
    Engine.configEngine();
    Client.requestData();
};

Engine.addWASD = function(){
    Engine.WASD = {
        'W': Engine.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
        'A': Engine.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
        'S': Engine.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
        'D': Engine.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
    };
};

Engine.getGameInstance = function(){
    return Engine.scene.sys.game;
};

// TODO: rename / remove
Engine.getGameConfig = function(){
    return Engine.getGameInstance().config;
};

Engine.createMarker = function(){
    Engine.marker = Engine.scene.add.sprite(0,0,'marker',0);
    Engine.marker.alpha = 0.8;
    Engine.marker.depth = Engine.markerDepth;
    Engine.marker.setDisplayOrigin(0,0);
    Engine.marker.previousTile = {x:0,y:0};
    Engine.hideMarker();
};

// Called at the end of create(), data is received before the Engine scene starts
Engine.configEngine = function(){
    Engine.config = Client.gameConfig.config;
};

Engine.initWorld = function(data){
    /* data = initialization packet sent by server, contains the data from
    Player.initTrim() used in Hero.setUp()
    */
    //Engine.animalUpdates = new ListMap(); // debug purpose, remove
    Engine.firstSelfUpdate = true;

    console.log('[DEBUG] Engine.initWorld called with data:', data);
    if (!data) {
        console.error('[DEBUG] Engine.initWorld: Received null or undefined data from server!');
        return;
    }
    if (!data.player) {
        console.error('[DEBUG] Engine.initWorld: data.player is missing!', data);
        return;
    }
    try {
        console.log('[DEBUG] Engine.initWorld: initializing player at (', data.player.x, ',', data.player.y, ') region:', data.player.region);
        Engine.addHero(data.player);
        Engine.playerIsInitialized = true;
        
        console.log('[DEBUG] Engine.initWorld: updating environment...');
        Engine.updateEnvironment();

        console.log('[DEBUG] Engine.initWorld: making UI...');
        Engine.makeUI();
        
        console.log('[DEBUG] Engine.initWorld: toggling camera lock...');
        Engine.toggleCamLock();

        if (data.player && regionsData[data.player.region]) {
            console.log('[DEBUG] Engine.initWorld: setting region display to', regionsData[data.player.region].name);
            Engine.setlCapsule.setText(regionsData[data.player.region].name);
        } else {
            console.warn('[DEBUG] Engine.initWorld: Unknown or missing region ID in data.player.region:', data.player ? data.player.region : 'undefined');
        }

        Client.emptyQueue(); // Process the queue of packets from the server that had to wait while the client was initializing
        Engine.showMarker();
        if(Engine.miniMap) Engine.miniMap.display();
        
        console.log('[DEBUG] Engine.initWorld: world initialization complete.');
    } catch (e) {
        console.error('[DEBUG] Engine.initWorld: Critical error during world initialization:', e);
    }

    if(Client.isNewPlayer() && !Client.tutorial) {
        var w = 480;
        var h = 380;
        var panel = new InfoPanel((UI.getGameWidth() - w) / 2, (UI.getGameHeight() - h) / 2, w, h, 'Welcome');
        panel.setWrap(20);

        var x = 15;
        var y = 20;
        UI.textsData['welcome'].forEach(function(t){
            var txt = panel.addText(x,y,t);
            y += txt.height+3;
        });

        panel.addBigButton('Got it');
        panel.display();
    }

    if(Client.tutorial) TutorialManager.boot(1);

    // todo: move all to dedicated sound manager
    /*Engine.lastOrientationSound = 0;
    // todo: move to JSON file (+ config for delay)
    Engine.ambientSounds([
        {name:'birds1',volume:1},
        {name:'birds2',volume:1},
        {name:'birds3',volume:1},
        {name:'bird',volume:1},
        {name:'cricket',volume:1}
    ], 10000);
    Engine.ambientSounds([
        {name:'wind1',volume:1},
        {name:'wind2',volume:1},
        {name:'wind3',volume:1}
    ],17000);*/
};

Engine.ambientSounds = function(sounds,interval){
    setInterval(function(){
        var sound = Utils.randomElement(sounds);
        Engine.scene.sound.add(sound.name).setVolume(sound.volume).play();
    },interval);
};

Engine.playLocalizedSound = function(sound,maxVolume,location){
    var volume = maxVolume;
    var dist = Utils.manhattan(location,{x:Engine.player.tileX,y:Engine.player.tileY});
    var hearingDistance = Engine.config.hearingDistance;
    if(dist < hearingDistance){
        var d = hearingDistance-dist;
        //volume = Math.round(Utils.clamp(d/Engine.hearingDistance,0,1)*maxVolume);
        volume = Utils.clamp(d/hearingDistance,0,1)*maxVolume;
        Engine.scene.sound.add(sound).setVolume(volume).play();
    }
};

Engine.createAnimations = function(){
    Engine.createHumanoidAnimations('hero');
    Engine.createHumanoidAnimations('enemy');
    Engine.createHumanoidAnimations('hero-wh');
    Engine.createHumanoidAnimations('enemy-wh');

    Engine.createWolfAnimations('graywolf');
    Engine.createWolfAnimations('blackwolf');
    Engine.createWolfAnimations('whitewolf');

    Engine.createWolfAnimations('graywolf-wh');
    Engine.createWolfAnimations('blackwolf-wh');
    Engine.createWolfAnimations('whitewolf-wh');

    Engine.createBearAnimations('bear');
    Engine.createBearAnimations('bear-wh');

    // Bear
    // Engine.createAnimation('bear_move_down','bears',9,11,10,true);
    // Engine.createAnimation('bear_move_left','bears',21,23,10,true);
    // Engine.createAnimation('bear_move_right','bears',33,35,10,true);
    // Engine.createAnimation('bear_move_up','bears',45,47,10,true);
    //
    // Engine.createAnimation('bear_rest_down','bears',9,9);
    // Engine.createAnimation('bear_rest_left','bears',21,21);
    // Engine.createAnimation('bear_rest_right','bears',33,33);
    // Engine.createAnimation('bear_rest_up','bears',45,45);

    Engine.scene.anims.create({
        key: 'sword',
        frames: Engine.scene.anims.generateFrameNumbers('sword_anim', { start: 0, end: 2}),
        frameRate: 15,
        hideOnComplete: true,
        // TODO: test if callback still called after v3.3
         onComplete: function(sprite){
            sprite.recycle();
        }
    });

    Engine.scene.anims.create({
        key: 'explosion',
        frames: Engine.scene.anims.generateFrameNumbers('explosion', { start: 0, end: 80}),
        frameRate: 75,
        hideOnComplete: true,
        // TODO: test if callback still called after v3.3
        onComplete: function(sprite){
            sprite.recycle();
        }
    });

    Engine.scene.anims.create({
        key: 'player_death',
        frames: Engine.scene.anims.generateFrameNumbers('hero', { start: 260, end: 265}),
        frameRate: 10
    });

    Engine.scene.anims.create({
        key: 'butterflap',
        frames: Engine.scene.anims.generateFrameNumbers('butterfly', { start: 0, end: 1}),
        frameRate: 5,
        repeat: -1
    });
};

Engine.createHumanoidAnimations = function(key){
    var texture = key;
    // TODO: don't hardcode, store in JSON of find a way to infer it
    // (standardize all spritesheets?)
    Engine.createAnimation(key+'_move_right',texture,143,151,15,10,true);
    Engine.createAnimation(key+'_move_up',texture,104,112,15,10,true);
    Engine.createAnimation(key+'_move_down',texture,130,138,15,10,true);
    Engine.createAnimation(key+'_move_left',texture,117,125,15,10,true);

    Engine.createAnimation(key+'_attack_right',texture,195,200,15,false,true);
    Engine.createAnimation(key+'_attack_down',texture,182,187,15,false,true);
    Engine.createAnimation(key+'_attack_left',texture,169,174,15,false,true);
    Engine.createAnimation(key+'_attack_up',texture,156,161,15,false,true);

    Engine.createAnimation(key+'_bow_right',texture,247,259,15,false,true);
    Engine.createAnimation(key+'_bow_down',texture,234,246,15,false,true);
    Engine.createAnimation(key+'_bow_left',texture,221,233,15,false,true);
    Engine.createAnimation(key+'_bow_up',texture,208,220,15,false,true);

    Engine.createAnimation(key+'_rest_down',texture,130,130);
    Engine.createAnimation(key+'_rest_left',texture,117,117);
    Engine.createAnimation(key+'_rest_right',texture,143,143);
    Engine.createAnimation(key+'_rest_up',texture,104,104);
};

Engine.createWolfAnimations = function(key){
    Engine.createAnimation(key+'_move_down',key,0,2,10,true);
    Engine.createAnimation(key+'_move_left',key,7,9,10,true);
    Engine.createAnimation(key+'_move_right',key,14,16,10,true);
    Engine.createAnimation(key+'_move_up',key,21,23,10,true);

    Engine.createAnimation(key+'_attack_down',key,28,34,15,false,true);
    Engine.createAnimation(key+'_attack_left',key,35,41,15,false,true);
    Engine.createAnimation(key+'_attack_right',key,42,48,15,false,true);
    Engine.createAnimation(key+'_attack_up',key,49,55,15,false,true);

    Engine.createAnimation(key+'_die_down',key,56,58);
    Engine.createAnimation(key+'_die_left',key,63,65);
    Engine.createAnimation(key+'_die_right',key,70,72);
    Engine.createAnimation(key+'_die_up',key,77,79);

    Engine.createAnimation(key+'_rest_down',key,1,1);
    Engine.createAnimation(key+'_rest_left',key,8,8);
    Engine.createAnimation(key+'_rest_right',key,15,15);
    Engine.createAnimation(key+'_rest_up',key,22,22);
};

Engine.createBearAnimations = function(key){
    Engine.createAnimation(key+'_move_down',key,0,2,10,true);
    Engine.createAnimation(key+'_move_left',key,8,10,10,true);
    Engine.createAnimation(key+'_move_right',key,16,18,10,true);
    Engine.createAnimation(key+'_move_up',key,24,26,10,true);

    Engine.createAnimation(key+'_die_down',key,32,34);
    Engine.createAnimation(key+'_die_left',key,40,42);
    Engine.createAnimation(key+'_die_right',key,48,50);
    Engine.createAnimation(key+'_die_up',key,56,58);

    Engine.createAnimation(key+'_attack_down',key,64,71,15,false,true);
    Engine.createAnimation(key+'_attack_left',key,72,79,15,false,true);
    Engine.createAnimation(key+'_attack_right',key,80,87,15,false,true);
    Engine.createAnimation(key+'_attack_up',key,88,95,15,false,true);

    Engine.createAnimation(key+'_rest_down',key,1,1);
    Engine.createAnimation(key+'_rest_left',key,9,9);
    Engine.createAnimation(key+'_rest_right',key,17,17);
    Engine.createAnimation(key+'_rest_up',key,25,25);
};

Engine.createAnimation = function(key,texture,start,end,rate,loop,revert){
    rate = rate || 10;
    var config = {
        key: key,
        frames: Engine.scene.anims.generateFrameNumbers(texture, { start: start, end: end}),
        frameRate: rate
    };
    if(loop) config.repeat = -1;
    if(revert) config.frames.push({key:texture, frame:start}); // adds the initial frame as the last frame
    Engine.scene.anims.create(config);
};

Engine.toggleChatBar = function(){
    if(Engine.inMenu && !BattleManager.inBattle) return;
    if(!Engine.chatBar || !Engine.chatBar.toggle) return;
    Engine.chatBar.toggle();
    if(Engine.chatBar.displayed){
        Engine.scene.input.keyboard.disableGlobalCapture();
    }else{
        Engine.scene.input.keyboard.enableGlobalCapture();
    }
};

Engine.openRenamePanel = function(){
    if(!Engine.renamePanel || !Engine.player) return;
    Engine.renamePanel.input.value = (Engine.player.name || '').substring(0,20);
    Engine.renamePanelStatus.setText('点击确认提交昵称修改（最多2次）');
    Engine.renamePanel.display();
};

Engine.closeRenamePanel = function(){
    if(!Engine.renamePanel) return;
    Engine.renamePanel.hide();
};

Engine.submitRename = function(){
    if(!Engine.renamePanel || !Engine.renamePanel.input) return;
    var next = String(Engine.renamePanel.input.value || '').trim().substring(0,20);
    if(!next){
        Engine.renamePanelStatus.setText('昵称不能为空');
        return;
    }
    Engine.renamePanelStatus.setText('提交中...');
    Client.renameCharacter(next);
};

Engine.requestLogout = function(){
    if(!Engine.renamePanelStatus) {
        Client.logout();
        return;
    }
    var now = Date.now();
    if(!Engine.logoutConfirmUntil || now > Engine.logoutConfirmUntil){
        Engine.logoutConfirmUntil = now + 3000;
        Engine.renamePanelStatus.setText('再次点击“退出登录”以确认（3秒内）');
        return;
    }
    Engine.logoutConfirmUntil = 0;
    Engine.renamePanelStatus.setText('正在退出...');
    Client.logout();
};

Engine.onRenameResult = function(data){
    if(!data) return;
    if(!Engine.renamePanelStatus) return;
    Engine.renamePanelStatus.setText(data.msg || (data.success ? '修改成功' : '修改失败'));
    if(data.success){
        Engine.scene.time.delayedCall(450, function(){
            Engine.closeRenamePanel();
        });
    }
};

Engine.manageDeath = function(){
    Engine.dead = true;
};

Engine.updateAllOrientationPins = function(){
    Engine.orientationPins.forEach(function(p){
        p.hide();
    });
    Engine.entityManager.displayLists['civ'].forEach(function(cid){
        Engine.civs[cid].manageOrientationPin();
    });
    /*Engine.orientationPins = {
        'top': {},
        'left': {},
        'right': {},
        'bottom': {}
    };*/
    // Engine.pruneOrientationPins();
    Engine.entityManager.displayLists['player'].forEach(function(pid){
        Engine.players[pid].manageOrientationPin();
    });
};

Engine.manageRespawn = function(){
    Engine.showMarker();
    Engine.dead = false;
    Engine.updateAllOrientationPins();
};

Engine.pruneOrientationPins = function(){
    // TODO: complete
    for(var side in Engine.orientationPins){
        if(side != 'right') continue; // TODO: remove
        for(var item in Engine.orientationPins[side]){
            var pins = Engine.orientationPins[side];
            for(var i = 0; i < pins.length; i++){
                var base = pins[i];
                for(var j = i+1; j < pins.length; j++) {
                    var other = pins[j];
                    // TODO: conf
                    var d = Math.abs(base.y - other.y);
                    console.warn(d);
                    if(d < 20){
                        other.hide();
                        pins.splice(j,1);
                        base += d/2;
                    }
                }
                // if(i >= pins.length) break;
            }
        }
    }
};

Engine.updateBehindness = function(){
    Engine.entityManager.displayLists['item'].forEach(function(iid){
        Engine.items[iid].manageBehindness();
    });
};

Engine.makeBuildingTitle = function(){
    Engine.buildingTitle = new BuildingTitle(512,10);
};

// #############################

function dummyRect(x,y,w,h,color){
    var rect = UI.scene.add.rectangle(x, y, w, h, (color || 0x6666ff));
    rect.setDepth(0).setScrollFactor(0).setOrigin(0);
    return rect;
}

function dummyText(x,y,txt,size,leftAlign){
    var t = UI.scene.add.text(x, y, txt, { font: size+'px belwe', fill: '#ffffff', stroke: '#000000', strokeThickness: 4 });
    t.setDepth(1).setScrollFactor(0);
    if(leftAlign){
        t.setOrigin(0);
    }else{
        t.setOrigin(0.5);
    }
    return t;
}

function dummyImage(x,y,frame){
    var img = UI.scene.add.sprite(x,y,'dummy',frame);
    img.setDepth(2).setScrollFactor(0);
    return img;
}

Engine.makeDummyUI = function(){
    var sceneW = 1024;
    var sceneH = 576;

    dummyRect(0,0,sceneW,32);

    var x = 8;
    dummyImage(x,8,'citizens');
    x += 8;
    var t = dummyText(x,0,'2/21',14,true);
    x += t.width+10;
    dummyImage(x,8,'meat');
    x += 8;
    t = dummyText(x,0,'150/250',14,true);
    x += t.width+10;
    dummyText(x,0,'Famine!',14,true);

    t = dummyText(sceneW/2,16,'第六周 平台经济',16);
    dummyImage(t.x - t.width/2 - 10,16,'bell');
    dummyText(sceneW/2+60,25,'Lvl 3',14);

    //Engine.miniMap = new MiniMap(2);
    //dummyImage(sceneW-22,22,'UI','icon_holder');
    //dummyImage(sceneW-172,22,'UI','icon_holder');
    dummyImage(sceneW-22,22,'compass');

    var h = 32;
    dummyRect(0,sceneH-h,sceneW,h);

    dummyText(0,sceneH-h,'100/150   Tired   100/500   3/12',14,true);
    dummyRect(3,sceneH-(h/2)+2,200,10,0xef0000);

    dummyText(sceneW/2,sceneH-h/2,'This is a notification',14);
};

// #############################

function SettlementCapsule(x,y){
    this.slices = [];
    var w = 70;
    this.slices.push(UI.scene.add.tileSprite(x,y,w,24,'UI','capsule-middle').setOrigin(1,0));
    this.slices.push(UI.scene.add.sprite(x-w,y,'UI','capsule-left').setOrigin(1,0));
    this.text = UI.scene.add.text(x-w+10, y, '',
        { font: '16px belwe', fill: '#ffffff', stroke: '#000000', strokeThickness: 3 }
    ).setOrigin(1,0);
}

SettlementCapsule.prototype.setText = function(text){
    var tx = this.text.width;
    this.text.setText(text);
    this.slices[0].width = this.text.width + 60;
    this.slices[1].x = this.slices[0].x - (this.slices[0].width);///2) - (this.slices[1].width) - 30;
};

SettlementCapsule.prototype.display = function(){
    this.slices.forEach(function(slice){
        slice.setVisible(true);
    });
    this.text.setVisible(true);
};

SettlementCapsule.prototype.hide = function(){
    this.slices.forEach(function(slice){
        slice.setVisible(false);
    });
    this.text.setVisible(false);
};

Engine.toggleMenuIcons = function(){
    Engine.menuIcons.forEach(function(i){
        i.toggle();
    });
};
Engine.setMenuIconsExpanded = function(expanded){
    Engine.menuIcons.forEach(function(i){
        if(i.setExpanded) i.setExpanded(expanded, true);
        else if(expanded) i.display();
        else i.hide();
    });
};

Engine.hideHUD = function(){
    if(Engine.miniMap) Engine.miniMap.hide();
    Engine.setlCapsule.hide();
    Engine.setMenuIconsExpanded(false);
};

Engine.displayHUD = function(){
    if(Engine.miniMap)  Engine.miniMap.display();
    Engine.setlCapsule.display();
    // Deterministic reset to collapsed state when leaving any menu.
    Engine.setMenuIconsExpanded(true);
};

Engine.hideCapsules = function(){
    Engine.lifeCapsule.hide();
    Engine.goldCapsule.hide();
    Engine.bagCapsule.hide();
    Engine.vigorCapsule.hide();
    Engine.foodCapsule.hide();
    Engine.face.setVisible(false);
    Engine.faceHolder.setVisible(false);
};

Engine.displayCapsules = function(){
    Engine.lifeCapsule.display();
    Engine.goldCapsule.display();
    Engine.bagCapsule.display();
    Engine.vigorCapsule.display();
    Engine.foodCapsule.display();
    Engine.face.setVisible(true);
    Engine.faceHolder.setVisible(true);
};

// Called after the Hero is set up
Engine.makeUI = function(){
    // TODO: make a zone with onpointerover = cursor is over UI, and make slices not interactive anymore
    //Engine.UIHolder = new UIHolder(1000,500,'right');

    var bug = UI.scene.add.image(Engine.getGameConfig().width-10,10,'bug');
    bug.setOrigin(1,0);
    bug.setScrollFactor(0);
    bug.setInteractive();
    bug.setDepth(10);

    bug.on('pointerup',Engine.snap);
    bug.on('pointerover',function(){
        UI.tooltip.updateInfo('free',{body:'Snap a pic of a bug'});
        UI.tooltip.display();
    });
    bug.on('pointerout',UI.tooltip.hide.bind(UI.tooltip));

    Engine.camlockIcon = UI.scene.add.image(850, 50, 'camlock');
    Engine.camlockIcon.setScrollFactor(0);
    Engine.camlockIcon.setInteractive();
    Engine.camlockIcon.setDepth(10);

    Engine.camlockIcon.on('pointerup',Engine.toggleCamLock);
    Engine.camlockIcon.on('pointerout',UI.tooltip.hide.bind(UI.tooltip));

    Engine.miniMap = new MiniMap();
    Engine.setlCapsule = new SettlementCapsule(950,3);

    var x = 23;
    var y = 19;
    Engine.faceHolder = UI.scene.add.sprite(x,y,'UI','facebg').setScrollFactor(0).setDepth(2);
    Engine.face = UI.scene.add.sprite(x,y,'faces',0).setScrollFactor(0).setDepth(3);
    Engine.faceHolder.setInteractive();
    Engine.faceHolder.on('pointerup', function(){
        Engine.openRenamePanel();
    });

    Engine.lifeCapsule = new Capsule(UI.scene,37,3,'UI','heart');
    Engine.lifeCapsule.setHoverText(UI.tooltip,'生命值',UI.textsData['life_help'] || '角色当前生命值。');
    Engine.lifeCapsule.removeLeft();
    Engine.lifeCapsule.display();
    Engine.lifeCapsule.update = function(){
        var hp = (Engine.player && Engine.player.getStatValue) ? Engine.player.getStatValue('hp') : 0;
        var hpmax = (Engine.player && Engine.player.getStatValue) ? Engine.player.getStatValue('hpmax') : 0;
        this.setText(hp + '/' + hpmax);
    };

    Engine.goldCapsule = new Capsule(UI.scene,152,3,'UI','gold');
    Engine.goldCapsule.setHoverText(UI.tooltip,'Gold',UI.textsData['gold_help']);
    Engine.goldCapsule.display();
    Engine.goldCapsule.update = function(){
        this.setText(Engine.player.gold || 0); // TODO: add max
    };
    Engine.goldCapsule.update();

    Engine.bagCapsule = new Capsule(UI.scene,228,3,'UI','smallpack');
    Engine.bagCapsule.setHoverText(UI.tooltip,'背包',UI.textsData['backpack_help'] || '背包容量。');
    Engine.bagCapsule.display();
    Engine.bagCapsule.update = function(){
        this.setText(Engine.player.inventory.size+'/'+Engine.player.inventory.maxSize);
    };
    Engine.bagCapsule.update();

    Engine.vigorCapsule = new Capsule(UI.scene,50,30,'UI','goldenheart');
    Engine.vigorCapsule.setHoverText(UI.tooltip,'体力',UI.textsData['vigor_help'] || '角色当前体力值。');
    Engine.vigorCapsule.display();
    Engine.vigorCapsule.update = function(){
        this.setText(Engine.player.getStatValue('vigor') + '%');
    };

    Engine.foodCapsule = new Capsule(UI.scene,140,30,'UI','bread');
    Engine.foodCapsule.setHoverText(UI.tooltip,'饱腹',UI.textsData['food_help'] || '角色当前饱腹值。');
    Engine.foodCapsule.display();
    Engine.foodCapsule.update = function(){
        this.setText(Engine.player.getStatValue('food') + '%');
    };

    Engine.capsules = {
        update: function(){
            Engine.lifeCapsule.update();
            Engine.foodCapsule.update();
            Engine.vigorCapsule.update();
        }
    };
    Engine.capsules.update();

    Engine.makeBuildingTitle();

    var statsPanel = new StatsPanel(665,335,330,100,'Stats');
    statsPanel.addButton(300, 8, 'blue','help',null,'',UI.textsData['stats_help'],'stats_help');

    var mapPanel = Engine.makeMapPanel();

    // Todo: make a 'makerepairpanel()' method similar to 'makepricespanel()'?
    Engine.repairPanel = new RepairPanel(476,190,500,200,'Repair');
    Engine.repairPanel.addButton(500-16,-8,'red','close',Engine.repairPanel.hide.bind(Engine.repairPanel),'Close');
    Engine.repairPanel.addButton(460, 8, 'blue','help',null,'',UI.textsData['repair_help'],'repair_help');
    Engine.repairPanel.moveUp(3);
    Engine.repairAction = new ShopPanel(670,390,300,100,'Take');
    Engine.repairAction.addButton(300-16,-8,'red','close',Engine.repairAction.hide.bind(Engine.repairAction),'Close');
    Engine.repairAction.moveUp(2);

    Engine.renamePanel = new NamePanel(352, 145, 320, 220, '修改昵称');
    Engine.renamePanel.addText(10, 20, '输入新昵称（最多20字符）');
    Engine.renamePanelStatus = Engine.renamePanel.addText(10, 115, '点击确认提交昵称修改（最多2次）');
    Engine.renamePanel.addBigButton('确认', Engine.submitRename, -50, 0);
    Engine.renamePanel.addBigButton('退出登录', Engine.requestLogout, 50, 0);
    Engine.renamePanel.addButton(320-16,-8,'red','close',Engine.closeRenamePanel,'关闭');
    Engine.renamePanel.moveUp(35);

    Engine.menus = {
        'battle': Engine.makeBattleMenu(),
        'build': Engine.makeBuildMenu(),
        'character': Engine.makeCharacterMenu(),
        'construction': Engine.makeConstructionMenu(),
        'crafting': Engine.makeCraftingMenu(),
        'inventory': Engine.makeInventory(statsPanel),
        'map': Engine.makeMapMenu(mapPanel),
        'missions': Engine.makeRegionsMenu(mapPanel),
        //'messages': Engine.makeMessagesMenu(),
        'production': Engine.makeProductionMenu(),
        'respawn': Engine.makeRespawnMenu(),
        'rest': Engine.makeRestMenu(),
        'trade': Engine.makeTradeMenu(),
        'homework': Engine.makeHomeworkMenu(),
        'wip': Engine.makeWipMenu()
    };

    Engine.menuIcons = [];
    //Engine.addMenu(1004,140,'menu_crow',Engine.menus.messages,895,73);
    Engine.addMenu(967,150,'menu_map',Engine.menus.map,855,73);
    Engine.addMenu(922,150,'menu_backpack',Engine.menus.inventory,815,73);
    Engine.addMenu(884,130,'menu_dude',Engine.menus.character,775,73);
    Engine.addMenu(863,95,'menu_flag',Engine.menus.missions,735,73);
    if ((Engine.player.role || 'student') !== 'student') {
        Engine.addMenu(20,60,'shovel',Engine.menus.build,-100,60);
    }
    // Keep quick menu collapsed by default and after menu transitions.
    Engine.setMenuIconsExpanded(true);

    Engine.makeBattleUI();

    var chatw = 230;
    var chath = 50;
    var chaty = Engine.getGameConfig().height - chath;
    Engine.chatBar = new ChatPanel(0,chaty,chatw,chath,'Chat');

    // TODO: make conditional to unread
    /*letter.tween = UI.scene.tweens.add(
        {
            targets: letter,
            y: '-=20',
            duration: 400,
            yoyo: true,
            repeat: -1,
            ease: 'Quad.easeOut',
            onRepeat: function(_tween, _sprite){
                if(_sprite.flagForStop) _tween.stop();
            }
        }
    );*/
};



Engine.addMenu = function(x,y,icon,menu,tox,toy){
    Engine.menuIcons.push(new menuIcon(x,y,icon,menu,tox,toy));
};

Engine.makeBattleUI = function(){
    Engine.fightText = UI.scene.add.text(Engine.getGameConfig().width/2,50, 'Fight!',  { font: '45px belwe', fill: '#ffffff', stroke: '#000000', strokeThickness: 3 });
    Engine.fightText.setOrigin(0.5);
    Engine.fightText.setScrollFactor(0);
    Engine.fightText.setDepth(3);
    Engine.fightText.setVisible(false);
};

Engine.hideKnowledgePopup = function(openInventory){
    if(!Engine.knowledgePopupPanel) return;
    if(Engine.knowledgePopupMask) Engine.knowledgePopupMask.setVisible(false);
    Engine.knowledgePopupPanel.hide();
    if(Engine.knowledgePopupButton) Engine.knowledgePopupButton.hide();
    if(openInventory && Engine.menus && Engine.menus.inventory) Engine.menus.inventory.display();
};

Engine.showKnowledgePopup = function(data){
    var w = Engine.getGameConfig().width;
    var h = Engine.getGameConfig().height;
    var panelW = 640;
    var panelH = 300;
    var panelX = (w-panelW)/2;
    var panelY = (h-panelH)/2;
    if(!Engine.knowledgePopupMask){
        Engine.knowledgePopupMask = UI.scene.add.rectangle(panelX,panelY,panelW,panelH,0x000000,0.45);
        Engine.knowledgePopupMask.setOrigin(0,0);
        Engine.knowledgePopupMask.setScrollFactor(0);
        Engine.knowledgePopupMask.setDepth(40);
        Engine.knowledgePopupMask.setVisible(false);
    }
    if(!Engine.knowledgePopupPanel){
        Engine.knowledgePopupPanel = new InfoPanel(panelX,panelY,panelW,panelH,'学习到知识');
        Engine.knowledgePopupPanel.setWrap(40);
        Engine.knowledgePopupItemTitle = Engine.knowledgePopupPanel.addText(24,60,'', '#ffe066', 30, 'Arial');
        Engine.knowledgePopupContent = Engine.knowledgePopupPanel.addText(24,110,'', '#ffffff', 20, 'Arial');
        Engine.knowledgePopupXP = Engine.knowledgePopupPanel.addText(24,220,'', '#9ef7a2', 24, 'Arial');
        Engine.knowledgePopupPanel.moveUp(45);
        Engine.knowledgePopupButton = new BigButton(w/2, panelY + 265, '确认', function(){
            Engine.hideKnowledgePopup(false);
        }, true);
        Engine.knowledgePopupButton.moveUp(50);
    }
    var nameMap = {
        26: '石头',
        30: '羽毛',
        7: '木头'
    };
    var notifText = (data && data.content) ? data.content : '';
    if(!notifText && Engine.player && Array.isArray(Engine.player.history)){
        for(var i = 0; i < Engine.player.history.length; i++){
            var msg = Engine.player.history[i][1];
            if(msg && msg.indexOf('学习到知识') > -1){
                notifText = msg;
                break;
            }
        }
    }
    var pickedName = nameMap[data && data.itemType] || '物品';
    Engine.knowledgePopupItemTitle.setText('奇怪的' + pickedName);
    Engine.knowledgePopupContent.setText(notifText || '学习到知识：暂无');
    Engine.knowledgePopupXP.setText('经验值 +' + ((data && data.xp) ? data.xp : 1));
    Engine.knowledgePopupPanel.setPosition(panelX, panelY);
    Engine.knowledgePopupMask.x = panelX;
    Engine.knowledgePopupMask.y = panelY;
    Engine.knowledgePopupMask.setVisible(true);
    Engine.knowledgePopupPanel.display();
    Engine.knowledgePopupButton.display();
};

Engine.tweenFighText = function(){
    UI.scene.tweens.add(
        {
            targets: Engine.fightText,
            scaleX: 1,
            scaleY: 1,
            duration: 100,
            onStart: function(){
                Engine.fightText.setScale(10);
                Engine.fightText.setVisible(true);
            },
            onComplete: function(){
                setTimeout(function(){
                    Engine.fightText.setVisible(false);
                },1000);
            }
        }
    );
};

Engine.isProduced = function(item){
    return Engine.currentBuiling.produced.includes(parseInt(item));
};

Engine.handleBattleAnimation = function(data){
    var sprite = Engine.animationsPools[data.name].getNext();
    sprite.setVisible(false);
    sprite.setOrigin(0.5);
    var x = data.x*Engine.tileWidth;
    var y = data.y*Engine.tileHeight;
    sprite.setPosition(x,y);
    sprite.setDepth(5);
    sprite.on('animationstart',function(){
        var sound = data.sound || 'hit';
        Engine.playLocalizedSound(sound,1,{x:data.x,y:data.y});
    });
    setTimeout(function(){
        sprite.setVisible(true);
        sprite.anims.play(data.name);
        if(data.sound == 'bomb') Engine.camera.shake(300,0.01);
    },data.delay);
};

Engine.animateRangeAmmo = function(frame, from, to, depth, duration, delay, imagePool){ // All coordinates are pixels

    // TODO: refactor the whole pool thing and getNext only when you know that it's the right pool
    let arrow = Engine.arrowsPool.getNext();

    if(imagePool){
        arrow = imagePool.getNext();
    }

    arrow.setFrame(frame);
    arrow.setPosition(from.x+16,from.y+16);
    arrow.setDepth(depth);
    arrow.setVisible(false);

    var destx = (parseFloat(to.x))*32;
    var desty = (parseFloat(to.y))*32;
    console.log(destx,desty);

    var angle = Phaser.Math.Angle.Between(from.x,from.y,destx,desty)*(180/Math.PI);
    arrow.setAngle(angle + 45);

    Engine.scene.tweens.add(
        {
            targets: arrow,
            x: destx,
            y: desty,
            duration: duration,
            delay: delay,
            onComplete: function(){
                arrow.recycle();
            }
        }
    );
    Engine.playLocalizedSound('arrow',4,{x:from.x/32,y:from.y/32});
    setTimeout(function(){
        arrow.setVisible(true);
    },delay);
};

Engine.displayBomb = function(from,to,depth,duration,delay){ // All coordinates are pixels
    var bomb = Engine.bombsPool.getNext();
    bomb.setFrame('bomb');
    bomb.setPosition(from.x+16,from.y+16);
    bomb.setDepth(depth);
    bomb.setVisible(false);

    Engine.scene.tweens.add(
        {
            targets: bomb,
            x: (parseInt(to.x)+0.5)*32,
            y: (parseInt(to.y)+0.5)*32,
            angle: '+=360',
            duration: duration,
            delay: delay,
            onComplete: function(){
                bomb.recycle();
            }
        }
    );
    setTimeout(function(){
        bomb.setVisible(true);
    },delay);
};

Engine.displayHit = function(target,x,y,size,yDelta,dmg,miss,delay){
    var text = Engine.textPool.getNext();
    text.setStyle({ font: 'belwe', fontSize: size, fill: '#ffffff', stroke: '#000000', strokeThickness: 3 });
    text.setFont(size+'px belwe');
    text.setOrigin(0.5,1);
    text.setPosition(x,y);
    text.setDepth(target.depth+1);
    text.setText(miss ? 'Miss' : '-'+dmg);
    text.setVisible(false);

    // HP tween
    Engine.scene.tweens.add(
        {
            targets: text,
            y: target.y-yDelta,
            duration: 1000,
            delay: delay,
            onComplete: function(){
                text.recycle();
            }
        }
    );
    setTimeout(function(){
        if(miss) Engine.playLocalizedSound('arrow_miss',4,{x:x/32,y:y/32});
        text.setVisible(true);
    },delay);

    if(miss) return;
    // Blink tween
    if(target.blinkTween) target.blinkTween.stop();
    target.blinkTween = Engine.scene.tweens.add(
        {
            targets: target,
            alpha: 0,
            duration: 100,
            delay: delay,
            yoyo: true,
            repeat: 3,
            onStart: function(){
                target.setAlpha(1); // so that if it takes over another tween immediately, it starts from the proper alpha value
            },
            onComplete: function(){
                target.setAlpha(1);
            }
        });

};

Engine.getPlayerHealth = function(){
    return Engine.player.getStatValue('hp');
};

Engine.getPlayerMaxHealth = function(){
    return Engine.player.getStatValue('hpmax');
};

Engine.makeRespawnMenu = function(){
    var menu = new Menu();
    menu.fullHide = true;
    var respawnw = 300;
    var respawnh = 90;
    var respawnx = (Engine.getGameConfig().width-respawnw)/2;
    var respawny = 400;
    var respawn = menu.addPanel('respawn',new RespawnPanel(respawnx,respawny,respawnw,respawnh));
    respawn.addButton(respawnw-30, 8, 'blue','help',null,'',UI.textsData['respawn_help'],'respawn_help');
    return menu;
};

Engine.makeBattleMenu = function(){
    var battle = new Menu();
    battle.fullHide = true;

    var equipment = battle.addPanel('equipment',new BattleEquipmentPanel());

    var belt = battle.addPanel('belt',new InventoryPanel(0,487,200,90,'Belt'));
    belt.setInventory('belt',5,true,BattleManager.processInventoryClick);

    battle.addEvent('onUpdateBelt',belt.updateInventory.bind(belt));
    battle.addEvent('onUpdateEquipment',equipment.updateEquipment.bind(equipment));
    battle.addEvent('onUpdateStats',equipment.updateStats.bind(equipment));

    battle.addEvent('onOpen',function(){
        belt.updateInventory();
        equipment.updateEquipment();
        equipment.updateStats();
        equipment.updateCapsules();
        Engine.hideCapsules();
    });

    battle.addEvent('onClose',function(){
        Engine.displayCapsules();
    });

    return battle;
};

Engine.makeProductionMenu = function(){
    var production = new Menu('Production');
    production.setTitlePos(100);
    production.setExitPos(680);
    var w = 400;
    var h = 350;
    var x = (Engine.getGameConfig().width-w)/2;
    var y = 150;

    var productionPanel = new ProductionPanel(x,y,w,h);
    productionPanel.addButton(w-30, 8, 'blue','help',null,'',UI.textsData['prod_help'],'prod_help');
    var gold = productionPanel.addCapsule('gold',20,20,'999','gold');
    gold.setHoverText(UI.tooltip,'Building gold',UI.textsData['shopgold_help']);
    production.addPanel('production',productionPanel);

    var action = new ShopPanel(212,440,300,100,'Take',true); // true = not shop, hack
    action.addButton(300-16,-8,'red','close',action.hide.bind(action),'Close');
    action.moveUp(2);
    production.addPanel('action',action,true);

    var prices = production.addPanel('prices',Engine.makePricesPanel(),true);
    prices.limitToProduction();

    var aw = 300;
    var goldaction = production.addPanel('goldaction',new ShopGoldPanel(212,390,aw,100,'Buy/Sell'),true);
    goldaction.addButton(aw-16,-8,'red','close',goldaction.hide.bind(goldaction),'Close');
    goldaction.moveUp(2);

    production.addEvent('onUpdateShop',function(){
        productionPanel.update();
        action.update();
    });

    production.addEvent('onUpdateShopGold',function(){
        productionPanel.updateCapsule('gold',(Engine.currentBuiling.gold || 0));
    });

    production.addEvent('onOpen',function(){
        productionPanel.update();
        action.update();
        productionPanel.updateCapsule('gold',(Engine.currentBuiling.gold || 0));
    });
    return production;
};

Engine.makeConstructionMenu = function(){
    var w = 500;
    var x = (Engine.getGameConfig().width-w)/2;
    var progressh = 300;
    var progressy = 150;

    var constr = new Menu('Construction');
    constr.setTitlePos(100);
    constr.setExitPos(720);

    var progress = new ConstructionPanel(x,progressy,w,progressh);
    progress.addButton(w-30, 8, 'blue','help',null,'',UI.textsData['progress_help'],'progress_help');
    constr.addPanel('progress',progress);
    var gold = progress.addCapsule('gold',20,-9,'999','gold');
    gold.setHoverText(UI.tooltip,'Building gold',UI.textsData['shopgold_help']);

    var aw = 300;
    var action = constr.addPanel('action',new ShopPanel(212,390,aw,100,'Give',true),true);
    action.addButton(aw-16,-8,'red','close',action.hide.bind(action),'Close');
    action.moveUp(2);

    var goldaction = constr.addPanel('goldaction',new ShopGoldPanel(212,390,aw,100,'Buy/Sell'),true);
    goldaction.addButton(aw-16,-8,'red','close',goldaction.hide.bind(goldaction),'Close');
    goldaction.moveUp(2);

    constr.addPanel('prices',Engine.makePricesPanel(),true);

    constr.addEvent('onUpdateShop',function(){
        progress.update();
        action.update();
    });

    constr.addEvent('onUpdateShopGold',function(){
        progress.updateCapsule('gold',(Engine.currentBuiling.gold || 0));
    });

    constr.addEvent('onOpen',function(){
        progress.update();
        progress.updateCapsule('gold',(Engine.currentBuiling.gold || 0));
        action.update();
    });

    return constr;
};

Engine.makeHomeworkMenu = function(){
    var menu = new Menu();
    menu.setTitlePos(100);
    menu.setExitPos(730);
    var w = 500;
    var x = (Engine.getGameConfig().width-w)/2;

    var panel = menu.addPanel('main',new InfoPanel(x,150,w,300));
    var txt = panel.addText(110,150,'打开作业看板（Homework Board）',null,20);
    
    var hwDiv = document.getElementById('homework-ui');
    if (!hwDiv) {
        if (!document.getElementById('homework-ui-style')) {
            var style = document.createElement('style');
            style.id = 'homework-ui-style';
            style.innerHTML = `
                #homework-ui{position:absolute;top:150px;left:50%;transform:translateX(-50%);min-width:540px;max-width:760px;max-height:70vh;overflow:auto;display:none;z-index:1000;background:rgba(241,228,201,0.96);color:#2a1f17;border:2px solid #6d4c2f;border-radius:10px;box-shadow:0 12px 28px rgba(0,0,0,0.45);padding:16px 18px;font-family:Georgia,"Times New Roman","Noto Serif SC",serif;}
                #homework-ui h3,#homework-ui h4{margin:0 0 8px 0;color:#4a2f1c;}
                #homework-ui .hw-block{border:1px solid rgba(77,53,33,0.45);border-radius:8px;padding:10px 12px;background:rgba(255,255,255,0.28);margin-bottom:12px;}
                #homework-ui .hw-row{display:flex;gap:8px;align-items:center;flex-wrap:wrap;}
                #homework-ui input[type=file]{color:#2a1f17;}
                #homework-ui button{background:#6b4c33;color:#fff;border:none;border-radius:5px;padding:5px 10px;cursor:pointer;}
                #homework-ui button:hover{background:#5a402b;}
                #homework-ui a{color:#2c5d91;text-decoration:none;}
                #homework-ui a:hover{text-decoration:underline;}
                #homework-ui ul{margin:6px 0 0 0;padding-left:18px;}
                #homework-ui #hw-status{margin-top:8px;font-size:12px;color:#2c5d91;}
            `;
            document.head.appendChild(style);
        }
        hwDiv = document.createElement('div');
        hwDiv.id = 'homework-ui';
        hwDiv.innerHTML = `
            <h3>Homework Board</h3>
            <div id="hw-teacher" class="hw-block" style="display:none;">
                <h4>教师端：发布/更新作业</h4>
                <div class="hw-row">
                    <input type="file" id="hw-file" />
                    <button id="hw-upload">上传并更新</button>
                </div>
                <div style="margin-top:10px;">
                    <h4>作业发布信息</h4>
                    <div class="hw-row" style="margin-bottom:6px;">
                        <input id="hw-due" type="datetime-local" />
                        <input id="hw-reward" type="text" placeholder="奖励（如：金币+50）" />
                        <select id="hw-kind">
                            <option value="required">必做</option>
                            <option value="optional">选做</option>
                        </select>
                    </div>
                    <textarea id="hw-note-input" style="width:100%;min-height:90px;resize:vertical;"></textarea>
                    <div class="hw-row" style="margin-top:6px;">
                        <button id="hw-note-save">保存说明</button>
                        <button id="hw-publish">发布作业</button>
                    </div>
                </div>
            </div>
            <div id="hw-student" class="hw-block" style="display:none;">
                <h4>最近一次作业</h4>
                <div id="hw-latest" style="white-space:pre-wrap;line-height:1.5;min-height:60px;opacity:0.95;margin-bottom:10px;"></div>
                <h4>附件列表</h4>
                <ul id="hw-list" style="margin-bottom: 12px;"></ul>
                <h4>作业说明</h4>
                <div id="hw-note-view" style="white-space:pre-wrap;line-height:1.5;min-height:40px;opacity:0.9;margin-bottom:10px;"></div>
                <h4>学生提交</h4>
                <div class="hw-row" style="margin-bottom:6px;">
                    <select id="hw-existing-file" style="min-width:260px;"></select>
                    <button id="hw-existing-submit">提交已上传文件</button>
                </div>
                <div class="hw-row">
                    <input type="file" id="hw-student-file" />
                    <button id="hw-student-upload">上传作业</button>
                </div>
            </div>
            <div id="hw-status"></div>
        `;
        document.body.appendChild(hwDiv);

        // Make it work in the DOM
        (function() {
            var HOMEWORK_PLAYER = '__homework_board__';
            var statusEl = document.getElementById('hw-status');
            var setStatus = function(msg, isError){
                statusEl.style.color = isError ? '#ff9d9d' : '#b8e1ff';
                statusEl.innerText = msg || '';
            };
            var getTargetBucket = function() {
                var buildingType = Engine.currentBuiling ? Engine.currentBuiling.buildingType : null;
                if (buildingType == 11) return '__teacher_hw__';
                if (buildingType == 10) return '__student_hw__';
                return '__homework_board__';
            };

            var refreshHomeworkList = function(){
                var bucket = getTargetBucket();
                fetch('/fs/list/' + encodeURIComponent(bucket))
                    .then(function(r){ return r.json(); })
                    .then(function(listResp){
                        var files = listResp.files || [];
                        var list = document.getElementById('hw-list');
                        list.innerHTML = '';
                        if (!files.length) {
                            list.innerHTML = '<li style="opacity:0.75;">暂无作业文件</li>';
                            return;
                        }
                        files.forEach(function(f){
                            var li = document.createElement('li');
                            var sizeKb = ((f.size || 0) / 1024).toFixed(1);
                            li.innerHTML = '<a href="/fs/download/' + f.id + '" style="color:lightblue;" target="_blank">' + f.name + '</a> <span style="opacity:0.7;">(' + sizeKb + ' KB)</span>';
                            list.appendChild(li);
                        });
                    })
                    .catch(function(err){
                        setStatus('读取作业列表失败：' + err.message, true);
                    });
            };
            var formatTime = function(ts){
                if (!ts) return '未设置';
                var d = new Date(ts);
                if (isNaN(d.getTime())) return String(ts);
                return d.toLocaleString();
            };
            var refreshLatestHomework = function(){
                fetch('/homework/latest?board=taskhouse')
                    .then(function(r){ return r.json(); })
                    .then(function(resp){
                        var box = document.getElementById('hw-latest');
                        if (!box) return;
                        var a = resp && resp.assignment;
                        if (!a) {
                            box.innerText = '暂无已发布作业。';
                            return;
                        }
                        var lines = [];
                        lines.push('发布人：' + (a.publisher || 'teacher'));
                        lines.push('发布时间：' + formatTime(a.publishedAt));
                        lines.push('截止日期：' + formatTime(a.dueAt));
                        lines.push('作业性质：' + ((a.kind === 'optional') ? '选做' : '必做'));
                        lines.push('作业奖励：' + (a.reward || '未设置'));
                        lines.push('内容：' + (a.content || ''));
                        if (a.fileId && a.fileName) {
                            lines.push('附件：' + a.fileName + '（见下方附件列表）');
                        }
                        box.innerText = lines.join('\n');
                        var noteView = document.getElementById('hw-note-view');
                        if (noteView) noteView.innerText = a.content || '暂无作业说明。';
                    })
                    .catch(function(err){
                        setStatus('读取最近作业失败：' + err.message, true);
                    });
            };
            var refreshHomeworkNote = function(){
                var noteBucket = getTargetBucket() + '__note';
                fetch('/fs/note/' + encodeURIComponent(noteBucket))
                    .then(function(r){ return r.json(); })
                    .then(function(resp){
                        var note = (resp && resp.note) ? resp.note : '';
                        var noteView = document.getElementById('hw-note-view');
                        var noteInput = document.getElementById('hw-note-input');
                        if (noteView) noteView.innerText = note || '暂无作业说明。';
                        if (noteInput) noteInput.value = note || '';
                    })
                    .catch(function(err){
                        setStatus('读取作业说明失败：' + err.message, true);
                    });
            };
            var uploadHomeworkFile = function(inputId){
                var input = document.getElementById(inputId);
                var file = input.files[0];
                if (!file) {
                    setStatus('请先选择文件', true);
                    return;
                }
                var fd = new FormData();
                
                // 给学生提交的作业加上名字前缀
                if (inputId === 'hw-student-file') {
                    var submitterName = (Engine.player && Engine.player.name) || (Client.userData && Client.userData.username) || 'student';
                    file = new File([file], submitterName + "_" + file.name, {type: file.type});
                }
                
                var bucket = getTargetBucket();
                if (inputId === 'hw-student-file') {
                    // Student direct submit should go to student homework bucket.
                    bucket = '__student_hw__';
                }
                fd.append('document', file);
                fd.append('playerName', bucket);
                fd.append('board', 'taskhouse');
                var studentName = (Engine.player && Engine.player.name) || (Client.userData && Client.userData.username) || '';
                if (studentName) fd.append('studentName', studentName);
                if (inputId === 'hw-file') {
                    // Teacher uploads should update same-named assignment files.
                    fd.append('overwrite', '1');
                }
                setStatus('上传中...');
                fetch('/fs/upload', { method: 'POST', body: fd })
                    .then(function(r){
                        return r.text().then(function(text){
                            var data = {};
                            try {
                                data = text ? JSON.parse(text) : {};
                            } catch (e) {
                                data = { success: false, error: text || ('HTTP ' + r.status) };
                            }
                            data._ok = r.ok;
                            return data;
                        });
                    })
                    .then(function(d){
                        if (d && d.success && d._ok) {
                            input.value = '';
                            setStatus('上传成功：' + (d.filename || file.name));
                            refreshHomeworkList();
                            if (inputId === 'hw-student-file') {
                                Client.socket.emit('homework-submitted');
                            }
                        } else {
                            setStatus('上传失败：' + (d && d.error ? d.error : '未知错误'), true);
                        }
                    })
                    .catch(function(err){
                        setStatus('上传失败：' + err.message, true);
                    });
            };
            var refreshStudentExistingFiles = function() {
                var sel = document.getElementById('hw-existing-file');
                var studentName = (Engine.player && Engine.player.name) || (Client.userData && Client.userData.username) || '';
                if (!sel || !studentName) return;
                fetch('/fs/list/' + encodeURIComponent(studentName))
                    .then(function(r){ return r.json(); })
                    .then(function(resp){
                        var files = resp.files || [];
                        sel.innerHTML = '';
                        if (!files.length) {
                            var opt = document.createElement('option');
                            opt.value = '';
                            opt.innerText = '暂无可选文件';
                            sel.appendChild(opt);
                            return;
                        }
                        files.forEach(function(f){
                            var opt = document.createElement('option');
                            opt.value = f.id;
                            opt.innerText = f.name + ' (' + ((f.size || 0) / 1024).toFixed(1) + ' KB)';
                            opt.dataset.name = f.name;
                            sel.appendChild(opt);
                        });
                    })
                    .catch(function(err){
                        setStatus('读取个人文件失败：' + err.message, true);
                    });
            };
            document.getElementById('hw-upload').onclick = function() {
                uploadHomeworkFile('hw-file');
            };
            document.getElementById('hw-student-upload').onclick = function() {
                uploadHomeworkFile('hw-student-file');
            };
            document.getElementById('hw-existing-submit').onclick = function() {
                var studentName = (Engine.player && Engine.player.name) || (Client.userData && Client.userData.username) || '';
                if (!studentName) {
                    setStatus('未登录用户信息', true);
                    return;
                }
                var sel = document.getElementById('hw-existing-file');
                var fileId = sel ? sel.value : '';
                if (!fileId) {
                    setStatus('请先选择一个已上传文件', true);
                    return;
                }
                setStatus('提交中...');
                fetch('/homework/submit-existing', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        studentName: studentName,
                        fileId: fileId,
                        board: 'taskhouse'
                    })
                })
                    .then(function(r){ return r.json(); })
                    .then(function(resp){
                        if (resp && resp.success) {
                            setStatus('提交成功（已从个人文件提交）');
                            Client.socket.emit('homework-submitted');
                        } else {
                            setStatus('提交失败：' + ((resp && resp.error) || '未知错误'), true);
                        }
                    })
                    .catch(function(err){
                        setStatus('提交失败：' + err.message, true);
                    });
            };
            document.getElementById('hw-note-save').onclick = function() {
                var noteBucket = getTargetBucket() + '__note';
                var note = (document.getElementById('hw-note-input').value || '').trim();
                setStatus('保存中...');
                fetch('/fs/note/save', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ playerName: noteBucket, note: note })
                })
                    .then(function(r){ return r.json(); })
                    .then(function(resp){
                        if (resp && resp.success) {
                            setStatus('作业说明已保存');
                            refreshHomeworkNote();
                        } else {
                            setStatus('保存失败：' + ((resp && resp.error) || '未知错误'), true);
                        }
                    })
                    .catch(function(err){
                        setStatus('保存失败：' + err.message, true);
                    });
            };
            document.getElementById('hw-publish').onclick = function() {
                var dueAt = (document.getElementById('hw-due').value || '').trim();
                var reward = (document.getElementById('hw-reward').value || '').trim();
                var kind = (document.getElementById('hw-kind').value || 'required');
                var content = (document.getElementById('hw-note-input').value || '').trim();
                if (!content) {
                    setStatus('请先填写作业内容', true);
                    return;
                }
                var isTeacher = (Client.userData && Client.userData.role === 'teacher');
                if (!isTeacher) {
                    setStatus('仅教师可发布作业', true);
                    return;
                }
                var fileInput = document.getElementById('hw-file');
                var maybeFile = fileInput && fileInput.files ? fileInput.files[0] : null;
                var publishWithFile = function(fileMeta){
                    var payload = {
                        role: 'teacher',
                        publisher: (Client.userData && (Client.userData.nickname || Client.userData.username)) || 'teacher',
                        dueAt: dueAt,
                        content: content,
                        reward: reward,
                        kind: kind,
                        board: 'taskhouse',
                        fileId: fileMeta && fileMeta.fileId ? fileMeta.fileId : '',
                        fileName: fileMeta && fileMeta.filename ? fileMeta.filename : ''
                    };
                    return fetch('/homework/publish', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(payload)
                    }).then(function(r){ return r.json(); });
                };
                var uploadPromise;
                if (maybeFile) {
                    var fd = new FormData();
                    fd.append('document', maybeFile);
                    fd.append('playerName', '__teacher_hw__');
                    fd.append('overwrite', '1');
                    setStatus('上传附件中...');
                    uploadPromise = fetch('/fs/upload', { method: 'POST', body: fd })
                        .then(function(r){ return r.json(); });
                } else {
                    uploadPromise = Promise.resolve({ success: true });
                }
                uploadPromise
                    .then(function(u){
                        if (!u || !u.success) throw new Error((u && u.error) || '附件上传失败');
                        return publishWithFile(u);
                    })
                    .then(function(resp){
                        if (resp && resp.success) {
                            setStatus('作业发布成功');
                            if (fileInput) fileInput.value = '';
                            refreshLatestHomework();
                            refreshHomeworkList();
                        } else {
                            setStatus('发布失败：' + ((resp && resp.error) || '未知错误'), true);
                        }
                    })
                    .catch(function(err){
                        setStatus('发布失败：' + err.message, true);
                    });
            };
            hwDiv._refreshHomeworkList = refreshHomeworkList;
            hwDiv._refreshHomeworkNote = refreshHomeworkNote;
            hwDiv._refreshLatestHomework = refreshLatestHomework;
            hwDiv._refreshStudentExistingFiles = refreshStudentExistingFiles;
        })();
    }

    menu.addEvent('onOpen', function() {
        hwDiv.style.display = 'block';
        document.getElementById('hw-teacher').style.display = 'none';
        document.getElementById('hw-student').style.display = 'none';
        document.getElementById('hw-list').style.display = 'block';
        document.getElementById('hw-student-file').style.display = 'inline';
        document.getElementById('hw-student-upload').style.display = 'inline';
        
        var isTeacher = (Client.userData && Client.userData.role === 'teacher');
        var buildingType = Engine.currentBuiling ? Engine.currentBuiling.buildingType : null;
        
        // 11 = 任务小屋, 10 = 中央大厅
        if (buildingType == 11) { // 任务小屋
            if (isTeacher) {
                document.getElementById('hw-teacher').style.display = 'block'; // 老师发作业
                document.getElementById('hw-student').style.display = 'block'; // 老师可以查看列表
            } else {
                document.getElementById('hw-student').style.display = 'block'; // 学生领作业（看列表）
                document.getElementById('hw-student-file').style.display = 'inline';
                document.getElementById('hw-student-upload').style.display = 'inline';
                document.getElementById('hw-existing-file').style.display = 'inline';
                document.getElementById('hw-existing-submit').style.display = 'inline';
            }
        } else if (buildingType == 10) { // 中央大厅
            if (isTeacher) {
                document.getElementById('hw-student').style.display = 'block'; // 老师看学生提交的作业
                document.getElementById('hw-student-file').style.display = 'none';
                document.getElementById('hw-student-upload').style.display = 'none';
                document.getElementById('hw-existing-file').style.display = 'none';
                document.getElementById('hw-existing-submit').style.display = 'none';
            } else {
                document.getElementById('hw-student').style.display = 'block'; // 学生交作业
                document.getElementById('hw-student-file').style.display = 'inline';
                document.getElementById('hw-student-upload').style.display = 'inline';
                document.getElementById('hw-existing-file').style.display = 'inline';
                document.getElementById('hw-existing-submit').style.display = 'inline';
                document.getElementById('hw-list').style.display = 'none'; // 隐藏列表（只能上传）
            }
        }
        
        if (buildingType == 11 && !isTeacher) {
            // Student in taskhouse only needs latest assignment first for faster opening.
            if (hwDiv._refreshLatestHomework) hwDiv._refreshLatestHomework();
            if (hwDiv._refreshHomeworkList) hwDiv._refreshHomeworkList();
            if (hwDiv._refreshStudentExistingFiles) hwDiv._refreshStudentExistingFiles();
            return;
        }
        if (hwDiv._refreshHomeworkList) hwDiv._refreshHomeworkList();
        if (hwDiv._refreshHomeworkNote) hwDiv._refreshHomeworkNote();
        if (hwDiv._refreshLatestHomework) hwDiv._refreshLatestHomework();
        if (hwDiv._refreshStudentExistingFiles) hwDiv._refreshStudentExistingFiles();
    });

    menu.addEvent('onClose', function() {
        hwDiv.style.display = 'none';
    });

    return menu;
};

Engine.makeWipMenu = function(){
    var menu = new Menu();
    menu.setTitlePos(100);
    menu.setExitPos(730 );
    var w = 500;
    var x = (Engine.getGameConfig().width-w)/2;

    var panel = menu.addPanel('main',new InfoPanel(x,150,w,300));
    var txt = panel.addText(110,150,'Nothing to do here (yet)',null,24);

    return menu;
};

Engine.makeRestMenu = function(){
    var menu = new Menu();
    menu.setTitlePos(100);
    menu.setExitPos(670);
    var w = 400;
    var x = (Engine.getGameConfig().width-w)/2;

    var panel = menu.addPanel('main',new RestPanel(x,150,w,200));
    panel.addButton(w - 30, 8, 'blue','help',null,'',UI.textsData['shack_help'],'shack_help');
    menu.addEvent('onUpdateStats',panel.update.bind(panel));

    return menu;
};

Engine.makeMessagesMenu = function(){
    var title = UI.textsData['intro_title'];

    var menu = new Menu('Letters');
    menu.setSound(Engine.scene.sound.add('page_turn3'));
    var x = 150;
    var listw = 250;
    var gap = 20;
    var list = menu.addPanel('list',new MessagesPanel(x,100,listw,380,'Letters'));
    list.addMessages([{
        name: title
    }]);
    var msg = menu.addPanel('msg',new InfoPanel(x+listw+gap,100,500,380,'Selected letter'));
    msg.makeScrollable(); // TODO: only if text too long

    var x = 15;
    var y = 20;
    UI.textsData['intro_letter'].forEach(function(t){
        t = t.replace(/\[SETL\]/, Engine.settlementsData[Engine.player.settlement].name);
        t = t.replace(/\[OTSETL\]/, Engine.settlementsData[1-Engine.player.settlement+0].name); // quick fix
        var txt = msg.addText(x,y,t);
        y += txt.height+3;
    });

    /*menu.addEvent('onOpen',function(){
        Engine.UIelements[0].flagForStop = true;
    });*/

    return menu;
};

Engine.makeMapPanel = function(){
    var mapPanel = new MapPanel(10,100,1000,380,'',true); // true = invisible
    mapPanel.addBackground('bigbg');
    mapPanel.addLegend();
    mapPanel.addMap('bigbg_mask',900,525,-1,-1);
    mapPanel.addButtons();
    return mapPanel;
};

Engine.computeMissionGoal = function(mission){
    // TODO: conf/JSON
    var region = Engine.player.regionsStatus[Engine.player.region];
    switch(mission.goal){
        case 'resources':
            return Math.ceil(region.resources[1]/3); // A third of available nodes
        case 'exploration':
            return Math.ceil(region.exploration[1]/2); // half the AOIs
        case 'civhuts':
            return Math.ceil(region.civs[1]/2); // half the enemy blds
    }
};

Engine.computeMissionActual = function(mission){
    var region = Engine.player.regionsStatus[Engine.player.region];
    switch(mission.count.split(':')[0]){
        case 'allbuildings':
            return region.totalbuildings;
        case 'bldfood':
            return region.food[1];
        case 'building':
            return region.buildings[mission.count.split(':')[1]] || 0;
        case 'civhutkilled':
            return region.civCasualties[1];
        case 'civhuts':
            return region.civs[0];
        case 'civkilled':
            return region.civCasualties[0];
        case 'item':
            var counts = new Inventory().fromList(region.itemCounts);
            return (counts.getNb(mission.count.split(':')[1]));
        case 'playerfood':
            return region.food[0];
    }
};

Engine.makeRegionsMenu = function(mapPanel){
    var menu = new Menu('任务');
    menu.setTitlePos(100);
    menu.setExitPos(730);
    // Build a single DOM shell and switch layouts at runtime depending on role.
    var cfg = Engine.getGameConfig();
    var w = Math.min(1000, cfg.width - 20);
    var x = (cfg.width - w)/2;
    var panelTop = 20;
    var panelH = Math.max(420, cfg.height - 40);
    var fsTotalH = panelH - 110;

    var panel = menu.addPanel('main',new InfoPanel(x,panelTop,w,panelH));
    panel.addText(160,18,'文件中心',null,22);
    var fsDiv = document.getElementById('filesystem-ui');
    if (!fsDiv) {
        fsDiv = document.createElement('div');
        fsDiv.id = 'filesystem-ui';
        fsDiv.style.position = 'absolute';
        fsDiv.style.width = w - 80 + 'px';
        fsDiv.style.height = fsTotalH + 'px';
        fsDiv.style.background = 'rgba(0,0,0,0.65)';
        fsDiv.style.border = '1px solid rgba(255,255,255,0.2)';
        fsDiv.style.boxShadow = '0 0 10px rgba(0,0,0,0.6) inset';
        fsDiv.style.color = 'white';
        fsDiv.style.padding = '10px 12px';
        fsDiv.style.display = 'none';
        fsDiv.style.zIndex = '5';
        fsDiv.style.overflow = 'auto';
        fsDiv.style.fontFamily = 'belwe';
        fsDiv.tabIndex = 0;
        fsDiv.innerHTML = `
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px;">
                <div style="font-size:14px;">存储用量：<span id="fs-usage-text">-</span></div>
                <div style="display:flex;gap:8px;align-items:center;">
                    <span style="font-size:12px;opacity:0.75;">请使用右上角红色 × 关闭</span>
                </div>
            </div>
            <div style="display:flex;justify-content:flex-start;margin:2px 0 8px 0;">
                <button id="fs-mode-toggle" style="padding:4px 10px;display:none;">切换到文件工具</button>
            </div>
            <div style="width:100%;height:6px;background:rgba(255,255,255,0.1);border-radius:3px;margin-bottom:8px;">
                <div id="fs-usage-bar" style="height:6px;width:0%;background:#4caf50;border-radius:3px;"></div>
            </div>
            <div id="fs-mission-stats" style="margin:0 0 8px 0;border:1px solid rgba(255,255,255,0.15);border-radius:3px;padding:6px 8px;font-size:13px;line-height:1.5;opacity:0.95;"></div>
            <div id="fs-student-layout" style="display:flex;gap:10px;height:430px;">
                <div style="flex:1;display:flex;flex-direction:column;">
                    <div style="font-size:13px;margin-bottom:4px;">快速笔记</div>
                    <textarea id="fs-note" style="flex:1;resize:none;color:#111;background:#faf7e8;border:1px solid #c9b88f;padding:6px;border-radius:2px;font-family:belwe;"></textarea>
                    <div style="margin-top:6px;display:flex;gap:8px;justify-content:flex-end;">
                        <button id="fs-save" style="padding:4px 10px;">保存笔记</button>
                    </div>
                </div>
                <div style="flex:1;display:flex;flex-direction:column;">
                    <div style="font-size:13px;margin-bottom:4px;">我的文件</div>
                    <div id="fs-list" style="flex:1;overflow:auto;border:1px solid rgba(255,255,255,0.15);padding:6px;border-radius:2px;"></div>
                    <div style="font-size:13px;margin:8px 0 4px 0;">作业任务与批阅</div>
                    <div id="fs-homework-list" style="max-height:120px;overflow:auto;border:1px solid rgba(255,255,255,0.15);padding:6px;border-radius:2px;"></div>
                    <div style="margin-top:6px;display:flex;flex-direction:column;gap:6px;align-items:stretch;">
                        <input id="fs-file" type="file" style="width:100%;height:30px;">
                        <button id="fs-upload" style="height:30px;padding:0 10px;display:flex;align-items:center;justify-content:center;width:100%;cursor:pointer;background:#2e7d32;color:#fff;border:1px solid #1b5e20;border-radius:2px;font-family:belwe;" title="上传文件" aria-label="上传文件">上传文件</button>
                    </div>
                </div>
            </div>
            <div id="fs-teacher-layout" style="display:none;">
                <div style="display:flex;justify-content:space-between;align-items:center;margin:6px 0 10px 0;">
                    <div style="display:flex;gap:8px;align-items:center;">
                        <div style="font-size:18px;letter-spacing:1px;">教师工作台</div>
                        <button id="fs-teacher-tab-files" style="padding:6px 10px;">文件工具</button>
                        <button id="fs-teacher-tab-review" style="padding:6px 10px;">批阅台</button>
                        <button id="fs-teacher-tab-admin" style="padding:6px 10px;">账户管理</button>
                    </div>
                    <div style="display:flex;gap:8px;align-items:center;">
                        <button id="fs-teacher-refresh" style="padding:6px 12px;">刷新</button>
                        <button id="fs-teacher-export" style="padding:6px 12px;">打包下载</button>
                    </div>
                </div>
                <div style="display:flex;gap:10px;">
                    <div id="fs-teacher-review-col" style="flex:1.3;border:1px solid rgba(255,255,255,0.2);border-radius:4px;padding:10px;background:rgba(255,255,255,0.05);">
                        <div style="font-size:14px;opacity:0.9;margin-bottom:8px;">学生提交列表（可滚动）</div>
                        <div id="fs-teacher-submissions" style="height:430px;overflow:auto;border:1px solid rgba(255,255,255,0.15);padding:8px;border-radius:2px;"></div>
                    </div>
                    <div id="fs-teacher-admin-col" style="flex:1;border:1px solid rgba(255,255,255,0.2);border-radius:4px;padding:10px;background:rgba(255,255,255,0.05);">
                        <div style="font-size:14px;opacity:0.9;margin-bottom:8px;">账号管理</div>
                        <div style="display:flex;flex-direction:column;gap:6px;">
                            <input id="fs-admin-username" type="text" placeholder="用户名" style="height:30px;padding:0 8px;">
                            <input id="fs-admin-password" type="text" placeholder="密码" style="height:30px;padding:0 8px;">
                            <select id="fs-admin-role" style="height:30px;padding:0 8px;">
                                <option value="student">学生 (Student)</option>
                                <option value="teacher">老师 (Teacher)</option>
                            </select>
                            <div style="display:flex;gap:8px;">
                                <button id="fs-admin-create" style="padding:6px 12px;">创建</button>
                                <button id="fs-admin-refresh" style="padding:6px 12px;">刷新列表</button>
                            </div>
                            <div id="fs-admin-status" style="font-size:12px;min-height:16px;opacity:0.85;"></div>
                            <div id="fs-admin-user-list" style="height:290px;overflow:auto;border:1px solid rgba(255,255,255,0.15);padding:8px;border-radius:2px;"></div>
                        </div>
                    </div>
                </div>
            </div>
        `;
        document.getElementById('game').appendChild(fsDiv);

        var placeDiv = function(){
            var canvas = UI.scene.game.canvas;
            // Embed inside the InfoPanel area with margins, keep clear top-right red close button.
            var desiredWidth = Math.max(680, Math.min(w - 80, canvas.width - 140));
            fsDiv.style.width = desiredWidth + 'px';
            fsDiv.style.left = (canvas.offsetLeft + x + 20) + 'px';
            fsDiv.style.top = (canvas.offsetTop + panelTop + 56) + 'px';
            var desiredHeight = Math.max(320, Math.min(panelH - 96, canvas.height - (panelTop + 70)));
            fsDiv.style.height = desiredHeight + 'px';

            // Internal adaptive heights.
            var bodyH = Math.max(260, fsDiv.clientHeight - 110);
            var studentLayout = document.getElementById('fs-student-layout');
            if (studentLayout) studentLayout.style.height = bodyH + 'px';
            var teacherList = document.getElementById('fs-teacher-submissions');
            if (teacherList) teacherList.style.height = Math.max(180, bodyH - 70) + 'px';
            var adminList = document.getElementById('fs-admin-user-list');
            if (adminList) adminList.style.height = Math.max(140, bodyH - 210) + 'px';
            var hwBox = document.getElementById('fs-homework-list');
            if (hwBox) hwBox.style.maxHeight = Math.max(90, Math.floor(bodyH * 0.32)) + 'px';
        };
        placeDiv();
        fsDiv._placeDiv = placeDiv;
        window.addEventListener('resize', placeDiv);
        fsDiv.addEventListener('keydown', function(e){ e.stopPropagation(); });
        fsDiv.addEventListener('keyup', function(e){ e.stopPropagation(); });

        var updateUsage = function(usedBytes, maxBytes){
            var toMB = function(n){ return (n/1024/1024).toFixed(1) + ' MB'; };
            var pct = Math.max(0, Math.min(100, Math.round(usedBytes * 100 / Math.max(1, maxBytes))));
            document.getElementById('fs-usage-text').innerText = toMB(usedBytes) + ' / ' + toMB(maxBytes);
            document.getElementById('fs-usage-bar').style.width = pct + '%';
            document.getElementById('fs-usage-bar').style.background = (pct > 90 ? '#d9534f' : pct > 70 ? '#f0ad4e' : '#4caf50');
        };

        var renderList = function(files, usedBytes, maxBytes){
            var list = document.getElementById('fs-list');
            list.innerHTML = '';
            if(!files || !files.length){
                list.innerHTML = '<div style="opacity:0.7;">暂无文件</div>';
            } else {
                files.forEach(function(f){
                    var row = document.createElement('div');
                    row.style.display = 'flex';
                    row.style.justifyContent = 'space-between';
                    row.style.alignItems = 'center';
                    row.style.padding = '4px 0';
                    row.style.borderBottom = '1px dashed rgba(255,255,255,0.1)';
                    var left = document.createElement('div');
                    left.innerText = f.name + ' (' + (f.size/1024).toFixed(1) + ' KB)';
                    var right = document.createElement('div');
                    var a = document.createElement('a');
                    a.href = '/fs/download/' + f.id;
                    a.innerText = '下载';
                    a.style.color = '#9dd2ff';
                    a.target = '_blank';
                    right.appendChild(a);
                    row.appendChild(left);
                    row.appendChild(right);
                    list.appendChild(row);
                });
            }
            updateUsage(usedBytes || 0, maxBytes || (50*1024*1024));
        };
        var renderHomeworkSubmissions = function(submissions){
            var box = document.getElementById('fs-homework-list');
            if (!box) return;
            box.innerHTML = '';
            if (!submissions || !submissions.length) {
                box.innerHTML = '<div style="opacity:0.7;">暂无作业提交记录</div>';
                return;
            }
            submissions.forEach(function(s){
                var row = document.createElement('div');
                row.style.padding = '4px 0';
                row.style.borderBottom = '1px dashed rgba(255,255,255,0.1)';
                var status = s.reviewed ? '已批阅' : '待批阅';
                var statusColor = s.reviewed ? '#9ef7a2' : '#ffd27a';
                var title = (s.assignmentTitle || '作业任务').replace(/\n/g, ' ').slice(0, 36);
                var submitTime = s.submittedAt ? new Date(s.submittedAt).toLocaleString() : '';
                var scoreText = (s.score !== null && s.score !== undefined) ? ('，评分：' + s.score) : '';
                row.innerHTML = '<div style="font-size:12px;">' + title + '</div>'
                    + '<div style="font-size:11px;opacity:0.8;">提交：' + submitTime + '</div>'
                    + '<div style="font-size:11px;color:' + statusColor + ';">状态：' + status + scoreText + '</div>';
                box.appendChild(row);
            });
        };
        var refreshMissionStats = function(playerName){
            var box = document.getElementById('fs-mission-stats');
            if (!box || !playerName) return;
            fetch('/homework/mission-stats/' + encodeURIComponent(playerName))
                .then(function(r){ return r.json(); })
                .then(function(resp){
                    var m = (resp && resp.mission) || {};
                    box.innerHTML =
                        '任务统计：'
                        + ' 提交次数 <b>' + (m.submissions || 0) + '</b>'
                        + ' | 市场点数 <b>' + (m.marketPoints || 0) + '</b>'
                        + ' | 学习经验 <b>' + (m.learningXP || 0) + '</b>'
                        + ' | 在线时长 <b>' + (((m.onlineHours || 0) / 6).toFixed(1)) + 'h</b>';
                })
                .catch(function(){
                    box.innerText = '任务统计：读取失败';
                });
        };
        var renderTeacherSubmissions = function(submissions){
            var box = document.getElementById('fs-teacher-submissions');
            if (!box) return;
            box.innerHTML = '';
            if (!submissions || !submissions.length) {
                box.innerHTML = '<div style="opacity:0.7;">暂无学生提交</div>';
                return;
            }
            submissions.forEach(function(s){
                var row = document.createElement('div');
                row.style.padding = '10px 0';
                row.style.borderBottom = '1px dashed rgba(255,255,255,0.15)';
                var t = (s.assignmentTitle || '作业').replace(/\n/g, ' ').slice(0, 40);
                var when = s.submittedAt ? new Date(s.submittedAt).toLocaleString() : '';
                var status = s.reviewed ? '已批阅' : '待批阅';
                var color = s.reviewed ? '#9ef7a2' : '#ffd27a';
                var scoreVal = (s.score !== null && s.score !== undefined) ? s.score : '';
                row.innerHTML =
                    '<div style="font-size:15px;line-height:1.4;"><b>' + (s.studentName || '-') + '</b> | ' + t + '</div>' +
                    '<div style="font-size:13px;opacity:0.85;line-height:1.4;">提交：' + when + ' | 文件：' + (s.fileName || '-') + '</div>' +
                    '<div style="display:flex;gap:10px;align-items:center;margin-top:8px;flex-wrap:wrap;">' +
                        '<a style="color:#9dd2ff;font-size:14px;" target="_blank" href="/fs/download/' + s.fileId + '">下载</a>' +
                        '<span style="font-size:14px;color:' + color + ';">状态：' + status + '</span>' +
                        '<label style="font-size:14px;">评分(0-100)：</label>' +
                        '<input type="number" min="0" max="100" step="1" value="' + scoreVal + '" style="width:90px;height:28px;font-size:14px;" />' +
                        '<button style="padding:6px 12px;font-size:14px;">提交批阅</button>' +
                    '</div>';
                var input = row.querySelector('input');
                var btn = row.querySelector('button');
                btn.onclick = function(){
                    var n = Number(input.value);
                    if (!Number.isInteger(n) || n < 0 || n > 100) {
                        alert('评分必须是 0-100 的整数');
                        return;
                    }
                    fetch('/homework/review', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            role: 'teacher',
                            reviewer: (Engine.player && Engine.player.name) || 'teacher',
                            submissionId: s._id || s.id,
                            score: n
                        })
                    })
                        .then(function(r){ return r.json(); })
                        .then(function(resp){
                            if (!(resp && resp.success)) throw new Error((resp && resp.error) || '批阅失败');
                            btn.innerText = '已批阅';
                            btn.disabled = true;
                        })
                        .catch(function(err){ alert(err.message); });
                };
                box.appendChild(row);
            });
        };
        var refreshTeacherSubmissions = function(){
            fetch('/homework/submissions?board=taskhouse')
                .then(function(r){ return r.json(); })
                .then(function(resp){ renderTeacherSubmissions(resp.submissions || []); })
                .catch(function(err){
                    var box = document.getElementById('fs-teacher-submissions');
                    if (box) box.innerHTML = '<div style="color:#ffb3b3;">加载失败：' + err.message + '</div>';
                });
        };
        var setAdminStatus = function(msg, isError){
            var box = document.getElementById('fs-admin-status');
            if (!box) return;
            box.style.color = isError ? '#ffb3b3' : '#9ef7a2';
            box.innerText = msg || '';
        };
        var renderAdminUsers = function(users){
            var list = document.getElementById('fs-admin-user-list');
            if (!list) return;
            list.innerHTML = '';
            if (!users || !users.length) {
                list.innerHTML = '<div style="opacity:0.7;">暂无账号</div>';
                return;
            }
            users.forEach(function(u){
                var row = document.createElement('div');
                row.style.display = 'flex';
                row.style.justifyContent = 'space-between';
                row.style.alignItems = 'center';
                row.style.padding = '6px 0';
                row.style.borderBottom = '1px dashed rgba(255,255,255,0.15)';
                row.innerHTML = '<span><b>' + u.username + '</b> (' + u.role + ')</span>';
                var delBtn = document.createElement('button');
                delBtn.innerText = '删除';
                delBtn.style.padding = '4px 8px';
                delBtn.style.background = '#8b2b2b';
                delBtn.style.color = '#fff';
                delBtn.style.border = '1px solid #641f1f';
                delBtn.style.cursor = 'pointer';
                delBtn.onclick = function(){
                    if(!confirm('确定删除 ' + u.username + ' ?')) return;
                    fetch('/admin/users/' + encodeURIComponent(u.username), { method: 'DELETE' })
                        .then(function(r){ return r.json(); })
                        .then(function(resp){
                            if (!(resp && resp.success)) throw new Error((resp && resp.error) || '删除失败');
                            renderAdminUsers(resp.users || []);
                            setAdminStatus('已删除：' + u.username, false);
                        })
                        .catch(function(err){ setAdminStatus(err.message, true); });
                };
                row.appendChild(delBtn);
                list.appendChild(row);
            });
        };
        var refreshAdminUsers = function(){
            fetch('/admin/users')
                .then(function(r){ return r.json(); })
                .then(function(resp){
                    if (!(resp && resp.success)) throw new Error((resp && resp.error) || '加载账号失败');
                    renderAdminUsers(resp.users || []);
                })
                .catch(function(err){ setAdminStatus(err.message, true); });
        };
        var createAdminUser = function(){
            var usernameEl = document.getElementById('fs-admin-username');
            var passwordEl = document.getElementById('fs-admin-password');
            var roleEl = document.getElementById('fs-admin-role');
            if (!usernameEl || !passwordEl || !roleEl) return;
            var username = (usernameEl.value || '').trim();
            var password = (passwordEl.value || '').trim();
            var role = roleEl.value;
            if (!username || !password || !role) {
                setAdminStatus('请输入完整信息', true);
                return;
            }
            fetch('/admin/users', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username: username, password: password, role: role })
            })
                .then(function(r){ return r.json(); })
                .then(function(resp){
                    if (!(resp && resp.success)) throw new Error((resp && resp.error) || '创建失败');
                    usernameEl.value = '';
                    passwordEl.value = '';
                    renderAdminUsers(resp.users || []);
                    setAdminStatus('账号创建成功：' + username, false);
                })
                .catch(function(err){ setAdminStatus(err.message, true); });
        };
        var switchTeacherPage = function(page){
            var studentLayout = document.getElementById('fs-student-layout');
            var teacherLayout = document.getElementById('fs-teacher-layout');
            var reviewCol = document.getElementById('fs-teacher-review-col');
            var adminCol = document.getElementById('fs-teacher-admin-col');
            var tabFiles = document.getElementById('fs-teacher-tab-files');
            var tabReview = document.getElementById('fs-teacher-tab-review');
            var tabAdmin = document.getElementById('fs-teacher-tab-admin');
            if (!studentLayout || !teacherLayout) return;

            studentLayout.style.display = (page === 'files') ? 'flex' : 'none';
            teacherLayout.style.display = (page === 'files') ? 'none' : 'block';
            if (reviewCol) reviewCol.style.display = (page === 'review') ? 'block' : 'none';
            if (adminCol) adminCol.style.display = (page === 'admin') ? 'block' : 'none';

            var setTab = function(btn, active){
                if(!btn) return;
                btn.style.opacity = active ? '1' : '0.65';
                btn.style.borderColor = active ? '#e7c98b' : '#4a341f';
            };
            setTab(tabFiles, page === 'files');
            setTab(tabReview, page === 'review');
            setTab(tabAdmin, page === 'admin');
        };

        setTimeout(function() {
            var styleGameBtn = function(btn, tone){
                if(!btn) return;
                var bg = tone === 'green' ? '#2e7d32' : '#6b4c33';
                var bd = tone === 'green' ? '#1b5e20' : '#4a341f';
                btn.style.background = bg;
                btn.style.color = '#fff';
                btn.style.border = '1px solid ' + bd;
                btn.style.borderRadius = '2px';
                btn.style.fontFamily = 'belwe';
                btn.style.cursor = 'pointer';
                btn.onmouseenter = function(){ btn.style.filter = 'brightness(1.08)'; };
                btn.onmouseleave = function(){ btn.style.filter = 'none'; };
            };
            var saveBtn = document.getElementById('fs-save');
            styleGameBtn(saveBtn);
            if (saveBtn) saveBtn.onclick = function() {
                var note = document.getElementById('fs-note').value;
                var playerName = Engine.player.name;
                fetch('/fs/note/save', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ playerName: playerName, note: note })
                }).then(r=>r.json()).then(d => {
                    if(d && d.success) {
                        UI.tooltip.updateInfo('free', {title: '提示', body: '笔记已保存'});
                        UI.tooltip.display();
                        setTimeout(function(){ UI.tooltip.hide(); }, 1200);
                    }
                });
            };
            var uploadBtn = document.getElementById('fs-upload');
            styleGameBtn(uploadBtn, 'green');
            if (uploadBtn) uploadBtn.onclick = function() {
                var file = document.getElementById('fs-file').files[0];
                if (!file) return;
                var fd = new FormData();
                fd.append('document', file);
                fd.append('playerName', Engine.player.name);
                fetch('/fs/upload', { method: 'POST', body: fd })
                    .then(function(r){
                        return r.text().then(function(text){
                            var data = {};
                            try {
                                data = text ? JSON.parse(text) : {};
                            } catch (e) {
                                data = { success: false, error: text || ('HTTP ' + r.status) };
                            }
                            data._ok = r.ok;
                            data._status = r.status;
                            return data;
                        });
                    })
                    .then(function(d){
                        if(d && d.success && d._ok){
                            document.getElementById('fs-file').value = '';
                            fetch('/fs/list/' + encodeURIComponent(Engine.player.name))
                                .then(r=>r.json())
                                .then(function(listResp){
                                    renderList(listResp.files, listResp.usedBytes, listResp.maxBytes);
                                });
                            UI.tooltip.updateInfo('free', {title: '提示', body: '文件上传成功'});
                            UI.tooltip.display();
                            setTimeout(function(){ UI.tooltip.hide(); }, 1200);
                        } else {
                            alert('上传失败：' + (d && d.error ? d.error : ('HTTP ' + (d && d._status ? d._status : '未知错误'))));
                        }
                    });
            };
            var refreshBtn = document.getElementById('fs-teacher-refresh');
            var exportBtn = document.getElementById('fs-teacher-export');
            var tabFilesBtn = document.getElementById('fs-teacher-tab-files');
            var tabReviewBtn = document.getElementById('fs-teacher-tab-review');
            var tabAdminBtn = document.getElementById('fs-teacher-tab-admin');
            var adminCreateBtn = document.getElementById('fs-admin-create');
            var adminRefreshBtn = document.getElementById('fs-admin-refresh');
            var modeBtn = document.getElementById('fs-mode-toggle');
            styleGameBtn(refreshBtn);
            styleGameBtn(exportBtn);
            styleGameBtn(tabFilesBtn);
            styleGameBtn(tabReviewBtn);
            styleGameBtn(tabAdminBtn);
            styleGameBtn(adminCreateBtn);
            styleGameBtn(adminRefreshBtn);
            styleGameBtn(modeBtn);
            if (refreshBtn) refreshBtn.onclick = refreshTeacherSubmissions;
            if (exportBtn) exportBtn.onclick = function(){
                window.open('/homework/submissions/export?board=taskhouse', '_blank');
            };
            if (tabFilesBtn) tabFilesBtn.onclick = function(){ switchTeacherPage('files'); };
            if (tabReviewBtn) tabReviewBtn.onclick = function(){
                switchTeacherPage('review');
                refreshTeacherSubmissions();
            };
            if (tabAdminBtn) tabAdminBtn.onclick = function(){
                switchTeacherPage('admin');
                refreshAdminUsers();
            };
            if (adminCreateBtn) adminCreateBtn.onclick = createAdminUser;
            if (adminRefreshBtn) adminRefreshBtn.onclick = refreshAdminUsers;
            if (modeBtn) modeBtn.onclick = function(){
                var studentLayout = document.getElementById('fs-student-layout');
                var teacherLayout = document.getElementById('fs-teacher-layout');
                var showingTeacher = teacherLayout && teacherLayout.style.display !== 'none';
                if (showingTeacher) {
                    if (teacherLayout) teacherLayout.style.display = 'none';
                    if (studentLayout) studentLayout.style.display = 'flex';
                    modeBtn.innerText = '切换到批阅台';
                } else {
                    if (studentLayout) studentLayout.style.display = 'none';
                    if (teacherLayout) teacherLayout.style.display = 'block';
                    modeBtn.innerText = '切换到文件工具';
                    refreshTeacherSubmissions();
                }
            };
            fsDiv._renderList = function(filesResp){
                renderList(filesResp.files, filesResp.usedBytes, filesResp.maxBytes);
            };
            fsDiv._renderHomeworkSubmissions = renderHomeworkSubmissions;
            fsDiv._refreshTeacherSubmissions = refreshTeacherSubmissions;
            fsDiv._refreshAdminUsers = refreshAdminUsers;
            fsDiv._refreshMissionStats = refreshMissionStats;
            fsDiv._switchTeacherPage = switchTeacherPage;
        }, 300);
    }

    menu.addEvent('onOpen', function() {
        fsDiv.style.display = 'block';
        if (fsDiv._placeDiv) fsDiv._placeDiv();
        // Ensure quick bubbles are collapsed while mission panel is open.
        Engine.setMenuIconsExpanded(false);
        if (Engine.scene && Engine.scene.input && Engine.scene.input.keyboard) {
            Engine.scene.input.keyboard.disableGlobalCapture();
        }
        var playerName = Engine.player.name;
        var isTeacherNow = !!(Client.userData && Client.userData.role === 'teacher');
        if (fsDiv._refreshMissionStats) fsDiv._refreshMissionStats(playerName);
        var studentLayout = document.getElementById('fs-student-layout');
        var teacherLayout = document.getElementById('fs-teacher-layout');
        var modeBtn = document.getElementById('fs-mode-toggle');
        if (studentLayout) studentLayout.style.display = isTeacherNow ? 'none' : 'flex';
        if (teacherLayout) teacherLayout.style.display = isTeacherNow ? 'block' : 'none';
        if (modeBtn) {
            modeBtn.style.display = 'none';
            modeBtn.innerText = '切换到文件工具';
        }
        // Teacher mode: three pages (files/review/admin), default to review.
        if (isTeacherNow) {
            if (fsDiv._switchTeacherPage) fsDiv._switchTeacherPage('review');
            if (fsDiv._refreshTeacherSubmissions) fsDiv._refreshTeacherSubmissions();
            if (fsDiv._refreshAdminUsers) fsDiv._refreshAdminUsers();
            return;
        }
        fetch('/fs/note/' + encodeURIComponent(playerName)).then(r=>r.json()).then(d => {
            document.getElementById('fs-note').value = d.note || '';
            document.getElementById('fs-note').focus();
        });
        fetch('/fs/list/' + encodeURIComponent(playerName)).then(r=>r.json()).then(function(listResp){
            if(fsDiv._renderList) fsDiv._renderList(listResp);
        });
        fetch('/homework/submissions/' + encodeURIComponent(playerName) + '?board=taskhouse')
            .then(r=>r.json())
            .then(function(resp){
                if (fsDiv._renderHomeworkSubmissions) {
                    fsDiv._renderHomeworkSubmissions(resp.submissions || []);
                }
            });
    });

    menu.addEvent('onClose', function() {
        fsDiv.style.display = 'none';
        if (Engine.scene && Engine.scene.input && Engine.scene.input.keyboard) {
            Engine.scene.input.keyboard.enableGlobalCapture();
        }
        // Menu.hide() will call Engine.displayHUD() after onClose; enforce collapsed state after that.
        setTimeout(function () {
            Engine.setMenuIconsExpanded(true);
        }, 0);
    });

    return menu;
};

Engine.makeMapMenu = function(mapPanel){
    var map = new Menu('世界地图');
    map.log = true;
    map.hook = 'map';
    map.setSound(Engine.scene.sound.add('page_turn2'));
    map.addPanel('map',mapPanel);

    map.beforeAll(function(){
        mapPanel.map.center.x = 510;
        mapPanel.map.setControls(true);
    });
    map.addEvent('onUpdateMap',mapPanel.map.updatePins.bind(mapPanel.map));
    return map;
};

Engine.makePricesPanel = function(){
    var w = 415;
    var h = 480;
    var prices = new PricesPanel(Math.round((1024-w)/2),80,w,h,'Prices');
    prices.addButton(w-16,-8,'red','close',prices.hide.bind(prices),'Close');
    prices.addButton(w-40, 8, 'blue','help',null,'',UI.textsData['prices_help'],'prices_help');
    prices.moveUp(4);
    return prices;
};

Engine.addAdminButtons = function(panel,x,y){

    panel.pricesBtn = new BigButton(x,y,'Set prices',function(){
        Engine.currentMenu.displayPanel('prices');
        Engine.currentMenu.hidePanel('action');
        Engine.currentMenu.hidePanel('goldaction');
    });

    panel.ggBtn = new BigButton(x + 110,y,'Give gold',function(){
        Engine.currentMenu.hidePanel('action');
        var ga = Engine.currentMenu.displayPanel('goldaction');
        ga.setUp('sell');
    });

    panel.tgBtn = new BigButton(x + 220,y,'Take gold',function(){
        Engine.currentMenu.hidePanel('action');
        var ga = Engine.currentMenu.displayPanel('goldaction');
        ga.setUp('buy');
    });
};

Engine.makeTradeMenu = function(){
    var trade = new Menu('Trade');
    trade.setTitlePos(10);
    trade.setExitPos(885);
    var y = 80;
    var w = 400;
    var h = 480;
    var space = 15;
    var center = Engine.getGameConfig().width/2;
    var client = trade.addPanel('client',new ShopInventoryPanel(center-w-space,y,w,h,'You'));
    client.setInventory('player');
    var gold = client.addCapsule('gold',120,-9,'999','gold');
    gold.setHoverText(UI.tooltip,'Your gold',UI.textsData['gold_help']);
    client.addButton(w-30, 8, 'blue','help',null,'',UI.textsData['sell_help'],'sell_help');
    var shop =  trade.addPanel('shop',new ShopInventoryPanel(center+space,y,w,h,'Shop'));
    shop.setInventory('building');
    var shopgold = shop.addCapsule('gold',100,-9,'999','gold');
    shopgold.setHoverText(UI.tooltip,'Shop gold',UI.textsData['shopgold_help']);
    shop.addButton(w-30, 8, 'blue','help',null,'',UI.textsData['buy_help'],'buy_help');
    w = 300;
    var x = (Engine.getGameConfig().width-w)/2;
    var action = trade.addPanel('action',new ShopPanel(x,440,w,100,'Buy/Sell'),true);
    action.addButton(w-16,-8,'red','close',action.hide.bind(action),'Close');
    action.moveUp(2);
    var goldaction = trade.addPanel('goldaction',new ShopGoldPanel(x,420,w,100,'Buy/Sell'),true);
    goldaction.addButton(w-16,-8,'red','close',goldaction.hide.bind(goldaction),'Close');
    goldaction.moveUp(2);

    var prices = trade.addPanel('prices',Engine.makePricesPanel(),true);

    trade.addEvent('onUpdateInventory',function(){
        client.updateContent();
        action.update();
    });
    trade.addEvent('onUpdateShop',function(){
        shop.updateContent();
        action.update();
    });
    trade.addEvent('onUpdateGold',function(){
        client.updateCapsule('gold',Engine.player.gold);
        Engine.scene.sound.add('sellbuy').play();
        shop.updateContent();
        action.update();
        goldaction.update();
    });
    trade.addEvent('onUpdateShopGold',function(){
        shop.updateCapsule('gold',(Engine.currentBuiling.gold || 0));
        client.updateContent();
        action.update();
        goldaction.update();
    });
    trade.addEvent('onOpen',function(){
        client.updateCapsule('gold',Engine.player.gold);
        shop.updateCapsule('gold',(Engine.currentBuiling.gold || 0));
        client.updateContent();
        shop.updateContent();
        action.update();
        goldaction.update();
    });
    return trade;
};

Engine.makeCraftingMenu = function(){
    var crafting = new Menu('Crafting');
    crafting.setTitlePos(10);
    crafting.setSound(Engine.scene.sound.add('crafting'));
    crafting.setExitPos(885);

    var combix = 20;
    var combiw = 550;
    var y = 80;
    var recipesw = 400;
    var h = 480;
    var space = 15;

    var recipes = crafting.addPanel('shop',new RecipesPanel(combix+combiw+space,y,recipesw,h,'Recipes'));
    recipes.setInventory('crafting');
    var gold = recipes.addCapsule('gold',120,-9,'999','gold');
    gold.setHoverText(UI.tooltip,'Workshop gold',UI.textsData['shopgold_help']);
    recipes.addButton(recipesw-30, 8, 'blue','help',null,'',UI.textsData['recipes_help'],'recipes_help');

    var combi = crafting.addPanel('combi',new CraftingPanel(combix,y,combiw,h,'Crafting'));
    combi.addButton(combiw-30, 8, 'blue','help',null,'',UI.textsData['combi_help'],'combi_help');

    var prices = crafting.addPanel('prices',Engine.makePricesPanel(),true);
    prices.limitToCrafting();

    var x = (Engine.getGameConfig().width-300)/2;
    var goldaction = crafting.addPanel('goldaction',new ShopGoldPanel(x,420,300,100,'Buy/Sell'),true);
    goldaction.addButton(300-16,-8,'red','close',goldaction.hide.bind(goldaction),'Close');
    goldaction.moveUp(2);

    crafting.addEvent('onUpdateShopGold',function(){
        recipes.updateCapsule('gold',(Engine.currentBuiling.gold || 0));
        goldaction.update();
    });

    crafting.addEvent('onUpdateShop',function(){
        recipes.updateContent();
        combi.updateIngredients();
    });
    
    crafting.addEvent('onUpdateRecipes',function(){
        recipes.updateContent();
    });

    crafting.addEvent('onUpdateInventory',function(){
        recipes.updateContent();
        combi.updateIngredients();
    });

    crafting.addEvent('onOpen',function(){
        recipes.updateContent();
        recipes.updateCapsule('gold',(Engine.currentBuiling.gold || 0));
    });

    return crafting;
};

Engine.makeBuildMenu = function(){
    var build = new Menu();
    build.log = true;
    build.keepHUD = true;
    build.allowWalk = true;
    build.name = 'Build something'; // Allows to have a hover name without a menu title
    build.hook = 'build';
    var w = 300;
    var buildings = build.addPanel('build',new BuildPanel(30,50,w,450,'Build'));
    buildings.addButton(w-16,-8,'red','close',build.hide.bind(build),'Close');
    buildings.addButton(w-33, 8, 'blue','help',null,'',UI.textsData['build_help'],'build_help');
    buildings.moveUp(2);
    build.addEvent('onOpen',buildings.updateContent.bind(buildings));
    build.addEvent('onUpdateBuildRecipes',buildings.updateContent.bind(buildings));
    return build;
};

Engine.bldClick = function(){
    var bld = buildingsData[this.bldID];
    Engine.currentMenu.hide();

    Engine.hideMarker();
    Engine.bldRect = Engine.scene.add.rectangle(0,0, bld.base.width*32, bld.base.height*32, 0x00ee00).setAlpha(0.7);
    Engine.bldRect.bldID = this.bldID;
    Engine.bldRect.locationConstrained = bld.locationConstrained;
    Engine.updateBldRect();

    if(Client.tutorial) TutorialManager.triggerHook('bldselect:'+this.bldID);
};

Engine.bldUnclick = function(shutdown){
    if(!Engine.bldRect.collides && !shutdown) {
        var id = Engine.bldRect.bldID;
        var pos = Engine.bldRect.getBottomLeft();
        pos.x = pos.x / 32;
        pos.y = (pos.y / 32) - 1;
        Client.sendBuild(id, pos);
    }
    Engine.showMarker();
    Engine.bldRect.destroy();
    Engine.bldRect = null;
};

Engine.updateBldRect = function(){
    // Center coordinates ; !! marker has origin 0,0
    Engine.bldRect.x = (Engine.bldRect.width%64 == 0 ? Engine.marker.x+32 : Engine.marker.x+16);
    Engine.bldRect.y = (Engine.bldRect.height%64 == 0 ? Engine.marker.y+32 : Engine.marker.y+16);
    var collides = false;
    var invalid = false;
    for(var x = 0; x < Engine.bldRect.width/32; x++){
        if(collides || invalid) break;
        for(var y = 0; y < Engine.bldRect.height/32; y++){
            var cx = (Engine.bldRect.x-(Engine.bldRect.width/2))/32+x;
            var cy = (Engine.bldRect.y-(Engine.bldRect.height/2))/32+y;
            if(Engine.checkCollision(cx,cy)){
                collides = true;
                break;
            }
            if(Engine.bldRect.locationConstrained && !Engine.checkResource(cx,cy)){
                invalid = true;
                break;
            }
        }
    }
    Engine.bldRect.collides = (collides || invalid);
    if(collides || invalid){
        Engine.bldRect.setFillStyle(0xee0000);
    }else{
        Engine.bldRect.setFillStyle(0x00ee00);
    }
};

Engine.makeInventory = function(statsPanel){
    // ## Inventories are only displayed if a trigger calls onUpdateInventory; TODO change that!!
    var inventory = new Menu('背包');
    inventory.log = true;
    inventory.setSound(Engine.scene.sound.add('inventory'));

    var items = inventory.addPanel('items',new InventoryPanel(40,100,600,260,'Backpack'));
    items.setInventory('player',15,true,UI.backpackClick);

    var gold = items.addCapsule('gold',130,-9,'999','gold');
    gold.setHoverText(UI.tooltip,'Gold',UI.textsData['gold_help']);
    items.addButton(570, 8, 'blue','help',null,'',UI.textsData['inventory_help'],'inventory_help');

    inventory.addPanel('itemAction',new ItemActionPanel(70,220,300,120),true);

    var belt = inventory.addPanel('belt',new InventoryPanel(40,360,600,90,'Belt'));
    belt.setInventory('belt',15,true,UI.beltClick);
    belt.addButton(570, 8, 'blue','help',null,'',UI.textsData['belt_help'],'belt_help');

    var equipment = new EquipmentPanel(665,100,330,235,'Equipment');
    equipment.addButton(300, 8, 'blue','help',null,'',UI.textsData['equipment_help'],'equipment_help');
    inventory.addPanel('equipment',equipment);

    inventory.addPanel('stats',statsPanel);

    inventory.addEvent('onUpdateEquipment',equipment.updateEquipment.bind(equipment));
    inventory.addEvent('onUpdateInventory',items.updateInventory.bind(items));
    inventory.addEvent('onUpdateBelt',belt.updateInventory.bind(belt));
    inventory.addEvent('onUpdateStats',function(){
        statsPanel.updateStats(Engine.player);
    });
    inventory.addEvent('onUpdateGold',function(){
        items.updateCapsule('gold',Engine.player.gold);
    });
    inventory.addEvent('onOpen',function(){
        equipment.updateEquipment();
        items.updateInventory();
        belt.updateInventory();
        statsPanel.updateStats(Engine.player);
        items.updateCapsule('gold',Engine.player.gold);
    });
    return inventory;
};

Engine.makeCharacterMenu = function(){
    var menu = new Menu('角色');
    menu.log = true;
    menu.setSound(Engine.scene.sound.add('page_turn'));

    var citizenx = 40;
    var citizeny = 100;
    var citizenw = 470;
    var citizenh = 200;
    var gap = 10;
    var classx = citizenx+citizenw+gap;
    var classy = 100;
    var classw = 470;
    var classh = 300;
    var questy = classy+classh;
    var logy = citizeny+citizenh;
    var questh = 380-classh;
    var logh = 380 - citizenh;

    var log = menu.addPanel('log', new JournalPanel(citizenx,citizeny,citizenw,logh+citizenh,'日记'));

    var classpanel = menu.addPanel('class', new CharacterPanel(classx,classy,classw,classh,'多职业状态'));
    var sx = classx + 15;
    var cx = sx;
    var cy = classy + 30;
    var cw = Math.round((classw - 45)/2);
    var ch = (classh - 100)/2;
    for(var classID in UI.classesData) {
        var p = menu.addPanel('class_'+classID, new ClassMiniPanel(cx,cy,cw,ch,UI.classesData[classID].name,classID));
        cx += cw + 15;
        if(classID == 1){
            cx = sx;
            cy += ch;
        }
    }

    var missionPanel = menu.addPanel('mission_stats', new MissionPanel(classx,questy,classw,questh,'任务统计'));

    var w = 620;
    var x = (UI.getGameWidth()-w)/2;
    var abilities = menu.addPanel('abilities', new AbilitiesPanel(x,175,w,350,'Abilities'),true);
    abilities.log = true;
    abilities.addButton(w-16,-8,'red','close',abilities.hide.bind(abilities),'Close');
    abilities.addButton(w-40, 8, 'blue','help',null,'',UI.textsData['abilities_help'],'abilities_help');
    abilities.moveUp(4);

    menu.addEvent('onUpdateCharacter',function(){
        classpanel.update();
        if(abilities.displayed) abilities.updateContent();
    });
    menu.addEvent('onUpdateHistory',log.update.bind(log));
    menu.addEvent('onUpdateMission', function(){
        fetch('/homework/mission-stats/' + encodeURIComponent(Engine.player.name))
            .then(function(r){ return r.json(); })
            .then(function(resp){
                missionPanel.updateMission((resp && resp.mission) || {});
            })
            .catch(function(){ missionPanel.updateMission({}); });
    });
    menu.addEvent('onOpen',function(){
        classpanel.update();
        log.update();
        menu.trigger('onUpdateMission');
    });
    //menu.addEvent('onUpdateCitizen',citizen.update.bind(citizen));
    //menu.addEvent('onUpdateCommit',commit.updateInventory.bind(commit));

    return menu;
};

Engine.getIngredientsPanel = function(){
    return Engine.menus['crafting'].panels['ingredients'];
};

Engine.toggleCamLock = function(){
    if(Engine.camLock){
        Engine.camera.stopFollow();
        Engine.camlockIcon.on('pointerover',function(){
            var msg = 'Free camera';
            UI.tooltip.updateInfo('free',{body: msg});
            UI.tooltip.display();
        });
        Engine.camlockIcon.setTexture('camunlock');
    }else{
        Engine.camera.startFollow(Engine.player);
        Engine.camlockIcon.on('pointerover',function(){
            var msg = 'Camera locked on player';
            UI.tooltip.updateInfo('free',{body: msg});
            UI.tooltip.display();
        });
        Engine.camlockIcon.setTexture('camlock');
    }
    Engine.camLock = !Engine.camLock;
};

Engine.focusPlayer = function(){
    // Engine.camera.centerOn(Engine.player.x, Engine.player.y);
    // Engine.camera.pan(Engine.player.x, Engine.player.y);
    Engine.camera.startFollow(Engine.player);
};

Engine.addHero = function(data){
    console.log('[DEBUG] Engine.addHero called with data:', data);
    try {
        Engine.player = new Hero();
        if (!Engine.player) throw new Error('Failed to instantiate Hero class');
        Engine.player.setUp(data);
        console.log('[DEBUG] Engine.addHero: hero successfully added and set up at tile', Engine.player.tileX, ',', Engine.player.tileY, 'pixel', Engine.player.x, ',', Engine.player.y);
        console.log('[DEBUG] Engine.addHero: hero chunk ID:', Engine.player.chunk);
    } catch (e) {
        console.error('[DEBUG] Engine.addHero: Failed to add hero!', e);
        throw e;
    }
    
    console.log('[DEBUG] Engine.addHero: setting camera follow...');
    Engine.camera.startFollow(Engine.player);
    Engine.camera.setLerp(0.1);
};

Engine.updateEnvironment = function(){
    if(!Engine.playerIsInitialized) {
        console.warn('[DEBUG] Engine.updateEnvironment: player not initialized yet, skipping.');
        return;
    }
    console.log('[DEBUG] Engine.updateEnvironment: player chunk is', Engine.player.chunk);
    var chunks = Utils.listAdjacentAOIs(Engine.player.chunk);
    console.log('[DEBUG] Engine.updateEnvironment: adjacent chunks are', chunks);
    var newChunks = chunks.diff(Engine.displayedChunks);
    var oldChunks = Engine.displayedChunks.diff(chunks);

    if(!Client.tutorial) {
        for (var i = 0; i < oldChunks.length; i++) {
            Engine.removeChunk(oldChunks[i]);
        }
    }

    for(var j = 0; j < newChunks.length; j++){
        Engine.displayChunk(newChunks[j]);
    }

    var tl = Utils.getAOIcorners(Engine.player.chunk)[0];
    var l = (tl.x-World.chunkWidth)*32;
    var t = (tl.y-World.chunkHeight)*32;
    Engine.camera.setBounds(l,t,World.chunkWidth*3*32,World.chunkHeight*3*32);
    console.log('[DEBUG] Engine.updateEnvironment: camera bounds set to', Engine.camera.getBounds());
};

Engine.displayChunk = function(id){
    console.log('[DEBUG] Engine.displayChunk: displaying chunk', id);
    if(Engine.mapDataCache[id]){
        console.log('[DEBUG] Engine.displayChunk: using cached data for chunk', id);
        // Chunks are deleted and redrawn rather than having their visibility toggled on/off, to avoid accumulating in memory
        Engine.drawChunk(Engine.mapDataCache[id],id);
    }else {
        var path = Engine.mapDataLocation+'/chunk' + id + '.json';
        console.log('[DEBUG] Engine.displayChunk: loading chunk from', path);
        Engine.loadJSON(path, Engine.drawChunk, id);
    }
};

Engine.loadJSON = function(path,callback,data){
    var xobj = new XMLHttpRequest();
    xobj.overrideMimeType("application/json");
    xobj.open('GET', path, true);
    xobj.onreadystatechange = function () {
        if (xobj.readyState == 4) {
            if (xobj.status == "200") {
                console.log('[DEBUG] Engine.loadJSON: successfully loaded', path);
                callback(JSON.parse(xobj.responseText),data);
            } else {
                console.error('[DEBUG] Engine.loadJSON: failed to load', path, 'status:', xobj.status);
            }
        }
    };
    xobj.send(null);
};

Engine.drawChunk = function(mapData,id){
    console.log('[DEBUG] Engine.drawChunk: drawing chunk', id, 'with data:', mapData ? 'exists' : 'null');
    try {
        var chunk = new Chunk(mapData, Engine.tilesetData, Engine.scene);
        Engine.chunks[chunk.id] = chunk;
        if (!Engine.mapDataCache[chunk.id]) Engine.mapDataCache[chunk.id] = mapData;
        Engine.displayedChunks.push(chunk.id);
        Engine.updateBehindness();
        console.log('[DEBUG] Engine.drawChunk: chunk', id, 'drawn successfully. Total displayed chunks:', Engine.displayedChunks.length);
    } catch (e) {
        console.error('[DEBUG] Engine.drawChunk: failed to draw chunk', id, e);
    }
};

Engine.removeChunk = function(id){
    if(Engine.useBlitters) return; // todo: hack
    Engine.chunks[id].erase();
    Engine.displayedChunks.splice(Engine.displayedChunks.indexOf(id),1);
};

// Check if a non-walkable tile is at a given position or not
Engine.checkCollision = function(x,y){ // returns true if tile is not walkable
    return Engine.collisions.has(x,y);
};

Engine.checkResource = function(x,y){
    return Engine.resources.has(x,y);
};

Engine.handleKeyboard = function(event){
    //console.log(event);
    if(Engine.currentTutorialPanel && Engine.currentTutorialPanel.handleKeyboard){
        Engine.currentTutorialPanel.handleKeyboard(event);
        return;
    }
    console.log(event);
    switch(event.key){
        case 'Enter':
            Engine.toggleChatBar();
            break;
        case ' ':
            console.log('Space');
            // if(!Engine.chatBar.displayed && !Engine.inMenu) Engine.focusPlayer();
            if((!Engine.chatBar || !Engine.chatBar.displayed) && !Engine.inMenu) Engine.toggleCamLock();
            break;
    }
};

Engine.handleDown = function(pointer,objects){
    UI.downCursor();
    if(objects.length > 0 && objects[0].handleDown)objects[0].handleDown(pointer);
};

Engine.handleClick = function(pointer,objects){
    if (!Engine.playerIsInitialized || !Engine.player) return; // 修复：未初始化完成时拦截所有点击操作
    UI.upCursor();
    if(objects.length > 0){
        for(var i = 0; i < Math.min(objects.length,2); i++){ // disallow bubbling too deep, only useful in menus (i.e. shallow)
            if(objects[i].handleClick) objects[i].handleClick(pointer);
        }
    }else{
        if(!BattleManager.inBattle && !Engine.dead) {
            if(Engine.bldRect){
                Engine.bldUnclick();
            }else {
                if(Engine.inMenu && !Engine.currentMenu.allowWalk) return;
                Engine.moveToClick(pointer);
            }
        }
    }
};

Engine.handleOver = function(pointer,objects){
    if(pointer.x == 0 && pointer.y == 0) return; // quick fix
    if(objects.length > 0){
        for(var i = 0; i < Math.min(objects.length,2); i++) { // disallow bubbling too deep, only useful in menus (i.e. shallow)
            var obj = objects[i];
            if(obj.constructor.name == 'Building') Engine.hideMarker();
            if(obj.handleOver) obj.handleOver();
        }
    }
};

Engine.handleOut = function(pointer,objects){
    if(objects.length > 0) {
        for(var i = 0; i < Math.min(objects.length,2); i++) { // disallow bubbling too deep, only useful in menus (i.e. shallow)
            var obj = objects[i];
            if(obj.constructor.name == 'Building' && (!Engine.inMenu || Engine.currentMenu.allowWalk)) Engine.showMarker();
            if(obj.handleOut) obj.handleOut();
        }
    }
};

Engine.handleDrag = function(pointer,object,dragX,dragY){
    if(object && object.handleDrag) object.handleDrag(dragX,dragY);
};

Engine.moveToClick = function(pointer){
    if (!Engine.player) return; // 修复：防止玩家未初始化时报错
    Engine.player.setDestinationAction(0);
    Engine.computePath(Engine.getMouseCoordinates(pointer).tile,false);
};

Engine.computePath = function(position,nextTo){
    // console.log('going to ',position);
    var x = position.x;
    var y = position.y;
    if(x === undefined || y === undefined) console.warn('Pathfiding to undefined coordinates');
    if(x < 0 || y < 0 || x >= World.worldWidth || y >= World.worldHeight) return;
    // if(!nextTo && Engine.checkCollision(x,y)) return;
    var start = Engine.player.getPFstart();
    if(Engine.player.moving) Engine.player.stop();

    var path = Engine.pathFinder.findPath(start,{x:x,y:y},false,nextTo); // seek = false, nextTo = true
    if(!path) {
        if(!Engine.checkCollision(x,y)) Engine.player.talk('It\'s too far!');
        // Engine.player.talk('I can\'t go there!');
        return;
    }

    var trim = PFUtils.trimPath(path,Engine.battleCellsMap);
    if(trim.trimmed) Engine.player.setDestinationAction(0);
    path = trim.path;

    if(Engine.player.destinationAction && Engine.player.destinationAction.type != 1) path.pop();
    Client.sendPath(path,Engine.player.destinationAction);
    Engine.player.queuePath(path);
};

Engine.updatePosition = function(player){
    if(player.x > player.previousPosition.x){ // right
        player.orientation = 'right';
    }else if(player.x < player.previousPosition.x) { // left
        player.orientation = 'left';
    }else if(player.y > player.previousPosition.y) { // down
        player.orientation = 'down';
    }else if(player.y < player.previousPosition.y) { // up
        player.orientation = 'up';
    }

    player.previousPosition = {
        x: player.x,
        y: player.y
    };
    player.tileX = Math.floor(player.x/Engine.tileWidth);
    player.tileY = Math.floor(player.y/Engine.tileHeight);
    if(player.id == Engine.player.id) {
        player.chunk = Utils.tileToAOI({x: player.tileX, y: player.tileY});
        if (player.chunk != player.previousChunk) Engine.updateEnvironment();
        player.previousChunk = player.chunk;
    }
};

Engine.getMouseCoordinates = function(pointer){
    // +16 so that the target tile is below the middle of the cursor
    var pxX = Engine.camera.scrollX + pointer.x;// + 16;
    var pxY = Engine.camera.scrollY + pointer.y;// + 16;
    if(!Engine.debugMarker && !BattleManager.inBattle){
        pxX += 16;
        pxY += 16;
    }
    var tileX = Math.floor(pxX/Engine.tileWidth);
    var tileY = Math.floor(pxY/Engine.tileHeight);
    Engine.lastPointer = {x:pointer.x,y:pointer.y};
    return {
        tile:{x:tileX,y:tileY},
        pixel:{x:pxX,y:pxY}
    };
};

Engine.isInView = function(x,y){ // TODOP: use camera.cull() instead
    if(x < Engine.player.tileX - Engine.viewWidth/2) return false;
    if(x >= Engine.player.tileX + Engine.viewWidth/2) return false;
    if(y < Engine.player.tileY - Engine.viewHeight/2) return false;
    if(y >= Engine.player.tileY + Engine.viewHeight/2) return false;
    return true;
};

Engine.trackMouse = function(event){
    var position = Engine.getMouseCoordinates(event);
    if(Engine.player) Engine.updateMarker(position.tile);
    if(Engine.debug){
        if(document.getElementById('pxx')) document.getElementById('pxx').innerHTML = Math.round(event.x);
        if(document.getElementById('pxy'))  document.getElementById('pxy').innerHTML = Math.round(event.y);
        document.getElementById('tx').innerHTML = position.tile.x;
        document.getElementById('ty').innerHTML = position.tile.y;
        document.getElementById('aoi').innerHTML = Utils.tileToAOI(position.tile);
    }
};

Engine.updateMarker = function(tile){
    Engine.marker.x = (tile.x*Engine.tileWidth);
    Engine.marker.y = (tile.y*Engine.tileHeight);
    if(Engine.bldRect) Engine.updateBldRect();
    if(tile.x != Engine.marker.previousTile.x || tile.y != Engine.marker.previousTile.y){
        Engine.marker.previousTile = tile;
        if(Engine.checkCollision(tile.x,tile.y)){
            if(Engine.debugMarker) Engine.marker.setFrame(1);
        }else{
            if(Engine.debugMarker) Engine.marker.setFrame(0);
        }
    }
};

Engine.hideMarker = function(){
    if(Engine.marker) Engine.marker.setVisible(false);
};

Engine.showMarker = function(){
    if(Engine.debugMarker && Engine.marker) Engine.marker.setVisible(true);
};

/*
* #### UPDATE CODE #####
* */

Engine.updateSelf = function(data){
    Engine.player.updateData(data);
};

//UPDT
Engine.update = function(){
    if(Engine.camLock) return;
    var p = Engine.scene.input.activePointer.position;
    if(p.x == 0 && p.y == 0) return;
    var margin = 10;
    var dx = 0;
    var dy = 0;
    if(p.x < margin || Engine.cursors.left.isDown ||(Engine.WASD.A.isDown && !Engine.chatBar.displayed)){
        dx = -1;
    }else if(p.x > UI.getGameWidth() - margin || Engine.cursors.right.isDown || (Engine.WASD.D.isDown && !Engine.chatBar.displayed)){
        dx = 1;
    }
    if(p.y < margin || Engine.cursors.up.isDown || (Engine.WASD.W.isDown && !Engine.chatBar.displayed)){
        dy = -1;
    }else if(p.y > UI.getGameHeight() - margin || Engine.cursors.down.isDown || (Engine.WASD.S.isDown && !Engine.chatBar.displayed)){
        dy = 1;
    }
    if(dx == 0 && dy == 0) return;
    Engine.scrollCamera(dx,dy);
    Engine.updateAllOrientationPins();
};

Engine.scrollCamera = function(dx,dy){
    var speed = 10;
    dx *= 10;
    dy *= 10;
    var x = Engine.camera.worldView.x;
    var y = Engine.camera.worldView.y;
    Engine.camera.setScroll(x+dx, y+dy);
}

//TODO: compute once
Engine.getAnimalData = function(type){
    var animalData = animalsData[type];
    if(!animalData){
        console.warn('ERROR: no animal data for animal',type);
        return {};
    }
    if(animalData.inheritFrom !== undefined) animalData = Object.assign(animalsData[animalData.inheritFrom],animalData);
    return animalData;
};

// Processes the global update packages received from the server
Engine.updateWorld = function(data){  // data is the update package from the server
    //console.log(data);
    // TODO: store client/server-shared list somewhere
    var entities = ['animal','building','cell','civ','item','player','remain'];

    entities.forEach(function(e){
        var news = data['new'+e+'s'];
        var edits = data[e+'s'];
        var dels = data['removed'+e+'s'];
        if(news) Engine.createElements(news,e);
        if(edits) Engine.updateElements(edits,Engine[e+'s']);
        if(dels) Engine.removeElements(dels,(e == 'cell' ? Engine.battleCells : Engine[e+'s'])); // quick fix
    });
};

Engine.createElements = function(arr,entityType){ // entityType = 'animal', 'building', ...
    var pool = Engine.entityManager.pools[entityType];
    var constructor = Engine.entityManager.constructors[entityType];
    arr.forEach(function(data){
        var e = pool.length > 0 ? pool.shift() : new constructor();
        e.setUp(data);
        e.update(data);
        if(Client.tutorial) TutorialManager.triggerHook('new'+entityType+':'+data.type);
    });
};

// For each element in obj, call update()
// format: list of {id,data}
Engine.updateElements = function(obj,table){
    Object.keys(obj).forEach(function (key) {
        if(!table.hasOwnProperty(key)) {
            // if(Engine.debug) console.warn('Attempt to update non-existing element with ID',key);
            return;
        }
        table[key].update(obj[key]);
    });
};

Engine.removeElements = function(arr,table){
    arr.forEach(function(id){
        if(!table.hasOwnProperty(id)) {
            // if(Engine.debug) console.warn('Attempt to remove non-existing element with ID',id);
            return;
        }
        table[id].remove();
    });
};

Engine.updateMenus = function(category){
    var callbackMap = {
        'belt': 'onUpdateBelt',
        'bldrecipes': 'onUpdateBuildRecipes',
        'character': 'onUpdateCharacter',
        'citizen': 'onUpdateCitizen',
        'commit': 'onUpdateCommit',
        'equip': 'onUpdateEquipment',
        'gold': 'onUpdateGold',
        'history': 'onUpdateHistory',
        'inv': 'onUpdateInventory',
        'map': 'onUpdateMap',
        'productivity':'onUpdateProductivity',
        'stats': 'onUpdateStats'
    };

    var event = callbackMap[category];
    if(Engine.currentMenu) Engine.currentMenu.trigger(event);

    var capsulesMap = {
        // 'food': Engine.foodCapsule,
        'gold': Engine.goldCapsule,
        'inv': Engine.bagCapsule,
        'stats': Engine.capsules,
        // 'vigor': Engine.vigorCapsule
    };
    if(category in capsulesMap){
        if(capsulesMap[category]) capsulesMap[category].update();
    }
};

Engine.inThatBuilding = function(id){
    return (Engine.currentBuiling && Engine.currentBuiling.id == id);
};

Engine.checkForBuildingMenuUpdate= function(id,event){
    if(Engine.inThatBuilding(id)) {
        Engine.currentMenu.trigger(event);
    }
    if(Engine.repairPanel.displayed) Engine.repairPanel.update();
};

Engine.addPlayer = function(data){
    var sprite = new Player();
    sprite.setUp(data);
    return sprite;
};

Engine.getTilesetFromTile = function(tile){
    if(Engine.tilesetMap.hasOwnProperty(tile)) return Engine.tile;
    setMap[tile];
    for(var i = 0; i < Engine.tilesets.length; i++){
        if(tile < Engine.tilesets[i].firstgid){
            Engine.tilesetMap[tile] = i-1;
            return i-1;
        }
    }
    return Engine.tilesets.length-1;
};

Engine.enterBuilding = function(id){
    if(id == -1) return;
    Engine.player.setVisible(false);
    var building = Engine.buildings[id];
    Engine.inBuilding = true;
    Engine.currentBuiling = building; // used to keep track of which building is displayed in menus
    var buildingData = buildingsData[building.buildingType];

    var mainMenu;
    if(building.built == true) {
        mainMenu = Engine.menus[buildingData.mainMenu];
    }else{
        mainMenu = Engine.menus.construction;
    }

    mainMenu.display();
    building.handleOut();

    var displayBuildingName = buildingData.name;
    if (building.buildingType == 11 && !Engine.currentBuiling.isOwned() && (!Engine.currentBuiling.ownerName || Engine.currentBuiling.ownerName === 'John Doe')) {
        displayBuildingName = '无名的任务小屋';
    }
    Engine.buildingTitle.setText(displayBuildingName);
    var ownerLabel = Engine.currentBuiling.ownerName;
    var isDefaultOwner = (!ownerLabel || ownerLabel === 'John Doe');
    if (!ownerLabel || ownerLabel === 'John Doe') {
        ownerLabel = Engine.currentBuiling.civBuilding ? 'Enemy' : 'Player';
    }
    var owner = Engine.currentBuiling.isOwned() ? 'Your' : ownerLabel + '\'s';
    // For unnamed public central hall, show plain title without "John Doe's" style prefix.
    if (building.buildingType == 10 && isDefaultOwner) {
        owner = '';
    }
    Engine.buildingTitle.capsule.setText(owner);
    Engine.buildingTitle.move(Engine.currentMenu.titleY);
    Engine.buildingTitle.display();

    if(Client.tutorial) TutorialManager.checkHook();
};

Engine.exitBuilding = function(){
    Engine.player.setVisible(true);
    // Engine.camera.startFollow(Engine.player);
    Engine.inBuilding = false;
    Engine.currentBuiling = null;
    Engine.currentMenu.hide();
    Engine.buildingTitle.hide();
    for(var m in Engine.menus){
        if(!Engine.menus.hasOwnProperty(m)) continue;
        Engine.menus[m].hideIcon();
    }
    if(Engine.miniMap)  Engine.miniMap.follow();
    if(Client.tutorial) TutorialManager.triggerHook('exit');
};

Engine.getHolderSize = function(){
    return (Engine.countIcons()-1)*50 + 15;
};

Engine.countIcons = function(){
    var count = 0;
    Engine.UIelements.forEach(function(e){
        if(e.visible) count++;
    });
    return count;
};

Engine.processNPCClick = function(target){
    if(UI.inPanel) return;
    if(target.dead){
        var action = target.entityType == 'animal' ? 2 : 4;
        Engine.player.setDestinationAction(action,target.id,target.tileX,target.tileY); // 2 for NPC
        Engine.computePath({x:target.tileX,y:target.tileY});
    }else{
        Client.NPCClick(target.id,(target.entityType == 'animal' ? 0 : 1));
    }
};

Engine.processItemClick = function(target){
    if(UI.inPanel) return;
    Engine.player.setDestinationAction(3,target.id,target.tileX,target.tileY); // 3 for item
    Engine.computePath({x:target.tileX,y:target.tileY},true);
};

Engine.requestBattleAttack = function(target){
    if(BattleManager.actionTaken) return;
    Engine.requestBattleAction('attack',{id:target.getShortID()});
};

Engine.requestBomb = function(x,y){
    if(BattleManager.actionTaken) return;
    Engine.requestBattleAction('bomb',{x:x,y:y});
};

// General battle action method called by the more specific ones (except moving)
Engine.requestBattleAction = function(action,data){
    BattleManager.lockActionInput();
    Client.battleAction(action,data);
};

/*Engine.getGridFrame = function(x,y){
    var grid = Engine.battleZones;
    var hasleft = grid.has(x-1,y);
    var hasright = grid.has(parseInt(x)+1,y);
    var hastop = grid.has(x,y-1);
    var hasbottom = grid.has(x,parseInt(y)+1);
    var row, col;

    if(hastop && !hasbottom){
        row = 2;
    }else if(!hastop && hasbottom){
        row = 0;
    }else{
        row = 1;
    }

    if(hasleft && !hasright){
        col = 2
    }else if(!hasleft && hasright){
        col = 0;
    }else{
        col = 1;
    }

    //console.log(x,y,col,row,hasleft,hasright,hastop,hasbottom);
    return Utils.gridToLine(col,row,3);
};*/

Engine.updateGrid = function(){
    Engine.entityManager.displayLists['cell'].forEach(function(id){
        Engine.battleCells[id].update();
    });
};

Engine.getOccupiedCells = function(entity,hash){
    if(entity.entityType == 'building') return [];
    var cells = [];
    for(var i = 0; i < entity.cellsWidth; i++){
        for(var j = 0; j < entity.cellsHeight; j++){
            if(hash){
                cells.push((entity.tileX+i)+'_'+(entity.tileY+j));
            }else{
                cells.push({x:entity.tileX,y:entity.tileY});
            }
        }
    }
    return cells;
};

// ## UI-related functions ##

Engine.unequipClick = function(){ // Sent when unequipping something
    Client.sendUnequip(this.slotName);
};

Engine.respawnClick = function(){ // this bound to respawn panel
    Client.sendRespawn();
    Engine.menus["respawn"].hide();
};

Engine.leaveBuilding = function(){
    Client.sendExit();
    Engine.exitBuilding();
};

Engine.snap = function(){
    Engine.getGameInstance().renderer.snapshot(function(img){
        Client.sendScreenshot(img.src,Boot.detectBrowser());
    });
};

Engine.debugQT = function(quads){
    Engine.qtQuads.forEach(function(q){
       q.destroy();
    });
    quads.forEach(function(q){
        var rect = Engine.scene.add.rectangle(q.x*32, q.y*32, (q.w)*32, (q.h)*32, 0x6666ff);
        rect.setDepth(100).setOrigin(0);
        Engine.qtQuads.push(rect);
    });
};

Chunk.prototype.postDrawTile = function(){}; // Used in editor
Chunk.prototype.postDrawImage = function(x,y,image,sprite){
    var hover = this.getAtlasData(image,'hover');
    if(!hover) return;
    sprite.id = 0;
    sprite.tx = Math.floor(x);
    sprite.ty = Math.floor(y);
    sprite.setInteractive();
    sprite.on('pointerover',function(){
        UI.hoverFlower++;
        sprite.formerFrame = sprite.frame.name;
        sprite.setFrame(hover);
        Engine.hideMarker();
        UI.setCursor('item'); // TODO: use UI.manageCursor() instead?
    });
    sprite.on('pointerout',function(){
        UI.hoverFlower--;
        sprite.setFrame(sprite.formerFrame);
        if(UI.hoverFlower <= 0) {
            Engine.showMarker();
            UI.setCursor();
        }
    });
    sprite.on('pointerdown',function(){
        if(!BattleManager.inBattle) Engine.processItemClick(sprite,true);
    });
};


Chunk.prototype.addOverlay = function(cx,cy){
    Engine.overlay.add(cx-1, cy-2, 1);
    Engine.overlay.add(cx, cy-2, 1);
    Engine.overlay.add(cx+1, cy-2, 1);
    Engine.overlay.add(cx+2, cy-2, 1);
    Engine.overlay.add(cx, cy-3, 1);
    Engine.overlay.add(cx+1, cy-3, 1);
};

Chunk.prototype.addCollision = function(cx,cy){
    Engine.collisions.add(cx, cy, 1);
};

Chunk.prototype.removeCollision = function(cx,cy){
    Engine.collisions.delete(cx,cy);
};

Chunk.prototype.addResource = function(x,y){
    Engine.resources.add(x,y);
};


window.debugOverlay = function(x,y){
    console.log(Engine.overlay.get(x,y));
};

window.debugPlayer = function(){
    console.log(Engine.player);
};

window.debugEngine = function(){
    console.log(Engine);
};

window.debugPointer = function(){
    console.log(Engine.scene.input.activePointer);
};

window.debugCamera = function(){
    console.log(Engine.camera);
};

window.cl = function(){
    localStorage.setItem(Client.storageIDKey,'');
};


export default Engine;
