import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  Line,
  LineChart,
  ReferenceDot,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const BRAND = "#0b6b5f";
const MUTE = "#55605b";
const LINE = "#d8d6ce";

export function SegmentChart({ data }: { data: Array<{ label: string; pct: number; src: number }> }) {
  const rows = data.map((d) => ({ ...d, name: `${d.label} [${d.src}]` }));
  return (
    <div role="img" aria-label="Share of each customer segment that buys" className="h-[260px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={rows} layout="vertical" margin={{ left: 8, right: 24, top: 4, bottom: 4 }}>
          <CartesianGrid horizontal={false} stroke={LINE} />
          <XAxis type="number" domain={[0, 100]} unit="%" stroke={MUTE} tick={{ fontSize: 12 }} />
          <YAxis type="category" dataKey="name" width={170} stroke={MUTE} tick={{ fontSize: 12 }} />
          <Tooltip formatter={(v) => [`${v}%`, "Buys"]} cursor={{ fill: "#eceae3" }} />
          <Bar dataKey="pct" radius={[0, 3, 3, 0]} isAnimationActive>
            {rows.map((r) => (
              <Cell key={r.name} fill={BRAND} />
            ))}
            <LabelList dataKey="pct" position="right" formatter={(v) => `${v}%`} style={{ fontSize: 12, fill: "#14201c", fontWeight: 600 }} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

const PRICE_LABELS = ["Lowest", "Low", "Mid", "High", "Highest"];

export function PriceCurve({ curve, markerIndex }: { curve: Array<{ adoption: number }>; markerIndex: number }) {
  const rows = curve.map((c, i) => ({ price: PRICE_LABELS[i], adoption: c.adoption }));
  const marker = rows[markerIndex];
  return (
    <div role="img" aria-label="Share who buy at five price points" className="h-[230px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={rows} margin={{ left: 0, right: 16, top: 12, bottom: 4 }}>
          <CartesianGrid stroke={LINE} vertical={false} />
          <XAxis dataKey="price" stroke={MUTE} tick={{ fontSize: 12 }} />
          <YAxis domain={[0, 100]} unit="%" stroke={MUTE} tick={{ fontSize: 12 }} width={44} />
          <Tooltip formatter={(v) => [`${v}%`, "Buys"]} />
          <Line type="monotone" dataKey="adoption" stroke={BRAND} strokeWidth={3} dot={{ r: 4, fill: BRAND }} />
          {marker && (
            <ReferenceDot x={marker.price} y={marker.adoption} r={8} fill="#fff" stroke="#14201c" strokeWidth={2} />
          )}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function CompareChart({ data }: { data: Array<{ city: string; buys: number; hesitates: number; rejects: number }> }) {
  return (
    <div role="img" aria-label="Reaction mix by city" className="h-[220px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ left: 8, right: 16, top: 4, bottom: 4 }} stackOffset="expand">
          <CartesianGrid horizontal={false} stroke={LINE} />
          <XAxis type="number" tickFormatter={(v: number) => `${Math.round(v * 100)}%`} stroke={MUTE} tick={{ fontSize: 12 }} />
          <YAxis type="category" dataKey="city" width={90} stroke={MUTE} tick={{ fontSize: 12 }} />
          <Tooltip formatter={(v, name) => [`${v}%`, String(name)]} />
          <Bar dataKey="buys" name="Buys" stackId="a" fill="#0b6b5f" />
          <Bar dataKey="hesitates" name="Hesitates" stackId="a" fill="#e0a43a" />
          <Bar dataKey="rejects" name="Rejects" stackId="a" fill="#14201c" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
