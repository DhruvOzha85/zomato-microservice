import { useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  AlertCircle,
  ArrowRight,
  Check,
  Inbox,
  Power,
  RefreshCw,
  X,
} from "lucide-react";
import { RiderLayout } from "@/layouts/RiderLayout";
import { riderApiService } from "@/api/riderApi";
import { queryKeys } from "@/api/queryKeys";
import { Button, Input, Skeleton, StatusBadge } from "@/components/ui/Primitives";

export function RiderDashboardPage() {
  const [manualTaskId, setManualTaskId] = useState("");
  const queryClient = useQueryClient();

  const profileQuery = useQuery({
    queryKey: queryKeys.riderProfile,
    queryFn: riderApiService.getProfile,
  });

  const statusQuery = useQuery({
    queryKey: queryKeys.riderStatus,
    queryFn: riderApiService.getStatus,
    refetchInterval: 8000,
  });

  const currentQuery = useQuery({
    queryKey: queryKeys.riderCurrentOrder,
    queryFn: riderApiService.getCurrentOrder,
    refetchInterval: 8000,
  });

  const refreshAll = () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.riderProfile });
    queryClient.invalidateQueries({ queryKey: queryKeys.riderStatus });
    queryClient.invalidateQueries({ queryKey: queryKeys.riderCurrentOrder });
  };

  const onlineMutation = useMutation({
    mutationFn: riderApiService.goOnline,
    onSuccess: (res) => {
      toast.success(res.message || "You are now online");
      refreshAll();
    },
    onError: (err) => toast.error(err.message),
  });

  const offlineMutation = useMutation({
    mutationFn: riderApiService.goOffline,
    onSuccess: (res) => {
      toast.success(res.message || "You are now offline");
      refreshAll();
    },
    onError: (err) => toast.error(err.message),
  });

  const acceptMutation = useMutation({
    mutationFn: (taskId) => riderApiService.acceptTask(taskId),
    onSuccess: () => {
      toast.success("Delivery accepted");
      setManualTaskId("");
      refreshAll();
    },
    onError: (err) => toast.error(err.message),
  });

  const rejectMutation = useMutation({
    mutationFn: (taskId) => riderApiService.rejectTask(taskId),
    onSuccess: () => {
      toast.success("Delivery rejected");
      setManualTaskId("");
      refreshAll();
    },
    onError: (err) => toast.error(err.message),
  });

  const profile = profileQuery.data;
  const availability = statusQuery.data?.availability || profile?.availability || "offline";
  const currentTask = currentQuery.data;

  return (
    <RiderLayout>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-emerald-400">
            Rider Operations
          </span>
          <h1 className="mt-1 font-editorial text-4xl text-white">
            {profile ? `Hello, ${profile.name}` : "Rider Dashboard"}
          </h1>
        </div>

        <Button variant="darkOutline" size="sm" onClick={refreshAll}>
          <RefreshCw className="h-4 w-4" /> Sync Status
        </Button>
      </div>

      {/* Availability & Profile Cards */}
      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-3xl border border-[#3a3145] bg-[#282130] p-7">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-white/60">
              Availability Status
            </span>
            <StatusBadge status={availability} />
          </div>

          <p className="mt-4 text-sm text-white/75">
            {availability === "busy"
              ? "You currently have an active delivery task."
              : availability === "online"
              ? "You are visible for automatic RabbitMQ order offers."
              : "Go online to receive new delivery tasks."}
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <Button
              variant="saffron"
              size="sm"
              disabled={availability === "online" || availability === "busy" || onlineMutation.isPending}
              onClick={() => onlineMutation.mutate()}
            >
              <Power className="h-4 w-4" /> Go Online
            </Button>
            <Button
              variant="darkOutline"
              size="sm"
              disabled={availability === "offline" || availability === "busy" || offlineMutation.isPending}
              onClick={() => offlineMutation.mutate()}
            >
              Go Offline
            </Button>
          </div>
        </div>

        <div className="rounded-3xl border border-[#3a3145] bg-[#282130] p-7">
          <span className="text-xs font-bold uppercase tracking-wider text-white/60">
            Rider Profile
          </span>
          {profileQuery.isLoading ? (
            <Skeleton className="mt-4 h-20 bg-white/10" />
          ) : profile ? (
            <div className="mt-4 space-y-2 text-sm">
              <p><span className="text-white/55">Name:</span> {profile.name}</p>
              <p><span className="text-white/55">Email:</span> {profile.email}</p>
              <p><span className="text-white/55">Phone:</span> {profile.phone}</p>
              <p><span className="text-white/55">Rider ID:</span> <span className="font-mono text-xs">{profile._id}</span></p>
            </div>
          ) : (
            <p className="mt-4 text-sm text-red-400">Unable to load rider profile.</p>
          )}
        </div>
      </div>

      {/* Active Task Banner */}
      <div className="mt-8 rounded-3xl border border-[#3a3145] bg-[#282130] p-7">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="font-editorial text-2xl text-white">Active Delivery Task</h2>
          {currentTask && (
            <Link to="/rider/current-delivery">
              <Button variant="coral" size="sm">
                Open Delivery Controls <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          )}
        </div>

        {currentQuery.isLoading ? (
          <Skeleton className="mt-4 h-20 bg-white/10" />
        ) : currentTask ? (
          <div className="mt-5 grid grid-cols-1 gap-4 rounded-2xl bg-[#1d1822] p-5 sm:grid-cols-3 text-sm">
            <div>
              <p className="text-xs text-white/55">Order ID</p>
              <p className="font-mono font-bold mt-1">{currentTask.orderId}</p>
            </div>
            <div>
              <p className="text-xs text-white/55">Pickup</p>
              <p className="mt-1">{currentTask.pickupAddress}</p>
            </div>
            <div>
              <p className="text-xs text-white/55">Status</p>
              <div className="mt-1"><StatusBadge status={currentTask.status} /></div>
            </div>
          </div>
        ) : (
          <p className="mt-4 text-sm text-white/65">
            No active delivery task assigned right now.
          </p>
        )}
      </div>

      {/* Offer Inbox (Explicit Backend Gap Notice) */}
      <div className="mt-8 rounded-3xl border border-dashed border-[#3a3145] bg-[#282130]/60 p-7">
        <div className="flex items-start gap-3">
          <Inbox className="h-5 w-5 text-[#eab957] shrink-0 mt-0.5" />
          <div>
            <h2 className="font-editorial text-2xl text-white">Offered Tasks Inbox</h2>
            <p className="mt-1 text-sm text-white/70">
              The current backend does not yet provide <code className="text-[#eab957]">GET /api/riders/delivery/offers</code> to list pending offered tasks for the signed-in rider.
            </p>
            <div className="mt-3 flex items-center gap-2 text-xs text-amber-300">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>If you have a Task ID from dispatch, you can accept or reject it below:</span>
            </div>

            <div className="mt-4 flex flex-wrap gap-3">
              <Input
                value={manualTaskId}
                onChange={(e) => setManualTaskId(e.target.value)}
                placeholder="Paste offered Task ID..."
                className="max-w-xs bg-[#1d1822] border-[#3a3145] text-white placeholder:text-white/35"
              />
              <Button
                size="sm"
                variant="saffron"
                disabled={!manualTaskId.trim() || acceptMutation.isPending}
                onClick={() => acceptMutation.mutate(manualTaskId.trim())}
              >
                <Check className="h-4 w-4" /> Accept Task
              </Button>
              <Button
                size="sm"
                variant="danger"
                disabled={!manualTaskId.trim() || rejectMutation.isPending}
                onClick={() => rejectMutation.mutate(manualTaskId.trim())}
              >
                <X className="h-4 w-4" /> Reject Task
              </Button>
            </div>
          </div>
        </div>
      </div>
    </RiderLayout>
  );
}
