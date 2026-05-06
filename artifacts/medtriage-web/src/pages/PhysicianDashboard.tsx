import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getPatientQueue, type TriageReport, type PatientQueueItem } from "@workspace/api-client-react";
import { Users, Clock, AlertTriangle, CheckCircle, RefreshCcw, Search, ChevronRight, FileText, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";
import { ReportDisplay } from "@/components/ReportDisplay";

export function PhysicianDashboard() {
  const queryClient = useQueryClient();
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const { data: queue = [], isLoading, isFetching, refetch } = useQuery({
    queryKey: ["patients"],
    queryFn: async () => {
      const res = await getPatientQueue();
      return res as (PatientQueueItem & { report?: TriageReport })[];
    },
    refetchInterval: 10000,
  });

  const statusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      await fetch(`${import.meta.env.BASE_URL}api/triage/patients/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["patients"] }),
  });

  const selectedPatient = queue.find(p => p.id === selectedPatientId);
  const selectedReport = selectedPatient?.report ?? null;

  const filteredQueue = queue.filter(p =>
    p.label.toLowerCase().includes(search.toLowerCase()) ||
    p.complaint.toLowerCase().includes(search.toLowerCase())
  );

  const stats = {
    total: queue.length,
    pending: queue.filter(p => p.status === "pending").length,
    escalated: queue.filter(p => p.status === "escalated").length,
    reviewed: queue.filter(p => p.status === "reviewed").length,
  };

  return (
    <div className="flex h-[calc(100vh-73px)] overflow-hidden bg-background">

      {/* Left Sidebar - Queue */}
      <div className="w-full max-w-[320px] border-r border-border bg-card flex flex-col z-10 shadow-[4px_0_24px_rgba(0,0,0,0.02)]">
        <div className="p-4 border-b border-border">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-bold text-lg flex items-center gap-2">
              <Users className="w-5 h-5 text-primary" />
              Patient Queue
            </h2>
            <span className="bg-primary-light text-primary text-xs font-bold px-2 py-1 rounded-full">
              {stats.total} Total
            </span>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search patients..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-secondary/50 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-2 space-y-2 custom-scrollbar">
          {isLoading ? (
            <div className="p-4 text-center text-muted-foreground text-sm">Loading queue...</div>
          ) : filteredQueue.length === 0 ? (
            <div className="p-4 text-center text-muted-foreground text-sm">No patients found.</div>
          ) : (
            filteredQueue.map((patient) => (
              <button
                key={patient.id}
                onClick={() => setSelectedPatientId(patient.id)}
                className={cn(
                  "w-full text-left p-3 rounded-xl border transition-all duration-200 relative group",
                  selectedPatientId === patient.id
                    ? "bg-primary-light/30 border-primary shadow-sm"
                    : "bg-background border-transparent hover:border-border hover:bg-secondary"
                )}
              >
                <div className="flex justify-between items-start mb-1.5">
                  <span className="font-semibold text-foreground truncate pr-2">{patient.label}</span>
                  <StatusBadge status={patient.status} />
                </div>
                <p className="text-sm text-muted-foreground line-clamp-2 leading-snug mb-2">
                  {patient.complaint}
                </p>
                <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                  <Clock className="w-3.5 h-3.5" />
                  {patient.time}
                  {patient.report && (
                    <span className="ml-auto text-primary text-[10px] font-bold bg-primary/10 px-1.5 py-0.5 rounded">AI Report</span>
                  )}
                </div>

                {selectedPatientId === patient.id && (
                  <div className="absolute right-2 top-1/2 -translate-y-1/2 text-primary">
                    <ChevronRight className="w-5 h-5" />
                  </div>
                )}
              </button>
            ))
          )}
        </div>

        <div className="p-4 border-t border-border bg-secondary/30">
          <button
            onClick={() => refetch()}
            disabled={isFetching}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg border border-border bg-background text-sm font-semibold hover:bg-secondary transition-colors disabled:opacity-50"
          >
            <RefreshCcw className={cn("w-4 h-4", isFetching && "animate-spin")} />
            {isFetching ? "Refreshing..." : "Refresh Queue"}
          </button>
          <p className="text-center text-[10px] text-muted-foreground mt-2">Auto-refreshes every 10 seconds</p>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden bg-secondary/10">

        {/* Stats Header */}
        <div className="h-16 border-b border-border bg-card px-6 flex items-center gap-6">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm font-medium text-muted-foreground"><span className="text-foreground font-bold">{stats.total}</span> Total</span>
          </div>
          <div className="w-px h-5 bg-border" />
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-warning"></div>
            <span className="text-sm font-medium text-muted-foreground"><span className="text-foreground font-bold">{stats.pending}</span> Pending</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-destructive"></div>
            <span className="text-sm font-medium text-muted-foreground"><span className="text-foreground font-bold">{stats.escalated}</span> Escalated</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-success"></div>
            <span className="text-sm font-medium text-muted-foreground"><span className="text-foreground font-bold">{stats.reviewed}</span> Reviewed</span>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 lg:p-8 custom-scrollbar">
          <div className="max-w-5xl mx-auto">
            {!selectedPatient ? (
              <div className="h-full flex flex-col items-center justify-center mt-32 text-center">
                <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mb-4">
                  <FileText className="w-10 h-10 text-primary" />
                </div>
                <h3 className="text-xl font-display font-bold text-foreground mb-2">No Patient Selected</h3>
                <p className="text-muted-foreground max-w-md">
                  Select a patient from the queue on the left to review their AI-generated clinical triage report.
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="flex items-center justify-between bg-card p-4 rounded-xl border border-border shadow-sm flex-wrap gap-3">
                  <div>
                    <h3 className="text-lg font-bold text-foreground">{selectedPatient.label}</h3>
                    <p className="text-sm text-muted-foreground">
                      Arrived at {selectedPatient.time} · Status: <span className="font-semibold capitalize">{selectedPatient.status}</span>
                    </p>
                  </div>
                  <div className="flex gap-2 flex-wrap">
                    <button
                      onClick={() => statusMutation.mutate({ id: selectedPatient.id, status: "reviewed" })}
                      disabled={statusMutation.isPending || selectedPatient.status === "reviewed"}
                      className="flex items-center gap-1.5 px-4 py-2 bg-success/10 text-success hover:bg-success/20 font-medium rounded-lg text-sm transition-colors border border-success/30 disabled:opacity-40"
                    >
                      <CheckCircle className="w-4 h-4" />
                      Mark Reviewed
                    </button>
                    <button
                      onClick={() => statusMutation.mutate({ id: selectedPatient.id, status: "escalated" })}
                      disabled={statusMutation.isPending || selectedPatient.status === "escalated"}
                      className="flex items-center gap-1.5 px-4 py-2 bg-destructive/10 text-destructive hover:bg-destructive/20 font-medium rounded-lg text-sm transition-colors border border-destructive/30 disabled:opacity-40"
                    >
                      <AlertTriangle className="w-4 h-4" />
                      Escalate
                    </button>
                  </div>
                </div>

                {selectedReport ? (
                  <ReportDisplay report={selectedReport} />
                ) : (
                  <div className="bg-card border border-border rounded-xl p-8 text-center text-muted-foreground">
                    <FileText className="w-10 h-10 mx-auto mb-3 opacity-30" />
                    <p className="font-medium">No AI report available for this patient.</p>
                    <p className="text-sm mt-1">This patient was added before AI triage was available or submitted without using the Patient Portal.</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: PatientQueueItem["status"] }) {
  const styles = {
    pending: "bg-warning/15 text-warning-foreground border-warning/30",
    reviewed: "bg-success/15 text-success-foreground border-success/30",
    escalated: "bg-destructive/15 text-destructive border-destructive/30",
  };

  return (
    <span className={cn("text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-full border", styles[status])}>
      {status}
    </span>
  );
}
