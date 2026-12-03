import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, ShieldAlert, Store } from "lucide-react";
import { StudioLayout } from "@/layouts/StudioLayout";
import { restaurantApiService } from "@/api/restaurantApi";
import { healthApiService } from "@/api/healthApi";
import { queryKeys } from "@/api/queryKeys";
import { Button, Card, Skeleton } from "@/components/ui/Primitives";
import { ENV } from "@/config/env";

export function StudioOverviewPage() {
  const restaurantsQuery = useQuery({
    queryKey: queryKeys.restaurants,
    queryFn: restaurantApiService.getAll,
  });

  const healthQuery = useQuery({
    queryKey: queryKeys.health,
    queryFn: healthApiService.checkAll,
  });

  const restaurants = restaurantsQuery.data || [];
  const health = healthQuery.data || [];
  const onlineCount = health.filter((s) => s.status === "online").length;

  return (
    <StudioLayout>
      <span className="text-xs font-bold uppercase tracking-widest text-[#e86d51]">
        Restaurant Studio
      </span>
      <h1 className="mt-1 font-editorial text-4xl text-[#28232d]">Studio Overview</h1>

      {!(ENV.IS_DEV && ENV.ENABLE_UNSAFE_DEMO_TOOLS) && (
        <div className="mt-6 flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
          <ShieldAlert className="h-5 w-5 shrink-0 text-amber-700 mt-0.5" />
          <div>
            <p className="font-bold">Unauthenticated mutations are locked</p>
            <p className="mt-0.5 text-xs">
              The backend Restaurant Service does not currently enforce owner/admin JWT authentication on <code>POST /api/restaurants</code> or <code>POST /foods</code>. Write controls remain disabled unless <code>VITE_ENABLE_UNSAFE_DEMO_TOOLS=true</code> is explicitly set in local development.
            </p>
          </div>
        </div>
      )}

      <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-3">
        <Card>
          <p className="text-xs font-bold uppercase tracking-wider text-[#5a5260]">
            Registered Kitchens
          </p>
          <p className="mt-3 font-editorial text-4xl">
            {restaurantsQuery.isLoading ? "—" : restaurants.length}
          </p>
        </Card>
        <Card>
          <p className="text-xs font-bold uppercase tracking-wider text-[#5a5260]">
            Healthy Services
          </p>
          <p className="mt-3 font-editorial text-4xl text-[#91a987]">
            {healthQuery.isLoading ? "—" : `${onlineCount} / ${health.length || 4}`}
          </p>
        </Card>
        <Card className="flex flex-col justify-between">
          <p className="text-xs font-bold uppercase tracking-wider text-[#5a5260]">
            Quick Action
          </p>
          <Link to="/studio/restaurants" className="mt-4">
            <Button variant="coral" size="sm">
              Manage Restaurants <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </Card>
      </div>

      <div className="mt-10">
        <h2 className="font-editorial text-2xl">Recent Restaurants</h2>
        <div className="mt-4 space-y-3">
          {restaurantsQuery.isLoading ? (
            <Skeleton className="h-24" />
          ) : (
            restaurants.slice(0, 5).map((r) => (
              <Card key={r._id} className="flex items-center justify-between p-5">
                <div className="flex items-center gap-3">
                  <Store className="h-5 w-5 text-[#e86d51]" />
                  <div>
                    <p className="font-semibold">{r.name}</p>
                    <p className="text-xs text-[#5a5260]">{r.address}</p>
                  </div>
                </div>
                <Link to={`/studio/restaurants/${r._id}/menu`}>
                  <Button size="sm" variant="outline">
                    Open Menu
                  </Button>
                </Link>
              </Card>
            ))
          )}
        </div>
      </div>
    </StudioLayout>
  );
}
