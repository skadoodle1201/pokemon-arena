import "dotenv/config";
import express from "express";
import cors from "cors";
import { Server } from "socket.io";
import { createServer } from "node:http";
import { selectRandomPokemon } from "./lib/pokemon/index.js";
import { attackPokemon, createMatch, setActivePokemon } from "./battle.js";

const app = express();

// CORS_ORIGIN: comma-separated list of allowed origins, e.g.
// "http://localhost:5173,https://arena.example.com". Unset/"*" allows all.
const corsOrigin = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(",").map((o) => o.trim())
  : "*";

app.use(cors({ origin: corsOrigin }));

app.use(express.json());

app.get("/pokemon", async (req, res) => {
  const pokemonSelection = await selectRandomPokemon();
  res.json({
    pokemonList: Object.values(pokemonSelection),
  });
});

app.get("/play", async (req, res) => {
  const playerId = req.query.id;
  const { matchId, match } = await createMatch(playerId);
  return res.json({
    matchId,
    match,
  });
});

const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: corsOrigin,
    methods: ["GET", "POST"],
  },
  // Heartbeat: server pings every 10s; if the client doesn't pong within 5s
  // (tab closed, network dropped, not listening), the server closes the socket.
  pingInterval: 10000,
  pingTimeout: 5000,
});

httpServer.listen(3000, () => {
  console.log("listening on port 3000");
});

const safe = (socket, handler) => (payload, ack) => {
  try {
    handler(payload);
    ack?.({ ok: true });
  } catch (err) {
    console.error(`[${socket.id}]`, err.message);
    socket.emit("action-error", { message: err.message });
    ack?.({ ok: false, error: err.message });
  }
};

io.on("connection", (socket) => {
  socket.on("disconnect", (reason) => {
    // reason is e.g. "ping timeout", "transport close", "client namespace disconnect"
    console.log(`Socket ${socket.id} disconnected: ${reason}`);
  });

  socket.on("error", (err) => {
    console.error(`[${socket.id}] socket error:`, err.message);
    socket.disconnect(true); // force-close the underlying connection
  });

  // Listen for the client's request to join a room
  socket.on(
    "join-room",
    safe(socket, ({ roomName, match }) => {
      socket.join(roomName);
      console.log(`Socket ${socket.id} joined room ${roomName}`);

      socket.to(roomName).emit("notification", {
        match,
      });
    }),
  );

  // Reconnected client re-enters its room silently (no notification broadcast).
  socket.on(
    "rejoin-room",
    safe(socket, ({ roomName }) => {
      socket.join(roomName);
    }),
  );

  socket.on(
    "active",
    safe(socket, ({ user, pokemon, matchId }) => {
      const match = setActivePokemon(matchId, {
        playerId: user,
        pokemon: pokemon,
      });
      io.to(matchId).emit("team-update-active", {
        match,
        actionBy: user,
      });
    }),
  );
  socket.on(
    "attack",
    safe(socket, ({ user, pokemon, matchId, move }) => {
      const { match, status, winner } = attackPokemon(matchId, {
        playerId: user,
        pokemon: pokemon,
        move,
      });
      if (status === "ENDED") {
        io.to(matchId).emit("ENDED", {
          match,
          actionBy: user,
          winner,
        });
      } else {
        io.to(matchId).emit("team-update-attack", {
          match,
          actionBy: user,
        });
      }
    }),
  );
});
