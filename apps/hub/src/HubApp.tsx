import { useEffect, useMemo, useState } from "react";
import { games } from "./games";

type RouteState =
  | { kind: "hub" }
  | { kind: "game"; route: string };

function getRouteFromPath(pathname: string): RouteState {
  const matchedGame = games.find((game) => pathname === game.route);
  return matchedGame ? { kind: "game", route: matchedGame.route } : { kind: "hub" };
}

export function HubApp() {
  const [routeState, setRouteState] = useState<RouteState>(() =>
    getRouteFromPath(window.location.pathname),
  );

  useEffect(() => {
    const onPopState = () => {
      setRouteState(getRouteFromPath(window.location.pathname));
    };

    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const activeGame = useMemo(
    () =>
      routeState.kind === "game"
        ? games.find((game) => game.route === routeState.route) ?? null
        : null,
    [routeState],
  );

  const openGame = (route: string) => {
    window.history.pushState({}, "", route);
    setRouteState({ kind: "game", route });
  };

  if (activeGame !== null) {
    const GameComponent = activeGame.component;

    return <GameComponent />;
  }

  return (
    <main className="hubShell">
      <section className="heroPanel">
        <p className="eyebrow">Public Monorepo</p>
        <h1>GameHub</h1>
        <p className="heroText">
          A shared workspace for multiple web games. Each game lives in its own
          folder, documents its own design and research, and can be expanded by
          a separate agent without rewriting the whole repository.
        </p>
      </section>

      <section className="gameListSection">
        <div className="sectionHeader">
          <div>
            <p className="eyebrow">Games</p>
            <h2>Available Builds</h2>
          </div>
          <span className="sectionMeta">{games.length} registered</span>
        </div>

        <div className="gameGrid">
          {games.map((game) => (
            <article className="gameCard" key={game.id}>
              <div className="gameCard__top">
                <p className="gameCard__status">{game.status}</p>
                <h3>{game.title}</h3>
                <p>{game.summary}</p>
              </div>
              <div className="gameCard__body">
                <p>{game.description}</p>
                <ul className="metaList">
                  <li>Owner: {game.owner}</li>
                  <li>Route: {game.route}</li>
                  <li>Docs: {game.docsPath ?? "n/a"}</li>
                </ul>
              </div>
              <button className="launchButton" onClick={() => openGame(game.route)} type="button">
                Open Game
              </button>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
