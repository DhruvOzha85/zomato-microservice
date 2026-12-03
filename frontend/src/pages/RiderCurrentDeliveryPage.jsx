import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ArrowLeft, CheckCircle2, MapPin, Package, RefreshCw } from "lucide-react";
import { RiderLayout } from "@/layouts/RiderLayout";
import { riderApiService } from "@/api/riderApi";
import { queryKeys } from "@/api/queryKeys";
import { Button, Skeleton, StatusBadge } from "@/components/ui/Primitives";

const NEXT_ACTION = {
  accepted: { label: "Start Pickup", fn: riderApiService.startPickup },
  picking_up: { label: "Arrived at Restaurant", fn: riderApiService.arriveRestaurant },
  arrived_at_restaurant: { label: "Confirm Order Pickup", fn: riderApiService.confirmPickup },
  picked_up: { label: "Start Delivery", fn: riderApiService.startDelivery },
  out_for_delivery: { label: "Mark Arrived at Customer (Delivered)", fn: riderApiService.arriveCustomer },
};

const LIFECYCLE_STEPS = [
  "accepted",
  "picking_up",
  "arrived_at_restaurant",
  "picked_up",
  "out_for_delivery",
  "delivered",
];

export function RiderCurrentDeliveryPage() {
  const queryClient = useQueryClient();

  const { data: task, isLoading, refetch, isFetching } = useQuery({
    queryKey: queryKeys.riderCurrentOrder,
    queryFn: riderApiService.getCurrentOrder,
    refetchInterval: 6000,
  });

  const stepMutation = useMutation({
    mutationFn: ({ fn, taskId }) => fn(taskId),
    onSuccess: (res) => {
      toast.success(res.message || "Delivery status updated");
      queryClient.invalidateQueries({ queryKey: queryKeys.riderCurrentOrder });
      queryClient.invalidateQueries({ queryKey: queryKeys.riderStatus });
    },
    onError: (err) => toast.error(err.message || "Transition failed"),
  });

  const nextAction = task ? NEXT_ACTION[task.status] : null;
  const activeStepIdx = task ? LIFECYCLE_STEPS.indexOf(task.status) : -1;

  return (
    <RiderLayout>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          to="/rider/dashboard"
          className="inline-flex items-center gap-2 text-sm font-semibold text-white/75 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Dashboard
        </Link>
        <Button variant="darkOutline" size="sm" onClick={() => refetch()} disabled={isFetching}>
          <RefreshCw className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`} /> Refresh
        </Button>
      </div>

      <h1 className="mt-4 font-editorial text-4xl text-white">Current Delivery</h1>

      {isLoading ? (
        <Skeleton className="mt-6 h-64 bg-white/10" />
      ) : !task ? (
        <div className="mt-8 rounded-3xl border border-[#3a3145] bg-[#282130] p-10 text-center">
          <Package className="mx-auto h-10 w-10 text-white/40" />
          <h2 className="mt-4 font-editorial text-2xl text-white">No active delivery</h2>
          <p className="mt-2 text-sm text-white/65">
            Return to your Rider Dashboard to go online or accept an offered task.
          </p>
          <Link to="/rider/dashboard" className="mt-6 inline-block">
            <Button variant="coral">Go to Dashboard</Button>
          </Link>
        </div>
      ) : (
        <div className="mt-6 space-y-6">
          <div className="rounded-3xl border border-[#3a3145] bg-[#282130] p-7">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-white/55">
                  Task #{task._id}
                </p>
                <p className="mt-1 text-lg font-bold text-white">Order #{task.orderId}</p>
              </div>
              <StatusBadge status={task.status} />
            </div>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 text-sm">
              <div className="rounded-2xl bg-[#1d1822] p-4">
                <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#eab957]">
                  <MapPin className="h-3.5 w-3.5" /> Pickup Address
                </p>
                <p className="mt-2 text-white/90">{task.pickupAddress}</p>
              </div>
              <div className="rounded-2xl bg-[#1d1822] p-4">
                <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-400">
                  <MapPin className="h-3.5 w-3.5" /> Delivery Address
                </p>
                <p className="mt-2 text-white/90">{task.deliveryAddress}</p>
              </div>
            </div>

            {Array.isArray(task.items) && task.items.length > 0 && (
              <div className="mt-5 rounded-2xl bg-[#1d1822] p-4 text-sm">
                <p className="text-xs font-bold uppercase tracking-wider text-white/55">Items</p>
                <ul className="mt-2 space-y-1">
                  {task.items.map((item, idx) => (
                    <li key={idx} className="text-white/85">
                      {item.quantity} × {item.name}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Progress Steps */}
            <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-6">
              {LIFECYCLE_STEPS.map((st, idx) => {
                const done = idx <= activeStepIdx;
                return (
                  <div
                    key={st}
                    className={`rounded-xl border p-3 text-xs ${
                      done
                        ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-200"
                        : "border-[#3a3145] bg-[#1d1822] text-white/50"
                    }`}
                  >
                    <CheckCircle2 className={`h-4 w-4 mb-1.5 ${done ? "text-emerald-400" : "text-white/20"}`} />
                    <span className="font-semibold capitalize">{st.replaceAll("_", " ")}</span>
                  </div>
                );
              })}
            </div>

            {nextAction && (
              <div className="mt-7 flex justify-end">
                <Button
                  variant="coral"
                  size="lg"
                  disabled={stepMutation.isPending}
                  onClick={() => stepMutation.mutate({ fn: nextAction.fn, taskId: task._id })}
                >
                  {stepMutation.isPending ? "Updating..." : nextAction.label}
                </Button>
              </div>
            )}
          </div>
        </div>
      )}
    </RiderLayout>
  );
}
