import { useEffect, useRef, useState } from "react";
import "./App.css";
import Battle from "./components/Battle";
import { constants } from "./constants";
import { useDispatch, useSelector } from "react-redux";
import { setActive, setAttack, setMatch } from "./store/battleSlice";
import { socket } from "./socket";
import ResultModal from "./components/ResultModal";

const fetchMatchDetails = async (p) => {
  const responseData = await fetch(`${constants.baseUrl}/play/?id=${p}`);
  const response = await responseData.json();
  const matchId = response.matchId;
  const match = response.match;
  return {
    matchId,
    match,
  };
};

function App() {
  const [user, setUser] = useState("");
  const [joining, setJoining] = useState(false);
  const dispatch = useDispatch();
  const matchId = useSelector((state) => state.battle.matchId);
  const [toast, setToast] = useState("");

  const matchIdRef = useRef("");

  useEffect(() => {
    matchIdRef.current = matchId;
  }, [matchId]);

  useEffect(() => {
    let timer;
    let wasDisconnected = false;
    const showError = (message) => {
      setToast(message);
      clearTimeout(timer);
      timer = setTimeout(() => setToast(""), 3000);
    };
    const onActionError = ({ message }) =>
      showError(message || "Something went wrong");

    const onDisconnect = (reason) => {
      wasDisconnected = true;
      showError(`Disconnected (${reason}). Reconnecting...`);
      // The client only auto-reconnects for network-level reasons; if the
      // server closed the socket on purpose, reconnect manually.
      if (reason === "io server disconnect") {
        socket.connect();
      }
    };

    const onConnect = () => {
      // Back online after a drop: the server forgot our room, so rejoin it.
      if (wasDisconnected && matchIdRef.current) {
        socket.emit("rejoin-room", { roomName: matchIdRef.current });
      }
      wasDisconnected = false;
    };

    // Server heartbeat: the client auto-replies with a pong. A ping arriving
    // means the connection is alive, so clear any stale "disconnected" toast.
    const onPing = () => {
      if (!wasDisconnected) setToast((t) => (t.startsWith("Disconnected") ? "" : t));
    };

    socket.connect(); // no-op if already connected; reconnects after StrictMode's dev remount
    socket.on("action-error", onActionError);
    socket.on("disconnect", onDisconnect);
    socket.on("connect", onConnect);
    socket.io.on("ping", onPing);
    return () => {
      clearTimeout(timer);
      socket.off("action-error", onActionError);
      socket.off("disconnect", onDisconnect);
      socket.off("connect", onConnect);
      socket.io.off("ping", onPing);
      socket.close();
    };
  }, []);

  const joinMatch = async () => {
    if (!user.trim() || joining) {
      return;
    }
    setJoining(true);
    const { match, matchId } = await fetchMatchDetails(user);

    socket.emit("join-room", { roomName: matchId, match });
    socket.on("notification", ({ match }) => {
      dispatch(
        setMatch({
          matchId,
          match,
          user,
        }),
      );
    });
    dispatch(
      setMatch({
        matchId,
        match,
        user,
      }),
    );

    socket.on("team-update-active", ({ match, actionBy }) => {
      dispatch(
        setActive({
          match,
          actionBy,
          currentUser: user,
        }),
      );
    });

    socket.on("team-update-attack", ({ match, actionBy }) => {
      dispatch(
        setAttack({
          match,
          actionBy,
          currentUser: user,
        }),
      );
    });

    socket.on("ENDED", ({ match, actionBy, winner }) => {
      dispatch(
        setAttack({
          match,
          actionBy,
          currentUser: user,
          winner,
          status: "ENDED",
        }),
      );
    });
  };

  return (
    <div className="app">
      {matchId ? (
        <Battle />
      ) : (
        <main className="lobby">
          <div className="lobby__logo" aria-hidden="true" />
          <h1 className="lobby__title">
            Pokémon <span>Arena</span>
          </h1>
          <p className="lobby__tag">
            Two trainers. One arena. Last team standing wins.
          </p>
          <form
            className="lobby__form"
            onSubmit={(e) => {
              e.preventDefault();
              joinMatch();
            }}
          >
            <label htmlFor="trainer">Trainer name</label>
            <input
              id="trainer"
              type="text"
              value={user}
              placeholder="Ash"
              maxLength={20}
              autoComplete="off"
              autoFocus
              onChange={(e) => setUser(e.target.value)}
            />
            <button
              className="btn btn--primary"
              disabled={!user.trim() || joining}
            >
              {joining ? "Entering…" : "Enter Arena"}
            </button>
          </form>
        </main>
      )}
      <ResultModal />
      {toast && (
        <div className="toast" role="alert">
          {toast}
        </div>
      )}
    </div>
  );
}

export default App;
