import React, { useMemo } from "react";
import { BrowserRouter, Routes, Route, useNavigate, useParams, Link } from "react-router-dom";
import { ComposableMap, Geographies, Geography } from "react-simple-maps";

// --- Data ---
const STATE_DELEGATIONS = {
  CA: { name: "California", total: 52, R: 9, D: 45 },
  FL: { name: "Florida", total: 28, R: 20, D: 8 },
  NY: { name: "New York", total: 26, R: 7, D: 19 },
  TX: { name: "Texas", total: 38, R: 25, D: 12, V: 1 },
};

const FAIR_OUTCOMES = {
  CA: { total: 52, R: 9, D: 43 },
  FL: { total: 28, R: 18, D: 10 },
  NY: { total: 26, R: 8, D: 18 },
  TX: { total: 38, R: 24, D: 14 },
};

const STATE_POLITICS = {
  CA: { governor: { name: "Gavin Newsom", party: "Democratic" }, senate: { D: 30, R: 10 }, house: { D: 60, R: 19, V: 1 } },
  FL: { governor: { name: "Ron DeSantis", party: "Republican" }, senate: { R: 28, D: 12 }, house: { R: 85, D: 35 } },
  NY: { governor: { name: "Kathy Hochul", party: "Democratic" }, senate: { D: 41, R: 22 }, house: { D: 103, R: 47 } },
  TX: { governor: { name: "Greg Abbott", party: "Republican" }, senate: { R: 20, D: 11 }, house: { R: 88, D: 62 } },
};

const geoUrl = "https://cdn.jsdelivr.net/npm/us-atlas@3/states-10m.json";

// --- Helper functions ---
function computeNationalTotals(map) {
  let R = 0, D = 0, total = 0;
  Object.values(map).forEach(({ R: r = 0, D: d = 0, total: t = 0 }) => {
    R += r; D += d; total += t;
  });
  return { R, D, total };
}

function majorityColor({ R = 0, D = 0 }) {
  if (R > D) return "#dc2626"; // red
  if (D > R) return "#2563eb"; // blue
  return "#9333ea"; // purple
}

function majorityLabel({ R = 0, D = 0 }) {
  if (R > D) return "R majority";
  if (D > R) return "D majority";
  return "Split";
}

// --- Components ---
function USMajorityMap({ view }) {
  const navigate = useNavigate();
  const DATA = view === "fair" ? FAIR_OUTCOMES : STATE_DELEGATIONS;

  return (
    <ComposableMap projection="geoAlbersUsa">
      <Geographies geography={geoUrl}>
        {({ geographies }) =>
          geographies.map((geo) => {
            const code = geo.properties.postal;
            const st = DATA[code];
            return (
              <Geography
                key={geo.rsmKey}
                geography={geo}
                fill={st ? majorityColor(st) : "#d1d5db"}
                stroke="#fff"
                style={{ cursor: "pointer" }}
                onClick={() => navigate(`/state/${code}`)}
              />
            );
          })
        }
      </Geographies>
    </ComposableMap>
  );
}

function HomePage() {
  const [view, setView] = React.useState("current");
  const totals = useMemo(() => {
    const src = view === "fair" ? FAIR_OUTCOMES : STATE_DELEGATIONS;
    return computeNationalTotals(src);
  }, [view]);

  return (
    <div style={{ padding: "1rem" }}>
      <h1>Fair Redistricting</h1>
      <USMajorityMap view={view} />
      <p>Republicans: {totals.R} · Democrats: {totals.D} · Total: {totals.total}</p>
      {view === "current" ? (
        <button onClick={() => setView("fair")}>Get Rid of Gerrymandering!</button>
      ) : (
        <button onClick={() => setView("current")}>Current Map</button>
      )}
    </div>
  );
}

function StatePage() {
  const { code } = useParams();
  const deleg = STATE_DELEGATIONS[code] || {};
  const fair = FAIR_OUTCOMES[code] || {};
  const gov = STATE_POLITICS[code]?.governor || {};
  const senate = STATE_POLITICS[code]?.senate || {};
  const house = STATE_POLITICS[code]?.house || {};

  return (
    <div style={{ padding: "1rem" }}>
      <h2>{deleg.name} ({code})</h2>
      <p>Governor: {gov.name} ({gov.party})</p>
      <p>State Senate: D {senate.D} · R {senate.R}</p>
      <p>State House: D {house.D} · R {house.R}</p>

      <h3>Current Districts</h3>
      <p>R {deleg.R} · D {deleg.D} {deleg.V ? `· Vacancies ${deleg.V}` : ""}</p>

      <h3>Fair Districts</h3>
      <p>R {fair.R} · D {fair.D}</p>

      <Link to="/">← Back to homepage</Link>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/state/:code" element={<StatePage />} />
      </Routes>
    </BrowserRouter>
  );
}