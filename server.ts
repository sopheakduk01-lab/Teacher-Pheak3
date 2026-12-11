import express from "express";
import fs from "fs";
import path from "path";
import crypto from "crypto";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "35mb" }));

  // Block access to private server storage, secrets, and build/server source files
  app.use((req, res, next) => {
    const reqPath = (req.path || "").toLowerCase();
    if (
      reqPath === "/.app-data" ||
      reqPath.startsWith("/.app-data/") ||
      reqPath.startsWith("/.env") ||
      reqPath === "/server.ts" ||
      reqPath.startsWith("/scripts/")
    ) {
      return res.status(404).send("Not found");
    }
    if ((req.path === "/" || req.path === "/index.html") && req.query && req.query.room) {
      const qs = new URLSearchParams(req.query as Record<string, string>).toString();
      return res.redirect(302, "/science-tug-of-war.html?" + qs);
    }
    if (req.path.endsWith(".html") || req.path === "/") {
      res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
      res.setHeader("Pragma", "no-cache");
      res.setHeader("Expires", "0");
    }
    next();
  });

  app.use(express.static(path.join(process.cwd(), "public"), { etag: false, lastModified: false }));
  app.use("/src/assets/images", express.static(path.join(process.cwd(), "src/assets/images")));

  const customGamesFile = path.join(process.cwd(), "public", "custom-games.json");
  const readCustomGames = (): any[] => {
    try {
      if (fs.existsSync(customGamesFile)) {
        const raw = fs.readFileSync(customGamesFile, "utf8");
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {
      console.error("Failed to read custom-games.json:", e);
    }
    return [];
  };
  const writeCustomGames = (games: any[]) => {
    try {
      fs.writeFileSync(customGamesFile, JSON.stringify(games, null, 2), "utf8");
    } catch (e) {
      console.error("Failed to write custom-games.json:", e);
    }
  };

  const patchGameHtml = (rawHtml: string): string => {
    if (!rawHtml || typeof rawHtml !== "string") return rawHtml;
    let html = rawHtml;
    // Fix the Question 7+ procedural question bug in Math Battle Quest HTML if pasted directly
    if (html.includes("QUESTION_ROSTER") && html.includes("let curQ;")) {
      html = html.replace("let curQ;", "window.__activeQuestion = null; let curQ;");
      html = html.replace(
        "document.getElementById('question-number').innerText",
        "window.__activeQuestion = curQ; document.getElementById('question-number').innerText"
      );
      html = html.replace(
        /const curQ = currentQuestionIdx < QUESTION_ROSTER\.length \? QUESTION_ROSTER\[currentQuestionIdx\] : null;/g,
        "const curQ = window.__activeQuestion || (currentQuestionIdx < QUESTION_ROSTER.length ? QUESTION_ROSTER[currentQuestionIdx] : null);"
      );
      html = html.replace(
        /let curQ = currentQuestionIdx < QUESTION_ROSTER\.length \? QUESTION_ROSTER\[currentQuestionIdx\] : null;/g,
        "let curQ = window.__activeQuestion || (currentQuestionIdx < QUESTION_ROSTER.length ? QUESTION_ROSTER[currentQuestionIdx] : null);"
      );
    }
    return html;
  };

  app.get("/api/custom-games", (req, res) => {
    res.json({ games: readCustomGames() });
  });

  app.get("/api/custom-games/play/:id", (req, res) => {
    const id = req.params.id;
    if (id === "math_battle_quest_abyss") {
      return res.sendFile(path.join(process.cwd(), "public", "math-battle-quest.html"));
    }
    if (id === "zombie_lane_defense_game") {
      return res.sendFile(path.join(process.cwd(), "public", "zombie-lane-defense.html"));
    }
    if (id === "science_tug_of_war_game") {
      return res.sendFile(path.join(process.cwd(), "public", "science-tug-of-war.html"));
    }
    if (id === "sky_pilot_quiz_game") {
      return res.sendFile(path.join(process.cwd(), "public", "sky-pilot-quiz.html"));
    }
    const existing = readCustomGames();
    const found = existing.find((g: any) => g && g.id === id);
    if (!found || !found.embedCode) {
      return res.status(404).send("Game not found");
    }
    const rawCode = patchGameHtml(String(found.embedCode).trim());
    const fullDoc = /<!doctype|<html/i.test(rawCode)
      ? rawCode
      : `<!DOCTYPE html><html lang="km"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"><script src="https://cdn.tailwindcss.com"></script><link href="https://fonts.googleapis.com/css2?family=Battambang:wght@400;700&family=Kantumruy+Pro:wght@400;600;700&display=swap" rel="stylesheet"><style>body{margin:0;font-family:'Kantumruy Pro','Battambang',sans-serif;}</style></head><body>${rawCode}</body></html>`;
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.send(fullDoc);
  });

  app.post("/api/custom-games", (req, res) => {
    const game = req.body;
    if (!game || !game.title || !game.embedCode) {
      return res.status(400).json({ error: "Missing title or embedCode" });
    }
    game.embedCode = patchGameHtml(String(game.embedCode));
    const existing = readCustomGames();
    const filtered = existing.filter((g: any) => g.id !== game.id);
    const updated = [game, ...filtered];
    writeCustomGames(updated);
    res.json({ success: true, games: updated });
  });

  app.delete("/api/custom-games/:id", (req, res) => {
    const id = req.params.id;
    const existing = readCustomGames();
    const updated = existing.filter((g: any) => g.id !== id);
    writeCustomGames(updated);
    res.json({ success: true, games: updated });
  });

  // In-memory store for Slide Remote sessions across devices (PC, Smart TV, and Mobile Phone)
  const remoteSessions = new Map<string, {
    state: any;
    lastCommand: any;
    commandHistory: any[];
    updatedAt: number;
  }>();

  // =========================================================================
  // PERSISTENT TEACHER ACCOUNTS & WORKSPACE SYNC (Cross-Browser & PWA Home Screen)
  // =========================================================================
  const appDataDir = path.resolve(process.cwd(), ".app-data");
  const workspacesDir = path.resolve(appDataDir, "workspaces");
  const accountsFile = path.resolve(appDataDir, "accounts.json");
  const sessionsFile = path.resolve(appDataDir, "sessions.json");
  const sessionSecretFile = path.resolve(appDataDir, ".session-secret");
  const SESSION_COOKIE_NAME = "teacher_session";

  const ensureAppDataDirs = () => {
    try {
      if (!fs.existsSync(appDataDir)) fs.mkdirSync(appDataDir, { recursive: true });
      if (!fs.existsSync(workspacesDir)) fs.mkdirSync(workspacesDir, { recursive: true });
    } catch (err) {
      console.error("Failed to create .app-data dirs:", err);
    }
  };
  ensureAppDataDirs();

  const resolveSessionSecret = (): string => {
    if (process.env.SESSION_SECRET) return process.env.SESSION_SECRET;
    try {
      if (fs.existsSync(sessionSecretFile)) {
        const stored = fs.readFileSync(sessionSecretFile, "utf8").trim();
        if (stored.length >= 32) return stored;
      }
      const generated = crypto.randomBytes(32).toString("hex");
      fs.writeFileSync(sessionSecretFile, generated, { encoding: "utf8", mode: 0o600 });
      return generated;
    } catch {
      return crypto.randomBytes(32).toString("hex");
    }
  };
  const SESSION_SECRET = resolveSessionSecret();

  const atomicWriteJson = (filePath: string, data: unknown) => {
    ensureAppDataDirs();
    const tmpPath = `${filePath}.${process.pid}.${Date.now()}.${crypto.randomBytes(4).toString("hex")}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), "utf8");
    fs.renameSync(tmpPath, filePath);
  };

  interface StoredAccount {
    id: string;
    identifier: string;
    email: string;
    fullName: string;
    salt: string;
    passwordHash: string;
    telegramId?: string;
    telegramUsername?: string;
    telegramLinkedAt?: number;
    authProvider?: "password" | "telegram";
    createdAt: number;
    updatedAt: number;
    lastSyncedAt: number | null;
  }

  interface StoredSession {
    userId: string;
    expiresAt: number;
    createdAt: number;
    rememberMe: boolean;
  }

  const readAccounts = (): StoredAccount[] => {
    try {
      if (fs.existsSync(accountsFile)) {
        const parsed = JSON.parse(fs.readFileSync(accountsFile, "utf8"));
        if (parsed && Array.isArray(parsed.users)) return parsed.users;
      }
    } catch (err) {
      console.error("Failed to read accounts:", err);
    }
    return [];
  };

  const writeAccounts = (users: StoredAccount[]) => {
    atomicWriteJson(accountsFile, { users });
  };

  const readSessions = (): Record<string, StoredSession> => {
    try {
      if (fs.existsSync(sessionsFile)) {
        const parsed = JSON.parse(fs.readFileSync(sessionsFile, "utf8"));
        if (parsed && typeof parsed.sessions === "object" && parsed.sessions) {
          const now = Date.now();
          const cleaned: Record<string, StoredSession> = {};
          for (const [k, v] of Object.entries(parsed.sessions as Record<string, StoredSession>)) {
            if (v && typeof v.userId === "string" && Number(v.expiresAt) > now) {
              cleaned[k] = v;
            }
          }
          return cleaned;
        }
      }
    } catch (err) {
      console.error("Failed to read sessions:", err);
    }
    return {};
  };

  const writeSessions = (sessions: Record<string, StoredSession>) => {
    atomicWriteJson(sessionsFile, { sessions });
  };

  const normalizeIdentifier = (val: unknown): string => String(val ?? "").trim().toLowerCase();
  const hashPassword = (password: string, salt: string): string =>
    crypto.scryptSync(password, salt, 64).toString("hex");
  const verifyPassword = (password: string, salt: string, expectedHash: string): boolean => {
    try {
      const derived = Buffer.from(hashPassword(password, salt), "hex");
      const target = Buffer.from(expectedHash, "hex");
      if (derived.length !== target.length) return false;
      return crypto.timingSafeEqual(derived, target);
    } catch {
      return false;
    }
  };
  const hashToken = (token: string): string =>
    crypto.createHmac("sha256", SESSION_SECRET).update(token).digest("hex");

  const sanitizeUser = (u: StoredAccount) => ({
    id: u.id,
    identifier: u.identifier,
    email: u.email,
    fullName: u.fullName,
    hasPassword: Boolean(u.passwordHash && u.salt),
    telegramId: u.telegramId || null,
    telegramUsername: u.telegramUsername || null,
    telegramLinkedAt: u.telegramLinkedAt || null,
    authProvider: u.authProvider || (u.telegramId && !u.passwordHash ? "telegram" : "password"),
    createdAt: u.createdAt,
    updatedAt: u.updatedAt,
    lastSyncedAt: u.lastSyncedAt
  });

  const getWorkspacePath = (userId: string): string | null => {
    if (!/^[a-zA-Z0-9_-]{8,64}$/.test(userId)) return null;
    const resolved = path.resolve(workspacesDir, `${userId}.json`);
    if (!resolved.startsWith(workspacesDir + path.sep)) return null;
    return resolved;
  };

  const readWorkspaceBundle = (userId: string): { bundle: string | null; updatedAt: number | null } => {
    const wsPath = getWorkspacePath(userId);
    if (!wsPath || !fs.existsSync(wsPath)) return { bundle: null, updatedAt: null };
    try {
      const parsed = JSON.parse(fs.readFileSync(wsPath, "utf8"));
      return {
        bundle: typeof parsed?.bundle === "string" ? parsed.bundle : (parsed?.bundle ? JSON.stringify(parsed.bundle) : null),
        updatedAt: typeof parsed?.updatedAt === "number" ? parsed.updatedAt : null
      };
    } catch (err) {
      console.error("Failed to read workspace bundle:", err);
      return { bundle: null, updatedAt: null };
    }
  };

  const writeWorkspaceBundle = (userId: string, bundleStr: string): number => {
    const wsPath = getWorkspacePath(userId);
    if (!wsPath) throw new Error("Invalid user workspace id");
    const updatedAt = Date.now();
    atomicWriteJson(wsPath, { userId, bundle: bundleStr, updatedAt });
    return updatedAt;
  };

  const parseCookies = (cookieHeader: string | undefined): Record<string, string> => {
    const out: Record<string, string> = {};
    if (!cookieHeader) return out;
    for (const part of cookieHeader.split(";")) {
      const eq = part.indexOf("=");
      if (eq > 0) {
        const k = part.slice(0, eq).trim();
        const v = part.slice(eq + 1).trim();
        try {
          out[k] = decodeURIComponent(v);
        } catch {
          out[k] = v;
        }
      }
    }
    return out;
  };

  const isHttpsRequest = (req: express.Request): boolean => {
    const xfProto = String(req.headers["x-forwarded-proto"] || "").toLowerCase();
    return req.secure || xfProto.includes("https");
  };

  const setSessionCookie = (req: express.Request, res: express.Response, token: string, rememberMe: boolean) => {
    const isHttps = isHttpsRequest(req);
    const parts = [
      `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
      "Path=/",
      "HttpOnly",
      isHttps ? "Secure" : "",
      isHttps ? "SameSite=None" : "SameSite=Lax",
      isHttps ? "Partitioned" : "",
      rememberMe ? `Max-Age=${30 * 24 * 60 * 60}` : ""
    ].filter(Boolean);
    res.setHeader("Set-Cookie", parts.join("; "));
  };

  const clearSessionCookie = (req: express.Request, res: express.Response) => {
    const isHttps = isHttpsRequest(req);
    const parts = [
      `${SESSION_COOKIE_NAME}=`,
      "Path=/",
      "HttpOnly",
      isHttps ? "Secure" : "",
      isHttps ? "SameSite=None" : "SameSite=Lax",
      isHttps ? "Partitioned" : "",
      "Max-Age=0"
    ].filter(Boolean);
    res.setHeader("Set-Cookie", parts.join("; "));
  };

  const resolveAuthContext = (req: express.Request): {
    user: StoredAccount;
    rawToken: string;
    tokenHash: string;
    viaCookie: boolean;
  } | null => {
    const authHeader = String(req.headers.authorization || "");
    let rawToken = "";
    let viaCookie = false;
    if (authHeader.startsWith("Bearer ")) {
      rawToken = authHeader.slice(7).trim();
    }
    if (!rawToken) {
      const cookies = parseCookies(req.headers.cookie);
      if (cookies[SESSION_COOKIE_NAME]) {
        rawToken = cookies[SESSION_COOKIE_NAME].trim();
        viaCookie = true;
      }
    }
    if (!rawToken) return null;

    const sessions = readSessions();
    const candidates = [hashToken(rawToken), rawToken];
    let matchedKey: string | null = null;
    let session: StoredSession | undefined;
    for (const key of candidates) {
      if (sessions[key]) {
        matchedKey = key;
        session = sessions[key];
        break;
      }
    }
    if (!matchedKey || !session || Number(session.expiresAt) <= Date.now()) {
      return null;
    }
    const users = readAccounts();
    const user = users.find((u) => u.id === session!.userId);
    if (!user) return null;
    return { user, rawToken, tokenHash: matchedKey, viaCookie };
  };

  const verifyCookieCsrf = (req: express.Request): boolean => {
    if (String(req.headers["x-requested-with"] || "") === "XMLHttpRequest") return true;
    const host = String(req.headers["x-forwarded-host"] || req.headers.host || "").split(",")[0].trim();
    const origin = String(req.headers.origin || "");
    if (origin && host) {
      try {
        return new URL(origin).host === host;
      } catch {
        return false;
      }
    }
    return false;
  };

  const createSessionForUser = (userId: string, rememberMe: boolean): string => {
    const rawToken = crypto.randomBytes(32).toString("hex");
    const tokenKey = hashToken(rawToken);
    const sessions = readSessions();
    const now = Date.now();
    const ttlMs = (rememberMe ? 30 : 1) * 24 * 60 * 60 * 1000;
    sessions[tokenKey] = {
      userId,
      createdAt: now,
      expiresAt: now + ttlMs,
      rememberMe
    };
    writeSessions(sessions);
    return rawToken;
  };

  app.post("/api/auth/register", (req, res) => {
    try {
      const { fullName, identifier, password, rememberMe = true, initialBundle } = req.body || {};
      const cleanName = String(fullName || "").trim().slice(0, 120);
      const cleanId = normalizeIdentifier(identifier);
      const cleanPassword = String(password || "");

      if (!cleanName || cleanName.length < 2) {
        return res.status(400).json({ success: false, error: "សូមបញ្ចូលឈ្មោះពេញឱ្យបានត្រឹមត្រូវ!" });
      }
      if (!cleanId || cleanId.length < 3 || cleanId.length > 120) {
        return res.status(400).json({ success: false, error: "សូមបញ្ចូល Username ឬ Email យ៉ាងតិច ៣ តួអក្សរ!" });
      }
      if (cleanPassword.length < 6 || cleanPassword.length > 200) {
        return res.status(400).json({ success: false, error: "ពាក្យសម្ងាត់ត្រូវមានយ៉ាងតិច ៦ តួអក្សរ!" });
      }

      const users = readAccounts();
      const duplicate = users.find((u) => u.identifier === cleanId || (u.email && u.email === cleanId));
      if (duplicate) {
        return res.status(409).json({
          success: false,
          error: "គណនីនេះត្រូវបានបង្កើតរួចហើយ! សូមប្រើផ្ទាំង Sign In ដើម្បីចូលប្រើ។"
        });
      }

      const now = Date.now();
      const salt = crypto.randomBytes(16).toString("hex");
      const newUser: StoredAccount = {
        id: `usr_${crypto.randomBytes(12).toString("hex")}`,
        identifier: cleanId,
        email: cleanId.includes("@") ? cleanId : "",
        fullName: cleanName,
        salt,
        passwordHash: hashPassword(cleanPassword, salt),
        createdAt: now,
        updatedAt: now,
        lastSyncedAt: null
      };

      let savedBundle: string | null = null;
      if (initialBundle !== undefined && initialBundle !== null) {
        const bundleStr = typeof initialBundle === "string" ? initialBundle : JSON.stringify(initialBundle);
        if (bundleStr.length > 2 && bundleStr.length < 30 * 1024 * 1024) {
          try {
            const parsed = JSON.parse(bundleStr);
            if (parsed && typeof parsed === "object") {
              if (parsed.bundles && parsed.activeYear && parsed.bundles[parsed.activeYear]?.teacher) {
                parsed.bundles[parsed.activeYear].teacher.name = cleanName;
                if (newUser.email) parsed.bundles[parsed.activeYear].teacher.email = newUser.email;
              }
              savedBundle = JSON.stringify(parsed, null, 2);
              newUser.lastSyncedAt = writeWorkspaceBundle(newUser.id, savedBundle);
            }
          } catch {}
        }
      }

      users.push(newUser);
      writeAccounts(users);

      const rawToken = createSessionForUser(newUser.id, Boolean(rememberMe));
      setSessionCookie(req, res, rawToken, Boolean(rememberMe));

      return res.status(201).json({
        success: true,
        token: rawToken,
        user: sanitizeUser(newUser),
        bundle: savedBundle,
        lastSyncedAt: newUser.lastSyncedAt
      });
    } catch (err) {
      console.error("Register error:", err);
      return res.status(500).json({ success: false, error: "មានបញ្ហាក្នុងការបង្កើតគណនី។ សូមព្យាយាមម្តងទៀត!" });
    }
  });

  app.post("/api/auth/login", (req, res) => {
    try {
      const { identifier, password, rememberMe = true } = req.body || {};
      const cleanId = normalizeIdentifier(identifier);
      const cleanPassword = String(password || "");
      if (!cleanId || !cleanPassword) {
        return res.status(400).json({ success: false, error: "សូមបញ្ចូលឈ្មោះគណនី និងពាក្យសម្ងាត់!" });
      }

      const users = readAccounts();
      let user = users.find((u) => u.identifier === cleanId || (u.email && u.email === cleanId));
      if (!user) {
        const nameMatches = users.filter((u) => u.fullName.trim().toLowerCase() === cleanId);
        if (nameMatches.length === 1) user = nameMatches[0];
      }
      if (!user) {
        return res.status(401).json({
          success: false,
          error: "ឈ្មោះគណនី / Email ឬពាក្យសម្ងាត់មិនត្រឹមត្រូវ!"
        });
      }
      if (!user.passwordHash || !user.salt) {
        return res.status(401).json({
          success: false,
          error: "គណនីនេះត្រូវបានបង្កើតតាម Telegram Bot និងមិនទាន់បានកំណត់ពាក្យសម្ងាត់ទេ។ សូមចុចចូលប្រើតាម Telegram!"
        });
      }
      if (!verifyPassword(cleanPassword, user.salt, user.passwordHash)) {
        return res.status(401).json({
          success: false,
          error: "ឈ្មោះគណនី / Email ឬពាក្យសម្ងាត់មិនត្រឹមត្រូវ!"
        });
      }

      const rawToken = createSessionForUser(user.id, Boolean(rememberMe));
      setSessionCookie(req, res, rawToken, Boolean(rememberMe));
      const ws = readWorkspaceBundle(user.id);

      return res.json({
        success: true,
        token: rawToken,
        user: sanitizeUser(user),
        bundle: ws.bundle,
        lastSyncedAt: ws.updatedAt || user.lastSyncedAt
      });
    } catch (err) {
      console.error("Login error:", err);
      return res.status(500).json({ success: false, error: "មានបញ្ហាក្នុងការចូលប្រើ។ សូមព្យាយាមម្តងទៀត!" });
    }
  });

  app.get("/api/auth/session", (req, res) => {
    const ctx = resolveAuthContext(req);
    if (!ctx) {
      return res.json({ authenticated: false, user: null, token: null });
    }
    const ws = readWorkspaceBundle(ctx.user.id);
    return res.json({
      authenticated: true,
      token: ctx.rawToken,
      user: sanitizeUser(ctx.user),
      hasBundle: Boolean(ws.bundle),
      lastSyncedAt: ws.updatedAt || ctx.user.lastSyncedAt
    });
  });

  app.post("/api/auth/logout", (req, res) => {
    const ctx = resolveAuthContext(req);
    if (ctx) {
      if (ctx.viaCookie && !verifyCookieCsrf(req)) {
        return res.status(403).json({ success: false, error: "Invalid request origin" });
      }
      const sessions = readSessions();
      delete sessions[ctx.tokenHash];
      writeSessions(sessions);
    }
    clearSessionCookie(req, res);
    return res.json({ success: true });
  });

  // =========================================================================
  // TELEGRAM BOT AUTHENTICATION, ACCOUNT CREATION & LINKING
  // =========================================================================
  interface TelegramProfileInfo {
    id: string;
    username: string;
    firstName: string;
    lastName: string;
    chatId?: string;
  }

  interface TelegramChallenge {
    mode: "login" | "link";
    expectedUserId?: string;
    status: "pending" | "verified";
    createdAt: number;
    expiresAt: number;
    telegramUser?: TelegramProfileInfo;
  }

  const telegramChallenges = new Map<string, TelegramChallenge>();
  let cachedTelegramBotUsername = String(process.env.TELEGRAM_BOT_USERNAME || "").trim().replace(/^@/, "");
  let cachedBotTokenForUsername = "";
  let telegramUpdateOffset = 0;
  let lastTelegramPollAt = 0;
  let telegramPollInFlight: Promise<void> | null = null;

  const getTelegramBotToken = (): string => String(process.env.TELEGRAM_BOT_TOKEN || "").trim();

  const pruneExpiredTelegramChallenges = () => {
    const now = Date.now();
    for (const [key, ch] of telegramChallenges.entries()) {
      if (!ch || ch.expiresAt <= now) {
        telegramChallenges.delete(key);
      }
    }
  };

  const getTelegramBotUsername = async (): Promise<string> => {
    const token = getTelegramBotToken();
    const envUsername = String(process.env.TELEGRAM_BOT_USERNAME || "").trim().replace(/^@/, "");
    if (envUsername) {
      cachedTelegramBotUsername = envUsername;
      cachedBotTokenForUsername = token;
      return envUsername;
    }
    if (!token) return "";
    if (cachedTelegramBotUsername && cachedBotTokenForUsername === token) {
      return cachedTelegramBotUsername;
    }
    try {
      const resp = await fetch(`https://api.telegram.org/bot${token}/getMe`);
      const data: any = await resp.json().catch(() => null);
      const uname = String(data?.result?.username || "").trim().replace(/^@/, "");
      if (data?.ok && uname) {
        cachedTelegramBotUsername = uname;
        cachedBotTokenForUsername = token;
        return uname;
      }
    } catch (err) {
      console.error("Telegram getMe failed:", err);
    }
    return "";
  };

  const sendTelegramBotMessage = async (chatId: string | number, text: string) => {
    const token = getTelegramBotToken();
    if (!token || !chatId) return;
    try {
      await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: chatId, text })
      });
    } catch (err) {
      console.error("Telegram sendMessage failed:", err);
    }
  };

  const handleTelegramUpdate = async (update: any): Promise<boolean> => {
    const msg = update?.message || update?.edited_message;
    if (!msg || !msg.from) return false;
    const text = String(msg.text || "").trim();
    if (!text.startsWith("/start")) return false;
    const parts = text.split(/\s+/);
    const payload = (parts[1] || "").trim();
    if (!/^tg_[a-f0-9]{24,48}$/.test(payload)) {
      if (msg.chat?.id) {
        await sendTelegramBotMessage(
          msg.chat.id,
          "សួស្តីលោកគ្រូ/អ្នកគ្រូ! សូមចុចប៊ូតុង «ភ្ជាប់តាម Telegram» ឬស្កេន QR Code នៅក្នុងកម្មវិធីសិន ដើម្បីចូលប្រើ ឬបង្កើតគណនីដោយស្វ័យប្រវត្តិ។"
        );
      }
      return false;
    }

    pruneExpiredTelegramChallenges();
    const challenge = telegramChallenges.get(payload);
    if (!challenge || challenge.expiresAt <= Date.now()) {
      if (msg.chat?.id) {
        await sendTelegramBotMessage(
          msg.chat.id,
          "តំណភ្ជាប់នេះផុតកំណត់ហើយ។ សូមចុចបង្កើត QR / តំណភ្ជាប់ថ្មីនៅក្នុងកម្មវិធីម្តងទៀត។"
        );
      }
      return false;
    }

    const from = msg.from;
    challenge.telegramUser = {
      id: String(from.id),
      username: String(from.username || "").trim().replace(/^@/, ""),
      firstName: String(from.first_name || "").trim(),
      lastName: String(from.last_name || "").trim(),
      chatId: msg.chat?.id ? String(msg.chat.id) : undefined
    };
    challenge.status = "verified";

    if (msg.chat?.id) {
      const displayName = [from.first_name, from.last_name].filter(Boolean).join(" ").trim() || (from.username ? `@${from.username}` : "លោកគ្រូ/អ្នកគ្រូ");
      await sendTelegramBotMessage(
        msg.chat.id,
        `បានផ្ទៀងផ្ទាត់ជោគជ័យសម្រាប់ ${displayName}!\nសូមត្រឡប់ទៅផ្ទាំងកម្មវិធីវិញ កម្មវិធីនឹងភ្ជាប់គណនីជូនលោកអ្នកដោយស្វ័យប្រវត្តិ។`
      );
    }
    return true;
  };

  const pollTelegramUpdatesOnce = async () => {
    const token = getTelegramBotToken();
    if (!token) return;
    if (telegramPollInFlight) return telegramPollInFlight;
    if (Date.now() - lastTelegramPollAt < 1000) return;

    telegramPollInFlight = (async () => {
      try {
        lastTelegramPollAt = Date.now();
        const url = `https://api.telegram.org/bot${token}/getUpdates?offset=${telegramUpdateOffset}&limit=25&timeout=0`;
        const resp = await fetch(url);
        if (resp.status === 409) {
          // Webhook is configured externally; rely on webhook endpoint without failing
          return;
        }
        const data: any = await resp.json().catch(() => null);
        if (data?.ok && Array.isArray(data.result)) {
          for (const upd of data.result) {
            if (typeof upd.update_id === "number" && upd.update_id >= telegramUpdateOffset) {
              telegramUpdateOffset = upd.update_id + 1;
            }
            await handleTelegramUpdate(upd);
          }
        }
      } catch (err) {
        console.error("Telegram getUpdates error:", err);
      } finally {
        telegramPollInFlight = null;
      }
    })();

    return telegramPollInFlight;
  };

  const timingSafeCompare = (a: string, b: string): boolean => {
    try {
      const bufA = Buffer.from(a, "utf8");
      const bufB = Buffer.from(b, "utf8");
      if (bufA.length !== bufB.length) return false;
      return crypto.timingSafeEqual(bufA, bufB);
    } catch {
      return false;
    }
  };

  const completeTelegramAccountFlow = (opts: {
    req: express.Request;
    res: express.Response;
    mode: "login" | "link";
    existingUserId?: string;
    telegramUser: TelegramProfileInfo;
    rememberMe: boolean;
    initialBundle?: unknown;
  }) => {
    const { req, res, mode, existingUserId, telegramUser, rememberMe, initialBundle } = opts;
    const tgId = String(telegramUser.id || "").trim();
    if (!tgId) {
      return res.status(400).json({ success: false, error: "ព័ត៌មាន Telegram ID មិនត្រឹមត្រូវ!" });
    }

    const users = readAccounts();
    const now = Date.now();
    const tgUsername = String(telegramUser.username || "").trim().replace(/^@/, "");
    const tgDisplayName = [telegramUser.firstName, telegramUser.lastName].filter(Boolean).join(" ").trim()
      || (tgUsername ? `@${tgUsername}` : "គ្រូបង្រៀន Telegram");

    if (mode === "link") {
      if (!existingUserId) {
        return res.status(401).json({ success: false, error: "សូមចូលគណនីជាមុនសិន មុននឹងភ្ជាប់ Telegram!" });
      }
      const conflict = users.find((u) => u.telegramId === tgId && u.id !== existingUserId);
      if (conflict) {
        return res.status(409).json({
          success: false,
          error: "គណនី Telegram នេះត្រូវបានភ្ជាប់ជាមួយគណនីផ្សេងរួចហើយ!"
        });
      }
      const idx = users.findIndex((u) => u.id === existingUserId);
      if (idx === -1) {
        return res.status(404).json({ success: false, error: "រកមិនឃើញគណនីបច្ចុប្បន្នទេ!" });
      }
      users[idx].telegramId = tgId;
      users[idx].telegramUsername = tgUsername || users[idx].telegramUsername || "";
      users[idx].telegramLinkedAt = now;
      users[idx].updatedAt = now;
      writeAccounts(users);
      return res.json({
        success: true,
        linked: true,
        user: sanitizeUser(users[idx])
      });
    }

    // Login or auto-create new teacher account
    const existing = users.find((u) => u.telegramId === tgId);
    if (existing) {
      if (tgUsername && existing.telegramUsername !== tgUsername) {
        existing.telegramUsername = tgUsername;
        existing.updatedAt = now;
        writeAccounts(users);
      }
      const rawToken = createSessionForUser(existing.id, Boolean(rememberMe));
      setSessionCookie(req, res, rawToken, Boolean(rememberMe));
      const ws = readWorkspaceBundle(existing.id);
      return res.json({
        success: true,
        isNewAccount: false,
        token: rawToken,
        user: sanitizeUser(existing),
        bundle: ws.bundle,
        lastSyncedAt: ws.updatedAt || existing.lastSyncedAt
      });
    }

    // Auto-create new teacher account from Telegram profile
    const baseIdentifier = tgUsername ? `tg_${tgUsername.toLowerCase()}` : `tg_${tgId}`;
    let finalIdentifier = baseIdentifier.slice(0, 100);
    if (users.some((u) => u.identifier === finalIdentifier)) {
      finalIdentifier = `tg_${tgId}_${crypto.randomBytes(2).toString("hex")}`;
    }

    const newUser: StoredAccount = {
      id: `usr_${crypto.randomBytes(12).toString("hex")}`,
      identifier: finalIdentifier,
      email: "",
      fullName: tgDisplayName.slice(0, 120),
      salt: "",
      passwordHash: "",
      telegramId: tgId,
      telegramUsername: tgUsername,
      telegramLinkedAt: now,
      authProvider: "telegram",
      createdAt: now,
      updatedAt: now,
      lastSyncedAt: null
    };

    let savedBundle: string | null = null;
    if (initialBundle !== undefined && initialBundle !== null) {
      const bundleStr = typeof initialBundle === "string" ? initialBundle : JSON.stringify(initialBundle);
      if (bundleStr.length > 2 && bundleStr.length < 30 * 1024 * 1024) {
        try {
          const parsed = JSON.parse(bundleStr);
          if (parsed && typeof parsed === "object") {
            if (parsed.bundles && parsed.activeYear && parsed.bundles[parsed.activeYear]?.teacher) {
              const t = parsed.bundles[parsed.activeYear].teacher;
              if (!t.name || !String(t.name).trim()) {
                t.name = newUser.fullName;
              }
            }
            savedBundle = JSON.stringify(parsed, null, 2);
            newUser.lastSyncedAt = writeWorkspaceBundle(newUser.id, savedBundle);
          }
        } catch {}
      }
    }

    users.push(newUser);
    writeAccounts(users);

    const rawToken = createSessionForUser(newUser.id, Boolean(rememberMe));
    setSessionCookie(req, res, rawToken, Boolean(rememberMe));

    return res.status(201).json({
      success: true,
      isNewAccount: true,
      token: rawToken,
      user: sanitizeUser(newUser),
      bundle: savedBundle,
      lastSyncedAt: newUser.lastSyncedAt
    });
  };

  app.get("/api/auth/telegram/config", async (req, res) => {
    const token = getTelegramBotToken();
    if (!token) {
      return res.json({ configured: false, botUsername: null });
    }
    const botUsername = await getTelegramBotUsername();
    return res.json({
      configured: Boolean(botUsername),
      botUsername: botUsername || null
    });
  });

  app.post("/api/auth/telegram/challenge", async (req, res) => {
    try {
      const mode = req.body?.mode === "link" ? "link" : "login";
      let expectedUserId: string | undefined;

      if (mode === "link") {
        const ctx = resolveAuthContext(req);
        if (!ctx) {
          return res.status(401).json({ success: false, error: "សូមចូលគណនីជាមុនសិន!" });
        }
        if (ctx.viaCookie && !verifyCookieCsrf(req)) {
          return res.status(403).json({ success: false, error: "Invalid request origin" });
        }
        expectedUserId = ctx.user.id;
      }

      const token = getTelegramBotToken();
      if (!token) {
        return res.status(503).json({
          success: false,
          code: "TELEGRAM_NOT_CONFIGURED",
          error: "មិនទាន់បានកំណត់ TELEGRAM_BOT_TOKEN នៅក្នុង Secrets ទេ។ សូមបង្កើត Bot នៅ @BotFather រួចបញ្ចូល Token ជាមុនសិន។"
        });
      }

      const botUsername = await getTelegramBotUsername();
      if (!botUsername) {
        return res.status(503).json({
          success: false,
          code: "TELEGRAM_BOT_INVALID",
          error: "មិនអាចផ្ទៀងផ្ទាត់ Telegram Bot បានទេ។ សូមពិនិត្យ TELEGRAM_BOT_TOKEN ម្តងទៀត!"
        });
      }

      pruneExpiredTelegramChallenges();
      const challengeId = `tg_${crypto.randomBytes(16).toString("hex")}`;
      const createdAt = Date.now();
      const expiresAt = createdAt + 10 * 60 * 1000;

      telegramChallenges.set(challengeId, {
        mode,
        expectedUserId,
        status: "pending",
        createdAt,
        expiresAt
      });

      return res.json({
        success: true,
        challengeId,
        botUsername,
        deepLink: `https://t.me/${botUsername}?start=${challengeId}`,
        expiresAt
      });
    } catch (err) {
      console.error("Telegram challenge error:", err);
      return res.status(500).json({ success: false, error: "បរាជ័យក្នុងការបង្កើតតំណភ្ជាប់ Telegram!" });
    }
  });

  app.get("/api/auth/telegram/challenge/:challengeId", async (req, res) => {
    const challengeId = String(req.params.challengeId || "").trim();
    if (!/^tg_[a-f0-9]{24,48}$/.test(challengeId)) {
      return res.status(400).json({ success: false, error: "លេខកូដផ្ទៀងផ្ទាត់មិនត្រឹមត្រូវ!" });
    }

    pruneExpiredTelegramChallenges();
    const challenge = telegramChallenges.get(challengeId);
    if (!challenge) {
      return res.status(404).json({ success: false, status: "expired", error: "តំណភ្ជាប់ផុតកំណត់ហើយ។ សូមបង្កើតថ្មី!" });
    }

    if (challenge.status === "pending") {
      await pollTelegramUpdatesOnce();
    }

    const updated = telegramChallenges.get(challengeId);
    if (!updated) {
      return res.status(404).json({ success: false, status: "expired", error: "តំណភ្ជាប់ផុតកំណត់ហើយ!" });
    }

    return res.json({
      success: true,
      status: updated.status,
      expiresAt: updated.expiresAt,
      telegramUser: updated.telegramUser
        ? {
            id: updated.telegramUser.id,
            username: updated.telegramUser.username,
            firstName: updated.telegramUser.firstName,
            lastName: updated.telegramUser.lastName
          }
        : null
    });
  });

  app.post("/api/auth/telegram/complete", (req, res) => {
    try {
      const { challengeId, rememberMe = true, initialBundle } = req.body || {};
      const cleanId = String(challengeId || "").trim();
      if (!/^tg_[a-f0-9]{24,48}$/.test(cleanId)) {
        return res.status(400).json({ success: false, error: "លេខកូដផ្ទៀងផ្ទាត់មិនត្រឹមត្រូវ!" });
      }

      pruneExpiredTelegramChallenges();
      const challenge = telegramChallenges.get(cleanId);
      if (!challenge) {
        return res.status(404).json({ success: false, error: "តំណភ្ជាប់ផុតកំណត់ ឬត្រូវបានប្រើរួចហើយ!" });
      }
      if (challenge.status !== "verified" || !challenge.telegramUser) {
        return res.status(409).json({
          success: false,
          status: challenge.status,
          error: "សូមបើក Telegram ហើយចុច Start នៅក្នុង Bot ជាមុនសិន!"
        });
      }

      if (challenge.mode === "link") {
        const ctx = resolveAuthContext(req);
        if (!ctx || ctx.user.id !== challenge.expectedUserId) {
          return res.status(401).json({ success: false, error: "គណនីមិនត្រូវគ្នា ឬសម័យប្រើប្រាស់ផុតកំណត់!" });
        }
        if (ctx.viaCookie && !verifyCookieCsrf(req)) {
          return res.status(403).json({ success: false, error: "Invalid request origin" });
        }
      }

      telegramChallenges.delete(cleanId);
      return completeTelegramAccountFlow({
        req,
        res,
        mode: challenge.mode,
        existingUserId: challenge.expectedUserId,
        telegramUser: challenge.telegramUser,
        rememberMe: Boolean(rememberMe),
        initialBundle
      });
    } catch (err) {
      console.error("Telegram complete error:", err);
      return res.status(500).json({ success: false, error: "បរាជ័យក្នុងការភ្ជាប់គណនី Telegram!" });
    }
  });

  app.post("/api/auth/telegram/widget", (req, res) => {
    try {
      const token = getTelegramBotToken();
      if (!token) {
        return res.status(503).json({
          success: false,
          code: "TELEGRAM_NOT_CONFIGURED",
          error: "មិនទាន់បានកំណត់ TELEGRAM_BOT_TOKEN នៅក្នុង Secrets ទេ!"
        });
      }

      const { authData, mode = "login", rememberMe = true, initialBundle } = req.body || {};
      const cleanMode = mode === "link" ? "link" : "login";
      let existingUserId: string | undefined;

      if (cleanMode === "link") {
        const ctx = resolveAuthContext(req);
        if (!ctx) {
          return res.status(401).json({ success: false, error: "សូមចូលគណនីជាមុនសិន!" });
        }
        if (ctx.viaCookie && !verifyCookieCsrf(req)) {
          return res.status(403).json({ success: false, error: "Invalid request origin" });
        }
        existingUserId = ctx.user.id;
      }

      if (!authData || typeof authData !== "object" || !authData.id || !authData.hash || !authData.auth_date) {
        return res.status(400).json({ success: false, error: "ទិន្នន័យ Telegram Login មិនត្រឹមត្រូវ!" });
      }

      const authDateSec = Number(authData.auth_date);
      if (!Number.isFinite(authDateSec) || Math.abs(Math.floor(Date.now() / 1000) - authDateSec) > 300) {
        return res.status(401).json({ success: false, error: "ទិន្នន័យ Telegram ផុតកំណត់ហើយ។ សូមសាកល្បងម្តងទៀត!" });
      }

      const allowedKeys = ["auth_date", "first_name", "id", "last_name", "photo_url", "username"];
      const checkParts: string[] = [];
      for (const k of allowedKeys.sort()) {
        if (authData[k] !== undefined && authData[k] !== null && authData[k] !== "") {
          checkParts.push(`${k}=${String(authData[k])}`);
        }
      }
      const dataCheckString = checkParts.join("\n");
      const secretKey = crypto.createHash("sha256").update(token).digest();
      const computedHash = crypto.createHmac("sha256", secretKey).update(dataCheckString).digest("hex");

      if (!timingSafeCompare(computedHash.toLowerCase(), String(authData.hash).toLowerCase())) {
        return res.status(401).json({ success: false, error: "ហត្ថលេខា Telegram មិនត្រឹមត្រូវ!" });
      }

      return completeTelegramAccountFlow({
        req,
        res,
        mode: cleanMode,
        existingUserId,
        telegramUser: {
          id: String(authData.id),
          username: String(authData.username || "").trim(),
          firstName: String(authData.first_name || "").trim(),
          lastName: String(authData.last_name || "").trim()
        },
        rememberMe: Boolean(rememberMe),
        initialBundle
      });
    } catch (err) {
      console.error("Telegram widget auth error:", err);
      return res.status(500).json({ success: false, error: "មានបញ្ហាក្នុងការផ្ទៀងផ្ទាត់ Telegram!" });
    }
  });

  app.post("/api/auth/telegram/unlink", (req, res) => {
    const ctx = resolveAuthContext(req);
    if (!ctx) {
      return res.status(401).json({ success: false, error: "សូមចូលគណនីជាមុនសិន!" });
    }
    if (ctx.viaCookie && !verifyCookieCsrf(req)) {
      return res.status(403).json({ success: false, error: "Invalid request origin" });
    }

    const users = readAccounts();
    const idx = users.findIndex((u) => u.id === ctx.user.id);
    if (idx === -1) {
      return res.status(404).json({ success: false, error: "រកមិនឃើញគណនីទេ!" });
    }
    if (!users[idx].passwordHash || !users[idx].salt) {
      return res.status(400).json({
        success: false,
        error: "មិនអាចផ្តាច់ Telegram បានទេ ព្រោះគណនីនេះមិនទាន់មានពាក្យសម្ងាត់។ សូមកំណត់ Username និងពាក្យសម្ងាត់ជាមុនសិន!"
      });
    }

    delete users[idx].telegramId;
    delete users[idx].telegramUsername;
    delete users[idx].telegramLinkedAt;
    users[idx].updatedAt = Date.now();
    writeAccounts(users);

    return res.json({ success: true, user: sanitizeUser(users[idx]) });
  });

  app.post("/api/auth/set-password", (req, res) => {
    const ctx = resolveAuthContext(req);
    if (!ctx) {
      return res.status(401).json({ success: false, error: "សូមចូលគណនីជាមុនសិន!" });
    }
    if (ctx.viaCookie && !verifyCookieCsrf(req)) {
      return res.status(403).json({ success: false, error: "Invalid request origin" });
    }

    try {
      const { identifier, password } = req.body || {};
      const cleanPassword = String(password || "");
      if (cleanPassword.length < 6 || cleanPassword.length > 200) {
        return res.status(400).json({ success: false, error: "ពាក្យសម្ងាត់ត្រូវមានយ៉ាងតិច ៦ តួអក្សរ!" });
      }

      const users = readAccounts();
      const idx = users.findIndex((u) => u.id === ctx.user.id);
      if (idx === -1) {
        return res.status(404).json({ success: false, error: "រកមិនឃើញគណនីទេ!" });
      }

      if (identifier !== undefined && String(identifier).trim()) {
        const cleanId = normalizeIdentifier(identifier);
        if (cleanId.length < 3 || cleanId.length > 120) {
          return res.status(400).json({ success: false, error: "Username ឬ Email ត្រូវមានយ៉ាងតិច ៣ តួអក្សរ!" });
        }
        const conflict = users.find((u) => u.id !== ctx.user.id && (u.identifier === cleanId || (u.email && u.email === cleanId)));
        if (conflict) {
          return res.status(409).json({ success: false, error: "Username ឬ Email នេះមានអ្នកប្រើរួចហើយ!" });
        }
        users[idx].identifier = cleanId;
        if (cleanId.includes("@")) {
          users[idx].email = cleanId;
        }
      }

      const salt = crypto.randomBytes(16).toString("hex");
      users[idx].salt = salt;
      users[idx].passwordHash = hashPassword(cleanPassword, salt);
      users[idx].updatedAt = Date.now();
      writeAccounts(users);

      return res.json({ success: true, user: sanitizeUser(users[idx]) });
    } catch (err) {
      console.error("Set password error:", err);
      return res.status(500).json({ success: false, error: "បរាជ័យក្នុងការកំណត់ពាក្យសម្ងាត់!" });
    }
  });

  app.post("/api/telegram/webhook", async (req, res) => {
    const expectedSecret = String(process.env.TELEGRAM_WEBHOOK_SECRET || "").trim();
    if (!expectedSecret) {
      return res.status(503).json({ ok: false, error: "Telegram webhook secret is not configured" });
    }
    const providedSecret = String(req.headers["x-telegram-bot-api-secret-token"] || "").trim();
    if (!providedSecret || !timingSafeCompare(providedSecret, expectedSecret)) {
      return res.status(403).json({ ok: false, error: "Forbidden" });
    }
    try {
      await handleTelegramUpdate(req.body);
      return res.json({ ok: true });
    } catch (err) {
      console.error("Telegram webhook processing error:", err);
      return res.status(500).json({ ok: false });
    }
  });

  app.get("/api/account/data", (req, res) => {
    const ctx = resolveAuthContext(req);
    if (!ctx) {
      return res.status(401).json({ success: false, error: "សូមចូលគណនីជាមុនសិន!" });
    }
    const ws = readWorkspaceBundle(ctx.user.id);
    return res.json({
      success: true,
      user: sanitizeUser(ctx.user),
      bundle: ws.bundle,
      updatedAt: ws.updatedAt || ctx.user.lastSyncedAt
    });
  });

  app.put("/api/account/data", (req, res) => {
    const ctx = resolveAuthContext(req);
    if (!ctx) {
      return res.status(401).json({ success: false, error: "សូមចូលគណនីជាមុនសិន!" });
    }
    if (ctx.viaCookie && !verifyCookieCsrf(req)) {
      return res.status(403).json({ success: false, error: "Invalid request origin" });
    }
    try {
      const { bundle, fullName, email } = req.body || {};
      if (!bundle) {
        return res.status(400).json({ success: false, error: "Missing workspace bundle" });
      }
      const bundleStr = typeof bundle === "string" ? bundle : JSON.stringify(bundle);
      const parsed = JSON.parse(bundleStr);
      if (!parsed || typeof parsed !== "object") {
        return res.status(400).json({ success: false, error: "Invalid workspace bundle format" });
      }
      const updatedAt = writeWorkspaceBundle(ctx.user.id, typeof bundle === "string" ? bundle : JSON.stringify(parsed, null, 2));
      const users = readAccounts();
      const idx = users.findIndex((u) => u.id === ctx.user.id);
      if (idx !== -1) {
        users[idx].lastSyncedAt = updatedAt;
        users[idx].updatedAt = updatedAt;
        if (typeof fullName === "string" && fullName.trim().length >= 2) {
          users[idx].fullName = fullName.trim().slice(0, 120);
        }
        if (typeof email === "string" && email.includes("@")) {
          users[idx].email = email.trim().toLowerCase().slice(0, 120);
        }
        writeAccounts(users);
        return res.json({ success: true, updatedAt, user: sanitizeUser(users[idx]) });
      }
      return res.json({ success: true, updatedAt, user: sanitizeUser(ctx.user) });
    } catch (err) {
      console.error("Save workspace data error:", err);
      return res.status(500).json({ success: false, error: "បរាជ័យក្នុងការរក្សាទុកទិន្នន័យលើ Server" });
    }
  });

  // API health check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", timestamp: Date.now() });
  });

  // AI Attendance Register Extractor (PDF / Scanned Image -> Structured Monthly Attendance JSON)
  app.post("/api/attendance/import-document", async (req, res) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(503).json({
          success: false,
          code: "MISSING_API_KEY",
          error:
            "មិនទាន់បានកំណត់ GEMINI_API_KEY នៅក្នុង Settings > Secrets សម្រាប់ស្កេន PDF/រូបភាពដោយ AI ទេ។ សូមប្រើឯកសារ Excel (.xlsx) / CSV ឬបិទភ្ជាប់អត្ថបទជំនួសវិញ!",
        });
      }

      const { fileBase64, mimeType, fileName } = req.body || {};
      const allowedMimes = new Set([
        "application/pdf",
        "image/png",
        "image/jpeg",
        "image/jpg",
        "image/webp",
        "image/heic",
        "image/heif",
      ]);

      if (!fileBase64 || typeof fileBase64 !== "string") {
        return res.status(400).json({
          success: false,
          error: "សូមជ្រើសរើសឯកសារ PDF ឬ រូបភាពបញ្ជីវត្តមានជាមុនសិន!",
        });
      }

      const normalizedMime = mimeType === "image/jpg" ? "image/jpeg" : String(mimeType || "");
      if (!allowedMimes.has(normalizedMime)) {
        return res.status(400).json({
          success: false,
          error: "ប្រភេទឯកសារមិនត្រូវបានគាំទ្រទេ! សូមប្រើ PDF, PNG, JPG ឬ WEBP។",
        });
      }

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });

      const promptText = `You are extracting a Cambodian Ministry of Education, Youth and Sport (MoEYS) monthly student attendance register ("បញ្ជីវត្តមានសិស្ស") from the attached document (${fileName || "attendance.pdf"}).

Carefully inspect ALL pages and EVERY row in the table:
1. Extract header metadata if present:
   - schoolName (e.g. សាលាបឋមសិក្សា...)
   - districtOffice (ការិយាល័យអប់រំ...)
   - provinceDept (មន្ទីរអប់រំ...)
   - grade (e.g. 6-ក)
   - month (integer 1..12 from Khmer month name e.g. មករា=1, កុម្ភៈ=2, មីនា=3, មេសា=4, ឧសភា=5, មិថុនា=6, កក្កដា=7, សីហា=8, កញ្ញា=9, តុលា=10, វិច្ឆិកា=11, ធ្នូ=12)
   - year (4-digit Gregorian year e.g. 2026)
   - daysInMonth (highest numbered day column visible, e.g. 28, 29, 30, or 31)
   - teacherName, directorName
2. For EVERY student row (from row 1 to the last student across all pages):
   - rollNo (integer)
   - studentCode (អត្តលេខ if present, otherwise "")
   - name (គោត្តនាម និងនាម in exact Khmer Unicode)
   - gender ("ប្រុស" or "ស្រី")
   - absentDays: array of day column integers (1..31) where that student's cell contains "អ" or "A" (usually red/pink shaded cell = unexcused absence អវត្តមាន)
   - permissionDays: array of day column integers (1..31) where that student's cell contains "ច" or "P" (usually yellow/amber shaded cell = excused permission សុំច្បាប់)
   - totalAbsent: integer from the "អ" summary column (or absentDays.length)
   - totalPermission: integer from the "ច" summary column (or permissionDays.length)
   - note: text from សេចក្ដីផ្សេងៗ if present, else ""

Double-check that the day numbers in absentDays and permissionDays align strictly with the numbered day columns (1..31) at the top of the table and match the student's summary counts ("អ" and "ច").`;

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: normalizedMime,
                data: fileBase64,
              },
            },
            { text: promptText },
          ],
        },
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              schoolName: { type: Type.STRING },
              districtOffice: { type: Type.STRING },
              provinceDept: { type: Type.STRING },
              grade: { type: Type.STRING },
              month: { type: Type.INTEGER },
              year: { type: Type.INTEGER },
              daysInMonth: { type: Type.INTEGER },
              teacherName: { type: Type.STRING },
              directorName: { type: Type.STRING },
              students: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    rollNo: { type: Type.INTEGER },
                    studentCode: { type: Type.STRING },
                    name: { type: Type.STRING },
                    gender: { type: Type.STRING },
                    absentDays: {
                      type: Type.ARRAY,
                      items: { type: Type.INTEGER },
                    },
                    permissionDays: {
                      type: Type.ARRAY,
                      items: { type: Type.INTEGER },
                    },
                    totalAbsent: { type: Type.INTEGER },
                    totalPermission: { type: Type.INTEGER },
                    note: { type: Type.STRING },
                  },
                },
              },
            },
          },
        },
      });

      const rawText = (response.text ?? "{}").trim();
      const parsed = JSON.parse(rawText);
      return res.json({ success: true, data: parsed });
    } catch (err: any) {
      console.error("Attendance document import error:", err);
      const status = err?.status || 500;
      const msg =
        status === 403 || status === 400
          ? "GEMINI_API_KEY មិនត្រឹមត្រូវ ឬគ្មានសិទ្ធិប្រើប្រាស់។ សូមពិនិត្យ Settings > Secrets!"
          : status === 429
            ? "ប្រព័ន្ធ AI កំពុងមមាញឹក (Rate Limit)។ សូមព្យាយាមម្តងទៀតបន្តិចទៀត ឬនាំចូលតាម Excel (.xlsx)!"
            : "មិនអាចវិភាគឯកសារ PDF/រូបភាពនេះបានទេ។ សូមពិនិត្យភាពច្បាស់នៃឯកសារ ឬនាំចូលតាម Excel (.xlsx)!";
      return res.status(status >= 400 && status < 600 ? status : 500).json({
        success: false,
        error: msg,
        detail: err?.message || String(err),
      });
    }
  });

  // Khmer Text-to-Speech proxy endpoint
  const ttsCache = new Map<string, Buffer>();
  app.get("/api/tts", async (req, res) => {
    try {
      const text = String(req.query.text || "").trim();
      if (!text) {
        return res.status(400).send("No text provided");
      }
      if (ttsCache.has(text)) {
        res.setHeader("Content-Type", "audio/mpeg");
        res.setHeader("Cache-Control", "public, max-age=86400");
        return res.send(ttsCache.get(text));
      }
      const ttsUrl = `https://translate.google.com/translate_tts?ie=UTF-8&tl=km&client=tw-ob&q=${encodeURIComponent(text)}`;
      const response = await fetch(ttsUrl, {
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
        }
      });
      if (!response.ok) {
        return res.status(502).send("TTS service error");
      }
      const arrayBuffer = await response.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      if (buffer.length > 0 && ttsCache.size < 500) {
        ttsCache.set(text, buffer);
      }
      res.setHeader("Content-Type", "audio/mpeg");
      res.setHeader("Cache-Control", "public, max-age=86400");
      res.send(buffer);
    } catch (err: any) {
      console.error("TTS proxy error:", err);
      res.status(500).send("Internal TTS error");
    }
  });

  // Get all currently active slide sessions (active within last 30 minutes)
  app.get("/api/remote/active-sessions", (req, res) => {
    const now = Date.now();
    const activeList: any[] = [];
    remoteSessions.forEach((session, normId) => {
      // Keep sessions active for 30 minutes
      if (now - session.updatedAt < 30 * 60 * 1000 && session.state) {
        activeList.push({
          sessionId: normId,
          lessonTitle: session.state.lessonTitle || 'មេរៀនភាសាខ្មែរ',
          slideTitle: session.state.slideTitle || '',
          currentSlideIndex: session.state.currentSlideIndex || 0,
          totalSlides: session.state.totalSlides || 10,
          stepBadge: session.state.stepBadge || '',
          updatedAt: session.updatedAt
        });
      }
    });
    // Sort most recent first
    activeList.sort((a, b) => b.updatedAt - a.updatedAt);
    res.json({ sessions: activeList });
  });

  // Host pushes slide state
  app.post("/api/remote/state", (req, res) => {
    const { sessionId, ...stateData } = req.body;
    if (!sessionId) {
      return res.status(400).json({ error: "Missing sessionId" });
    }
    const normId = String(sessionId).trim().toUpperCase();
    let session = remoteSessions.get(normId);
    if (!session) {
      session = {
        state: stateData,
        lastCommand: null,
        commandHistory: [],
        updatedAt: Date.now()
      };
    } else {
      session.state = { ...session.state, ...stateData };
      session.updatedAt = Date.now();
    }
    remoteSessions.set(normId, session);
    res.json({ success: true, sessionId: normId });
  });

  // Get slide state & latest commands (polled by phone remote and PC host)
  app.get("/api/remote/state", (req, res) => {
    const sessionId = req.query.sessionId as string;
    if (!sessionId) {
      return res.status(400).json({ error: "Missing sessionId" });
    }
    const normId = String(sessionId).trim().toUpperCase();
    const session = remoteSessions.get(normId);
    if (!session) {
      return res.json({ found: false, state: null, lastCommand: null });
    }
    res.json({
      found: true,
      sessionId: normId,
      state: session.state,
      lastCommand: session.lastCommand,
      updatedAt: session.updatedAt
    });
  });

  // Phone sends command to PC host
  app.post("/api/remote/command", (req, res) => {
    const { sessionId, command } = req.body;
    if (!sessionId || !command) {
      return res.status(400).json({ error: "Missing sessionId or command" });
    }
    const normId = String(sessionId).trim().toUpperCase();
    let session = remoteSessions.get(normId);
    if (!session) {
      session = {
        state: { sessionId: normId, phoneConnected: true },
        lastCommand: command,
        commandHistory: [command],
        updatedAt: Date.now()
      };
    } else {
      session.lastCommand = command;
      if (!session.commandHistory) session.commandHistory = [];
      session.commandHistory.unshift(command);
      if (session.commandHistory.length > 20) session.commandHistory.pop();
      session.state = { ...session.state, phoneConnected: true };
      session.updatedAt = Date.now();
    }
    remoteSessions.set(normId, session);
    res.json({ success: true, commandId: command.id });
  });

  // =========================================================================
  // REAL-TIME MULTIPLAYER TUG-OF-WAR CLASSROOM ROOMS (QR JOIN + SSE + REST)
  // =========================================================================
  interface TugPlayer {
    id: string;
    name: string;
    avatar: string;
    team: "red" | "blue";
    correct: number;
    total: number;
    pullTotal: number;
    combo: number;
    maxCombo: number;
    joinedAt: number;
    lastSeen: number;
  }

  interface TugRoom {
    roomId: string;
    lessonId: string;
    lessonTitle: string;
    stageId: number;
    squadId: string;
    roomMode: "PVP" | "COOP_AI";
    status: "LOBBY" | "PLAYING" | "FINISHED";
    targetSteps: number;
    tugScore: number;
    winner: "red" | "blue" | null;
    players: Record<string, TugPlayer>;
    recentEvents: Array<{
      id: string;
      text: string;
      team: "red" | "blue";
      playerName: string;
      delta: number;
      ts: number;
    }>;
    redShieldUntil: number;
    blueFrozenUntil: number;
    createdAt: number;
    updatedAt: number;
    sseClients: Set<express.Response>;
  }

  const tugRooms = new Map<string, TugRoom>();

  const serializeRoom = (room: TugRoom) => ({
    roomId: room.roomId,
    lessonId: room.lessonId,
    lessonTitle: room.lessonTitle,
    stageId: room.stageId,
    squadId: room.squadId,
    roomMode: room.roomMode,
    status: room.status,
    targetSteps: room.targetSteps,
    tugScore: Number(room.tugScore.toFixed(2)),
    winner: room.winner,
    players: Object.values(room.players)
      .map(p => ({ ...p, pulls: p.pullTotal }))
      .sort((a, b) => b.pullTotal - a.pullTotal),
    recentEvents: room.recentEvents.slice(0, 8),
    redShieldActive: Date.now() < room.redShieldUntil,
    blueFrozenActive: Date.now() < room.blueFrozenUntil,
    updatedAt: room.updatedAt
  });

  const getOrCreateRoom = (rawId: string): TugRoom | null => {
    const roomId = String(rawId || "").trim().toUpperCase();
    if (!roomId) return null;
    let room = tugRooms.get(roomId);
    if (!room && /^[A-Z0-9]{3,8}$/.test(roomId)) {
      room = {
        roomId,
        lessonId: "science_lesson1_40q",
        lessonTitle: "មេរៀនទី ១ ៖ ការសម្របខ្លួនរបស់រុក្ខជាតិ",
        stageId: 1,
        squadId: "red_striker",
        roomMode: "PVP",
        status: "LOBBY",
        targetSteps: 10,
        tugScore: 0,
        winner: null,
        players: {},
        recentEvents: [],
        redShieldUntil: 0,
        blueFrozenUntil: 0,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        sseClients: new Set()
      };
      tugRooms.set(roomId, room);
    }
    return room || null;
  };

  const broadcastRoomState = (room: TugRoom, eventType = "room:update") => {
    room.updatedAt = Date.now();
    const serialized = serializeRoom(room);
    const payload = JSON.stringify({
      type: eventType,
      room: serialized,
      event: serialized.recentEvents[0] || null
    });
    room.sseClients.forEach((client) => {
      try {
        client.write(`data: ${payload}\n\n`);
      } catch {
        room.sseClients.delete(client);
      }
    });
  };

  // Create a new Classroom Tug-of-War Room
  app.post("/api/tug-rooms/create", (req, res) => {
    const {
      roomId: requestedId,
      lessonId = "science_lesson1_40q",
      lessonTitle = "មេរៀនទី ១ ៖ ការសម្របខ្លួនរបស់រុក្ខជាតិ",
      stageId = 1,
      squadId = "red_striker",
      roomMode = "PVP",
      targetSteps = 10
    } = req.body || {};

    let roomId = requestedId ? String(requestedId).trim().toUpperCase() : "";
    if (!roomId) {
      do {
        roomId = String(Math.floor(1000 + Math.random() * 9000));
      } while (tugRooms.has(roomId));
    }

    const existing = tugRooms.get(roomId);
    const room: TugRoom = existing || {
      roomId,
      lessonId,
      lessonTitle,
      stageId: Number(stageId) || 1,
      squadId: String(squadId || "red_striker"),
      roomMode: roomMode === "COOP_AI" ? "COOP_AI" : "PVP",
      status: "LOBBY",
      targetSteps: Number(targetSteps) || 10,
      tugScore: 0,
      winner: null,
      players: {},
      recentEvents: [],
      redShieldUntil: 0,
      blueFrozenUntil: 0,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      sseClients: new Set()
    };

    room.lessonId = lessonId || room.lessonId;
    room.stageId = Number(stageId) || room.stageId;
    room.roomMode = roomMode === "COOP_AI" ? "COOP_AI" : "PVP";
    room.targetSteps = Number(targetSteps) || room.targetSteps;

    tugRooms.set(roomId, room);
    const serialized = serializeRoom(room);
    res.json({ success: true, ...serialized, room: serialized });
  });

  // Get Room State
  app.get("/api/tug-rooms/:roomId/state", (req, res) => {
    const room = getOrCreateRoom(req.params.roomId);
    if (!room) {
      return res.status(404).json({ found: false, error: "រកមិនឃើញបន្ទប់ប្រកួតនេះទេ (Room not found)" });
    }
    const serialized = serializeRoom(room);
    res.json({ found: true, ...serialized, room: serialized });
  });

  // Real-Time Server-Sent Events (SSE) Stream for a Room
  app.get("/api/tug-rooms/:roomId/stream", (req, res) => {
    const room = getOrCreateRoom(req.params.roomId);
    if (!room) {
      return res.status(404).end();
    }

    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");
    res.flushHeaders?.();

    room.sseClients.add(res);
    res.write(`data: ${JSON.stringify({ type: "room:init", room: serializeRoom(room) })}\n\n`);

    const keepAlive = setInterval(() => {
      try {
        res.write(`: ping\n\n`);
      } catch {
        clearInterval(keepAlive);
      }
    }, 15000);

    req.on("close", () => {
      clearInterval(keepAlive);
      room.sseClients.delete(res);
    });
  });

  // Student Joins Room (Idempotent by playerId)
  app.post("/api/tug-rooms/:roomId/join", (req, res) => {
    const room = getOrCreateRoom(req.params.roomId);
    if (!room) {
      return res.status(404).json({ found: false, error: "រកមិនឃើញបន្ទប់ប្រកួតទេ!" });
    }

    const { playerId, name, avatar = "🏃", team } = req.body || {};
    const cleanId = String(playerId || ("stu_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6)));
    const cleanName = String(name || "សិស្សឆ្នើម").trim().slice(0, 28) || "សិស្សឆ្នើម";

    let assignedTeam: "red" | "blue" = "red";
    if (room.roomMode === "COOP_AI") {
      assignedTeam = "red";
    } else if (team === "red" || team === "blue") {
      assignedTeam = team;
    } else {
      const allPlayers = Object.values(room.players);
      const redCount = allPlayers.filter(p => p.team === "red").length;
      const blueCount = allPlayers.filter(p => p.team === "blue").length;
      assignedTeam = redCount <= blueCount ? "red" : "blue";
    }

    const existing = room.players[cleanId];
    if (existing) {
      existing.name = cleanName;
      existing.avatar = String(avatar || existing.avatar);
      existing.team = assignedTeam;
      existing.lastSeen = Date.now();
    } else {
      room.players[cleanId] = {
        id: cleanId,
        name: cleanName,
        avatar: String(avatar || "🏃"),
        team: assignedTeam,
        correct: 0,
        total: 0,
        pullTotal: 0,
        combo: 0,
        maxCombo: 0,
        joinedAt: Date.now(),
        lastSeen: Date.now()
      };
      room.recentEvents.unshift({
        id: "join_" + Date.now() + "_" + Math.random().toString(36).slice(2, 5),
        text: `${avatar} ${cleanName} បានចូលរួមក្រុម${assignedTeam === "red" ? "ក្រហម" : "ខៀវ"}!`,
        team: assignedTeam,
        playerName: cleanName,
        delta: 0,
        ts: Date.now()
      });
    }

    broadcastRoomState(room, "player:joined");
    const serialized = serializeRoom(room);
    res.json({
      success: true,
      player: room.players[cleanId],
      ...serialized,
      room: serialized
    });
  });

  // Host Updates Room Settings / Starts / Resets Match
  app.post("/api/tug-rooms/:roomId/control", (req, res) => {
    const room = getOrCreateRoom(req.params.roomId);
    if (!room) {
      return res.status(404).json({ error: "Room not found" });
    }

    const { action, lessonId, lessonTitle, stageId, squadId, roomMode, targetSteps } = req.body || {};
    if (lessonId) room.lessonId = String(lessonId);
    if (lessonTitle) room.lessonTitle = String(lessonTitle);
    if (stageId) room.stageId = Number(stageId) || room.stageId;
    if (squadId) room.squadId = String(squadId);
    if (roomMode === "PVP" || roomMode === "COOP_AI") {
      room.roomMode = roomMode;
      if (roomMode === "COOP_AI") {
        Object.values(room.players).forEach(p => { p.team = "red"; });
      }
    }
    if (targetSteps) room.targetSteps = Number(targetSteps) || room.targetSteps;

    if (action === "start" || action === "restart") {
      room.status = "PLAYING";
      room.tugScore = 0;
      room.winner = null;
      room.redShieldUntil = 0;
      room.blueFrozenUntil = 0;
      Object.values(room.players).forEach(p => {
        p.correct = 0;
        p.total = 0;
        p.pullTotal = 0;
        p.combo = 0;
        p.maxCombo = 0;
      });
      room.recentEvents.unshift({
        id: "start_" + Date.now(),
        text: "🚀 ការប្រកួតទាញព្រ័ត្របានចាប់ផ្តើមហើយ!",
        team: "red",
        playerName: "HOST",
        delta: 0,
        ts: Date.now()
      });
      broadcastRoomState(room, "match:start");
    } else if (action === "lobby") {
      room.status = "LOBBY";
      room.tugScore = 0;
      room.winner = null;
      broadcastRoomState(room, "room:lobby");
    } else {
      broadcastRoomState(room, "room:settings");
    }

    const serialized = serializeRoom(room);
    res.json({ success: true, ...serialized, room: serialized });
  });

  // Student or Host Submits Pull / Wrong Slip / Tactical Skill Action
  app.post("/api/tug-rooms/:roomId/action", (req, res) => {
    const room = getOrCreateRoom(req.params.roomId);
    if (!room) {
      return res.status(404).json({ error: "Room not found" });
    }
    if (room.status === "FINISHED") {
      const serialized = serializeRoom(room);
      return res.json({ success: false, ...serialized, room: serialized });
    }
    if (room.status === "LOBBY") {
      room.status = "PLAYING";
    }

    const { playerId, playerName = "សិស្ស", team = "red", type, steps = 1, skillType } = req.body || {};
    const player = playerId && room.players[playerId] ? room.players[playerId] : null;
    const effectiveTeam: "red" | "blue" = player ? player.team : (team === "blue" ? "blue" : "red");
    const displayName = player ? player.name : String(playerName);

    const now = Date.now();
    if (player) player.lastSeen = now;

    if (type === "answer_correct") {
      const pullVal = Math.max(0.2, Math.min(4.5, Number(steps) || 1));
      if (player) {
        player.total++;
        player.correct++;
        player.combo++;
        if (player.combo > player.maxCombo) player.maxCombo = player.combo;
        player.pullTotal = Number((player.pullTotal + pullVal).toFixed(2));
      }
      if (effectiveTeam === "red") {
        room.tugScore = Math.max(-room.targetSteps, room.tugScore - pullVal);
      } else {
        const actualPull = now < room.redShieldUntil ? pullVal * 0.45 : pullVal;
        room.tugScore = Math.min(room.targetSteps, room.tugScore + actualPull);
      }
      room.recentEvents.unshift({
        id: "ev_" + now + "_" + Math.random().toString(36).slice(2, 5),
        text: `${effectiveTeam === "red" ? "🔴" : "🔵"} ${displayName} ទាញបាន +${pullVal.toFixed(1)} ជំហាន!`,
        team: effectiveTeam,
        playerName: displayName,
        delta: pullVal,
        ts: now
      });
    } else if (type === "answer_wrong") {
      const slipVal = Math.max(0.2, Math.min(3.5, Number(steps) || 1));
      if (player) {
        player.total++;
        player.combo = 0;
      }
      if (effectiveTeam === "red") {
        const actualSlip = now < room.redShieldUntil ? 0.3 : slipVal;
        room.tugScore = Math.min(room.targetSteps, room.tugScore + actualSlip);
      } else {
        room.tugScore = Math.max(-room.targetSteps, room.tugScore - slipVal * 0.7);
      }
      room.recentEvents.unshift({
        id: "ev_" + now + "_" + Math.random().toString(36).slice(2, 5),
        text: `💦 ${displayName} ភ្លាត់ជើងរអិល -${slipVal.toFixed(1)}!`,
        team: effectiveTeam,
        playerName: displayName,
        delta: -slipVal,
        ts: now
      });
    } else if (type === "skill") {
      if (skillType === "pull") {
        const pullVal = 2.5;
        if (effectiveTeam === "red") {
          room.tugScore = Math.max(-room.targetSteps, room.tugScore - pullVal);
        } else {
          room.tugScore = Math.min(room.targetSteps, room.tugScore + pullVal);
        }
        if (player) player.pullTotal = Number((player.pullTotal + pullVal).toFixed(2));
        room.recentEvents.unshift({
          id: "sk_" + now,
          text: `⚡ ${displayName} ប្រើជំនាញទាញផ្លេកបន្ទោរ +2.5!`,
          team: effectiveTeam,
          playerName: displayName,
          delta: pullVal,
          ts: now
        });
      } else if (skillType === "shield") {
        room.redShieldUntil = now + 6500;
        room.recentEvents.unshift({
          id: "sk_" + now,
          text: `🛡️ ${displayName} បើកខែលបោះយុថ្កាការពារក្រុម!`,
          team: effectiveTeam,
          playerName: displayName,
          delta: 0,
          ts: now
        });
      } else if (skillType === "freeze") {
        room.blueFrozenUntil = now + 5200;
        room.recentEvents.unshift({
          id: "sk_" + now,
          text: `❄️ ${displayName} បង្កកគូប្រកួត ៥ វិនាទី!`,
          team: effectiveTeam,
          playerName: displayName,
          delta: 0,
          ts: now
        });
      }
    } else if (type === "host_sync") {
      if (typeof req.body.tugScore === "number") {
        room.tugScore = Math.max(-room.targetSteps, Math.min(room.targetSteps, req.body.tugScore));
      }
    }

    if (room.recentEvents.length > 15) {
      room.recentEvents.length = 15;
    }

    if (room.tugScore <= -room.targetSteps) {
      room.tugScore = -room.targetSteps;
      room.status = "FINISHED";
      room.winner = "red";
      broadcastRoomState(room, "match:finished");
    } else if (room.tugScore >= room.targetSteps) {
      room.tugScore = room.targetSteps;
      room.status = "FINISHED";
      room.winner = "blue";
      broadcastRoomState(room, "match:finished");
    } else {
      broadcastRoomState(room, "room:action");
    }

    res.json({ success: true, room: serializeRoom(room) });
  });

  // Vite middleware for development or static serving for production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*all', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  let retries = 0;
  const listenWithRetry = () => {
    const server = app.listen(PORT, "0.0.0.0", () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });

    server.on("error", (err: any) => {
      if (err.code === "EADDRINUSE" && retries < 15) {
        retries++;
        console.log(`Port ${PORT} in use, retrying (${retries}/15) in 400ms...`);
        setTimeout(() => {
          try {
            server.close();
          } catch {}
          listenWithRetry();
        }, 400);
      } else {
        console.error("Server error:", err);
      }
    });

    const shutdown = () => {
      server.close(() => process.exit(0));
    };
    process.once("SIGTERM", shutdown);
    process.once("SIGINT", shutdown);
  };

  listenWithRetry();
}

startServer();
