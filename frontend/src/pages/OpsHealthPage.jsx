import { useQuery } from "@tanstack/react-query";
import { Activity, CheckCircle2, RefreshCw, XCircle } from "lucide-react";
import { StudioLayout } from "@/layouts/StudioLayout";
import { healthApiService } from "@/api/healthApi";
import { queryKeys } from "@/api/queryKeys";
import { Button, Card, Skeleton } from "@/components/ui/Primitives";
import { formatDate } from "@/utils/format";

export function OpsHealthPage() {
  const { data: services = [], isLoading, isFetching, refetch } = useQuery({
    queryKey: queryKeys.health,
    queryFn: healthApiService.checkAll,
  });

  return (
    <StudioLayout>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#91a987]">
            Operations Monitor
          </span>
          <h1 className="mt-1 font-editorial text-4xl text-[#28232d]">Service Health</h1>
          <p className="mt-1 text-sm text-[#5a5260]">
            Independently pings API Gateway (:4000) and all three downstream microservices (:5001, :5002, :5003).
          </p>
        </div>

        <Button variant="outline" size="sm" onClick={() => refetch()} disabled={isFetching}>
          <RefreshCw className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`} />
          {isFetching ? "Checking..." : "Refresh All"}
        </Button>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
        {isLoading ? (
          [1, 2, 3, 4].map((n) => <Skeleton key={n} className="h-44 rounded-2xl" />)
        ) : (
          services.map((svc) => {
            const online = svc.status === "online";
            return (
              <Card key={svc.key} className="p-6">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-[#5a5260]">
                      Port :{svc.port}
                    </span>
                    <h2 className="mt-1 font-editorial text-2xl">{svc.name}</h2>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                      online ? "bg-emerald-100 text-emerald-800" : "bg-red-100 text-red-800"
                    }`}
                  >
                    {online ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
                    {online ? "ONLINE" : "OFFLINE"}
                  </span>
                </div>

                <div className="mt-5 space-y-1.5 text-xs text-[#5a5260]">
                  <p>
                    <strong>Endpoint:</strong> <span className="font-mono">{svc.url}</span>
                  </p>
                  <p>
                    <strong>Latency:</strong> {svc.durationMs} ms
                  </p>
                  <p>
                    <strong>Last Checked:</strong> {formatDate(svc.checkedAt)}
                  </p>
                  {svc.error && (
                    <p className="mt-2 rounded-xl bg-red-50 p-2.5 text-red-700 font-medium">
                      Error: {svc.error}
                    </p>
                  )}
                </div>
              </Card>
            );
          })
        )}
      </div>

      <div className="mt-6 flex items-center gap-2 text-xs text-[#5a5260]">
        <Activity className="h-4 w-4 text-[#e86d51]" />
        <span>
          Gateway health alone does not imply downstream service availability—each service is checked independently.
        </span>
      </div>
    </StudioLayout>
  );
}
