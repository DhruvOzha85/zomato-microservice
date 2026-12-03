import { useState } from "react";
import { AlertTriangle, Play } from "lucide-react";
import { StudioLayout } from "@/layouts/StudioLayout";
import { publicApi, customerApi, riderApi } from "@/api/client";
import { Button, Card } from "@/components/ui/Primitives";

const ENDPOINT_GROUPS = [
  {
    group: "Gateway",
    items: [{ id: "gw-health", method: "GET", path: "/health", auth: "none", body: "" }],
  },
  {
    group: "Customer Auth",
    items: [
      { id: "c-reg", method: "POST", path: "/api/auth/register", auth: "none", body: '{\n  "name": "Test User",\n  "email": "test@example.com",\n  "password": "password123"\n}' },
      { id: "c-login", method: "POST", path: "/api/auth/login", auth: "none", body: '{\n  "email": "test@example.com",\n  "password": "password123"\n}' },
    ],
  },
  {
    group: "Restaurant",
    items: [
      { id: "r-list", method: "GET", path: "/api/restaurants", auth: "none", body: "" },
      { id: "r-create", method: "POST", path: "/api/restaurants", auth: "none", unsafe: true, body: '{\n  "name": "Demo Kitchen",\n  "address": "123 Park St"\n}' },
      { id: "f-list", method: "GET", path: "/api/restaurants/:restaurantId/foods", auth: "none", body: "" },
      { id: "f-create", method: "POST", path: "/api/restaurants/:restaurantId/foods", auth: "none", unsafe: true, body: '{\n  "name": "Paneer Tikka",\n  "price": 280\n}' },
    ],
  },
  {
    group: "Orders",
    items: [
      { id: "o-list", method: "GET", path: "/api/orders", auth: "customer", body: "" },
      { id: "o-create", method: "POST", path: "/api/orders", auth: "customer", body: '{\n  "restaurantId": "RESTAURANT_ID",\n  "items": [{"name": "Paneer Tikka", "quantity": 1}],\n  "totalAmount": 280,\n  "deliveryAddress": "Navrangpura"\n}' },
      { id: "o-cancel", method: "PATCH", path: "/api/orders/:id/cancel", auth: "customer", body: "" },
    ],
  },
  {
    group: "Rider Auth & Delivery",
    items: [
      { id: "ri-profile", method: "GET", path: "/api/riders/profile", auth: "rider", body: "" },
      { id: "ri-online", method: "PATCH", path: "/api/riders/status/online", auth: "rider", body: "" },
      { id: "ri-req", method: "POST", path: "/api/riders/delivery/request", auth: "none", unsafe: true, body: '{\n  "orderId": "1",\n  "restaurantId": "RESTAURANT_ID",\n  "pickupAddress": "Kitchen",\n  "deliveryAddress": "Customer"\n}' },
      { id: "ri-cancel", method: "POST", path: "/api/riders/delivery/:taskId/cancel", auth: "none", unsafe: true, body: "" },
    ],
  },
];

export function DevApiConsolePage() {
  const [selected, setSelected] = useState(ENDPOINT_GROUPS[0].items[0]);
  const [pathInput, setPathInput] = useState(ENDPOINT_GROUPS[0].items[0].path);
  const [bodyInput, setBodyInput] = useState(ENDPOINT_GROUPS[0].items[0].body);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const selectEndpoint = (ep) => {
    setSelected(ep);
    setPathInput(ep.path);
    setBodyInput(ep.body);
    setResult(null);
  };

  const execute = async () => {
    if (selected.unsafe) {
      const ok = window.confirm(
        `SECURITY WARNING: ${selected.method} ${pathInput} has no backend authentication/authorization. Confirm you want to run this LOCAL DEV request?`
      );
      if (!ok) return;
    }

    setLoading(true);
    const start = performance.now();
    try {
      const client =
        selected.auth === "customer"
          ? customerApi
          : selected.auth === "rider"
          ? riderApi
          : publicApi;
      const parsedBody = bodyInput.trim() ? JSON.parse(bodyInput) : undefined;
      const res = await client.request({
        method: selected.method,
        url: pathInput,
        data: parsedBody,
      });
      setResult({
        status: res.status,
        durationMs: Math.round(performance.now() - start),
        data: res.data,
      });
    } catch (err) {
      setResult({
        status: err.status || "ERR",
        durationMs: Math.round(performance.now() - start),
        data: err.data || { message: err.message },
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <StudioLayout>
      <span className="text-xs font-bold uppercase tracking-widest text-[#e86d51]">
        Local Development Only
      </span>
      <h1 className="mt-1 font-editorial text-4xl">Developer API Console</h1>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5 space-y-4">
          {ENDPOINT_GROUPS.map((g) => (
            <Card key={g.group} className="p-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#5a5260]">{g.group}</h3>
              <div className="mt-2 space-y-1.5">
                {g.items.map((ep) => (
                  <button
                    key={ep.id}
                    type="button"
                    onClick={() => selectEndpoint(ep)}
                    className={`w-full flex items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-semibold cursor-pointer ${
                      selected.id === ep.id
                        ? "bg-[#28232d] text-white"
                        : "hover:bg-[#faf6f0] text-[#28232d]"
                    }`}
                  >
                    <span>
                      <span className="font-mono mr-2 text-[#e86d51]">{ep.method}</span>
                      {ep.path}
                    </span>
                    {ep.unsafe && <AlertTriangle className="h-3.5 w-3.5 text-amber-500 shrink-0" />}
                  </button>
                ))}
              </div>
            </Card>
          ))}
        </div>

        <div className="lg:col-span-7">
          <Card className="p-6 space-y-4">
            {selected.unsafe && (
              <div className="flex items-start gap-2.5 rounded-xl bg-amber-50 border border-amber-300 p-3 text-xs text-amber-950">
                <AlertTriangle className="h-4 w-4 shrink-0 text-amber-700" />
                <span>
                  Unauthenticated backend mutation. Use only against local dev services; avoid duplicating auto-dispatched delivery tasks.
                </span>
              </div>
            )}

            <div className="flex items-center gap-3">
              <span className="rounded-lg bg-[#28232d] px-3 py-2 font-mono text-xs font-bold text-white">
                {selected.method}
              </span>
              <input
                value={pathInput}
                onChange={(e) => setPathInput(e.target.value)}
                className="h-10 flex-1 rounded-xl border border-[#28232d]/15 px-3 font-mono text-xs"
              />
              <Button size="sm" variant="coral" onClick={execute} disabled={loading}>
                <Play className="h-3.5 w-3.5" /> {loading ? "Running..." : "Execute"}
              </Button>
            </div>

            <p className="text-xs text-[#5a5260]">
              Auth mode: <strong>{selected.auth}</strong>
            </p>

            {selected.method !== "GET" && (
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-[#5a5260]">
                  JSON Body
                </label>
                <textarea
                  rows={6}
                  value={bodyInput}
                  onChange={(e) => setBodyInput(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#28232d]/15 p-3 font-mono text-xs"
                />
              </div>
            )}

            {result && (
              <div className="rounded-2xl bg-[#1d1822] p-4 text-xs text-[#faf6f0]">
                <div className="flex items-center justify-between border-b border-white/10 pb-2 mb-3">
                  <span>HTTP Status: <strong className="text-[#eab957]">{result.status}</strong></span>
                  <span>Duration: {result.durationMs} ms</span>
                </div>
                <pre className="overflow-x-auto font-mono text-[11px] leading-relaxed">
                  {JSON.stringify(result.data, null, 2)}
                </pre>
              </div>
            )}
          </Card>
        </div>
      </div>
    </StudioLayout>
  );
}
