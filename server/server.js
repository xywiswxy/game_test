console.log(require('dotenv').config());
var express = require('express');
var app = express();
var server = require('http').Server(app);
var bodyParser = require("body-parser");
var io = require('socket.io').listen(server);
var path = require('path');


var quickselect = require('quickselect'); // Used to compute the median for latency
var mongoose = require('mongoose');
var myArgs = require('optimist').argv;

console.log(process.memoryUsage().heapUsed/1024/1024,'Mb memory used');
console.log('Environment vars:', process.env);

server.slack = require('slack-notify')(process.env.SLACK_URL);

import GameServer from './GameServer'
GameServer.server = server;

app.use(function (req, res, next) {
    res.setHeader('Access-Control-Allow-Origin', 'http://localhost:4200');
    res.setHeader('Access-Control-Allow-Methods', 'GET,PUT,POST,DELETE');
    next();
});

const corssss =  function (res, path) {
        res.setHeader("Access-Control-Allow-Origin", "*");
        res.setHeader("Access-Control-Allow-Headers", "Content-Type,X-Requested-With");
        res.setHeader("Access-Control-Allow-Methods", "PUT,POST,GET,DELETE,OPTIONS");
        res.setHeader("X-Powered-By", ' 3.2.1');
        res.type("application/json");
        res.type("jpg");
};

app.use('/assets',express.static('./assets', corssss));
// app.use('/client',express.static('./client'));
app.use('/dist',express.static('./dist'));
// app.use('/server',express.static('./server'));
// app.use('/shared',express.static('./shared'));
app.use('/maps',express.static('./maps'));
app.use('/admin',express.static('./admin'));
app.use('/api',express.static('./admin'));
app.use('/editor',express.static('./editor'));

// app.use((req, res, next) => { //change app.all to app.use here and remove '*', i.e. the first parameter part
//     res.setHeader("Access-Control-Allow-Origin", "http://localhost:4200");
//     res.setHeader("Access-Control-Allow-Headers", "Content-Type,X-Requested-With");
//     res.setHeader("Access-Control-Allow-Methods","PUT,POST,GET,DELETE,OPTIONS");
//     res.setHeader("X-Powered-By",' 3.2.1')
//     res.type("application/json");
//     res.type("jpg");
//     next();
// });

// app.use('/assets', express.static('upload', {
//     setHeaders: function(res, path) {
//         res.set("Access-Control-Allow-Origin", "*");
//         res.set("Access-Control-Allow-Headers", "Content-Type,X-Requested-With");
//         res.set("Access-Control-Allow-Methods","PUT,POST,GET,DELETE,OPTIONS");
//         res.set("X-Powered-By",' 3.2.1')
//         res.type("application/json");
//         res.type("jpg");
//     }
// }));

app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

if(process.env.DEV == 1) app.use('/studio',express.static(__dirname + '/studio'));


app.get('/',function(req,res){
    res.sendFile(path.join(__dirname,'..','index.html'));
});

app.get('/admin',function(req,res){
    res.sendFile(path.join(__dirname,'..','admin','admin.html'));
});

app.get('/api',function(req,res){
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type,X-Requested-With");
    res.setHeader("Access-Control-Allow-Methods","PUT,POST,GET,DELETE,OPTIONS");
    res.setHeader("X-Powered-By",' 3.2.1');
    res.type("application/json");
    res.type("jpg");
    res.sendFile(path.join(__dirname,'admin','admin.html'));
});

app.get('/editor',function(req,res){
    res.sendFile(path.join(__dirname,'editor','index.html'));
});

app.get('/crafting',function(req,res){
    res.sendFile(path.join(__dirname,'editor','crafting.html'));
});

const multer = require('multer');
const fs = require('fs');
if (!fs.existsSync('./uploads')) fs.mkdirSync('./uploads');
const FS_LOCAL_ROOT = path.join(__dirname, '..', 'uploads', 'fs_local');
if (!fs.existsSync(FS_LOCAL_ROOT)) fs.mkdirSync(FS_LOCAL_ROOT, { recursive: true });
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 10 * 1024 * 1024 }
});
const MAX_FS_TOTAL_BYTES = 50 * 1024 * 1024;
const PlayerFileSchema = new mongoose.Schema({
    playerName: { type: String, index: true, required: true },
    filename: { type: String, required: true },
    mimeType: { type: String, default: 'application/octet-stream' },
    size: { type: Number, required: true, min: 0 },
    content: { type: Buffer, required: true },
    createdAt: { type: Date, default: Date.now }
});
const HomeworkAssignmentSchema = new mongoose.Schema({
    publisher: { type: String, required: true },
    publisherRole: { type: String, default: 'teacher' },
    publishedAt: { type: Date, default: Date.now, index: true },
    dueAt: { type: Date },
    content: { type: String, required: true },
    fileId: { type: String, default: '' },
    fileName: { type: String, default: '' },
    reward: { type: String, default: '' },
    kind: { type: String, enum: ['required', 'optional'], default: 'required' },
    board: { type: String, default: 'taskhouse' }
});
const HomeworkSubmissionSchema = new mongoose.Schema({
    studentName: { type: String, index: true, required: true },
    board: { type: String, default: 'taskhouse' },
    assignmentId: { type: String, default: '' },
    assignmentTitle: { type: String, default: '' },
    assignmentKind: { type: String, default: 'required' },
    assignmentDueAt: { type: Date },
    fileId: { type: String, required: true },
    fileName: { type: String, required: true },
    submittedAt: { type: Date, default: Date.now, index: true },
    reviewed: { type: Boolean, default: false },
    reviewedAt: { type: Date },
    reviewedBy: { type: String, default: '' },
    reviewComment: { type: String, default: '' },
    score: { type: Number, default: null }
});
const PlayerNoteSchema = new mongoose.Schema({
    playerName: { type: String, required: true, unique: true },
    note: { type: String, default: '' },
    updatedAt: { type: Date, default: Date.now }
});
const PlayerFileModel = mongoose.models.PlayerFile || mongoose.model('PlayerFile', PlayerFileSchema);
const HomeworkAssignmentModel = mongoose.models.HomeworkAssignment || mongoose.model('HomeworkAssignment', HomeworkAssignmentSchema);
const HomeworkSubmissionModel = mongoose.models.HomeworkSubmission || mongoose.model('HomeworkSubmission', HomeworkSubmissionSchema);
const PlayerNoteModel = mongoose.models.PlayerNote || mongoose.model('PlayerNote', PlayerNoteSchema);
const normalizePlayerName = function(name) {
    return String(name || '').trim().slice(0, 40);
};
const isMongoReady = function() {
    return mongoose && mongoose.connection && mongoose.connection.readyState === 1;
};
const safePlayerFolder = function(playerName) {
    return normalizePlayerName(playerName).replace(/[^a-zA-Z0-9._-]/g, '_') || 'anonymous';
};
const getLocalPlayerDir = function(playerName) {
    return path.join(FS_LOCAL_ROOT, safePlayerFolder(playerName));
};
const getLocalIndexPath = function(playerName) {
    return path.join(getLocalPlayerDir(playerName), 'index.json');
};
const readLocalIndex = function(playerName) {
    const indexPath = getLocalIndexPath(playerName);
    if (!fs.existsSync(indexPath)) return [];
    try {
        const parsed = JSON.parse(fs.readFileSync(indexPath, 'utf-8'));
        return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
        return [];
    }
};
const writeLocalIndex = function(playerName, entries) {
    const playerDir = getLocalPlayerDir(playerName);
    if (!fs.existsSync(playerDir)) fs.mkdirSync(playerDir, { recursive: true });
    fs.writeFileSync(getLocalIndexPath(playerName), JSON.stringify(entries, null, 2), 'utf-8');
};
const getLocalUsage = function(playerName) {
    return readLocalIndex(playerName).reduce((acc, f) => acc + (f.size || 0), 0);
};
const HW_LOCAL_PATH = path.join(FS_LOCAL_ROOT, '__homework_assignments__.json');
const readLocalHomework = function() {
    if (!fs.existsSync(HW_LOCAL_PATH)) return [];
    try {
        const parsed = JSON.parse(fs.readFileSync(HW_LOCAL_PATH, 'utf-8'));
        return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
        return [];
    }
};
const writeLocalHomework = function(entries) {
    fs.writeFileSync(HW_LOCAL_PATH, JSON.stringify(entries, null, 2), 'utf-8');
};
const HW_SUB_LOCAL_PATH = path.join(FS_LOCAL_ROOT, '__homework_submissions__.json');
const readLocalHomeworkSubmissions = function() {
    if (!fs.existsSync(HW_SUB_LOCAL_PATH)) return [];
    try {
        const parsed = JSON.parse(fs.readFileSync(HW_SUB_LOCAL_PATH, 'utf-8'));
        return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
        return [];
    }
};
const writeLocalHomeworkSubmissions = function(entries) {
    fs.writeFileSync(HW_SUB_LOCAL_PATH, JSON.stringify(entries, null, 2), 'utf-8');
};
const getLatestHomeworkDoc = async function(board) {
    const b = String(board || 'taskhouse');
    if (isMongoReady()) {
        return await HomeworkAssignmentModel.findOne({ board: b }).sort({ publishedAt: -1 }).lean();
    }
    const list = readLocalHomework().filter(e => String(e.board || 'taskhouse') === b);
    list.sort((a, b2) => new Date(b2.publishedAt || 0) - new Date(a.publishedAt || 0));
    return list.length ? list[0] : null;
};
const uploadSingleDocument = function(req, res, next) {
    upload.single('document')(req, res, function(err) {
        if (!err) return next();
        if (err instanceof multer.MulterError) {
            if (err.code === 'LIMIT_FILE_SIZE') {
                return res.status(413).json({
                    success: false,
                    error: 'File too large',
                    maxFileSizeBytes: 10 * 1024 * 1024
                });
            }
            return res.status(400).json({ success: false, error: 'Upload middleware error: ' + err.code });
        }
        return res.status(400).json({ success: false, error: 'Upload middleware error: ' + err.message });
    });
};

app.post('/fs/upload', uploadSingleDocument, async (req, res) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    try {
        const playerName = normalizePlayerName(req.body.playerName);
        if (!playerName) return res.status(400).json({ success: false, error: 'Missing playerName' });
        if (!req.file) return res.status(400).json({ success: false, error: 'No file uploaded' });
        const overwrite = String(req.body.overwrite || '').toLowerCase();
        const shouldOverwrite = overwrite === '1' || overwrite === 'true';
        const board = String(req.body.board || 'taskhouse');
        const studentNameFromBody = normalizePlayerName(req.body.studentName || '');
        const fileBuffer = Buffer.isBuffer(req.file.buffer) ? req.file.buffer : Buffer.from([]);
        if (!fileBuffer || fileBuffer.length === 0) {
            return res.status(400).json({ success: false, error: 'Empty file content' });
        }
        const maybeExtractStudentFromFilename = function(filename) {
            const name = String(filename || '');
            const idx = name.indexOf('_');
            if (idx <= 0) return '';
            return normalizePlayerName(name.slice(0, idx));
        };
        const recordHomeworkSubmission = async function(fileId, fileName) {
            if (playerName !== '__student_hw__') return;
            const studentName = studentNameFromBody || maybeExtractStudentFromFilename(fileName);
            if (!studentName) return;
            const latest = await getLatestHomeworkDoc(board);
            const payload = {
                studentName: studentName,
                board: board,
                assignmentId: latest ? String(latest._id || latest.id || '') : '',
                assignmentTitle: latest ? String((latest.content || '').slice(0, 80)) : '',
                assignmentKind: latest ? String(latest.kind || 'required') : 'required',
                assignmentDueAt: latest ? (latest.dueAt || null) : null,
                fileId: String(fileId),
                fileName: String(fileName),
                submittedAt: new Date(),
                reviewed: false
            };
            if (isMongoReady()) {
                await HomeworkSubmissionModel.create(payload);
                return;
            }
            const entries = readLocalHomeworkSubmissions();
            payload.id = 'local_hws_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8);
            entries.unshift(payload);
            writeLocalHomeworkSubmissions(entries);
        };
        if (isMongoReady()) {
            let existing = null;
            if (shouldOverwrite) {
                existing = await PlayerFileModel.findOne({
                    playerName: playerName,
                    filename: req.file.originalname
                }).lean();
            }
            const currentUsage = await PlayerFileModel.aggregate([
                { $match: { playerName: playerName } },
                { $group: { _id: null, totalSize: { $sum: '$size' } } }
            ]);
            const usedBytes = currentUsage.length ? currentUsage[0].totalSize : 0;
            const nextUsage = usedBytes - (existing ? (existing.size || 0) : 0) + fileBuffer.length;
            if (nextUsage > MAX_FS_TOTAL_BYTES) {
                return res.status(413).json({
                    success: false,
                    error: 'Storage limit exceeded',
                    maxBytes: MAX_FS_TOTAL_BYTES,
                    usedBytes: usedBytes
                });
            }
            let fileDoc;
            if (existing) {
                fileDoc = await PlayerFileModel.findByIdAndUpdate(
                    existing._id,
                    {
                        filename: req.file.originalname,
                        mimeType: req.file.mimetype || 'application/octet-stream',
                        size: fileBuffer.length,
                        content: fileBuffer,
                        createdAt: new Date()
                    },
                    { new: true }
                );
            } else {
                fileDoc = await PlayerFileModel.create({
                    playerName: playerName,
                    filename: req.file.originalname,
                    mimeType: req.file.mimetype || 'application/octet-stream',
                    size: fileBuffer.length,
                    content: fileBuffer
                });
            }
            const resp = {
                success: true,
                fileId: fileDoc._id,
                filename: fileDoc.filename,
                usedBytes: nextUsage,
                maxBytes: MAX_FS_TOTAL_BYTES
            };
            await recordHomeworkSubmission(resp.fileId, resp.filename);
            return res.json(resp);
        }

        const safeOriginalName = path.basename(req.file.originalname || 'upload.bin');
        const entries = readLocalIndex(playerName);
        const existingLocal = shouldOverwrite
            ? entries.find(e => String(e.name || '') === safeOriginalName)
            : null;
        const usedBytes = getLocalUsage(playerName);
        const nextUsage = usedBytes - (existingLocal ? (existingLocal.size || 0) : 0) + fileBuffer.length;
        if (nextUsage > MAX_FS_TOTAL_BYTES) {
            return res.status(413).json({
                success: false,
                error: 'Storage limit exceeded',
                maxBytes: MAX_FS_TOTAL_BYTES,
                usedBytes: usedBytes
            });
        }
        const localId = existingLocal
            ? existingLocal.id
            : 'local_' + Date.now() + '_' + Math.random().toString(36).slice(2, 10);
        const storedName = localId + '__' + safeOriginalName;
        const playerDir = getLocalPlayerDir(playerName);
        if (!fs.existsSync(playerDir)) fs.mkdirSync(playerDir, { recursive: true });
        if (existingLocal) {
            const oldAbs = path.join(playerDir, existingLocal.storedName || '');
            if (existingLocal.storedName && fs.existsSync(oldAbs) && oldAbs !== path.join(playerDir, storedName)) {
                fs.unlinkSync(oldAbs);
            }
        }
        fs.writeFileSync(path.join(playerDir, storedName), fileBuffer);
        const nextEntries = entries.filter(e => String(e.id) !== String(localId));
        nextEntries.unshift({
            id: localId,
            name: safeOriginalName,
            mimeType: req.file.mimetype || 'application/octet-stream',
            size: fileBuffer.length,
            createdAt: new Date().toISOString(),
            storedName: storedName
        });
        writeLocalIndex(playerName, nextEntries);
        const resp = {
            success: true,
            fileId: localId,
            filename: safeOriginalName,
            usedBytes: nextUsage,
            maxBytes: MAX_FS_TOTAL_BYTES,
            storage: 'local'
        };
        await recordHomeworkSubmission(resp.fileId, resp.filename);
        return res.json(resp);
    } catch (e) {
        res.status(500).json({ success: false, error: 'Upload failed: ' + e.message });
    }
});

app.get('/fs/list/:playerName', async (req, res) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    try {
        const playerName = normalizePlayerName(req.params.playerName);
        if (!playerName) return res.json({ success: true, files: [], usedBytes: 0, maxBytes: MAX_FS_TOTAL_BYTES });
        if (isMongoReady()) {
            const files = await PlayerFileModel.find({ playerName: playerName })
                .sort({ createdAt: -1 })
                .select({ filename: 1, size: 1, createdAt: 1 })
                .lean();
            const usedBytes = files.reduce((acc, f) => acc + (f.size || 0), 0);
            return res.json({
                success: true,
                files: files.map(f => ({
                    id: String(f._id),
                    name: f.filename,
                    size: f.size,
                    createdAt: f.createdAt
                })),
                usedBytes: usedBytes,
                maxBytes: MAX_FS_TOTAL_BYTES
            });
        }
        const entries = readLocalIndex(playerName);
        const usedBytes = entries.reduce((acc, f) => acc + (f.size || 0), 0);
        return res.json({
            success: true,
            files: entries.map(f => ({
                id: String(f.id),
                name: f.name,
                size: f.size,
                createdAt: f.createdAt
            })),
            usedBytes: usedBytes,
            maxBytes: MAX_FS_TOTAL_BYTES
        });
    } catch (e) {
        res.status(500).json({ success: false, error: 'List failed: ' + e.message, files: [], usedBytes: 0, maxBytes: MAX_FS_TOTAL_BYTES });
    }
});

app.get('/fs/download/:fileId', async (req, res) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    try {
        const fileId = req.params.fileId;
        if (fileId && String(fileId).startsWith('local_')) {
            const localPlayerDirs = fs.existsSync(FS_LOCAL_ROOT) ? fs.readdirSync(FS_LOCAL_ROOT) : [];
            for (let i = 0; i < localPlayerDirs.length; i++) {
                const playerDir = path.join(FS_LOCAL_ROOT, localPlayerDirs[i]);
                if (!fs.statSync(playerDir).isDirectory()) continue;
                const indexPath = path.join(playerDir, 'index.json');
                if (!fs.existsSync(indexPath)) continue;
                const entries = JSON.parse(fs.readFileSync(indexPath, 'utf-8'));
                const hit = (Array.isArray(entries) ? entries : []).find(e => String(e.id) === String(fileId));
                if (!hit) continue;
                const abs = path.join(playerDir, hit.storedName);
                if (!fs.existsSync(abs)) return res.status(404).json({ success: false, error: 'Local file missing' });
                res.setHeader('Content-Type', hit.mimeType || 'application/octet-stream');
                res.setHeader('Content-Disposition', 'attachment; filename="' + encodeURIComponent(hit.name) + '"');
                return res.send(fs.readFileSync(abs));
            }
            return res.status(404).json({ success: false, error: 'File not found' });
        }
        if (!mongoose.Types.ObjectId.isValid(fileId)) return res.status(404).json({ success: false, error: 'Invalid fileId' });
        if (!isMongoReady()) return res.status(503).json({ success: false, error: 'Database unavailable and fileId is not local' });
        const fileDoc = await PlayerFileModel.findById(fileId).lean();
        if (!fileDoc) return res.status(404).json({ success: false, error: 'File not found' });
        res.setHeader('Content-Type', fileDoc.mimeType || 'application/octet-stream');
        res.setHeader('Content-Disposition', 'attachment; filename="' + encodeURIComponent(fileDoc.filename) + '"');
        return res.send(fileDoc.content);
    } catch (e) {
        res.status(500).json({ success: false, error: 'Download failed: ' + e.message });
    }
});

app.get('/homework/latest', async (req, res) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    try {
        const board = String(req.query.board || 'taskhouse');
        if (isMongoReady()) {
            const doc = await HomeworkAssignmentModel.findOne({ board: board }).sort({ publishedAt: -1 }).lean();
            return res.json({ success: true, assignment: doc || null });
        }
        const list = readLocalHomework().filter(e => String(e.board || 'taskhouse') === board);
        list.sort((a, b) => new Date(b.publishedAt || 0) - new Date(a.publishedAt || 0));
        return res.json({ success: true, assignment: list.length ? list[0] : null, storage: 'local' });
    } catch (e) {
        res.status(500).json({ success: false, error: 'Get latest homework failed: ' + e.message, assignment: null });
    }
});

app.get('/homework/mission-stats/:playerName', async (req, res) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    try {
        const playerName = normalizePlayerName(req.params.playerName);
        const zero = { submissions: 0, marketPoints: 0, learningXP: 0, onlineHours: 0 };
        if (!playerName) return res.json({ success: true, mission: zero });

        const onlinePlayer = Object.values(GameServer.players || {}).find(p => p && p.name === playerName);
        if (onlinePlayer && onlinePlayer.mission) {
            return res.json({ success: true, mission: Object.assign({}, zero, onlinePlayer.mission), source: 'memory' });
        }

        if (isMongoReady()) {
            const doc = await GameServer.PlayerModel.findOne({ name: playerName }).lean();
            if (doc) {
                return res.json({ success: true, mission: Object.assign({}, zero, doc.mission || {}), source: 'mongo' });
            }
        }
        return res.json({ success: true, mission: zero });
    } catch (e) {
        res.status(500).json({ success: false, error: 'Get mission stats failed: ' + e.message, mission: { submissions: 0, marketPoints: 0, learningXP: 0, onlineHours: 0 } });
    }
});

app.post('/homework/publish', async (req, res) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    try {
        const role = String(req.body.role || '').toLowerCase();
        if (role !== 'teacher') {
            return res.status(403).json({ success: false, error: 'Only teacher can publish homework' });
        }
        const publisher = normalizePlayerName(req.body.publisher) || 'teacher';
        const content = String(req.body.content || '').trim().slice(0, 15000);
        if (!content) return res.status(400).json({ success: false, error: 'Missing homework content' });
        const dueAtRaw = String(req.body.dueAt || '').trim();
        const dueAt = dueAtRaw ? new Date(dueAtRaw) : null;
        const kind = String(req.body.kind || 'required') === 'optional' ? 'optional' : 'required';
        const payload = {
            publisher: publisher,
            publisherRole: role,
            publishedAt: new Date(),
            dueAt: (dueAt && !isNaN(dueAt.getTime())) ? dueAt : null,
            content: content,
            fileId: String(req.body.fileId || ''),
            fileName: String(req.body.fileName || ''),
            reward: String(req.body.reward || '').slice(0, 200),
            kind: kind,
            board: String(req.body.board || 'taskhouse')
        };

        if (isMongoReady()) {
            const doc = await HomeworkAssignmentModel.create(payload);
            return res.json({ success: true, assignment: doc });
        }
        const entries = readLocalHomework();
        payload.id = 'local_hw_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8);
        entries.unshift(payload);
        writeLocalHomework(entries);
        return res.json({ success: true, assignment: payload, storage: 'local' });
    } catch (e) {
        res.status(500).json({ success: false, error: 'Publish homework failed: ' + e.message });
    }
});

app.get('/homework/submissions', async (req, res) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    try {
        const board = String(req.query.board || 'taskhouse');
        if (isMongoReady()) {
            const docs = await HomeworkSubmissionModel.find({ board: board }).sort({ submittedAt: -1 }).lean();
            return res.json({ success: true, submissions: docs });
        }
        const entries = readLocalHomeworkSubmissions()
            .filter(e => String(e.board || 'taskhouse') === board)
            .sort((a, b) => new Date(b.submittedAt || 0) - new Date(a.submittedAt || 0));
        return res.json({ success: true, submissions: entries, storage: 'local' });
    } catch (e) {
        res.status(500).json({ success: false, error: 'Get all submissions failed: ' + e.message, submissions: [] });
    }
});

app.get('/homework/submissions/export', async (req, res) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    try {
        const board = String(req.query.board || 'taskhouse');
        let submissions = [];
        if (isMongoReady()) {
            submissions = await HomeworkSubmissionModel.find({ board: board }).sort({ submittedAt: -1 }).lean();
        } else {
            submissions = readLocalHomeworkSubmissions()
                .filter(e => String(e.board || 'taskhouse') === board)
                .sort((a, b) => new Date(b.submittedAt || 0) - new Date(a.submittedAt || 0));
        }
        const host = req.protocol + '://' + req.get('host');
        const payload = submissions.map(s => ({
            studentName: s.studentName,
            submittedAt: s.submittedAt,
            assignmentTitle: s.assignmentTitle,
            assignmentKind: s.assignmentKind,
            assignmentDueAt: s.assignmentDueAt,
            fileId: s.fileId,
            fileName: s.fileName,
            reviewed: !!s.reviewed,
            reviewedAt: s.reviewedAt || null,
            reviewedBy: s.reviewedBy || '',
            score: (s.score === undefined ? null : s.score),
            reviewComment: s.reviewComment || '',
            downloadUrl: host + '/fs/download/' + s.fileId
        }));
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.setHeader('Content-Disposition', 'attachment; filename=\"homework_submissions_package.json\"');
        res.send(JSON.stringify({ board: board, exportedAt: new Date().toISOString(), count: payload.length, submissions: payload }, null, 2));
    } catch (e) {
        res.status(500).json({ success: false, error: 'Export submissions failed: ' + e.message });
    }
});

app.get('/homework/submissions/:studentName', async (req, res) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    try {
        const studentName = normalizePlayerName(req.params.studentName);
        if (!studentName) return res.json({ success: true, submissions: [] });
        const board = String(req.query.board || 'taskhouse');
        if (isMongoReady()) {
            const docs = await HomeworkSubmissionModel.find({ studentName: studentName, board: board })
                .sort({ submittedAt: -1 })
                .lean();
            return res.json({ success: true, submissions: docs });
        }
        const entries = readLocalHomeworkSubmissions()
            .filter(e => String(e.studentName || '') === studentName && String(e.board || 'taskhouse') === board)
            .sort((a, b) => new Date(b.submittedAt || 0) - new Date(a.submittedAt || 0));
        return res.json({ success: true, submissions: entries, storage: 'local' });
    } catch (e) {
        res.status(500).json({ success: false, error: 'Get submissions failed: ' + e.message, submissions: [] });
    }
});

app.post('/homework/submit-existing', async (req, res) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    try {
        const studentName = normalizePlayerName(req.body.studentName);
        const board = String(req.body.board || 'taskhouse');
        const fileId = String(req.body.fileId || '').trim();
        if (!studentName) return res.status(400).json({ success: false, error: 'Missing studentName' });
        if (!fileId) return res.status(400).json({ success: false, error: 'Missing fileId' });

        let fileName = '';
        if (isMongoReady()) {
            if (!mongoose.Types.ObjectId.isValid(fileId)) {
                return res.status(400).json({ success: false, error: 'Invalid fileId' });
            }
            const fileDoc = await PlayerFileModel.findById(fileId).lean();
            if (!fileDoc) return res.status(404).json({ success: false, error: 'File not found' });
            if (String(fileDoc.playerName || '') !== studentName) {
                return res.status(403).json({ success: false, error: 'File does not belong to student' });
            }
            fileName = String(fileDoc.filename || '');
        } else {
            const entries = readLocalIndex(studentName);
            const hit = entries.find(e => String(e.id) === fileId);
            if (!hit) return res.status(404).json({ success: false, error: 'File not found' });
            fileName = String(hit.name || '');
        }

        const latest = await getLatestHomeworkDoc(board);
        const payload = {
            studentName: studentName,
            board: board,
            assignmentId: latest ? String(latest._id || latest.id || '') : '',
            assignmentTitle: latest ? String((latest.content || '').slice(0, 80)) : '',
            assignmentKind: latest ? String(latest.kind || 'required') : 'required',
            assignmentDueAt: latest ? (latest.dueAt || null) : null,
            fileId: String(fileId),
            fileName: fileName,
            submittedAt: new Date(),
            reviewed: false
        };

        if (isMongoReady()) {
            const doc = await HomeworkSubmissionModel.create(payload);
            return res.json({ success: true, submission: doc });
        }
        const localEntries = readLocalHomeworkSubmissions();
        payload.id = 'local_hws_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8);
        localEntries.unshift(payload);
        writeLocalHomeworkSubmissions(localEntries);
        return res.json({ success: true, submission: payload, storage: 'local' });
    } catch (e) {
        res.status(500).json({ success: false, error: 'Submit existing failed: ' + e.message });
    }
});

app.post('/homework/review', async (req, res) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    try {
        const role = String(req.body.role || '').toLowerCase();
        if (role !== 'teacher') return res.status(403).json({ success: false, error: 'Only teacher can review' });
        const submissionId = String(req.body.submissionId || '').trim();
        if (!submissionId) return res.status(400).json({ success: false, error: 'Missing submissionId' });
        const reviewComment = String(req.body.reviewComment || '').slice(0, 1000);
        const scoreRaw = req.body.score;
        const score = (scoreRaw === null || scoreRaw === undefined || scoreRaw === '') ? null : Number(scoreRaw);
        const reviewedBy = normalizePlayerName(req.body.reviewer || 'teacher');
        if (score !== null) {
            if (!Number.isInteger(score) || score < 0 || score > 100) {
                return res.status(400).json({ success: false, error: 'Score must be an integer between 0 and 100' });
            }
        }
        if (isMongoReady()) {
            if (!mongoose.Types.ObjectId.isValid(submissionId)) {
                return res.status(400).json({ success: false, error: 'Invalid submissionId' });
            }
            const doc = await HomeworkSubmissionModel.findByIdAndUpdate(
                submissionId,
                {
                    reviewed: true,
                    reviewedAt: new Date(),
                    reviewedBy: reviewedBy,
                    reviewComment: reviewComment,
                    score: isNaN(score) ? null : score
                },
                { new: true }
            ).lean();
            if (!doc) return res.status(404).json({ success: false, error: 'Submission not found' });
            return res.json({ success: true, submission: doc });
        }
        const entries = readLocalHomeworkSubmissions();
        const idx = entries.findIndex(e => String(e.id) === submissionId);
        if (idx === -1) return res.status(404).json({ success: false, error: 'Submission not found' });
        entries[idx].reviewed = true;
        entries[idx].reviewedAt = new Date().toISOString();
        entries[idx].reviewedBy = reviewedBy;
        entries[idx].reviewComment = reviewComment;
        entries[idx].score = isNaN(score) ? null : score;
        writeLocalHomeworkSubmissions(entries);
        return res.json({ success: true, submission: entries[idx], storage: 'local' });
    } catch (e) {
        res.status(500).json({ success: false, error: 'Review failed: ' + e.message });
    }
});

app.post('/fs/note/save', async (req, res) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    try {
        const playerName = normalizePlayerName(req.body.playerName);
        if (!playerName) return res.status(400).json({ success: false, error: 'Missing playerName' });
        const note = String(req.body.note || '').slice(0, 15000);
        if (isMongoReady()) {
            await PlayerNoteModel.findOneAndUpdate(
                { playerName: playerName },
                { note: note, updatedAt: new Date() },
                { upsert: true, new: true, setDefaultsOnInsert: true }
            );
            return res.json({ success: true });
        }
        const playerDir = getLocalPlayerDir(playerName);
        if (!fs.existsSync(playerDir)) fs.mkdirSync(playerDir, { recursive: true });
        fs.writeFileSync(path.join(playerDir, 'note.txt'), note, 'utf-8');
        return res.json({ success: true, storage: 'local' });
    } catch (e) {
        res.status(500).json({ success: false, error: 'Save failed: ' + e.message });
    }
});

app.get('/fs/note/:playerName', async (req, res) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    try {
        const playerName = normalizePlayerName(req.params.playerName);
        if (!playerName) return res.json({ success: true, note: '' });
        if (isMongoReady()) {
            const noteDoc = await PlayerNoteModel.findOne({ playerName: playerName }).lean();
            return res.json({ success: true, note: noteDoc ? noteDoc.note : '' });
        }
        const notePath = path.join(getLocalPlayerDir(playerName), 'note.txt');
        if (!fs.existsSync(notePath)) return res.json({ success: true, note: '' });
        return res.json({ success: true, note: fs.readFileSync(notePath, 'utf-8') });
    } catch (e) {
        res.status(500).json({ success: false, error: 'Get note failed: ' + e.message, note: '' });
    }
});

app.post('/upload', upload.single('document'), (req, res) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    if (!req.file) return res.status(400).json({ success: false, error: 'No file uploaded' });
    res.json({ success: true, filename: req.file.originalname });
});

app.get('/files', (req, res) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    fs.readdir('./uploads', (err, files) => {
        if (err) return res.json([]);
        res.json(files);
    });
});

app.get('/download/:filename', (req, res) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    const file = path.join(__dirname, '..', 'uploads', req.params.filename);
    res.download(file);
});

app.post('/save_note', (req, res) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    const { playerName, note } = req.body;
    if (!playerName) return res.json({ success: false });
    fs.writeFileSync(path.join(__dirname, '..', 'uploads', `${playerName}_note.txt`), note || '');
    res.json({ success: true });
});

app.get('/get_note/:playerName', (req, res) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    const playerName = req.params.playerName;
    try {
        const note = fs.readFileSync(path.join(__dirname, '..', 'uploads', `${playerName}_note.txt`), 'utf-8');
        res.json({ note });
    } catch (e) {
        res.json({ note: '' });
    }
});

var GEThandlers = {
    'buildings': GameServer.getBuildings,
    'count-items': GameServer.countItems,
    'events': GameServer.getEvents,
    'players': GameServer.getPlayers,
    'screenshots': GameServer.getScreenshots
};
var categories = Object.keys(GEThandlers);

categories.forEach(function(cat){
    app.get('/api/' + cat, function (req, res) {
        console.log('[ADMIN] requesting ' + cat);
        if(!(cat in GEThandlers)) return;
        GEThandlers[cat](function(data){
            if (data.length == 0) {
                res.status(204).end();
            } else {
                // res.setHeader('Access-Control-Allow-Origin', '*');
                // res.setHeader('Access-Control-Allow-Methods', 'GET,PUT,POST,DELETE');
                res.setHeader('Content-Type', 'application/json');
                res.status(200).send(data).end();
            }
        });
    });
    // TODO: redundant
    app.get('/admin/' + cat, function (req, res) {
        console.log('[ADMIN] requesting ' + cat);
        if(!(cat in GEThandlers)) return;
        GEThandlers[cat](function(data){
            if (data.length == 0) {
                res.status(204).end();
            } else {
                // res.setHeader('Access-Control-Allow-Origin', '*');
                // res.setHeader('Access-Control-Allow-Methods', 'GET,PUT,POST,DELETE');
                res.setHeader('Content-Type', 'application/json');
                res.status(200).send(data).end();
            }
        });
    });
});

if(process.env.DEV == 1) {
    app.get('/studio', function (req, res) {
        res.sendFile(__dirname + '/studio/studio.html');
    });
    app.get('/map', function (req, res) {
        res.sendFile(__dirname + '/studio/gmaps/map.html');
    });
    app.get('/bezier', function (req, res) {
        res.sendFile(__dirname + '/studio/bezier/bezier.html');
    });
}

const withTimeout = (promise, ms, label) => Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(new Error(label + ' timeout after ' + ms + 'ms')), ms))
]);

const startServer = async () => {
    let mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/westward';
    let mongod = null;
    const isDevMode = process.env.DEV == 1 || String(process.env.DEV || '').toLowerCase() === 'true';
    if (isDevMode && (!process.env.MONGODB_URI || process.env.MONGODB_URI.includes('localhost'))) {
        try {
            console.log('Attempting to start MongoDB Memory Server...');
            const { MongoMemoryServer } = require('mongodb-memory-server');
            const memTimeoutMs = Number(process.env.MONGO_MEMORY_TIMEOUT_MS || 15000);
            mongod = await withTimeout(MongoMemoryServer.create(), memTimeoutMs, 'MongoMemoryServer.create');
            mongoUri = mongod.getUri();
            console.log('MongoDB Memory Server started at:', mongoUri);
        } catch (err) {
            console.error('Failed to start MongoDB Memory Server, falling back to default URI:', err);
        }
    }

    server.listen(process.env.PORT || myArgs.port || 8081, async function() {
        console.log(process.memoryUsage().heapUsed/1024/1024,'Mb memory used');
        console.log('Listening on '+server.address().port);

        let mongodbAuth = {
            useNewUrlParser: true,
            useUnifiedTopology: true
        };
        if (process.env.MONGODB_AUTH) {
            console.log('Create auth object with user, pass, client');
            mongodbAuth = {
                user: process.env.MONGODB_USERNAME || 'root',
                pass: process.env.MONGODB_PASSWORD || 'password',
                useMongoClient: true,
                useNewUrlParser: true,
                useUnifiedTopology: true
            };
        }

        const mongooseOptions = {
            ...mongodbAuth,
            serverSelectionTimeoutMS: Number(process.env.MONGO_SERVER_SELECTION_TIMEOUT_MS || 10000),
            connectTimeoutMS: Number(process.env.MONGO_CONNECT_TIMEOUT_MS || 10000),
            socketTimeoutMS: Number(process.env.MONGO_SOCKET_TIMEOUT_MS || 20000)
        };
        try {
            await mongoose.connect(mongoUri, mongooseOptions);
            server.db = mongoose.connection;
            console.log('Connection to db established');
            GameServer.readMap();
        } catch (err) {
            console.error('MongoDB connect failed:', err.message);
            if (isDevMode) {
                console.log('DEV mode: continue without DB, loading map directly');
                if (!GameServer.initialized) GameServer.readMap();
            } else {
                process.exit(1);
            }
        }
        console.log(process.memoryUsage().heapUsed/1024/1024,'Mb memory used');
    });

    const gracefulShutdown = () => {
        console.log('Shutting down gracefully...');
        // Force exit if graceful shutdown takes too long (e.g. active websocket connections)
        setTimeout(() => {
            console.error('Could not close all connections in time, forcefully shutting down');
            process.exit(1);
        }, 5000);

        if (server) {
            server.close(async () => {
                console.log('HTTP server closed');
                try {
                    if (mongoose.connection) {
                        await mongoose.connection.close();
                        console.log('MongoDB connection closed');
                    }
                } catch (e) {
                    console.log('MongoDB connection close error (ignored):', e.message);
                }
                if (mongod) {
                    try {
                        await mongod.stop();
                        console.log('MongoDB Memory Server stopped');
                    } catch (err) {
                        console.log('MongoDB Memory Server stop error (ignored):', err.message);
                    }
                }
                process.exit(0);
            });
        }
    };

    process.once('SIGUSR2', gracefulShutdown);
    process.on('SIGINT', gracefulShutdown);
    process.on('SIGTERM', gracefulShutdown);
};

startServer();


server.resetStamp = 1519130567967; // ignore returning players with stamps older than this and treat them as new

process.on('uncaughtException', function(err) {
    GameServer.sendSlackNotification(err.toString(),'warning');
    console.error('Caught exception: ' + err);
    console.trace(err);
});

const usersData = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'users.json'), 'utf-8'));
const knowledgeData = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'assets', 'data', 'knowledge.json'), 'utf-8'));
const usersPath = path.join(__dirname, '..', 'users.json');
const saveUsersData = function () {
    fs.writeFileSync(usersPath, JSON.stringify(usersData, null, 2), 'utf-8');
};
GameServer.usersData = usersData;
GameServer.knowledgeData = knowledgeData;

app.get('/admin/users', (req, res) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.json({ success: true, users: usersData.users });
});

app.post('/admin/users', (req, res) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    const { username, password, role } = req.body;
    if (!username || !password || !role) return res.status(400).json({ success: false, error: 'Missing fields' });
    if (usersData.users.find(u => u.username === username)) return res.status(400).json({ success: false, error: 'User exists' });
    
    usersData.users.push({ username, password, role, nickname: '', renameCount: 0 });
    saveUsersData();
    res.json({ success: true, users: usersData.users });
});

app.delete('/admin/users/:username', (req, res) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    const { username } = req.params;
    const index = usersData.users.findIndex(u => u.username === username);
    if (index > -1) {
        usersData.users.splice(index, 1);
        saveUsersData();
        res.json({ success: true, users: usersData.users });
    } else {
        res.status(404).json({ success: false, error: 'User not found' });
    }
});

io.on('connection',function(socket){
    socket.emit('ack');

    socket.on('login', function(data) {
        const { username, password } = data;
        const user = usersData.users.find(u => u.username === username && u.password === password);

        if (user) {
            // 单账号单在线：后登录者挤掉前登录者
            var previousSocket = null;
            var connected = io.sockets.connected || {};
            Object.keys(connected).forEach(function(sid){
                var s = connected[sid];
                if(!s || s.id === socket.id || !s.userData) return;
                if(s.userData.username === user.username && s.authenticated){
                    previousSocket = s;
                }
            });
            if(previousSocket){
                try {
                    var prevPlayer = GameServer.getPlayer(previousSocket.id);
                    if(prevPlayer){
                        GameServer.handleDisconnect(previousSocket.id);
                    }
                    previousSocket.emit('force-logout', { reason: '你的账号已在其他位置登录' });
                    previousSocket.disconnect(true);
                } catch (e) {
                    console.warn('Failed to force previous session logout:', e);
                }
            }

            if (typeof user.nickname !== 'string') user.nickname = '';
            if (!Number.isInteger(user.renameCount)) user.renameCount = 0;
            socket.authenticated = true;
            socket.userData = user;
            socket.emit('login-success', {
                username: user.username,
                role: user.role,
                nickname: user.nickname || '',
                renameCount: user.renameCount || 0
            });
            console.log(`User ${username} logged in as ${user.role}`);
        } else {
            socket.emit('login-error', '用户名或密码错误');
        }
    });

    socket.on('boot-params',function(data){
        if(!socket.authenticated) return socket.emit('login-required');
        GameServer.getBootParams(socket,data);
    });

    socket.on('init-world',function(data){ // Sent by client.requestData()
        if(!socket.authenticated) return socket.emit('login-required');
        if(!GameServer.initialized){
            socket.emit('wait');
            return;
        }
        console.log('['+socket.id+'] Initialized');
        if(!data.stamp || data.stamp < server.resetStamp) data.new = true; // TODO Remove eventually

        // Inject role and characterName from userData
        if (socket.userData) {
            data.role = socket.userData.role;
            if (!data.characterName && !data.tutorial) {
                data.characterName = socket.userData.nickname || socket.userData.username;
            }
        }

        console.log(data);
        // data.new = true;
        // data.characterName = 'Joe';
        if(data.new){ // new players OR tutorial
            GameServer.addNewPlayer(socket,data);
        }else{
            GameServer.loadPlayer(socket,data);
        }

        var callbacksMap = {
            'ability': GameServer.purchaseAbility,
            'battleAction': GameServer.handleBattleAction,
            'buildingClick': GameServer.handleBuildingClick,
            'build': GameServer.handleBuild,
            'belt': GameServer.handleBelt,
            'chat': GameServer.handleChat,
            'craft': GameServer.handleCraft,
            'exit': GameServer.handleExit,
            'gold': GameServer.handleGold,
            'menu': GameServer.logMenu,
            'mic': GameServer.logMisc,
            'NPCClick': GameServer.handleNPCClick,
            'prices': GameServer.setBuildingPrice,
            'path': GameServer.handlePath,
            'respawn': GameServer.handleRespawn,
            'screenshot': GameServer.handleScreenshot,
            'shop': GameServer.handleShop,
            'homework-submitted': GameServer.handleHomeworkSubmitted,
            'rename-character': function(payload, socketID){
                var player = GameServer.getPlayer(socketID);
                if(!player || !socket.userData) {
                    socket.emit('rename-result', {success:false, msg:'未找到玩家信息'});
                    return;
                }
                var newName = String((payload || {}).name || '').trim().substring(0,20);
                if(!newName){
                    socket.emit('rename-result', {success:false, msg:'昵称不能为空'});
                    return;
                }
                var renameCount = Number.isInteger(socket.userData.renameCount) ? socket.userData.renameCount : 0;
                if(renameCount >= 2){
                    socket.emit('rename-result', {success:false, msg:'昵称最多只能修改两次'});
                    return;
                }
                socket.userData.renameCount = renameCount + 1;
                socket.userData.nickname = newName;
                saveUsersData();

                player.setProperty('name', newName);
                player.setOwnProperty('name', newName);
                player.save();
                socket.emit('rename-result', {
                    success: true,
                    nickname: newName,
                    renameCount: socket.userData.renameCount,
                    msg: '昵称修改成功，剩余可修改次数：' + (2 - socket.userData.renameCount)
                });
            },
            'logout': function(payload, socketID){
                var player = GameServer.getPlayer(socketID);
                if(player){
                    player.save();
                }
                socket.emit('logout-ok');
                socket.disconnect(true);
            },
            'tutorial-end': GameServer.handleTutorialEnd,
            'tutorial-start': GameServer.handleTutorialStart,
            'tutorial-step': GameServer.handleTutorialStep,
            'unequip': GameServer.handleUnequip,
            'use': GameServer.handleUse,
        };

        var handler = socket.onevent;
        socket.onevent = function(pkt){
            var event = pkt.data[0];
            var data = pkt.data[1];
            console.log(event,data);
            if(callbacksMap.hasOwnProperty(event)) callbacksMap[event](data,socket.id);
            handler.call(this,pkt); // just in case
        };

        /*socket.pings = [];

       socket.on('ponq',function(sentStamp){
           // Compute a running estimate of the latency of a client each time an interaction takes place between client and server
           // The running estimate is the median of the last 20 sampled values
           var ss = server.getShortStamp();
           var delta = (ss - sentStamp)/2;
           if(delta < 0) delta = 0;
           socket.pings.push(delta); // socket.pings is the list of the 20 last latencies
           if(socket.pings.length > 20) socket.pings.shift(); // keep the size down to 20
           socket.latency = server.quickMedian(socket.pings.slice(0)); // quickMedian used the quickselect algorithm to compute the median of a list of values
       });*/
    }); // end of on init-world

    socket.on('region-data',function(){
        socket.emit('region-data',GameServer.listRegions());
    });

    socket.on('camps-data',function(){
        socket.emit('camps-data',GameServer.listCamps());
    });

    socket.on('disconnect',function(){
        GameServer.handleDisconnect(socket.id);
    });
});

server.sendInitializationPacket = function(socket,packet){
    console.log('[DEBUG] server.sendInitializationPacket: sending init packet to', socket.id);
    packet = server.addStamp(packet);
    //if(server.enableBinary) packet = Encoder.encode(packet,CoDec.initializationSchema);
    socket.emit('init',packet);
};

server.sendUpdate = function(socketID,pkg){
    // console.warn('sending update',pkg);
    var socket = server.getSocket(socketID);
    if(!socket) console.warn('No socket found');
    pkg = server.addStamp(pkg);
    if(socket) pkg.latency = Math.floor(socket.latency);
    //if(server.enableBinary) pkg = Encoder.encode(pkg,CoDec.finalUpdateSchema);
    if(pkg) io.in(socketID).emit('update',pkg);
};

server.addStamp = function(pkg){
    pkg.stamp = server.getShortStamp();
    return pkg;
};

server.getShortStamp = function(){
    return parseInt(Date.now().toString().substr(-9));
};

server.getSocket = function(id){
    return io.sockets.connected[id]; // won't work if the socket is subscribed to a namespace, because the namsepace will be part of the id
};

server.getNbConnected =function(){
    return Object.keys(GameServer.players).length;
};

server.quickMedian = function(arr){ // Compute the median of an array using the quickselect algorithm
    var  l = arr.length;
    var n = (l%2 == 0 ? (l/2)-1 : (l-1)/2);
    quickselect(arr,n);
    return arr[n];
};

server.sendID = function(socket,playerID){
    socket.emit('pid',playerID);
};

server.sendError = function(socket){
    socket.emit('serv-error'); // "error" only is a reserved socket.io event name
};

