import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import "dotenv/config";
import { gatherIntelligence } from "./server/geminiService.js";
import type { OSINTMode } from "./src/types.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const parsedPort = Number.parseInt(process.env.PORT || "3000", 10);
const PORT = Number.isInteger(parsedPort) && parsedPort > 0 && parsedPort <= 65_535 ? parsedPort : 3000;
const ALLOWED_MODES = new Set<OSINTMode>(["maltego", "epieos", "maigret", "googledorking"]);
const requestBuckets = new Map<string, { count: number; resetAt: number }>();

function cleanText(value: unknown, maxLength: number): string | undefined {
  if (typeof value !== "string") return undefined;
  const cleaned = value.trim();
  if (!cleaned || cleaned.length > maxLength || /[\u0000-\u001f\u007f]/.test(cleaned)) {
    return undefined;
  }
  return cleaned;
}

function rateLimit(namespace: string, limit: number, windowMs: number): express.RequestHandler {
  return (req, res, next) => {
    const now = Date.now();
    const key = `${namespace}:${req.ip || req.socket.remoteAddress || "unknown"}`;
    const bucket = requestBuckets.get(key);
    if (!bucket || bucket.resetAt <= now) {
      requestBuckets.set(key, { count: 1, resetAt: now + windowMs });
      next();
      return;
    }
    if (bucket.count >= limit) {
      res.setHeader("Retry-After", Math.ceil((bucket.resetAt - now) / 1000));
      res.status(429).json({ error: "Too many requests. Please try again later." });
      return;
    }
    bucket.count += 1;
    next();
  };
}

const MAIGRET_SITES = [
  { name: 'Instagram', url: 'https://www.instagram.com/{}', errorMsg: 'Page Not Found' },
  { name: 'Twitter', url: 'https://twitter.com/{}', errorMsg: 'This account doesn’t exist' },
  { name: 'Facebook', url: 'https://www.facebook.com/{}', errorMsg: 'content isn\'t available' },
  { name: 'GitHub', url: 'https://github.com/{}', errorMsg: '404' },
  { name: 'Reddit', url: 'https://www.reddit.com/user/{}', errorMsg: '404' },
  { name: 'YouTube', url: 'https://www.youtube.com/@{}', errorMsg: '404' },
  { name: 'LinkedIn', url: 'https://www.linkedin.com/in/{}', errorMsg: '404' },
  { name: 'TikTok', url: 'https://www.tiktok.com/@{}', errorMsg: '404' },
  { name: 'Pinterest', url: 'https://www.pinterest.com/{}', errorMsg: '404' },
  { name: 'Medium', url: 'https://medium.com/@{}', errorMsg: '404' },
  { name: 'Twitch', url: 'https://www.twitch.tv/{}', errorMsg: '404' },
  { name: 'Steam', url: 'https://steamcommunity.com/id/{}', errorMsg: '404' },
  { name: 'SoundCloud', url: 'https://soundcloud.com/{}', errorMsg: '404' },
  { name: 'Spotify', url: 'https://open.spotify.com/user/{}', errorMsg: '404' },
  { name: 'Vimeo', url: 'https://vimeo.com/{}', errorMsg: '404' },
  { name: 'Behance', url: 'https://www.behance.net/{}', errorMsg: '404' },
  { name: 'Dribbble', url: 'https://dribbble.com/{}', errorMsg: '404' },
  { name: 'Flickr', url: 'https://www.flickr.com/people/{}', errorMsg: '404' },
  { name: 'Letterboxd', url: 'https://letterboxd.com/{}', errorMsg: '404' },
  { name: 'Codecademy', url: 'https://www.codecademy.com/profiles/{}', errorMsg: '404' },
  { name: 'DeviantArt', url: 'https://www.deviantart.com/{}', errorMsg: '404' },
  { name: 'Goodreads', url: 'https://www.goodreads.com/{}', errorMsg: '404' },
  { name: 'GitLab', url: 'https://gitlab.com/{}', errorMsg: '404' },
  { name: 'Bitbucket', url: 'https://bitbucket.org/{}/', errorMsg: '404' },
  { name: 'Tumblr', url: 'https://{}.tumblr.com', errorMsg: '404' },
  { name: 'Dev.to', url: 'https://dev.to/{}', errorMsg: '404' },
  { name: 'Kaggle', url: 'https://www.kaggle.com/{}', errorMsg: '404' },
  { name: 'Quora', url: 'https://www.quora.com/profile/{}', errorMsg: '404' },
  { name: 'ProductHunt', url: 'https://www.producthunt.com/@{}', errorMsg: '404' },
  { name: 'AngelList', url: 'https://angel.co/u/{}', errorMsg: '404' },
  { name: 'About.me', url: 'https://about.me/{}', errorMsg: '404' },
  { name: 'Keybase', url: 'https://keybase.io/{}', errorMsg: '404' },
  { name: 'Patreon', url: 'https://www.patreon.com/{}', errorMsg: '404' },
  { name: 'Discord', url: 'https://discord.com/users/{}', errorMsg: '404' },
  { name: 'Slack', url: 'https://{}.slack.com', errorMsg: '404' },
  { name: 'Telegram', url: 'https://t.me/{}', errorMsg: '404' },
  { name: 'Snapchat', url: 'https://www.snapchat.com/add/{}', errorMsg: '404' },
  { name: 'Mastodon', url: 'https://mastodon.social/@{}', errorMsg: '404' },
  { name: 'BuyMeACoffee', url: 'https://www.buymeacoffee.com/{}', errorMsg: '404' },
  { name: 'Ko-fi', url: 'https://ko-fi.com/{}', errorMsg: '404' },
  { name: 'Linktree', url: 'https://linktr.ee/{}', errorMsg: '404' },
  { name: 'Carrd', url: 'https://{}.carrd.co', errorMsg: '404' },
  { name: 'Substack', url: 'https://{}.substack.com', errorMsg: '404' },
  { name: 'Gumroad', url: 'https://{}.gumroad.com', errorMsg: '404' },
  { name: 'Itch.io', url: 'https://{}.itch.io', errorMsg: '404' },
  { name: 'Bandcamp', url: 'https://bandcamp.com/{}', errorMsg: '404' },
  { name: 'Mixcloud', url: 'https://www.mixcloud.com/{}/', errorMsg: '404' },
  { name: 'Last.fm', url: 'https://www.last.fm/user/{}', errorMsg: '404' },
  { name: 'Trakt', url: 'https://trakt.tv/users/{}', errorMsg: '404' },
  { name: 'MyAnimeList', url: 'https://myanimelist.net/profile/{}', errorMsg: '404' },
  { name: 'Strava', url: 'https://www.strava.com/athletes/{}', errorMsg: '404' },
  { name: 'AllTrails', url: 'https://www.alltrails.com/members/{}', errorMsg: '404' },
  { name: 'Komoot', url: 'https://www.komoot.com/user/{}', errorMsg: '404' },
  { name: 'Chess.com', url: 'https://www.chess.com/member/{}', errorMsg: '404' },
  { name: 'Lichess', url: 'https://lichess.org/@/{}', errorMsg: '404' },
  { name: 'HackerRank', url: 'https://www.hackerrank.com/{}', errorMsg: '404' },
  { name: 'LeetCode', url: 'https://leetcode.com/{}', errorMsg: '404' },
  { name: 'Codeforces', url: 'https://codeforces.com/profile/{}', errorMsg: '404' },
  { name: 'Topcoder', url: 'https://www.topcoder.com/members/{}', errorMsg: '404' },
  { name: 'TryHackMe', url: 'https://tryhackme.com/p/{}', errorMsg: '404' },
  { name: 'HackTheBox', url: 'https://www.hackthebox.eu/profile/{}', errorMsg: '404' },
  { name: 'Bugcrowd', url: 'https://bugcrowd.com/{}', errorMsg: '404' },
  { name: 'HackerOne', url: 'https://hackerone.com/{}', errorMsg: '404' },
];

async function startServer() {
  const app = express();
  app.disable("x-powered-by");
  if (process.env.TRUST_PROXY === "true") app.set("trust proxy", 1);

  app.use((req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "DENY");
    res.setHeader("Referrer-Policy", "no-referrer");
    res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
    res.setHeader("Cross-Origin-Resource-Policy", "same-site");
    if (process.env.NODE_ENV === "production") {
      res.setHeader(
        "Content-Security-Policy",
        "default-src 'self'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'; img-src 'self' data: https:; font-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self'",
      );
      if (req.secure) {
        res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
      }
    }

    const configuredOrigins = (process.env.ALLOWED_ORIGINS || "")
      .split(",")
      .map((origin) => origin.trim())
      .filter(Boolean);
    const origin = req.headers.origin;
    if (origin && configuredOrigins.includes(origin)) {
      res.setHeader("Access-Control-Allow-Origin", origin);
      res.setHeader("Vary", "Origin");
      res.setHeader("Access-Control-Allow-Headers", "Content-Type");
      res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
    }
    if (req.method === "OPTIONS") {
      res.sendStatus(origin && configuredOrigins.includes(origin) ? 204 : 403);
      return;
    }
    next();
  });
  app.use(express.json({ limit: "32kb", strict: true }));
  app.use("/api", rateLimit("api", 60, 60_000));

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  app.post("/api/investigate", rateLimit("investigate", 8, 60_000), async (req, res, next) => {
    try {
      const target = cleanText(req.body?.target, 320);
      const mode = req.body?.mode as OSINTMode;
      if (!target || !ALLOWED_MODES.has(mode)) {
        res.status(400).json({ error: "A valid target and investigation mode are required." });
        return;
      }

      const rawDetails = req.body?.details as Record<string, unknown> | undefined;
      const details =
        rawDetails && typeof rawDetails === "object" && !Array.isArray(rawDetails)
          ? Object.fromEntries(
              ["email", "phone", "name"]
                .map((key) => [key, cleanText(rawDetails[key], 320)] as const)
                .filter((entry): entry is [string, string] => Boolean(entry[1])),
            )
          : undefined;

      const result = await gatherIntelligence(target, mode, details);
      res.json(result);
    } catch (error) {
      next(error);
    }
  });

  // Maigret API Endpoint
  app.get("/api/maigret/:username", async (req, res) => {
    const username = cleanText(req.params.username, 64);
    if (!username || !/^[a-zA-Z0-9._-]+$/.test(username)) {
      res.status(400).json({ error: "Invalid username." });
      return;
    }

    const resolvedResults = [];
    const batchSize = 12; // Increased batch size
    for (let i = 0; i < MAIGRET_SITES.length; i += batchSize) {
      const batch = MAIGRET_SITES.slice(i, i + batchSize);
      const batchChecks = batch.map(async (site) => {
        const url = site.url.replace('{}', username);
        try {
          const response = await fetch(url, {
            headers: {
              'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/115.0.0.0 Safari/537.36',
              'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8',
            },
            signal: AbortSignal.timeout(15000) // Increased timeout per site
          });

          if (response.status === 404) return null;

          if (response.status === 200) {
            const text = await response.text();
            const lowerText = text.toLowerCase();
            const lowerError = site.errorMsg.toLowerCase();
            
            // Heuristics for "not found" pages that return 200
            if (lowerText.includes(lowerError)) return null;
            if (lowerText.includes('page not found') || lowerText.includes('user not found') || lowerText.includes('account not found') || lowerText.includes('profile not found') || lowerText.includes('doesn\'t exist')) return null;

            let title = '';
            const titleMatch = text.match(/<title>(.*?)<\/title>/i);
            if (titleMatch && titleMatch[1]) {
              title = titleMatch[1].trim();
            }

            return { 
              platform: site.name, 
              url: url, 
              status: 'found',
              metadata: {
                title: title,
                timestamp: new Date().toISOString()
              }
            };
          }
          return null;
        } catch (error) {
          return null;
        }
      });
      
      const batchResults = await Promise.all(batchChecks);
      resolvedResults.push(...batchResults.filter(r => r !== null));
      
      // Short delay between batches to avoid rate limiting
      if (i + batchSize < MAIGRET_SITES.length) {
        await new Promise(resolve => setTimeout(resolve, 100));
      }
    }

    res.json({ username, found: resolvedResults });
  });

  // Epieos API Endpoint (Email & Phone Intelligence)
  app.get("/api/epieos", async (req, res) => {
    const email = cleanText(req.query.email, 320);
    const phone = cleanText(req.query.phone, 32);
    const name = cleanText(req.query.name, 160);
    if (!email && !phone && !name) {
      res.status(400).json({ error: "Provide an email, phone number, or name." });
      return;
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: "Invalid email address." });
      return;
    }
    if (phone && !/^\+?[0-9 ()-]{5,32}$/.test(phone)) {
      res.status(400).json({ error: "Invalid phone number." });
      return;
    }

    const found = [];
    
    if (email) {
      const domain = email.split('@')[1];
      found.push({ type: 'email_provider', value: domain, platform: 'MX Record' });
    }

    if (phone) {
      found.push({ type: 'phone', value: phone, platform: 'User supplied' });
    }

    if (name) {
      found.push({ type: 'person', value: name, platform: 'Identity' });
    }

    res.json({ found });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, "dist");
    app.use(express.static(distPath, { dotfiles: "deny", index: false }));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.use((error: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    const invalidJson = error instanceof SyntaxError;
    const category = invalidJson ? "Invalid JSON" : "Upstream request failure";
    console.error(`[server] ${category}`);
    res
      .status(invalidJson ? 400 : 500)
      .json({ error: invalidJson ? "Request body must be valid JSON." : "The request could not be completed." });
  });

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch((error: unknown) => {
  console.error("[server] Startup failed");
  process.exitCode = 1;
});
