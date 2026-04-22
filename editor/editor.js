/**
 * Created by Jerome Renaux (jerome.renaux@gmail.com) on 22-12-18.
 */

import Phaser from '../node_modules/phaser/dist/phaser.min.js'

import Chunk from '../client/Chunk'
import {SpaceMap} from '../shared/SpaceMap'
import Utils from '../shared/Utils'
import World from '../shared/World'

Chunk.prototype.postDrawTile = function(x,y,tile,sprite){
    this.tilesMap.add(x-this.x,y-this.y,sprite);
    if(COLL == 'client'){
        sprite.collides = !!this.getAtlasData(tile,'collides',true);
        if(sprite.collides) Editor.collisions.add(x,y);
    }else{
        sprite.collides = !!Editor.collisions.get(x,y);
    }
    this.tintSprite(sprite);
    sprite.setInteractive();
    sprite.on('pointerover',function(){
        document.getElementById('debug').innerHTML = tile+' '+this.ground.get(x-this.x,y-this.y);
        document.getElementById('tx').innerHTML = x;
        document.getElementById('ty').innerHTML = y;
        document.getElementById('aoi').innerHTML = this.id;
        sprite.setTint(0xaaaaaa);
    }.bind(this));
    sprite.on('pointerout',function(){
        this.tintSprite(sprite);
    }.bind(this));
    sprite.on('pointerdown',function(pointer){
        if (pointer.event && pointer.event.target.tagName !== 'CANVAS') return; // 如果点在了 DOM（工具栏）上，忽略
        if (pointer.rightButtonDown()) return; // 忽略右键
        if (Editor.selectedTile) {
            if (Editor.selectedTile === 'eraser') {
                window.delete(x, y);
            } else {
                window.add(x, y, Editor.selectedTile);
            }
        } else {
            Editor.centerCamera(x,y);
        }
    }.bind(this));
};


Chunk.prototype.postDrawImage = function(x,y,image,sprite){
    sprite.setInteractive();
    sprite.on('pointerover',function(){
        document.getElementById('debug').innerHTML = image;
        document.getElementById('tx').innerHTML = x;
        document.getElementById('ty').innerHTML = y;
        sprite.setTint(0xaaaaaa);
    }.bind(this));
    sprite.on('pointerout',function(){
        sprite.setTint(0xffffff);
    }.bind(this));
    sprite.on('pointerdown',function(pointer){
        if (pointer.event && pointer.event.target.tagName !== 'CANVAS') return;
        if (pointer.rightButtonDown()) return;
        if (Editor.selectedTile) {
            if (Editor.selectedTile === 'eraser') {
                window.delete(x, y);
            } else {
                window.add(x, y, Editor.selectedTile);
            }
        } else {
            Editor.centerCamera(x,y);
        }
    }.bind(this));
};

Chunk.prototype.tintSprite = function(sprite){
    //sprite.setTint((sprite.collides ? 0xff0000 : 0xffffff));
    sprite.setTint(0xffffff);
};

Chunk.prototype.getTile = function(x,y){
    var cx = x - this.x;
    var cy = y - this.y;
    return this.tilesMap.get(cx,cy);
};

Chunk.prototype.addOverlay = function(){}

Chunk.prototype.addCollision = function(cx,cy){
    if (COLL == 'client') Editor.collisions.add(cx, cy, 1);
    var tile = this.getTile(cx, cy);
    if(tile) { // Will sometimes be null for tiles of images overlapping AOIs
        tile.collides = true;
        this.tintSprite(tile);
    }
};

Chunk.prototype.removeCollision = function(x,y){}

Chunk.prototype.addResource = function(x,y){}

window.addEventListener('error', function(e) {
    var errDiv = document.createElement('div');
    errDiv.style.position = 'absolute';
    errDiv.style.top = '50px';
    errDiv.style.left = '50px';
    errDiv.style.backgroundColor = 'red';
    errDiv.style.color = 'white';
    errDiv.style.zIndex = '9999';
    errDiv.style.padding = '10px';
    errDiv.innerHTML = 'ERROR: ' + e.message + '<br>' + e.filename + ':' + e.lineno;
    document.body.appendChild(errDiv);
});

var BLIT = false;
var COLL = 'client';

var Editor = {
    focusTile: {x:0,y:0},
    mapDataCache: {},
    displayedChunks: [],
    chunks: {},

    zoomScale: 1,
    zoomScales: [2,1,0.75,0.5,0.25,0.1],// 0.05,0.025,0.01
    zoomIndex: 1
};

Editor.preload = function(){
    this.load.json('master','../maps/master.json');
    this.load.json('collisions','../maps/collisions.json');
    this.load.json('tilesetData', '../assets/tilesets/tileset.json');
    this.load.atlas('tileset', '../assets/tilesets/tileset.png', '../assets/tilesets/tileset.json');
};

Editor.create = function(){
    Editor.scene = this.scene.scene;
    World.readMasterData(this.cache.json.get('master'));
    Editor.tilesetData = {};
    var tilesetJson = this.cache.json.get('tilesetData');
    if (!tilesetJson) {
        console.error("TILESET JSON IS NULL!");
        return;
    }
    Editor.tilesetData.atlas = tilesetJson.frames;
    Editor.tilesetData.config = tilesetJson.config;
    Editor.tilesetData.shorthands = tilesetJson.shorthands;
    Editor.collisions = new SpaceMap();
    if(COLL == 'server') Editor.collisions.fromList(this.cache.json.get('collisions'));
    console.log(Editor.tilesetData);
    Editor.camera = Editor.scene.cameras.main;
    Editor.camera.setBounds(0,0,World.worldWidth*TILE_WIDTH,World.worldHeight*TILE_HEIGHT);

    this.input.on('pointerdown', function(pointer, currentlyOver){
        // 确保点击是在 Canvas 上，而不是在 HTML DOM（如工具栏）上
        if (pointer.event.target.tagName !== 'CANVAS') {
            return;
        }
        
        if (pointer.rightButtonDown()) {
            Editor.selectedTile = null;
            console.log('Deselected tool');
            var allBtns = document.getElementById('palette').querySelectorAll('div[data-shorthand]');
            allBtns.forEach(b => b.style.border = '1px solid #555');
            return;
        }
        if (currentlyOver && currentlyOver.length > 0) {
            // Clicked on an interactive object (like the palette), ignore map click
            return;
        }
        var coords = Editor.getMouseCoordinates(pointer);
        console.log('Clicked at', coords.tile.x, coords.tile.y);
        if(Editor.selectedTile){
            if (Editor.selectedTile === 'eraser') {
                window.delete(coords.tile.x, coords.tile.y);
            } else {
                window.add(coords.tile.x, coords.tile.y, Editor.selectedTile);
            }
        }
    });

    Editor.createPalette(this);
    Editor.centerCamera(0, 0);

    if(BLIT) Editor.ground = Editor.scene.add.blitter(0,0,'tileset');
};

Editor.centerCamera = function(x,y){
    //console.log(x,y,id);
    Editor.camera.centerOn(x*TILE_WIDTH,y*TILE_HEIGHT);
    Editor.focusTile = {x:x,y:y};
    Editor.updateEnvironment();
};

Editor.createPalette = function(sceneContext){
    try {
        var paletteDiv = document.createElement('div');
        paletteDiv.id = 'palette';
        paletteDiv.style.position = 'absolute';
        paletteDiv.style.top = '10px';
        paletteDiv.style.right = '10px'; // 改为靠右
        paletteDiv.style.width = '120px'; // 变窄，避免碍事
        paletteDiv.style.maxHeight = '90vh'; 
        paletteDiv.style.overflowY = 'auto'; 
        paletteDiv.style.backgroundColor = 'rgba(0,0,0,0.5)'; // 更加透明
        paletteDiv.style.padding = '5px';
        paletteDiv.style.border = '1px solid #888';
        paletteDiv.style.borderRadius = '5px';
        paletteDiv.style.zIndex = '999';
        paletteDiv.style.display = 'flex';
        paletteDiv.style.flexWrap = 'wrap';
        paletteDiv.style.gap = '5px';
        
        var stopEvent = function(e) {
            e.stopPropagation();
            // e.preventDefault(); // Optional, but stopPropagation usually stops Phaser if DOM is above Canvas.
        };
        paletteDiv.addEventListener('mousedown', stopEvent);
        paletteDiv.addEventListener('pointerdown', stopEvent);
        paletteDiv.addEventListener('touchstart', stopEvent);
        paletteDiv.addEventListener('click', stopEvent);
        paletteDiv.addEventListener('wheel', stopEvent); // Stop scroll from zooming map if any

        var title = document.createElement('div');
        title.innerHTML = '<b>Tools</b> (Right Click to unselect)<br>';
        title.style.color = '#ddd';
        title.style.fontSize = '12px';
        title.style.width = '100%';
        title.style.marginBottom = '5px';
        title.style.textAlign = 'center';
        paletteDiv.appendChild(title);

        // Add an Eraser tool (using grass_0 as icon)
        var eraserBtn = document.createElement('div');
        var grassFrame = Editor.tilesetData.atlas['grass_0'].frame;
        eraserBtn.style.width = grassFrame.w + 'px';
        eraserBtn.style.height = grassFrame.h + 'px';
        eraserBtn.style.backgroundImage = 'url(../assets/tilesets/tileset.png)';
        eraserBtn.style.backgroundPosition = '-' + grassFrame.x + 'px -' + grassFrame.y + 'px';
        eraserBtn.style.cursor = 'pointer';
        eraserBtn.style.border = '1px solid #555';
        eraserBtn.title = "Eraser (Grass)";
        eraserBtn.dataset.shorthand = "eraser";
        
        eraserBtn.onpointerdown = function(e) {
            Editor.selectedTile = this.dataset.shorthand;
            console.log('Selected via DOM', Editor.selectedTile);
            var allBtns = document.getElementById('palette').querySelectorAll('div[data-shorthand]');
            allBtns.forEach(b => b.style.border = '1px solid #555');
            this.style.border = '2px solid yellow';
            e.stopPropagation();
        };
        paletteDiv.appendChild(eraserBtn);

        var i = 1; // Start at 1 because we added eraser
        for(var shorthand in Editor.tilesetData.shorthands){
            var frameName = Editor.tilesetData.shorthands[shorthand];
            var frameData = Editor.tilesetData.atlas[frameName];
            if (!frameData) continue;
            
            var frame = frameData.frame;
            
            var btn = document.createElement('div');
            btn.style.width = frame.w + 'px';
            btn.style.height = frame.h + 'px';
            btn.style.backgroundImage = 'url(../assets/tilesets/tileset.png)';
            btn.style.backgroundPosition = '-' + frame.x + 'px -' + frame.y + 'px';
            btn.style.cursor = 'pointer';
            btn.style.border = '1px solid #555';
            btn.title = shorthand + " (" + frameName + ")";
            btn.dataset.shorthand = shorthand;
            
            btn.onpointerdown = function(e) {
                Editor.selectedTile = this.dataset.shorthand;
                console.log('Selected via DOM', Editor.selectedTile);
                // Highlight selection
                var allBtns = document.getElementById('palette').querySelectorAll('div[data-shorthand]');
                allBtns.forEach(b => b.style.border = '1px solid #555');
                this.style.border = '2px solid yellow';
                e.stopPropagation();
            };
            
            paletteDiv.appendChild(btn);
            i++;
        }
        
        document.body.appendChild(paletteDiv);
        console.log("DOM Palette created with", i, "tools");
    } catch(e) {
        console.error("Error creating DOM palette:", e);
    }
};

Editor.getMouseCoordinates = function(pointer){
    var pxX = Editor.camera.x + pointer.x;
    var pxY = Editor.camera.y + pointer.y;
    var tileX = Math.floor(pxX/(TILE_WIDTH*Editor.zoomScale));
    var tileY = Math.floor(pxY/(TILE_HEIGHT*Editor.zoomScale));
    return {
        tile:{x:tileX,y:tileY},
        pixel:{x:pxX,y:pxY}
    };
};

Editor.updateEnvironment = function(){
    var vizW = Math.ceil(VIEW_WIDTH/Editor.zoomScale);
    var vizH = Math.ceil(VIEW_HEIGHT/Editor.zoomScale);
    var vizL = Math.min(Math.floor(vizW/2),Editor.focusTile.x);
    var vizR = Math.min(vizW-vizL,World.worldWidth);
    var vizT = Math.min(Math.floor(vizH/2),Editor.focusTile.y);
    var vizB = Math.min(vizH-vizT,World.worldHeight);

    var chunks = new Set();
    for(var x = -vizL; x < vizR; x++){
        for(var y = -vizT; y < vizB; y++){
            var tile = {x:0,y:0};
            tile.x = Editor.focusTile.x + x;
            tile.y = Editor.focusTile.y + y;
            chunks.add(Utils.tileToAOI(tile));
        }
    }
    chunks = Array.from(chunks);
    //var chunks = Utils.listAdjacentAOIs(Editor.focusChunk);
    var newChunks = chunks.diff(Editor.displayedChunks);
    var oldChunks = Editor.displayedChunks.diff(chunks);
    console.log('Displaying',newChunks.length,'/',chunks.length,'chunks');

    for (var i = 0; i < oldChunks.length; i++) {
        Editor.removeChunk(oldChunks[i]);
    }

    for(var j = 0; j < newChunks.length; j++){
        Editor.displayChunk(newChunks[j]);
    }
};

Editor.displayChunk = function(id){
    if(Editor.mapDataCache[id]){
        // Chunks are deleted and redrawn rather than having their visibility toggled on/off, to avoid accumulating in memory
        Editor.addChunk(Editor.mapDataCache[id],id);
    }else {
        Editor.loadJSON('../maps/chunk' + id + '.json', Editor.addChunk, id);
    }
};

Editor.loadJSON = function(path,callback,data){
    // TODO: use built-in Phaser custom loader
    var xobj = new XMLHttpRequest();
    xobj.overrideMimeType("application/json");
    xobj.open('GET', path, true);
    xobj.onreadystatechange = function () {
        if (xobj.readyState == 4 && xobj.status == "200") {
            // Required use of an anonymous callback as .open will NOT return a value but simply returns undefined in asynchronous mode
            callback(JSON.parse(xobj.responseText),data);
        }
    };
    xobj.send(null);
};

Editor.addChunk = function(mapData){
    var chunk = new Chunk(mapData, Editor.tilesetData, Editor.scene);
    Editor.chunks[chunk.id] = chunk;
    if (!Editor.mapDataCache[chunk.id]) Editor.mapDataCache[chunk.id] = mapData;
    Editor.displayedChunks.push(chunk.id);
};

Editor.drawChunks = function(){
    for(var id in Editor.chunks){
        var chunk = Editor.chunks[id];
        if(!chunk.displayed) chunk.draw();
    }
};

Editor.removeChunk = function(id){
    if(!(id in Editor.chunks)) return;
    Editor.chunks[id].erase();
    Editor.displayedChunks.splice(Editor.displayedChunks.indexOf(id),1);
    delete Editor.chunks[id];
};

Editor.zoom = function(coef){
    Editor.zoomIndex = Utils.clamp(Editor.zoomIndex - coef,0,Editor.zoomScales.length-1);
    Editor.zoomScale = Editor.zoomScales[Editor.zoomIndex];
    Editor.camera.setZoom(Editor.zoomScale);

    Editor.updateEnvironment();
};

window.f = function(x,y){
    Editor.centerCamera(x,y);
};

window.zoom = function(inc){
    Editor.zoom(inc);
};

window.delete = function(x,y){
        var id = Utils.tileToAOI({x:x,y:y});
        console.log("Deleting at chunk:", id, "at tile:", x, y);
        var chunk = Editor.chunks[id];
        if (!chunk) return;
        
        // Find and destroy image/decor at this position
        var foundDecor = false;
        if (chunk.images) {
            for (var i = chunk.images.length - 1; i >= 0; i--) {
                var img = chunk.images[i];
                if (img.tileX === x && img.tileY === y) {
                    img.destroy();
                    chunk.images.splice(i, 1);
                    foundDecor = true;
                    console.log("Deleted decor at", x, y);
                }
            }
        }
        
        // If no decor was found, maybe we want to revert a terrain tile back to default grass?
        if (!foundDecor && chunk.tiles) {
            for (var i = chunk.tiles.length - 1; i >= 0; i--) {
                var tile = chunk.tiles[i];
                // We only destroy if it's NOT a grass tile (since grass is the base)
                if (tile.tileX === x && tile.tileY === y && (!tile.tileID || !tile.tileID.startsWith('grass'))) {
                    tile.destroy();
                    chunk.tiles.splice(i, 1);
                    console.log("Deleted terrain tile at", x, y);
                }
            }
        }
    };

    window.add = function(x,y,image){
        var id = Utils.tileToAOI({x:x,y:y});
        console.log("Adding to chunk:", id, "at tile:", x, y, "tool:", image);
        var chunk = Editor.chunks[id];
        if (!chunk) {
        console.warn("Cannot add tile: chunk " + id + " is not loaded or does not exist.");
        return;
    }
    
    // Check if the image is a terrain tile (e.g., 'w' for water) or a decor (e.g., 't1' for tree)
    // Most decors are trees 't', rocks 'r', ivy 'i', bushes 'b', etc.
    var isDecor = ['t', 'r', 'i', 'b', 'l'].includes(image[0]);
    
    if (isDecor) {
        chunk.addImage(x,y,image);
    } else {
        var longname = Editor.tilesetData.shorthands[image];
        chunk.drawTile(x,y,longname || image); // fallback to image if no shorthand mapping
    }
};

window.exportMap = function(){
    console.log(JSON.stringify(Editor.mapDataCache));
};

window.snap = function(){
    game.renderer.snapshot(function(img){
        document.getElementById("render").src = img.src;
    });
};

var VIEW_WIDTH = 30;
var VIEW_HEIGHT = 20;
var TILE_WIDTH = 32;
var TILE_HEIGHT = 32;

var config = {
    type: Phaser.WEBGL,
    width: VIEW_WIDTH*TILE_WIDTH,
    height: VIEW_HEIGHT*TILE_HEIGHT,
    parent: 'game',
    scene: [Editor],
    disableContextMenu: true
};

var game = new Phaser.Game(config);