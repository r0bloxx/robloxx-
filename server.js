const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const PORT = process.env.PORT || 3000;
const SERVER_IP = process.env.SERVER_IP || "192.168.1.50";
const GAME_PORT = Number(process.env.GAME_PORT || 64989);

const ASSETS_DIR = path.join(__dirname, "assets");
const PUBLIC_DIR = path.join(__dirname, "public");

if (fs.existsSync(PUBLIC_DIR)) {
  app.use(express.static(PUBLIC_DIR));
}

app.get("/api/status", (req, res) => {
  res.status(200).json({
    status: "online",
    site: "r0bloxx",
    targetServerIp: SERVER_IP,
    gamePort: GAME_PORT
  });
});

app.get("/Setting/QuietGet/:group", (req, res) => {
  res.json({});
});

app.get("/v1/settings/application", (req, res) => {
  res.json({
    applicationSettings: {}
  });
});

app.all(["/Login/Negotiate.ashx", "/v2/login", "/v1/authentication-ticket"], (req, res) => {
  res.json({
    authenticated: true,
    userId: 1,
    username: "Player1"
  });
});

app.all("/Game/PlaceLauncher.ashx", (req, res) => {
  const placeId = req.query.placeId || (req.body && req.body.placeId) || "1818";
  const baseUrl = `${req.protocol}://${req.get("host")}`;

  res.json({
    jobId: `job-${placeId}-1`,
    status: 2,
    joinScriptUrl: `${baseUrl}/Game/Join.ashx?placeId=${encodeURIComponent(placeId)}`,
    authenticationUrl: `${baseUrl}/Login/Negotiate.ashx`,
    authenticationTicket: "r0bloxx-local-ticket"
  });
});

app.all("/Game/Join.ashx", (req, res) => {
  const placeId = Number(req.query.placeId || (req.body && req.body.placeId) || 1818);
  const baseUrl = `${req.protocol}://${req.get("host")}`;

  res.json({
    ClientPort: 0,
    MachineAddress: SERVER_IP,
    ServerPort: GAME_PORT,
    PlaceId: placeId,
    UserId: 1,
    UserName: "Player1",
    CharacterAppearance: `${baseUrl}/v1.1/avatar-fetch/?userId=1`,
    MembershipType: "None",
    AccountAge: 365,
    IsRobloxPlace: true
  });
});

app.get("/v1.1/avatar-fetch/", (req, res) => {
  res.json({
    resolvedAvatarType: "R6",
    equippedAssetIds: []
  });
});

app.get("/asset/", (req, res) => {
  const assetId = req.query.id;
  if (!assetId) {
    return res.status(400).send("Missing id parameter");
  }

  const safeName = path.basename(String(assetId));
  const filePath = path.join(ASSETS_DIR, safeName);

  if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
    return res.sendFile(filePath);
  }

  return res.status(404).send(`Asset ${safeName} not found in /assets`);
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`r0bloxx running on port ${PORT} -> Target game server ${SERVER_IP}:${GAME_PORT}`);
});