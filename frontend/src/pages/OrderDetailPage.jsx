import { Link, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ArrowLeft, CheckCircle2, Clock, RefreshCw, XCircle } from "lucide-react";
import { CustomerLayout } from "@/layouts/CustomerLayout";
import { orderApiService } from "@/api/orderApi";
import { queryKeys } from "@/api/queryKeys";
import { Button, Card, EmptyState, Skeleton, StatusBadge } from "@/components/ui/Primitives";
import { formatCurrency, formatDate } from "@/utils/format";

const STEPS = [
  { key: "PLACED", label: "Order Placed" },
  { key: "RIDER_ASSIGNED", label: "Rider Assigned" },
  { key: "PICKED_UP", label: "Picked Up" },
  { key: "OUT_FOR_DELIVERY", label: "Out for Delivery" },
  { key: "DELIVERED", label: "Delivered" },
];

export function OrderDetailPage() {
  const { id } = useParams();
  const queryClient = useQueryClient();

  const { data: order, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: queryKeys.order(id),
    queryFn: () => orderApiService.getById(id),
    enabled: Boolean(id),
    refetchInterval: (query) => {
      const status = query.state.data?.status;
      if (!status || status === "DELIVERED" || status === "CANCELLED") return false;
      return 6000;
    },
  });

  const cancelMutation = useMutation({
    mutationFn: () => orderApiService.cancel(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.order(id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.orders });
      toast.success("Order cancelled");
    },
    onError: (err) => {
      toast.error(err.message || "Could not cancel order");
    },
  });

  const handleCancel = () => {
    if (window.confirm("Are you sure you want to cancel this order?")) {
      cancelMutation.mutate();
    }
  };

  const activeIdx = order ? STEPS.findIndex((s) => s.key === order.status) : -1;

  return (
    <CustomerLayout>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          to="/account/orders"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#5a5260] hover:text-[#28232d]"
        >
          <ArrowLeft className="h-4 w-4" /> Back to My Orders
        </Link>
        <Button variant="outline" size="sm" onClick={() => refetch()} disabled={isFetching}>
          <RefreshCw className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`} /> Refresh Status
        </Button>
      </div>

      {isLoading ? (
        <Skeleton className="mt-6 h-64 rounded-3xl" />
      ) : isError || !order ? (
        <div className="mt-6">
          <EmptyState
            icon={Clock}
            title="Order not found"
            description={error?.message || "Could not load this order."}
          />
        </div>
      ) : (
        <div className="mt-6 space-y-6">
          <Card className="p-7">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-[#5a5260]">
                  Order Tracking
                </span>
                <h1 className="mt-1 font-editorial text-4xl">Order #{order.id}</h1>
                <p className="mt-1 text-xs text-[#5a5260]">
                  Placed {formatDate(order.created_at)}
                </p>
              </div>
              <StatusBadge status={order.status} />
            </div>

            {/* Progress Timeline */}
            {order.status === "CANCELLED" ? (
              <div className="mt-8 flex items-center gap-3 rounded-2xl border border-red-200 bg-red-50 p-5 text-red-800">
                <XCircle className="h-6 w-6 shrink-0" />
                <div>
                  <p className="font-bold">This order was cancelled</p>
                  <p className="text-xs">No further delivery updates will occur.</p>
                </div>
              </div>
            ) : (
              <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-5">
                {STEPS.map((step, idx) => {
                  const completed = idx <= activeIdx;
                  const current = idx === activeIdx;
                  return (
                    <div
                      key={step.key}
                      className={`rounded-2xl border p-4 transition-colors ${
                        completed
                          ? "border-[#91a987] bg-[#91a987]/20 text-[#28232d]"
                          : "border-[#28232d]/10 bg-[#faf6f0] text-[#5a5260]"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold">0{idx + 1}</span>
                        <CheckCircle2
                          className={`h-4 w-4 ${
                            completed ? "text-[#2c4724]" : "text-[#28232d]/20"
                          }`}
                        />
                      </div>
                      <p className={`mt-3 text-xs font-bold ${current ? "text-[#e86d51]" : ""}`}>
                        {step.label}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}

            {order.status === "PLACED" && (
              <div className="mt-6 border-t border-[#28232d]/10 pt-5 flex justify-end">
                <Button
                  variant="danger"
                  size="sm"
                  onClick={handleCancel}
                  disabled={cancelMutation.isPending}
                >
                  {cancelMutation.isPending ? "Cancelling..." : "Cancel Order"}
                </Button>
              </div>
            )}
          </Card>

          <Card className="p-7">
            <h2 className="font-editorial text-2xl">Items & Delivery Details</h2>
            <p className="mt-2 text-sm text-[#5a5260]">
              <strong>Delivery Address:</strong> {order.delivery_address}
            </p>
            <p className="mt-1 text-sm text-[#5a5260]">
              <strong>Restaurant ID:</strong> <span className="font-mono">{order.restaurant_id}</span>
            </p>
            <ul className="mt-5 space-y-2 border-t border-[#28232d]/10 pt-4 text-sm">
              {(Array.isArray(order.items) ? order.items : []).map((item, i) => (
                <li key={i} className="flex justify-between">
                  <span>{item.quantity} × {item.name}</span>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex justify-between border-t border-[#28232d]/10 pt-4 text-base font-bold">
              <span>Total Amount</span>
              <span className="text-[#e86d51]">{formatCurrency(order.total_amount)}</span>
            </div>
          </Card>
        </div>
      )}
    </CustomerLayout>
  );
}
