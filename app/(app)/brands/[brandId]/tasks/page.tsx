"use client";

import React, { useEffect, useState, use } from "react";
import { createClient } from "@/lib/supabase/client";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Modal } from "@/components/ui/Modal";
import { Input, Select } from "@/components/ui/Input";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { CheckSquare, Plus, Circle, CheckCircle } from "lucide-react";
import { formatDate } from "@/lib/utils";
import toast from "react-hot-toast";
import type { Task } from "@/types/database";

export default function TasksPage({
    params,
}: {
    params: Promise<{ brandId: string }>;
}) {
    const { brandId } = use(params);
    const [tasks, setTasks] = useState<Task[]>([]);
    const [loading, setLoading] = useState(true);
    const [showNew, setShowNew] = useState(false);
    const [creating, setCreating] = useState(false);
    const [form, setForm] = useState({
        title: "",
        owner: "studio",
        due_date: "",
        priority: "normal",
        is_internal: false,
    });
    const supabase = createClient();

    useEffect(() => {
        loadTasks();
    }, [brandId]);

    async function loadTasks() {
        setLoading(true);
        const { data } = await supabase
            .from("tasks")
            .select("*")
            .eq("brand_id", brandId)
            .order("created_at", { ascending: false });
        setTasks(data || []);
        setLoading(false);
    }

    async function handleCreate(e: React.FormEvent) {
        e.preventDefault();
        setCreating(true);
        await supabase.from("tasks").insert({
            brand_id: brandId,
            title: form.title,
            owner: form.owner,
            due_date: form.due_date || null,
            priority: form.priority,
            is_internal: form.is_internal,
        });
        setShowNew(false);
        setForm({ title: "", owner: "studio", due_date: "", priority: "normal", is_internal: false });
        setCreating(false);
        loadTasks();
    }

    async function handleToggleStatus(task: Task) {
        const nextStatus = task.status === "done" ? "open" : task.status === "open" ? "in_progress" : "done";
        await supabase
            .from("tasks")
            .update({ status: nextStatus })
            .eq("id", task.id);
        toast.success(`Task marked as ${nextStatus.replace("_", " ")}`);
        loadTasks();
    }

    const clientTasks = tasks.filter((t) => t.owner === "client");
    const studioTasks = tasks.filter((t) => t.owner === "studio");

    if (loading) {
        return (
            <div className="space-y-4">
                <div className="skeleton h-10 w-32 rounded-lg" />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="skeleton h-64 rounded-xl" />
                    <div className="skeleton h-64 rounded-xl" />
                </div>
            </div>
        );
    }

    const renderTaskList = (taskList: Task[], label: string) => (
        <div>
            <SectionLabel>{label}</SectionLabel>
            {taskList.length === 0 ? (
                <Card className="py-6">
                    <p className="text-center text-body-sm text-[#999999]">No tasks</p>
                </Card>
            ) : (
                <div className="space-y-2">
                    {taskList.map((task) => {
                        const isOverdue =
                            task.due_date &&
                            new Date(task.due_date) < new Date() &&
                            task.status !== "done";
                        return (
                            <Card
                                key={task.id}
                                className={`p-4 flex items-center gap-3 ${task.status === "done" ? "opacity-50" : ""
                                    }`}
                            >
                                <button
                                    onClick={() => handleToggleStatus(task)}
                                    className="flex-shrink-0 cursor-pointer"
                                >
                                    {task.status === "done" ? (
                                        <CheckCircle size={20} className="text-[#2E7D32]" />
                                    ) : (
                                        <Circle
                                            size={20}
                                            className="text-[#E8E8E8] hover:text-[#C9A96E] transition-colors"
                                        />
                                    )}
                                </button>
                                <div className="flex-1 min-w-0">
                                    <p
                                        className={`text-body-md font-medium ${task.status === "done"
                                                ? "line-through text-[#999999]"
                                                : "text-[#111111]"
                                            }`}
                                    >
                                        {task.title}
                                    </p>
                                    <div className="flex items-center gap-2 mt-1">
                                        {task.due_date && (
                                            <span
                                                className={`text-mono ${isOverdue ? "text-[#C62828]" : "text-[#999999]"
                                                    }`}
                                            >
                                                {isOverdue ? "Overdue — " : "Due "}
                                                {formatDate(task.due_date)}
                                            </span>
                                        )}
                                        {task.is_internal && (
                                            <span className="px-1.5 py-0.5 rounded bg-[#f5f5f5] text-[10px] text-[#999999] uppercase tracking-wider">
                                                Internal
                                            </span>
                                        )}
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    {task.priority === "high" && (
                                        <span className="text-[10px] uppercase font-semibold text-[#C62828] tracking-wider">
                                            High
                                        </span>
                                    )}
                                    <Badge status={task.status} />
                                </div>
                            </Card>
                        );
                    })}
                </div>
            )}
        </div>
    );

    return (
        <div className="animate-fade-in">
            <div className="flex items-center justify-between mb-6">
                <h1 className="text-display-md text-[#111111]">Tasks</h1>
                <Button onClick={() => setShowNew(true)}>
                    <Plus size={16} />
                    Add Task
                </Button>
            </div>

            {tasks.length === 0 ? (
                <EmptyState
                    icon={CheckSquare}
                    title="No tasks yet"
                    description="Create a task to track work for this brand"
                    actionLabel="+ Add Task"
                    onAction={() => setShowNew(true)}
                />
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {renderTaskList(clientTasks, "Client Tasks")}
                    {renderTaskList(studioTasks, "Studio Tasks")}
                </div>
            )}

            <Modal open={showNew} onClose={() => setShowNew(false)} title="Add Task">
                <form onSubmit={handleCreate} className="space-y-4">
                    <Input
                        label="Task Title"
                        placeholder="e.g. Upload brand guidelines"
                        value={form.title}
                        onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                        required
                    />
                    <div className="grid grid-cols-2 gap-4">
                        <Select
                            label="Owner"
                            options={[
                                { value: "client", label: "Client" },
                                { value: "studio", label: "Studio" },
                            ]}
                            value={form.owner}
                            onChange={(e) => setForm((p) => ({ ...p, owner: e.target.value }))}
                        />
                        <Select
                            label="Priority"
                            options={[
                                { value: "low", label: "Low" },
                                { value: "normal", label: "Normal" },
                                { value: "high", label: "High" },
                            ]}
                            value={form.priority}
                            onChange={(e) => setForm((p) => ({ ...p, priority: e.target.value }))}
                        />
                    </div>
                    <Input
                        label="Due Date"
                        type="date"
                        value={form.due_date}
                        onChange={(e) => setForm((p) => ({ ...p, due_date: e.target.value }))}
                    />
                    <label className="flex items-center gap-2 cursor-pointer">
                        <input
                            type="checkbox"
                            checked={form.is_internal}
                            onChange={(e) =>
                                setForm((p) => ({ ...p, is_internal: e.target.checked }))
                            }
                            className="rounded border-[#E8E8E8]"
                        />
                        <span className="text-body-sm text-[#555555]">
                            Internal task (hidden from client)
                        </span>
                    </label>
                    <div className="flex justify-end gap-3 pt-2">
                        <Button variant="secondary" type="button" onClick={() => setShowNew(false)}>
                            Cancel
                        </Button>
                        <Button type="submit" disabled={creating}>
                            {creating ? "Creating…" : "Add Task"}
                        </Button>
                    </div>
                </form>
            </Modal>
        </div>
    );
}
