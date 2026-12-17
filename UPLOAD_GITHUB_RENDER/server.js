const http = require("http");
const https = require("https");
const crypto = require("crypto");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawn, spawnSync } = require("child_process");

const PORT = process.env.PORT || 8090;
const ROOT = __dirname;
const ROOMS_DB_FILE = path.join(os.tmpdir(), "tgj_rooms_db_v5.json");
const LIVE_URL_FILE = path.join(ROOT, "..", "LINK_ONLINE_HIEN_TAI.txt");

// Prevent any unexpected socket/network error from crashing the server process
process.on("uncaughtException", (err) => {
    console.error("[UNCAUGHT EXCEPTION - KEPT ALIVE]", err && err.message ? err.message : err);
});
process.on("unhandledRejection", (reason) => {
    console.error("[UNHANDLED REJECTION - KEPT ALIVE]", reason);
});

let currentPublicUrl = "";
let tunnelProc = null;
let tunnelFailCount = 0;

function recordPublicUrl(url) {
    if (!url || url === currentPublicUrl) return;
    currentPublicUrl = url;
    tunnelFailCount = 0;
    console.log(`[CLOUDFLARE ONLINE TUNNEL READY] ${currentPublicUrl}`);
    try {
        const content = [
            "================================================================",
            "  THE GOLDEN JOURNEY (HANH TRINH VANG SON) - LINK CHOI ONLINE",
            "================================================================",
            "",
            `Link Online gửi cho bạn bè: ${currentPublicUrl}`,
            `Link trên máy chủ của bạn : http://localhost:${PORT}`,
            `Cập nhật lúc              : ${new Date().toLocaleString("vi-VN")}`,
            ""
        ].join("\r\n");
        fs.writeFileSync(LIVE_URL_FILE, content, "utf-8");
    } catch (e) {}
}

function startSelfHealingPublicTunnel() {
    // If deployed on Cloud (Render, Railway, Fly.io), no local tunnel needed
    if (process.env.RENDER_EXTERNAL_URL) {
        recordPublicUrl(process.env.RENDER_EXTERNAL_URL);
        return;
    }

    if (tunnelProc) {
        try { tunnelProc.kill(); } catch (e) {}
        tunnelProc = null;
    }

    const localCf = path.join(ROOT, "cloudflared.exe");
    const parentCf = path.join(ROOT, "..", "cloudflared.exe");
    const cloudflaredPath = fs.existsSync(localCf) ? localCf : parentCf;
    const useCloudflared = fs.existsSync(cloudflaredPath);

    try {
        if (useCloudflared) {
            tunnelProc = spawn(cloudflaredPath, [
                "tunnel",
                "--url", `http://localhost:${PORT}`,
                "--no-autoupdate",
                "--protocol", "http2"
            ], { windowsHide: true });

            const parseCfOutput = (chunk) => {
                const text = String(chunk || "");
                const matches = text.match(/https:\/\/[a-z0-9-]+\.trycloudflare\.com/gi);
                if (matches && matches.length > 0) {
                    recordPublicUrl(matches[matches.length - 1]);
                }
            };

            tunnelProc.stdout.on("data", parseCfOutput);
            tunnelProc.stderr.on("data", parseCfOutput);

            tunnelProc.on("close", (code) => {
                console.log(`[ONLINE TUNNEL] cloudflared exited (${code}), reconnecting in 2s...`);
                tunnelProc = null;
                setTimeout(startSelfHealingPublicTunnel, 2000);
            });

            tunnelProc.on("error", (err) => {
                console.error("[ONLINE TUNNEL ERROR]", err.message);
            });
        } else {
            const args = [
                "-o", "StrictHostKeyChecking=no",
                "-o", "ServerAliveInterval=20",
                "-o", "ServerAliveCountMax=3",
                "-o", "ExitOnForwardFailure=yes",
                "-R", `80:localhost:${PORT}`,
                "nokey@localhost.run"
            ];
            tunnelProc = spawn("ssh", args, { windowsHide: true });

            const parseSshOutput = (chunk) => {
                const text = String(chunk || "");
                const matches = text.match(/https:\/\/[a-z0-9-]+\.lhr\.life/gi);
                if (matches && matches.length > 0) {
                    recordPublicUrl(matches[matches.length - 1]);
                }
            };

            tunnelProc.stdout.on("data", parseSshOutput);
            tunnelProc.stderr.on("data", parseSshOutput);

            tunnelProc.on("close", (code) => {
                console.log(`[ONLINE TUNNEL] SSH exited (${code}), reconnecting in 2s...`);
                tunnelProc = null;
                setTimeout(startSelfHealingPublicTunnel, 2000);
            });
        }
    } catch (e) {
        console.error("Failed to spawn public tunnel:", e.message);
    }
}

// Keep-alive ping every 35s to keep the tunnel warm (without killing active cloudflared subdomain)
setInterval(() => {
    if (!currentPublicUrl || process.env.RENDER_EXTERNAL_URL) return;
    try {
        const req = https.get(`${currentPublicUrl}/api/room/list`, { timeout: 8000 }, (res) => {
            res.resume();
        });
        req.on("error", () => {});
        req.on("timeout", () => {
            req.destroy();
        });
    } catch (e) {}
}, 35000);

const MIME_TYPES = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "application/javascript; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".webmanifest": "application/manifest+json; charset=utf-8",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".png": "image/png",
    ".svg": "image/svg+xml",
    ".mp3": "audio/mpeg"
};

const rooms = new Map();
const roomChatStreams = new Map(); // roomCode -> Set<http.ServerResponse>
const chatRateLimitMap = new Map(); // clientId -> lastSentTimestampMs
const MAX_CHAT_HISTORY = 60;
const MAX_CHAT_LEN = 250;
const CHAT_RATE_LIMIT_MS = 250;
const CHAT_MAX_CONSECUTIVE = 4;
const CHAT_SPAM_COOLDOWN_MS = 10000;

function formatChatHHMM(d = new Date()) {
    const hh = String(d.getHours()).padStart(2, "0");
    const mm = String(d.getMinutes()).padStart(2, "0");
    return `${hh}:${mm}`;
}

function broadcastRoomChatEvent(code, eventName, payload) {
    const subs = roomChatStreams.get(code);
    if (!subs || subs.size === 0) return;
    const frame = `event: ${eventName}\ndata: ${JSON.stringify(payload)}\n\n`;
    subs.forEach((clientRes) => {
        try {
            if (!clientRes.writableEnded) {
                clientRes.write(frame);
            } else {
                subs.delete(clientRes);
            }
        } catch (e) {
            subs.delete(clientRes);
        }
    });
}

function cleanupRoomChatStreams(code) {
    const subs = roomChatStreams.get(code);
    if (!subs) return;
    subs.forEach((clientRes) => {
        try {
            if (!clientRes.writableEnded) clientRes.end();
        } catch (e) {}
    });
    roomChatStreams.delete(code);
}

function appendRoomChatMessage(room, msgObj) {
    if (!room) return null;
    if (!Array.isArray(room.chatHistory)) room.chatHistory = [];
    room.chatHistory.push(msgObj);
    if (room.chatHistory.length > MAX_CHAT_HISTORY) {
        room.chatHistory = room.chatHistory.slice(-MAX_CHAT_HISTORY);
    }
    room.chatVersion = (room.chatVersion || 0) + 1;
    broadcastRoomChatEvent(room.code, "room_chat_message", msgObj);
    return msgObj;
}

function pushSystemChatMessage(room, text) {
    if (!room || !text) return null;
    const now = new Date();
    return appendRoomChatMessage(room, {
        id: `sys_${now.getTime()}_${Math.random().toString(36).slice(2, 6)}`,
        roomCode: room.code,
        senderId: "system",
        senderName: "Hệ thống",
        senderColor: "#9CC4D4",
        isHost: false,
        isSystem: true,
        message: String(text).trim().slice(0, MAX_CHAT_LEN),
        timeStr: formatChatHHMM(now),
        timestamp: now.getTime()
    });
}

const MAX_PLAYERS = 5;

function enforceRoomSeatLimit(room) {
    if (!room || !Array.isArray(room.seats)) return false;
    let changed = false;
    while (room.seats.length > MAX_PLAYERS) {
        let dropIdx = -1;
        for (let i = room.seats.length - 1; i >= 0; i--) {
            if (!room.seats[i] || room.seats[i].type === "empty") { dropIdx = i; break; }
        }
        if (dropIdx === -1) {
            for (let i = room.seats.length - 1; i >= 0; i--) {
                if (room.seats[i] && room.seats[i].type === "ai") { dropIdx = i; break; }
            }
        }
        if (dropIdx === -1) dropIdx = room.seats.length - 1;
        room.seats.splice(dropIdx, 1);
        changed = true;
    }
    if (changed) {
        room.seats.forEach((seat, idx) => {
            if (seat) seat.seatIndex = idx;
        });
    }
    return changed;
}

function loadRoomsFromDisk() {
    try {
        if (fs.existsSync(ROOMS_DB_FILE)) {
            const raw = fs.readFileSync(ROOMS_DB_FILE, "utf-8");
            const arr = JSON.parse(raw);
            if (Array.isArray(arr)) {
                const now = Date.now();
                arr.forEach(r => {
                    if (r && r.code && (now - (r.updatedAt || 0) < 12 * 3600 * 1000)) {
                        enforceRoomSeatLimit(r);
                        rooms.set(r.code, r);
                    }
                });
            }
        }
    } catch (e) {
        console.error("Failed to load rooms_db.json:", e.message);
    }
}

let saveTimer = null;
function saveRoomsToDisk() {
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(async () => {
        try {
            const arr = Array.from(rooms.values());
            await fs.promises.writeFile(ROOMS_DB_FILE, JSON.stringify(arr), "utf-8");
        } catch (e) {
            console.error("Failed to save rooms_db.json:", e.message);
        }
    }, 600);
}

loadRoomsFromDisk();

function generateRoomCode() {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let code = "";
    for (let i = 0; i < 6; i++) {
        code += chars[Math.floor(Math.random() * chars.length)];
    }
    return rooms.has(code) ? generateRoomCode() : code;
}

function normalizeCode(raw) {
    return String(raw || "").replace(/[^A-Za-z0-9]/g, "").toUpperCase();
}

const DEFAULT_ARCHETYPES = [
    { name: "Hải Đội Hồng Hà", vesselTitle: "Tàu Bạch Đằng", color: "#ff2424" },
    { name: "Hải Đội Sông Đà", vesselTitle: "Tàu Sông Đà", color: "#00e676" },
    { name: "Hải Đội Trường Sơn", vesselTitle: "Tàu Hương Giang", color: "#00b0ff" },
    { name: "Hải Đội Biển Đông – Đại Ngàn", vesselTitle: "Tàu Đại Ngàn – Biển Đông", color: "#ffea00" },
    { name: "Hải Đội Cửu Long", vesselTitle: "Tàu Cửu Long", color: "#e040fb" }
];

function parseBody(req) {
    return new Promise((resolve) => {
        let body = "";
        req.on("data", chunk => { body += chunk; });
        req.on("end", () => {
            try { resolve(JSON.parse(body || "{}")); }
            catch { resolve({}); }
        });
    });
}

function sanitizeRoom(room) {
    if (!room) return null;
    enforceRoomSeatLimit(room);
    const { password, ...safeRoom } = room;
    return {
        ...safeRoom,
        maxPlayers: MAX_PLAYERS,
        isPrivate: Boolean(room.isPrivate)
    };
}

function sendJSON(res, status, payload) {
    const out = { ...payload, publicUrl: currentPublicUrl };
    if (out.room) {
        out.room = sanitizeRoom(out.room);
    }
    res.writeHead(status, {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store, no-cache, must-revalidate",
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type"
    });
    res.end(JSON.stringify(out));
}

function finalizeRoomTurnOrder(room) {
    if (!room || !room.gameState || !room.gameState.players || !room.openingQuiz || !room.openingQuiz.quiz) return;
    if (room.openingQuiz.completed) return;

    const answers = room.openingAnswers || {};
    const quiz = room.openingQuiz.quiz;
    const correctIdx = quiz.correct;

    // Ensure every player has an answer entry
    room.gameState.players.forEach(p => {
        const key = p.clientId || `seat_${p.seatIndex}`;
        if (!answers[key]) {
            const fallbackChoice = p.isAI
                ? (Math.random() < 0.7 ? correctIdx : (correctIdx + 1) % 4)
                : 0;
            const fallbackTime = p.isAI
                ? Math.floor(3500 + Math.random() * 5200)
                : 19000;
            answers[key] = {
                clientId: key,
                playerName: p.name,
                chosenIdx: fallbackChoice,
                correct: fallbackChoice === correctIdx,
                elapsedMs: fallbackTime
            };
        }
    });

    // Sort players:
    // 1. Correct answers come BEFORE wrong answers
    // 2. Faster response time (smaller elapsedMs) comes FIRST!
    const playersWithStats = room.gameState.players.map(p => {
        const key = p.clientId || `seat_${p.seatIndex}`;
        const ans = answers[key];
        return {
            player: p,
            chosenIdx: ans.chosenIdx,
            correct: Boolean(ans.correct),
            elapsedMs: Number(ans.elapsedMs) || 15000
        };
    });

    playersWithStats.sort((a, b) => {
        if (Boolean(a.player.isAI) !== Boolean(b.player.isAI)) {
            return a.player.isAI ? 1 : -1;
        }
        if (a.correct !== b.correct) {
            return a.correct ? -1 : 1;
        }
        return a.elapsedMs - b.elapsedMs;
    });

    const rankings = [];
    const sortedPlayers = playersWithStats.map((item, newTurnIdx) => {
        const p = item.player;
        if (!p.shipKey) {
            p.shipKey = p.clientId ? `client_${p.clientId}` : `seat_${p.seatIndex ?? newTurnIdx}`;
        }
        p.id = newTurnIdx;
        p.turnRank = newTurnIdx + 1;
        rankings.push({
            rank: newTurnIdx + 1,
            name: p.name,
            vesselTitle: p.vesselTitle,
            color: p.color,
            isAI: p.isAI,
            clientId: p.clientId,
            shipKey: p.shipKey,
            chosenIdx: item.chosenIdx,
            correct: item.correct,
            elapsedMs: item.elapsedMs
        });
        return p;
    });

    room.gameState.players = sortedPlayers;
    room.gameState.activePlayerIdx = 0;
    room.openingQuiz.rankings = rankings;
    room.openingQuiz.completed = true;
}

// ============================================================================
// BOT TAKEOVER & SEAMLESS RECONNECT ENGINE (VÁ 2 — ZERO-STALL PVP!)
// - Tracks per-client `lastSeen` timestamp on status, sync, and market-tx
// - On `/api/room/leave` during "playing" OR > 40s inactivity:
//   + Keeps ship in match, flips player to `isAI = true` with " [Bot]" suffix
//   + Preserves position, cargo, HP, points, originalClientId & originalName
//   + Auto-transfers Host role to earliest remaining real human player
// - On reconnect (F5 or re-entering code with same clientId / name):
//   + Flips `isAI = false`, strips " [Bot]", hands control right back!
// ============================================================================
const DISCONNECT_TAKEOVER_MS = 40 * 1000;

function touchClientActivity(room, clientId) {
    if (!room || !clientId || String(clientId).startsWith("bot_")) return;
    if (!room.clientLastSeen) room.clientLastSeen = {};
    room.clientLastSeen[clientId] = Date.now();
}

function initAllHumanLastSeen(room) {
    if (!room) return;
    const now = Date.now();
    if (!room.clientLastSeen) room.clientLastSeen = {};
    (room.seats || []).forEach(s => {
        if (s.type === "human" && s.clientId && !String(s.clientId).startsWith("bot_")) {
            room.clientLastSeen[s.clientId] = now;
        }
    });
    room.matchStartedAt = now;
}

function pushTakeoverEvent(room, type, text) {
    if (!room) return;
    if (!Array.isArray(room.takeoverEvents)) room.takeoverEvents = [];
    room.takeoverEvents.push({
        id: `${type}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        type,
        text,
        ts: Date.now()
    });
    if (room.takeoverEvents.length > 20) {
        room.takeoverEvents = room.takeoverEvents.slice(-20);
    }
}

function transferHostToEarliestHuman(room) {
    if (!room || !Array.isArray(room.seats)) return null;
    const remainingHumans = room.seats
        .filter(s => s.type === "human" && !s.botTakenOver && s.clientId)
        .sort((a, b) => (a.joinedAt || 0) - (b.joinedAt || 0));
    if (remainingHumans.length === 0) return null;

    room.seats.forEach(s => { s.isHost = false; });
    const newHost = remainingHumans[0];
    newHost.isHost = true;
    newHost.occupiedBy = `${newHost.name} (Chủ Phòng)`;
    room.hostClientId = newHost.clientId;
    room.hostName = newHost.name;
    return newHost;
}

function takeoverPlayerByBot(room, seat, reasonLabel = "mất kết nối") {
    if (!room || !seat || room.status !== "playing") return false;
    if (seat.botTakenOver) return false;

    const oldClientId = seat.originalClientId || seat.clientId;
    const origName = (seat.originalName || seat.name || `Thuyền Trưởng #${seat.seatIndex + 1}`).replace(/\s*\[Bot\]$/i, "");
    const botDisplayName = `${origName} [Bot]`;
    const wasHost = Boolean(seat.isHost);

    seat.originalClientId = oldClientId;
    seat.originalName = origName;
    seat.botTakenOver = true;
    seat.type = "ai";
    seat.name = botDisplayName;
    seat.occupiedBy = `${origName} [Bot]`;
    seat.isHost = false;

    if (room.gameState && Array.isArray(room.gameState.players)) {
        const gp = room.gameState.players.find(
            p => (oldClientId && (p.clientId === oldClientId || p.originalClientId === oldClientId)) || p.seatIndex === seat.seatIndex
        );
        if (gp) {
            gp.originalClientId = gp.originalClientId || oldClientId || gp.clientId;
            gp.originalName = gp.originalName || origName;
            gp.isAI = true;
            gp.botTakenOver = true;
            gp.name = botDisplayName;
        }
    }

    if (wasHost || !room.seats.some(s => s.type === "human" && !s.botTakenOver && s.isHost)) {
        transferHostToEarliestHuman(room);
    }

    pushTakeoverEvent(room, "takeover", `🤖 Tàu Máy (Bot) đã tiếp quản tàu của [${origName}] (${reasonLabel}) — giữ nguyên vị trí, kho hàng & điểm số!`);
    room.version++;
    room.updatedAt = Date.now();
    return true;
}

function restorePlayerFromBot(room, seat, newClientId) {
    if (!room || !seat) return false;
    const wasTakenOver = Boolean(seat.botTakenOver);
    const oldClientId = seat.originalClientId || seat.clientId;
    const origName = (seat.originalName || seat.name || `Thuyền Trưởng #${seat.seatIndex + 1}`).replace(/\s*\[Bot\]$/i, "");

    seat.type = "human";
    seat.botTakenOver = false;
    seat.clientId = newClientId;
    seat.originalClientId = newClientId;
    seat.name = origName;
    seat.originalName = origName;

    const hasActiveHost = room.seats.some(s => s.type === "human" && !s.botTakenOver && s.isHost && s.seatIndex !== seat.seatIndex);
    if (!hasActiveHost) {
        seat.isHost = true;
        room.hostClientId = newClientId;
        room.hostName = origName;
    }
    seat.occupiedBy = seat.isHost ? `${origName} (Chủ Phòng)` : `${origName} (Người chơi)`;

    if (room.gameState && Array.isArray(room.gameState.players)) {
        const gp = room.gameState.players.find(
            p => (oldClientId && (p.clientId === oldClientId || p.originalClientId === oldClientId)) || p.seatIndex === seat.seatIndex
        );
        if (gp) {
            gp.isAI = false;
            gp.botTakenOver = false;
            gp.clientId = newClientId;
            gp.originalClientId = newClientId;
            gp.name = origName;
            gp.originalName = origName;
        }
    }

    touchClientActivity(room, newClientId);
    if (wasTakenOver) {
        pushTakeoverEvent(room, "handover", `👤 Thuyền trưởng [${origName}] đã kết nối lại — Tàu Máy (Bot) đã bàn giao lại quyền điều khiển tàu!`);
    }
    room.version++;
    room.updatedAt = Date.now();
    return true;
}

function enforceTakenOverBotFlagsOnGameState(room) {
    if (!room || room.status !== "playing" || !room.gameState || !Array.isArray(room.gameState.players)) return;
    (room.seats || []).forEach(seat => {
        if (!seat.botTakenOver) return;
        const gp = room.gameState.players.find(
            p => (seat.originalClientId && (p.clientId === seat.originalClientId || p.originalClientId === seat.originalClientId)) || p.seatIndex === seat.seatIndex
        );
        if (gp) {
            const origName = (seat.originalName || gp.originalName || gp.name || "").replace(/\s*\[Bot\]$/i, "");
            gp.originalClientId = gp.originalClientId || seat.originalClientId;
            gp.originalName = gp.originalName || origName;
            gp.isAI = true;
            gp.botTakenOver = true;
            gp.name = `${origName} [Bot]`;
        }
    });
}

function checkDisconnectedPlayersInRoom(room) {
    if (!room || room.status !== "playing" || !Array.isArray(room.seats)) return false;
    const now = Date.now();
    let changed = false;
    room.seats.forEach(seat => {
        if (seat.type !== "human" || seat.botTakenOver || !seat.clientId) return;
        const last = (room.clientLastSeen && room.clientLastSeen[seat.clientId]) || room.matchStartedAt || seat.joinedAt || now;
        if (now - last > DISCONNECT_TAKEOVER_MS) {
            if (takeoverPlayerByBot(room, seat, "mất tín hiệu quá 40 giây")) {
                changed = true;
            }
        }
    });
    if (changed) saveRoomsToDisk();
    return changed;
}

// Background sweep every 5 seconds to catch disconnects promptly even if other clients are slow to poll
setInterval(() => {
    rooms.forEach(room => {
        if (room && room.status === "playing") {
            checkDisconnectedPlayersInRoom(room);
        }
    });
}, 5000);

function sanitizeProfileBanner(raw) {
    if (typeof raw !== "string") return null;
    const val = raw.trim();
    if (!val || val.length > 45000) return null;
    if (val.startsWith("preset_") || val.startsWith("data:image/")) {
        return val;
    }
    return null;
}

// ============================================================================
// MICROSOFT EDGE NEURAL TTS — KHÓA 100% GIỌNG NAM vi-VN-NamMinhNeural + DISK CACHE
// ============================================================================
let MsEdgeTTS = null;
let OUTPUT_FORMAT = null;
try {
    ({ MsEdgeTTS, OUTPUT_FORMAT } = require("msedge-tts"));
} catch (e) {}

const TTS_LRU_MAX = 300;
const TTS_DISK_MAX_FILES = 500;
const TTS_TUTORIAL_DIR = path.join(ROOT, "assets", "voice", "tutorial");
const TTS_DISK_DIR = path.join(ROOT, "assets", "tts_cache");
const EDGE_LIVE_MAX_CONCURRENT = 1; // Khóa cứng đúng 1 kết nối WebSocket tại 1 thời điểm chống Microsoft chặn
const EDGE_COOLDOWN_MS = 250;       // Nghỉ 250ms giữa 2 lần gọi liên tiếp
const ttsLruCache = new Map();
const inFlightTtsMap = new Map();   // Gộp request trùng cùng cacheKey
let edgeLiveActiveCount = 0;
let lastEdgeFinishAt = 0;
const liveQueue = [];

try {
    fs.mkdirSync(TTS_DISK_DIR, { recursive: true });
    fs.mkdirSync(TTS_TUTORIAL_DIR, { recursive: true });
} catch (e) {}

function withEdgeLiveSlot(taskFn, abortState = null) {
    return new Promise((resolve, reject) => {
        const entry = {
            abortState,
            run: async () => {
                if (abortState && abortState.aborted) {
                    return reject(new Error("Client aborted while queued"));
                }
                edgeLiveActiveCount++;
                try {
                    const sinceLast = Date.now() - lastEdgeFinishAt;
                    if (lastEdgeFinishAt > 0 && sinceLast < EDGE_COOLDOWN_MS) {
                        await new Promise(r => setTimeout(r, EDGE_COOLDOWN_MS - sinceLast));
                    }
                    if (abortState && abortState.aborted) {
                        throw new Error("Client aborted during cooldown");
                    }
                    const res = await taskFn();
                    resolve(res);
                } catch (err) {
                    reject(err);
                } finally {
                    lastEdgeFinishAt = Date.now();
                    edgeLiveActiveCount--;
                    while (liveQueue.length > 0) {
                        const next = liveQueue.shift();
                        if (next.abortState && next.abortState.aborted) {
                            next.reject(new Error("Client aborted while queued"));
                            continue;
                        }
                        next.run();
                        return;
                    }
                }
            },
            reject
        };
        if (edgeLiveActiveCount < EDGE_LIVE_MAX_CONCURRENT) {
            entry.run();
        } else {
            liveQueue.push(entry);
        }
    });
}

function getTtsFromCache(key) {
    if (!ttsLruCache.has(key)) return null;
    const entry = ttsLruCache.get(key);
    ttsLruCache.delete(key);
    ttsLruCache.set(key, entry);
    return entry;
}

function setTtsCache(key, entry) {
    if (ttsLruCache.has(key)) ttsLruCache.delete(key);
    ttsLruCache.set(key, entry);
    if (ttsLruCache.size > TTS_LRU_MAX) {
        const oldestKey = ttsLruCache.keys().next().value;
        if (oldestKey !== undefined) ttsLruCache.delete(oldestKey);
    }
}

function sanitizePlainTextForEdge(str) {
    let clean = String(str || "")
        .replace(/&/g, " và ")
        .replace(/\//g, ", ");
    try {
        clean = clean.replace(/[^\p{L}\p{N}\s,.!?:;()\-]/gu, " ");
    } catch (e) {
        clean = clean.replace(/[<>"'`\r\n\t]/g, " ");
    }
    return clean
        .replace(/\(\s*\)/g, " ")
        .replace(/\s*,\s*,+/g, ", ")
        .replace(/\s*\.\s*\.+/g, ". ")
        .replace(/\s+/g, " ")
        .trim();
}

function hasSpeakableAlnum(str) {
    try { return /[\p{L}\p{N}]/u.test(str); } catch (e) { return /[A-Za-z0-9\u00C0-\u1EF9]/.test(str); }
}

function getTtsHash(tone, text) {
    return crypto.createHash("md5").update(`namminh_v6:${tone}:${text}`).digest("hex");
}

function getTtsTutorialPath(tone, text) {
    return path.join(TTS_TUTORIAL_DIR, `${getTtsHash(tone, text)}.mp3`);
}

function makeTtsFuzzyKey(str) {
    let s = String(str || "")
        .replace(/<[^>]+>/g, " ")
        .toLowerCase();
    try {
        s = s.replace(/[^\p{L}\p{N}\s]/gu, " ");
    } catch (e) {
        s = s.replace(/[^a-z0-9\s\u00C0-\u1EF9]/gi, " ");
    }
    s = s.replace(/\s+/g, " ").trim();
    s = s.replace(/^(?:việc cần làm|nhiệm vụ|thực hành)\s+/i, "").trim();
    return s;
}

const TTS_MANIFEST_PATH = path.join(TTS_TUTORIAL_DIR, "manifest.json");
const TTS_PACK_PATH = path.join(__dirname, "assets", "voice", "tutorial_pack.bin");
let ttsTutorialManifest = null;
let ttsTutorialManifestMtime = 0;
let ttsTutorialPack = null;
let ttsTutorialPackMtime = 0;

function getTutorialVoiceManifest() {
    try {
        if (!fs.existsSync(TTS_MANIFEST_PATH)) return null;
        const st = fs.statSync(TTS_MANIFEST_PATH);
        if (!ttsTutorialManifest || st.mtimeMs !== ttsTutorialManifestMtime) {
            ttsTutorialManifest = JSON.parse(fs.readFileSync(TTS_MANIFEST_PATH, "utf8"));
            ttsTutorialManifestMtime = st.mtimeMs;
        }
        return ttsTutorialManifest;
    } catch (e) {
        return ttsTutorialManifest;
    }
}

function getTutorialVoicePack() {
    try {
        if (!fs.existsSync(TTS_PACK_PATH)) return null;
        const st = fs.statSync(TTS_PACK_PATH);
        if (!ttsTutorialPack || st.mtimeMs !== ttsTutorialPackMtime) {
            const raw = fs.readFileSync(TTS_PACK_PATH);
            if (raw.length > 16 && raw.subarray(0, 8).toString("ascii") === "TGJVPACK") {
                const metaLen = raw.readUInt32BE(8);
                if (12 + metaLen <= raw.length) {
                    const meta = JSON.parse(raw.subarray(12, 12 + metaLen).toString("utf8"));
                    ttsTutorialPack = { raw, meta, payloadStart: 12 + metaLen };
                    ttsTutorialPackMtime = st.mtimeMs;
                }
            }
        }
        return ttsTutorialPack;
    } catch (e) {
        return ttsTutorialPack;
    }
}
getTutorialVoiceManifest();
getTutorialVoicePack();

function extractFromTutorialPack(pack, fileName) {
    if (!pack || !fileName || !pack.meta || !pack.meta.files) return null;
    const entry = pack.meta.files[fileName];
    if (!Array.isArray(entry) || entry.length < 2) return null;
    const [offset, length] = entry;
    const start = pack.payloadStart + offset;
    const end = start + length;
    if (length <= 500 || start < pack.payloadStart || end > pack.raw.length) return null;
    return pack.raw.subarray(start, end);
}

function resolveStaticTutorialMp3(tone, safeText) {
    const hashFile = `${getTtsHash(tone, safeText)}.mp3`;
    const fz = makeTtsFuzzyKey(safeText);

    // 1. Ưu tiên đọc từ 1 file gói duy nhất assets/voice/tutorial_pack.bin (0ms RAM slice, gọn nhẹ cho GitHub/Render)
    const pack = getTutorialVoicePack();
    if (pack && pack.meta) {
        const directBuf = extractFromTutorialPack(pack, hashFile);
        if (directBuf) return { buffer: directBuf, hitType: "PACK-HIT" };

        const exactFile = pack.meta.exact && pack.meta.exact[safeText];
        const exactBuf = extractFromTutorialPack(pack, exactFile);
        if (exactBuf) return { buffer: exactBuf, hitType: "PACK-MANIFEST-HIT" };

        const fuzzyFile = fz && pack.meta.fuzzy && pack.meta.fuzzy[fz];
        const fuzzyBuf = extractFromTutorialPack(pack, fuzzyFile);
        if (fuzzyBuf) return { buffer: fuzzyBuf, hitType: "PACK-FUZZY-HIT" };
    }

    // 2. Fallback: thư mục rời assets/voice/tutorial/*.mp3 + manifest.json (nếu chạy dev chưa đóng gói)
    const directPath = getTtsTutorialPath(tone, safeText);
    if (fs.existsSync(directPath)) {
        const buf = fs.readFileSync(directPath);
        if (buf && buf.length > 500) return { buffer: buf, hitType: "STATIC-HIT" };
    }
    const manifest = getTutorialVoiceManifest();
    if (manifest) {
        const exactFile = manifest.exact && manifest.exact[safeText];
        if (exactFile) {
            const p = path.join(TTS_TUTORIAL_DIR, exactFile);
            if (fs.existsSync(p)) {
                const buf = fs.readFileSync(p);
                if (buf && buf.length > 500) return { buffer: buf, hitType: "STATIC-MANIFEST-HIT" };
            }
        }
        const fuzzyFile = fz && manifest.fuzzy && manifest.fuzzy[fz];
        if (fuzzyFile) {
            const p = path.join(TTS_TUTORIAL_DIR, fuzzyFile);
            if (fs.existsSync(p)) {
                const buf = fs.readFileSync(p);
                if (buf && buf.length > 500) return { buffer: buf, hitType: "STATIC-FUZZY-HIT" };
            }
        }
    }
    return null;
}

function getTtsDiskPath(tone, text) {
    return path.join(TTS_DISK_DIR, `${getTtsHash(tone, text)}.mp3`);
}

function pruneTtsDiskCacheIfNeeded() {
    try {
        const files = fs.readdirSync(TTS_DISK_DIR).filter(f => f.endsWith(".mp3"));
        if (files.length <= TTS_DISK_MAX_FILES) return;
        const withMtime = files.map(f => {
            const full = path.join(TTS_DISK_DIR, f);
            try { return { full, mtime: fs.statSync(full).mtimeMs }; } catch (e) { return { full, mtime: 0 }; }
        }).sort((a, b) => a.mtime - b.mtime);
        const toDelete = withMtime.length - TTS_DISK_MAX_FILES;
        for (let i = 0; i < toDelete; i++) {
            try { fs.unlinkSync(withMtime[i].full); } catch (e) {}
        }
    } catch (e) {}
}

function executeEdgeNamMinhRaw(safeText, ssmlOptions, timeoutMs = 4000, abortState = null) {
    return new Promise((resolve, reject) => {
        if (abortState && abortState.aborted) {
            return reject(new Error("Client aborted"));
        }
        const tts = new MsEdgeTTS();
        let settled = false;
        const closeTtsSafe = () => {
            try { if (typeof tts.close === "function") tts.close(); } catch (e) {}
        };
        const doneResolve = (buf) => {
            if (settled) return;
            settled = true;
            clearTimeout(timer);
            closeTtsSafe();
            resolve({ buffer: buf, engine: "edge-neural-namminh" });
        };
        const doneReject = (err) => {
            if (settled) return;
            settled = true;
            clearTimeout(timer);
            closeTtsSafe();
            reject(err);
        };

        const timer = setTimeout(() => {
            doneReject(new Error(`msedge-tts timeout (${timeoutMs}ms)`));
        }, timeoutMs);

        (async () => {
            try {
                await tts.setMetadata("vi-VN-NamMinhNeural", OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
                if (settled) return;
                const result = ssmlOptions ? tts.toStream(safeText, ssmlOptions) : tts.toStream(safeText);
                const stream = (result && result.audioStream) ? result.audioStream : result;
                const chunks = [];
                const finishStream = () => {
                    if (settled) return;
                    const buf = Buffer.concat(chunks);
                    if (buf && buf.length > 256) {
                        doneResolve(buf);
                    } else {
                        doneReject(new Error("msedge-tts empty buffer"));
                    }
                };
                stream.on("data", chunk => {
                    if (Buffer.isBuffer(chunk)) chunks.push(chunk);
                    else if (chunk) chunks.push(Buffer.from(chunk));
                });
                stream.on("end", finishStream);
                stream.on("close", finishStream);
                stream.on("error", (err) => doneReject(err));
            } catch (err) {
                doneReject(err);
            }
        })();
    });
}

let cachedPythonEdgeCmd = undefined; // undefined = chưa dò, null = không có Python edge_tts

function detectPythonEdgeTts() {
    if (cachedPythonEdgeCmd !== undefined) return cachedPythonEdgeCmd;
    const candidates = [
        "py",
        "python",
        "C:\\Users\\huy09\\AppData\\Local\\Programs\\Python\\Python313\\python.exe",
        "python3"
    ];
    for (const cmd of candidates) {
        try {
            const res = spawnSync(cmd, ["-m", "edge_tts", "--version"], {
                windowsHide: true,
                timeout: 3500,
                env: { ...process.env, PYTHONUTF8: "1" }
            });
            if (res && res.status === 0) {
                cachedPythonEdgeCmd = cmd;
                console.log(`[TTS] Python edge_tts detected: ${cmd}`);
                return cmd;
            }
        } catch (e) {}
    }
    cachedPythonEdgeCmd = null;
    return null;
}

function executePythonEdgeNamMinh(pythonCmd, safeText, ssmlOptions, timeoutMs = 12000, abortState = null) {
    return new Promise((resolve, reject) => {
        if (abortState && abortState.aborted) {
            return reject(new Error("Client aborted"));
        }
        const tmpFile = path.join(os.tmpdir(), `tgj_tts_${Date.now()}_${Math.random().toString(36).slice(2, 8)}.mp3`);
        const args = [
            "-m", "edge_tts",
            "--voice", "vi-VN-NamMinhNeural",
            `--rate=${ssmlOptions.rate}`,
            `--pitch=${ssmlOptions.pitch}`,
            "--text", safeText,
            "--write-media", tmpFile
        ];
        const proc = spawn(pythonCmd, args, {
            windowsHide: true,
            env: { ...process.env, PYTHONUTF8: "1" }
        });
        let stderr = "";
        let settled = false;
        const cleanupTmp = () => { try { if (fs.existsSync(tmpFile)) fs.unlinkSync(tmpFile); } catch (e) {} };
        const doneOk = (buf) => {
            if (settled) return;
            settled = true;
            clearTimeout(timer);
            cleanupTmp();
            resolve({ buffer: buf, engine: "edge-neural-namminh" });
        };
        const doneErr = (err) => {
            if (settled) return;
            settled = true;
            clearTimeout(timer);
            cleanupTmp();
            reject(err);
        };
        const timer = setTimeout(() => {
            try { proc.kill("SIGKILL"); } catch (e) {}
            doneErr(new Error(`python edge_tts timeout (${timeoutMs}ms)`));
        }, timeoutMs);

        proc.stderr.on("data", c => { stderr += String(c || ""); });
        proc.on("error", doneErr);
        proc.on("close", (code) => {
            if (settled) return;
            if (abortState && abortState.aborted) return doneErr(new Error("Client aborted"));
            if (code !== 0) return doneErr(new Error(`python edge_tts exit ${code}: ${stderr.trim().slice(0, 120)}`));
            try {
                if (fs.existsSync(tmpFile)) {
                    const buf = fs.readFileSync(tmpFile);
                    if (buf && buf.length > 500) return doneOk(buf);
                }
                return doneErr(new Error("python edge_tts empty MP3"));
            } catch (e) {
                return doneErr(e);
            }
        });
    });
}

async function synthesizeEdgeNamMinh(safeText, tone, abortState = null) {
    if (!safeText) {
        throw new Error("Empty text after sanitize");
    }
    const ssmlMap = {
        becat_cute: { pitch: "+18Hz", rate: "+6%" },
        becat: { pitch: "+10Hz", rate: "+4%" },
        standard: { pitch: "+0Hz", rate: "+0%" }
    };
    const ssmlOptions = ssmlMap[tone] || ssmlMap.becat_cute;

    // Ưu tiên Python edge_tts (ổn định 100%, chống timeout); nếu không có (như trên Render Node-only) lùi về msedge-tts 1 luồng
    const pyCmd = detectPythonEdgeTts();
    if (pyCmd) {
        try {
            const res = await withEdgeLiveSlot(
                () => executePythonEdgeNamMinh(pyCmd, safeText, ssmlOptions, 12000, abortState),
                abortState
            );
            console.log(`[TTS OK] python edge_tts namminh (${tone})`);
            return res;
        } catch (pyErr) {
            if (abortState && abortState.aborted) throw pyErr;
            console.error("[TTS Python FAIL]", pyErr && pyErr.message ? pyErr.message : pyErr);
        }
    }

    if (!MsEdgeTTS || !OUTPUT_FORMAT) {
        throw new Error("No NamMinh TTS backend available (python edge_tts / msedge-tts)");
    }
    const runAttempt = (opts, ms) => withEdgeLiveSlot(() => executeEdgeNamMinhRaw(safeText, opts, ms, abortState), abortState);

    try {
        const res = await runAttempt(ssmlOptions, 6000);
        console.log(`[TTS OK] namminh (${tone})`);
        return res;
    } catch (optErr) {
        if (abortState && abortState.aborted) throw optErr;
        console.error("[TTS Edge FAIL]", optErr && optErr.message ? optErr.message : optErr);
        const res = await runAttempt(null, 5000);
        console.log(`[TTS OK] namminh (${tone} - plain)`);
        return res;
    }
}

http.createServer(async (req, res) => {
    if (req.method === "OPTIONS") {
        return sendJSON(res, 200, { ok: true });
    }

    const parsedUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    const urlPath = decodeURIComponent(parsedUrl.pathname);

    // 0. OFFLINE TUTORIAL MP3 TTS (100% TĨNH TỪ assets/voice/tutorial/ -> RAM/DISK CACHE -> 204 NO CONTENT)
    if (urlPath === "/api/tts" && req.method === "GET") {
        const rawText = String(parsedUrl.searchParams.get("text") || "").trim();
        if (!rawText) {
            return sendJSON(res, 400, { ok: false, error: "Thiếu nội dung text cần đọc!" });
        }
        const safeText = sanitizePlainTextForEdge(rawText.slice(0, 500));
        if (!safeText || !hasSpeakableAlnum(safeText)) {
            res.writeHead(204, { "Access-Control-Allow-Origin": "*" });
            return res.end();
        }
        const rawTone = String(parsedUrl.searchParams.get("tone") || "becat_cute");
        const tone = (rawTone === "becat" || rawTone === "standard" || rawTone === "becat_cute") ? rawTone : "becat_cute";
        const cacheKey = `namminh_v6:${tone}:${safeText}`;

        // 1) ƯU TIÊN 1 — Kho MP3 tĩnh Tutorial (gói 1 file tutorial_pack.bin hoặc thư mục rời) -> 0ms offline 100%
        try {
            const staticHit = resolveStaticTutorialMp3(tone, safeText);
            if (staticHit && staticHit.buffer && staticHit.buffer.length > 500) {
                res.writeHead(200, {
                    "Content-Type": "audio/mpeg",
                    "Content-Length": staticHit.buffer.length,
                    "X-TTS-Engine": "local-tutorial-mp3",
                    "X-TTS-Cache": staticHit.hitType,
                    "Cache-Control": "public, max-age=86400",
                    "Access-Control-Allow-Origin": "*",
                    "Access-Control-Expose-Headers": "X-TTS-Engine, X-TTS-Cache"
                });
                return res.end(staticHit.buffer);
            }
        } catch (e) {}

        // 2) ƯU TIÊN 2 — RAM LRU Cache & Disk Cache (assets/tts_cache/{md5}.mp3)
        const cached = getTtsFromCache(cacheKey);
        if (cached && cached.engine === "edge-neural-namminh") {
            res.writeHead(200, {
                "Content-Type": "audio/mpeg",
                "Content-Length": cached.buffer.length,
                "X-TTS-Engine": cached.engine,
                "X-TTS-Cache": "RAM-HIT",
                "Cache-Control": "public, max-age=86400",
                "Access-Control-Allow-Origin": "*",
                "Access-Control-Expose-Headers": "X-TTS-Engine, X-TTS-Cache"
            });
            return res.end(cached.buffer);
        }

        const diskPath = getTtsDiskPath(tone, safeText);
        try {
            if (fs.existsSync(diskPath)) {
                const diskBuf = fs.readFileSync(diskPath);
                if (diskBuf && diskBuf.length > 500) {
                    const diskEntry = { buffer: diskBuf, engine: "edge-neural-namminh" };
                    setTtsCache(cacheKey, diskEntry);
                    res.writeHead(200, {
                        "Content-Type": "audio/mpeg",
                        "Content-Length": diskBuf.length,
                        "X-TTS-Engine": "edge-neural-namminh",
                        "X-TTS-Cache": "DISK-HIT",
                        "Cache-Control": "public, max-age=86400",
                        "Access-Control-Allow-Origin": "*",
                        "Access-Control-Expose-Headers": "X-TTS-Engine, X-TTS-Cache"
                    });
                    return res.end(diskBuf);
                }
            }
        } catch (e) {}

        // 3) KHÓA 100% OFFLINE — Tuyệt đối không gọi mạng ngoài (Edge/Google) gây timeout hoặc treo Render
        console.log(`[TTS MISS] ${safeText}`);
        res.writeHead(204, {
            "X-TTS-Engine": "offline-only",
            "X-TTS-Cache": "MISS-OFFLINE",
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Expose-Headers": "X-TTS-Engine, X-TTS-Cache"
        });
        return res.end();
    }

    // 1. CREATE ROOM (Supports roomName, Public/Private & Password, Random Ship Assignment)
    if (urlPath === "/api/room/create" && req.method === "POST") {
        const body = await parseBody(req);
        const code = generateRoomCode();
        const clientId = body.clientId || ("client_" + Date.now() + "_" + Math.random().toString(36).slice(2, 7));
        const hostName = (body.hostName || body.playerName || "Thuyền Trưởng").trim();
        const hostBanner = sanitizeProfileBanner(body.profileBanner);
        const isRookieMode = Boolean(body.isRookieMode);
        const roomName = (body.roomName || `Phòng của ${hostName}`).trim();
        const isPrivate = Boolean(body.isPrivate);
        const password = isPrivate ? String(body.password || "").trim() : "";

        if (isPrivate && !password) {
            return sendJSON(res, 400, { ok: false, error: "Vui lòng nhập mật khẩu cho phòng Riêng tư (Private)!" });
        }

        const now = Date.now();
        const seats = DEFAULT_ARCHETYPES.slice(0, MAX_PLAYERS).map((arch, idx) => ({
            seatIndex: idx,
            name: idx === 0 ? hostName : "Đang chờ người chơi...",
            vesselTitle: "🎲 Thuyền Ngẫu Nhiên Khi Vào Trận",
            color: "#38bdf8",
            type: idx === 0 ? "human" : "empty",
            clientId: idx === 0 ? clientId : null,
            occupiedBy: idx === 0 ? `${hostName} (Chủ Phòng)` : null,
            isHost: idx === 0,
            profileBanner: idx === 0 ? hostBanner : null,
            joinedAt: idx === 0 ? now : null
        }));

        const room = {
            code,
            roomName,
            isPrivate,
            isRookieMode,
            password,
            hostClientId: clientId,
            hostName,
            status: "waiting", // 'waiting' | 'turn_order_quiz' | 'playing'
            seats,
            version: 1,
            openingQuiz: null,
            openingAnswers: {},
            gameState: null,
            clientLastSeen: { [clientId]: now },
            takeoverEvents: [],
            chatHistory: [],
            chatVersion: 0,
            updatedAt: now
        };
        pushSystemChatMessage(room, `⛵ ${hostName} đã tạo phòng.`);
        rooms.set(code, room);
        saveRoomsToDisk();
        return sendJSON(res, 200, { ok: true, room, assignedSeat: 0, clientId });
    }

    // 2. JOIN ROOM BY 6-CHAR CODE (With Private Password Check)
    if (urlPath === "/api/room/join" && req.method === "POST") {
        const body = await parseBody(req);
        const code = normalizeCode(body.code);
        const clientId = body.clientId || ("client_" + Date.now() + "_" + Math.random().toString(36).slice(2, 7));
        const playerName = (body.playerName || "Thuyền Trưởng").trim();
        const playerBanner = sanitizeProfileBanner(body.profileBanner);
        const inputPassword = String(body.password || "").trim();

        const room = rooms.get(code);
        if (!room) {
            return sendJSON(res, 404, {
                ok: false,
                roomClosed: true,
                error: `Không tìm thấy phòng [${code || "TRỐNG"}] (hoặc phòng đã đóng)!`
            });
        }

        const existingSeat = room.seats.find(s =>
            (s.clientId && s.clientId === clientId) ||
            (s.originalClientId && s.originalClientId === clientId)
        );
        if (existingSeat) {
            if (existingSeat.botTakenOver) {
                restorePlayerFromBot(room, existingSeat, clientId);
                saveRoomsToDisk();
                return sendJSON(res, 200, { ok: true, room, assignedSeat: existingSeat.seatIndex, clientId, reconnected: true, restoredFromBot: true });
            }
            if (playerName) {
                existingSeat.name = playerName;
                existingSeat.originalName = playerName;
                existingSeat.occupiedBy = existingSeat.isHost ? `${playerName} (Chủ Phòng)` : `${playerName} (Người chơi)`;
                if (existingSeat.isHost) room.hostName = playerName;
            }
            if (playerBanner !== null) {
                existingSeat.profileBanner = playerBanner;
            }
            touchClientActivity(room, clientId);
            room.version++;
            room.updatedAt = Date.now();
            saveRoomsToDisk();
            return sendJSON(res, 200, { ok: true, room, assignedSeat: existingSeat.seatIndex, clientId });
        }

        if (room.status !== "waiting") {
            // Allow returning player (F5 or re-entering code with same name/clientId) to seamlessly reclaim their ship from Bot!
            const normName = playerName.toLowerCase();
            const seatByName = room.seats.find(s => {
                const origN = String(s.originalName || s.name || "").replace(/\s*\[Bot\]$/i, "").toLowerCase();
                return (s.type === "human" || s.botTakenOver) && origN && normName && origN === normName;
            }) || room.seats.find(s => s.botTakenOver) || room.seats.find(s => s.type === "human" && !s.isHost);

            if (seatByName) {
                const wasBot = Boolean(seatByName.botTakenOver);
                restorePlayerFromBot(room, seatByName, clientId);
                saveRoomsToDisk();
                return sendJSON(res, 200, { ok: true, room, assignedSeat: seatByName.seatIndex, clientId, reconnected: true, restoredFromBot: wasBot });
            }

            return sendJSON(res, 400, {
                ok: false,
                error: `Phòng [${code}] đã bắt đầu trận đấu rồi!`
            });
        }

        // Enforce password if room is Private
        if (room.isPrivate && room.password) {
            if (!inputPassword) {
                return sendJSON(res, 200, {
                    ok: false,
                    requirePassword: true,
                    code: room.code,
                    roomName: room.roomName,
                    error: `Phòng "${room.roomName}" là phòng Riêng tư (Private). Vui lòng nhập mật khẩu!`
                });
            }
            if (inputPassword !== room.password) {
                return sendJSON(res, 200, {
                    ok: false,
                    requirePassword: true,
                    wrongPassword: true,
                    code: room.code,
                    roomName: room.roomName,
                    error: "Mật khẩu không chính xác! Vui lòng kiểm tra lại."
                });
            }
        }

        enforceRoomSeatLimit(room);
        const activeCount = room.seats.filter(s => s.type === "human" || s.type === "ai").length;
        const targetSeat = room.seats.find(s => s.type === "empty");
        if (activeCount >= MAX_PLAYERS || !targetSeat) {
            return sendJSON(res, 400, {
                ok: false,
                error: "Phòng đã đủ 5 thuyền trưởng"
            });
        }

        targetSeat.type = "human";
        targetSeat.name = playerName || `Thuyền Trưởng #${targetSeat.seatIndex + 1}`;
        targetSeat.originalName = targetSeat.name;
        targetSeat.clientId = clientId;
        targetSeat.originalClientId = clientId;
        targetSeat.occupiedBy = `${targetSeat.name} (Người chơi)`;
        targetSeat.isHost = false;
        targetSeat.profileBanner = playerBanner;
        targetSeat.joinedAt = Date.now();
        touchClientActivity(room, clientId);
        pushSystemChatMessage(room, `⛵ ${targetSeat.name} đã tham gia phòng.`);

        room.version++;
        room.updatedAt = Date.now();
        saveRoomsToDisk();
        return sendJSON(res, 200, { ok: true, room, assignedSeat: targetSeat.seatIndex, clientId });
    }

    // 3. UPDATE SEAT (Add Bot or Clear Seat)
    if (urlPath === "/api/room/update-seat" && req.method === "POST") {
        const body = await parseBody(req);
        const code = normalizeCode(body.code);
        const room = rooms.get(code);
        if (!room) return sendJSON(res, 200, { ok: false, roomClosed: true, error: "Phòng đã đóng!" });

        enforceRoomSeatLimit(room);
        const seatIdx = Number(body.seatIndex);
        if (!Number.isInteger(seatIdx) || seatIdx < 0 || seatIdx >= MAX_PLAYERS) {
            return sendJSON(res, 400, { ok: false, error: "Vị trí không hợp lệ!" });
        }
        const seat = room.seats[seatIdx];
        if (!seat) return sendJSON(res, 400, { ok: false, error: "Vị trí không hợp lệ!" });

        const action = body.action;
        if (action === "add_bot") {
            const activeCount = room.seats.filter(s => s.type === "human" || s.type === "ai").length;
            if (activeCount >= MAX_PLAYERS || seat.type !== "empty") {
                return sendJSON(res, 400, { ok: false, error: "Phòng đã đủ 5 thuyền trưởng" });
            }
            const arch = DEFAULT_ARCHETYPES[seatIdx] || DEFAULT_ARCHETYPES[1];
            seat.type = "ai";
            seat.name = `${arch.name} (Tàu Máy)`;
            seat.vesselTitle = "🎲 Thuyền Ngẫu Nhiên Khi Vào Trận";
            seat.clientId = `bot_seat_${seatIdx}`;
            seat.occupiedBy = "Tàu Máy (Bot)";
            seat.isHost = false;
            seat.joinedAt = null;
        } else if (action === "clear_seat" && !seat.isHost) {
            seat.type = "empty";
            seat.name = "Đang chờ người chơi...";
            seat.vesselTitle = "🎲 Thuyền Ngẫu Nhiên Khi Vào Trận";
            seat.clientId = null;
            seat.occupiedBy = null;
            seat.isHost = false;
            seat.joinedAt = null;
        }

        room.version++;
        room.updatedAt = Date.now();
        saveRoomsToDisk();
        return sendJSON(res, 200, { ok: true, room });
    }

    // 4. LEAVE ROOM (During "playing": Bot takes over ship & auto-transfers Host; During "waiting": clears seat)
    if (urlPath === "/api/room/leave" && req.method === "POST") {
        const body = await parseBody(req);
        const code = normalizeCode(body.code);
        const clientId = body.clientId;
        const room = rooms.get(code);
        if (room) {
            const seat = room.seats.find(s => s.clientId === clientId || s.originalClientId === clientId);
            if (seat) {
                const leavingName = seat.originalName || seat.name || "Thuyền Trưởng";
                if (room.status === "playing" && room.gameState) {
                    // Do NOT delete the ship! Convert player to Bot Takeover & transfer Host to earliest remaining real player!
                    takeoverPlayerByBot(room, seat, "rời phòng ngang");
                    pushSystemChatMessage(room, `🤖 ${leavingName} đã rời trận — Tàu Máy tạm tiếp quản.`);
                    saveRoomsToDisk();
                    return sendJSON(res, 200, { ok: true, botTakenOver: true });
                }

                const wasHost = Boolean(seat.isHost);
                seat.type = "empty";
                seat.name = "Đang chờ người chơi...";
                seat.vesselTitle = "🎲 Thuyền Ngẫu Nhiên Khi Vào Trận";
                seat.clientId = null;
                seat.originalClientId = null;
                seat.originalName = null;
                seat.botTakenOver = false;
                seat.occupiedBy = null;
                seat.isHost = false;
                seat.joinedAt = null;

                // Check remaining human players in the room
                const remainingHumans = room.seats
                    .filter(s => s.type === "human" && s.clientId)
                    .sort((a, b) => (a.joinedAt || 0) - (b.joinedAt || 0));

                if (remainingHumans.length === 0) {
                    // All human players have left -> Automatically close/delete the room!
                    cleanupRoomChatStreams(code);
                    rooms.delete(code);
                    saveRoomsToDisk();
                    return sendJSON(res, 200, { ok: true, roomClosed: true });
                }

                pushSystemChatMessage(room, `👋 ${leavingName || "Thuyền Trưởng"} đã rời phòng.`);

                // If the host left, transfer Host role to the person who joined earliest after the host!
                if (wasHost || !room.seats.some(s => s.isHost)) {
                    transferHostToEarliestHuman(room);
                }

                room.version++;
                room.updatedAt = Date.now();
                saveRoomsToDisk();
            }
        }
        return sendJSON(res, 200, { ok: true });
    }

    // 4B. CLOSE ROOM (Host explicitly closes the entire room)
    if (urlPath === "/api/room/close" && req.method === "POST") {
        const body = await parseBody(req);
        const code = normalizeCode(body.code);
        const room = rooms.get(code);
        if (room) {
            cleanupRoomChatStreams(code);
            rooms.delete(code);
            saveRoomsToDisk();
        }
        return sendJSON(res, 200, { ok: true, roomClosed: true });
    }

    // 5. LIST ACTIVE WAITING ROOMS
    if (urlPath === "/api/room/list" && req.method === "GET") {
        const now = Date.now();
        const waitingRooms = [];
        rooms.forEach((r) => {
            const hasHuman = r.seats && r.seats.some(s => s.type === "human");
            if (!hasHuman) {
                rooms.delete(r.code);
                return;
            }
            if (now - (r.updatedAt || 0) < 2 * 3600 * 1000 && r.status === "waiting") {
                const activeCount = r.seats.filter(s => s.type === "human" || s.type === "ai").length;
                const emptyCount = r.seats.filter(s => s.type === "empty").length;
                const hostSeat = r.seats.find(s => s.isHost) || r.seats.find(s => s.type === "human");
                waitingRooms.push({
                    code: r.code,
                    roomName: r.roomName || `Phòng của ${r.hostName}`,
                    isPrivate: Boolean(r.isPrivate),
                    isRookieMode: Boolean(r.isRookieMode),
                    hostName: hostSeat ? hostSeat.name : r.hostName,
                    activeCount,
                    emptyCount,
                    updatedAt: r.updatedAt
                });
            }
        });
        waitingRooms.sort((a, b) => b.updatedAt - a.updatedAt);
        return sendJSON(res, 200, { ok: true, rooms: waitingRooms.slice(0, 12) });
    }

    // 6. START ROOM -> LAUNCHES PHASE 0: OPENING TURN-ORDER SPEED QUIZ FOR ALL PLAYERS!
    if (urlPath === "/api/room/start" && req.method === "POST") {
        const body = await parseBody(req);
        const code = normalizeCode(body.code);
        const room = rooms.get(code);
        if (!room) return sendJSON(res, 200, { ok: false, roomClosed: true, error: "Phòng đã đóng!" });

        enforceRoomSeatLimit(room);
        const activeSeats = room.seats.filter(s => s.type === "human" || s.type === "ai");
        if (activeSeats.length < 2) {
            return sendJSON(res, 400, {
                ok: false,
                error: "Cần tối thiểu 2 thuyền trưởng (người hoặc Tàu Máy) để bắt đầu ván đấu!"
            });
        }
        if (activeSeats.length > MAX_PLAYERS) {
            return sendJSON(res, 400, {
                ok: false,
                error: "Phòng chỉ cho phép tối đa 5 thuyền trưởng!"
            });
        }

        const quizObj = (body.openingQuiz && body.openingQuiz.quiz) ? body.openingQuiz.quiz : body.openingQuiz;

        if (body.skipOpeningQuiz || activeSeats.length === 1) {
            room.status = "playing";
            room.gameState = body.gameState || null;
            if (room.gameState) room.gameState.isRookieMode = Boolean(room.isRookieMode);
            room.openingQuiz = null;
            room.openingAnswers = {};
            initAllHumanLastSeen(room);
            pushSystemChatMessage(room, "🚀 Trận đấu bắt đầu!");
            room.version++;
            room.updatedAt = Date.now();
            saveRoomsToDisk();
            return sendJSON(res, 200, { ok: true, room });
        }

        room.status = "turn_order_quiz";
        room.gameState = body.gameState || null;
        if (room.gameState) room.gameState.isRookieMode = Boolean(room.isRookieMode);
        initAllHumanLastSeen(room);
        pushSystemChatMessage(room, "🚀 Trận đấu bắt đầu!");
        const nowMs = Date.now();
        room.openingQuiz = {
            quiz: quizObj,
            countdownEndsAt: nowMs + 10000,
            startedAt: nowMs + 10000,
            completed: false,
            rankings: []
        };
        room.openingAnswers = {};

        // Pre-populate simulated Bot AI response times so Bots also compete fairly in the turn-order race
        if (room.gameState && Array.isArray(room.gameState.players) && quizObj) {
            const correctIdx = quizObj.correct;
            room.gameState.players.forEach(p => {
                if (p.isAI) {
                    const key = p.clientId || `seat_${p.seatIndex}`;
                    const botIsCorrect = Math.random() < 0.72;
                    const botChoice = botIsCorrect ? correctIdx : ((correctIdx + 1 + Math.floor(Math.random() * 3)) % 4);
                    const botTimeMs = Math.floor(3400 + Math.random() * 5200);
                    room.openingAnswers[key] = {
                        clientId: key,
                        playerName: p.name,
                        chosenIdx: botChoice,
                        correct: botIsCorrect,
                        elapsedMs: botTimeMs
                    };
                }
            });
        }

        room.version++;
        room.updatedAt = Date.now();
        saveRoomsToDisk();
        return sendJSON(res, 200, { ok: true, room });
    }

    // 7. SUBMIT ANSWER TO OPENING TURN-ORDER SPEED QUIZ
    if (urlPath === "/api/room/opening-answer" && req.method === "POST") {
        const body = await parseBody(req);
        const code = normalizeCode(body.code);
        const room = rooms.get(code);
        if (!room) return sendJSON(res, 404, { ok: false, error: "Room not found" });

        const clientId = body.clientId || `seat_${body.seatIndex}`;
        const chosenIdx = Number(body.chosenIdx);
        const elapsedMs = Math.max(100, Number(body.elapsedMs) || 5000);
        const quizObj = room.openingQuiz ? room.openingQuiz.quiz : null;

        if (clientId && quizObj && !room.openingAnswers[clientId]) {
            const p = (room.gameState && room.gameState.players)
                ? room.gameState.players.find(pl => pl.clientId === clientId || pl.seatIndex === body.seatIndex)
                : null;
            const key = (p && p.clientId) ? p.clientId : clientId;
            room.openingAnswers[key] = {
                clientId: key,
                playerName: p ? p.name : "Thuyền Trưởng",
                chosenIdx,
                correct: chosenIdx === quizObj.correct,
                elapsedMs
            };

            // Build partial rankings so early finishers immediately see their speed entry
            const partialList = Object.values(room.openingAnswers).map((ans) => {
                const pl = (room.gameState && room.gameState.players)
                    ? room.gameState.players.find(x => x.clientId === ans.clientId)
                    : null;
                return {
                    name: ans.playerName,
                    color: pl ? pl.color : "#c59b27",
                    isAI: pl ? pl.isAI : false,
                    correct: ans.correct,
                    elapsedMs: ans.elapsedMs
                };
            });
            partialList.sort((a, b) => {
                if (a.correct !== b.correct) return a.correct ? -1 : 1;
                return a.elapsedMs - b.elapsedMs;
            });
            room.openingQuiz.rankings = partialList.map((item, i) => ({ ...item, rank: i + 1 }));
        }

        // Check if all human players have answered
        const humanPlayers = (room.gameState && room.gameState.players)
            ? room.gameState.players.filter(pl => !pl.isAI)
            : [];
        const allHumansAnswered = humanPlayers.every(pl => {
            const key = pl.clientId || `seat_${pl.seatIndex}`;
            return Boolean(room.openingAnswers[key]);
        });

        if (allHumansAnswered || body.forceFinalize) {
            finalizeRoomTurnOrder(room);
        }

        room.version++;
        room.updatedAt = Date.now();
        saveRoomsToDisk();
        return sendJSON(res, 200, { ok: true, room });
    }

    // 8. BEGIN ACTUAL BOARD PLAY AFTER TURN-ORDER QUIZ LEADERBOARD
    if (urlPath === "/api/room/begin-play" && req.method === "POST") {
        const body = await parseBody(req);
        const code = normalizeCode(body.code);
        const room = rooms.get(code);
        if (!room) return sendJSON(res, 404, { ok: false, error: "Room not found" });

        if (room.openingQuiz && !room.openingQuiz.completed) {
            finalizeRoomTurnOrder(room);
        }
        room.status = "playing";
        initAllHumanLastSeen(room);
        if (body.gameState) {
            room.gameState = body.gameState;
        }
        room.version++;
        room.updatedAt = Date.now();
        saveRoomsToDisk();
        return sendJSON(res, 200, { ok: true, room });
    }

    // 9. SYNC LIVE GAME STATE (Records lastSeen & preserves Bot Takeover flags!)
    if (urlPath === "/api/room/sync" && req.method === "POST") {
        const body = await parseBody(req);
        const code = normalizeCode(body.code);
        const room = rooms.get(code);
        if (!room) return sendJSON(res, 404, { ok: false, error: "Room not found" });

        if (body.clientId) touchClientActivity(room, body.clientId);
        if (body.gameState) {
            // Chặn tuyệt đối thao tác gameplay từ người chơi đã đắm (chế độ Khán giả)
            if (room.gameState && Array.isArray(room.gameState.players) && body.clientId) {
                const prevSender = room.gameState.players.find(p => p && p.clientId === body.clientId);
                if (prevSender && (prevSender.eliminated || prevSender.isEliminated)) {
                    const curActive = room.gameState.players[room.gameState.activePlayerIdx];
                    const isHostSyncingBot = Boolean(room.hostClientId === body.clientId && curActive && curActive.isAI);
                    if (!isHostSyncingBot) {
                        return sendJSON(res, 403, { ok: false, error: "Tàu đã đắm (chế độ Khán giả) — không thể thực hiện thao tác gameplay!" });
                    }
                    if (Array.isArray(body.gameState.players)) {
                        const incSender = body.gameState.players.find(p => p && p.clientId === body.clientId);
                        if (incSender) {
                            incSender.hp = 0;
                            incSender.eliminated = true;
                            incSender.isEliminated = true;
                        }
                    }
                }
            }
            room.gameState = body.gameState;
            enforceTakenOverBotFlagsOnGameState(room);
            checkDisconnectedPlayersInRoom(room);
            room.version++;
            room.updatedAt = Date.now();
            saveRoomsToDisk();
        }
        return sendJSON(res, 200, { ok: true, version: room.version });
    }

    // 9B. ANY-TURN P2P MARKET TRANSACTION (0 AP, WORKS ON ANY PLAYER'S TURN)
    if (urlPath === "/api/room/market-tx" && req.method === "POST") {
        const body = await parseBody(req);
        const code = normalizeCode(body.code);
        const room = rooms.get(code);
        if (!room || !room.gameState) return sendJSON(res, 404, { ok: false, error: "Room or gameState not found" });

        if (body.clientId) touchClientActivity(room, body.clientId);

        // Chặn tuyệt đối giao dịch Chợ P2P từ người chơi đã đắm (chế độ Khán giả)
        if (body.clientId && Array.isArray(room.gameState.players)) {
            const senderP = room.gameState.players.find(p => p && p.clientId === body.clientId);
            if (senderP && (senderP.eliminated || senderP.isEliminated)) {
                return sendJSON(res, 403, { ok: false, error: "Tàu đã đắm (chế độ Khán giả) — không thể giao dịch Chợ P2P!" });
            }
        }

        if (Array.isArray(body.marketListings)) {
            room.gameState.marketListings = body.marketListings;
        }
        if (Array.isArray(body.buyOrders)) {
            room.gameState.buyOrders = body.buyOrders;
        }
        if (Array.isArray(body.barterOrders)) {
            room.gameState.barterOrders = body.barterOrders;
        }
        if (Array.isArray(body.tradeBulletinNotices)) {
            room.gameState.tradeBulletinNotices = body.tradeBulletinNotices;
        }
        if (body.portResourceStock && typeof body.portResourceStock === "object") {
            room.gameState.portResourceStock = body.portResourceStock;
        }
        if (typeof body.portResResetRemainingSec === "number") {
            room.gameState.portResResetRemainingSec = body.portResResetRemainingSec;
        }
        if (body.matchStats && typeof body.matchStats === "object") {
            const curStats = room.gameState.matchStats || { portTrades: {}, portVisits: {}, totalP2P: 0, disasterDamage: 0, stormReefDamage: 0 };
            room.gameState.matchStats = {
                ...curStats,
                ...body.matchStats,
                totalP2P: Math.max(curStats.totalP2P || 0, body.matchStats.totalP2P || 0)
            };
        }
        const incomingPlayers = Array.isArray(body.updatedPlayers)
            ? body.updatedPlayers
            : (Array.isArray(body.players) ? body.players : null);
        if (incomingPlayers && Array.isArray(room.gameState.players)) {
            incomingPlayers.forEach(up => {
                const target = room.gameState.players.find(p =>
                    (up.shipKey && p.shipKey === up.shipKey) ||
                    (up.clientId && p.clientId === up.clientId) ||
                    p.id === up.id
                );
                if (target) {
                    if (typeof up.coins === "number") target.coins = Math.min(30, Math.max(0, up.coins));
                    if (typeof up.food === "number") target.food = up.food;
                    if (typeof up.wood === "number") target.wood = up.wood;
                    if (typeof up.iron === "number") target.iron = up.iron;
                    if (typeof up.maxCargo === "number") target.maxCargo = Math.max(target.maxCargo || 12, up.maxCargo);
                    if (up.charterRegionId !== undefined) target.charterRegionId = up.charterRegionId;
                    if (Array.isArray(up.specialties)) target.specialties = up.specialties;
                    // Sync P2P stats, Secret Quest progress & Prosperity Points so off-turn trades never lose progress!
                    if (typeof up.p2pTrades === "number") target.p2pTrades = Math.max(target.p2pTrades || 0, up.p2pTrades);
                    if (typeof up.p2pCount === "number") target.p2pCount = Math.max(target.p2pCount || 0, up.p2pCount);
                    if (typeof up.tradeCount === "number") target.tradeCount = Math.max(target.tradeCount || 0, up.tradeCount);
                    if (up.stats && typeof up.stats === "object") target.stats = { ...(target.stats || {}), ...up.stats };
                    if (Array.isArray(up.secretQuests)) target.secretQuests = up.secretQuests;
                    if (typeof up.secretPoints === "number") target.secretPoints = Math.max(target.secretPoints || 0, up.secretPoints);
                    if (typeof up.prosperityPoints === "number") target.prosperityPoints = Math.max(target.prosperityPoints || 0, up.prosperityPoints);
                    if (typeof up.publicPoints === "number") target.publicPoints = Math.max(target.publicPoints || 0, up.publicPoints);
                    if (typeof up.afkBotTakeover === "boolean") target.afkBotTakeover = up.afkBotTakeover;
                    if (typeof up.isAI === "boolean") target.isAI = up.isAI;
                }
            });
        }
        room.version++;
        room.updatedAt = Date.now();
        saveRoomsToDisk();
        return sendJSON(res, 200, { ok: true, version: room.version, gameState: room.gameState });
    }

    // 9D. REAL-TIME ROOM CHAT STREAM (SSE — room_chat_history & room_chat_message)
    if (urlPath === "/api/room/chat/stream" && req.method === "GET") {
        const code = normalizeCode(parsedUrl.searchParams.get("code"));
        const room = rooms.get(code);
        if (!room) {
            res.writeHead(404, { "Content-Type": "application/json; charset=utf-8" });
            res.end(JSON.stringify({ ok: false, roomClosed: true }));
            return;
        }
        res.writeHead(200, {
            "Content-Type": "text/event-stream; charset=utf-8",
            "Cache-Control": "no-cache, no-transform",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no"
        });
        if (!roomChatStreams.has(code)) {
            roomChatStreams.set(code, new Set());
        }
        const subs = roomChatStreams.get(code);
        subs.add(res);

        // Send initial room chat history (max 60 messages) immediately
        const history = Array.isArray(room.chatHistory) ? room.chatHistory.slice(-MAX_CHAT_HISTORY) : [];
        res.write(`event: room_chat_history\ndata: ${JSON.stringify(history)}\n\n`);

        const keepAlive = setInterval(() => {
            try {
                if (!res.writableEnded) res.write(": ping\n\n");
            } catch (e) {
                clearInterval(keepAlive);
            }
        }, 25000);

        req.on("close", () => {
            clearInterval(keepAlive);
            subs.delete(res);
            if (subs.size === 0) roomChatStreams.delete(code);
        });
        return;
    }

    // 9E. SEND ROOM CHAT MESSAGE (room_chat_send -> broadcast room_chat_message)
    if (urlPath === "/api/room/chat/send" && req.method === "POST") {
        const body = await parseBody(req);
        const code = normalizeCode(body.roomCode || body.code);
        const room = rooms.get(code);
        if (!room) {
            return sendJSON(res, 404, { ok: false, roomClosed: true, error: "Phòng không tồn tại hoặc đã đóng." });
        }
        const clientId = String(body.clientId || "anon").trim();
        const nowMs = Date.now();
        if (!room.chatSpamState) {
            room.chatSpamState = { lastSenderId: null, consecutiveCount: 0, lastMsgAt: 0, cooldownByClient: {} };
        }
        const spamState = room.chatSpamState;
        const cooldownUntil = (spamState.cooldownByClient && spamState.cooldownByClient[clientId]) || 0;
        if (cooldownUntil > nowMs) {
            const remainingSec = Math.max(1, Math.ceil((cooldownUntil - nowMs) / 1000));
            return sendJSON(res, 429, {
                ok: false,
                spamCooldown: true,
                remainingSec,
                cooldownUntil,
                error: `Bạn nhắn quá nhanh (tối đa ${CHAT_MAX_CONSECUTIVE} tin liên tiếp) — Vui lòng chờ ${remainingSec}s`
            });
        }

        const lastSent = chatRateLimitMap.get(clientId) || 0;
        if (nowMs - lastSent < CHAT_RATE_LIMIT_MS) {
            return sendJSON(res, 429, { ok: false, rateLimited: true, error: "Bạn đang nhắn quá nhanh, đợi chút nhé!" });
        }

        const cleanMsg = String(body.message || "").trim().slice(0, MAX_CHAT_LEN);
        if (!cleanMsg) {
            return sendJSON(res, 400, { ok: false, error: "Tin nhắn trống." });
        }

        // Anti-spam: reset consecutive counter if another player spoke OR player paused > 10s
        if (spamState.lastSenderId !== clientId || (nowMs - (spamState.lastMsgAt || 0)) > CHAT_SPAM_COOLDOWN_MS) {
            spamState.consecutiveCount = 0;
        }
        if (spamState.consecutiveCount >= CHAT_MAX_CONSECUTIVE) {
            const until = nowMs + CHAT_SPAM_COOLDOWN_MS;
            spamState.cooldownByClient[clientId] = until;
            spamState.consecutiveCount = 0;
            return sendJSON(res, 429, {
                ok: false,
                spamCooldown: true,
                remainingSec: Math.ceil(CHAT_SPAM_COOLDOWN_MS / 1000),
                cooldownUntil: until,
                error: `Bạn nhắn quá nhanh (tối đa ${CHAT_MAX_CONSECUTIVE} tin liên tiếp) — Vui lòng chờ 10s`
            });
        }

        spamState.lastSenderId = clientId;
        spamState.consecutiveCount += 1;
        spamState.lastMsgAt = nowMs;
        chatRateLimitMap.set(clientId, nowMs);
        touchClientActivity(room, clientId);

        const matchedSeat = (room.seats || []).find(s => s.clientId === clientId || s.originalClientId === clientId);
        const matchedPlayer = (room.gameState && Array.isArray(room.gameState.players))
            ? room.gameState.players.find(p => p.clientId === clientId || (matchedSeat && p.seatIndex === matchedSeat.seatIndex))
            : null;
        const senderName = (matchedPlayer && matchedPlayer.name)
            || (matchedSeat && matchedSeat.name)
            || String(body.senderName || "Thuyền Trưởng").trim().slice(0, 32);
        const senderColor = (matchedPlayer && matchedPlayer.color)
            || (matchedSeat && matchedSeat.color)
            || "#F2C96B";
        const isHost = Boolean((matchedSeat && matchedSeat.isHost) || (room.hostClientId && room.hostClientId === clientId));

        const msgObj = appendRoomChatMessage(room, {
            id: `msg_${nowMs}_${Math.random().toString(36).slice(2, 7)}`,
            roomCode: room.code,
            senderId: clientId,
            senderName,
            senderColor,
            isHost,
            isSystem: false,
            message: cleanMsg,
            timeStr: formatChatHHMM(new Date(nowMs)),
            timestamp: nowMs
        });

        room.updatedAt = nowMs;
        saveRoomsToDisk();
        return sendJSON(res, 200, { ok: true, message: msgObj });
    }

    // 9C. RETURN ROOM TO WAITING LOBBY AFTER VICTORY CELEBRATION (15S)
    if (urlPath === "/api/room/return-to-lobby" && req.method === "POST") {
        const body = await parseBody(req);
        const code = normalizeCode(body.code);
        const room = rooms.get(code);
        if (!room) return sendJSON(res, 200, { ok: false, roomClosed: true });

        room.status = "waiting";
        room.gameState = null;
        room.openingQuiz = null;
        room.openingAnswers = {};
        room.version++;
        room.updatedAt = Date.now();
        saveRoomsToDisk();
        return sendJSON(res, 200, { ok: true, room });
    }

    // 10. POLL ROOM STATUS (WITH LIGHTWEIGHT VERSION DELTA CHECK + HEARTBEAT & 40S DISCONNECT WATCHDOG)
    if (urlPath === "/api/room/status" && req.method === "GET") {
        const code = normalizeCode(parsedUrl.searchParams.get("code"));
        const clientVersion = Number(parsedUrl.searchParams.get("v") || 0);
        const clientId = parsedUrl.searchParams.get("clientId") || "";
        const room = rooms.get(code);
        if (!room) return sendJSON(res, 200, { ok: false, roomClosed: true, error: "Phòng đã đóng!" });
        if (clientId) touchClientActivity(room, clientId);
        if (room.status === "playing") {
            checkDisconnectedPlayersInRoom(room);
        }
        if (clientVersion > 0 && clientVersion === room.version) {
            return sendJSON(res, 200, { ok: true, unchanged: true, version: room.version });
        }
        return sendJSON(res, 200, { ok: true, room });
    }

    // STATIC FILES (Supports standard subfolders AND flat root upload on GitHub/Render)
    let staticPath = urlPath === "/" ? "/index.html" : urlPath;
    let filePath = path.join(ROOT, staticPath);

    if (!filePath.startsWith(ROOT)) {
        res.writeHead(403);
        return res.end("Forbidden");
    }

    if (!fs.existsSync(filePath)) {
        const baseName = path.basename(staticPath);
        const flatCandidate = path.join(ROOT, baseName);
        const monCandidate = path.join(ROOT, "monuments", baseName);
        const assetsMonCandidate = path.join(ROOT, "assets", "monuments", baseName);
        if (fs.existsSync(flatCandidate)) {
            filePath = flatCandidate;
        } else if (fs.existsSync(monCandidate)) {
            filePath = monCandidate;
        } else if (fs.existsSync(assetsMonCandidate)) {
            filePath = assetsMonCandidate;
        }
    }

    fs.readFile(filePath, (err, data) => {
        if (err) {
            res.writeHead(404);
            return res.end("Not found");
        }
        const ext = path.extname(filePath).toLowerCase();
        const isStaticMedia = ext === ".jpg" || ext === ".jpeg" || ext === ".png" || ext === ".svg" || ext === ".mp3";
        res.writeHead(200, {
            "Content-Type": MIME_TYPES[ext] || "application/octet-stream",
            "Cache-Control": isStaticMedia ? "public, max-age=3600" : "no-cache"
        });
        res.end(data);
    });
}).listen(PORT, () => {
    console.log(`The Golden Journey V3.3 Server running at http://localhost:${PORT}`);
    startSelfHealingPublicTunnel();
});
