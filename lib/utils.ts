import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export function formatDate(date: string | Date): string {
    const d = new Date(date);
    return d.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });
}

export function formatRelativeDate(date: string | Date): string {
    const d = new Date(date);
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return "Today";
    if (diffDays === 1) return "Yesterday";
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    return formatDate(date);
}

export function getStatusColor(status: string): string {
    const map: Record<string, string> = {
        // Active / approved / done
        active: "active",
        approved: "active",
        done: "active",
        completed: "active",
        uploaded: "active",
        // Pending / in review
        in_review: "pending",
        in_client_review: "pending",
        in_production: "pending",
        in_progress: "pending",
        in_delivery: "pending",
        // Warning
        revisions_requested: "warning",
        requested: "warning",
        overdue: "warning",
        paused: "warning",
        // Info
        submitted: "info",
        upcoming: "info",
        brief_received: "info",
        // Purple
        onboarding: "purple",
        retainer: "purple",
        open: "purple",
    };
    return map[status?.toLowerCase()] || "info";
}

export function formatStatusLabel(status: string): string {
    return status
        .replace(/_/g, " ")
        .replace(/\b\w/g, (c) => c.toUpperCase());
}

export function generateToken(): string {
    const array = new Uint8Array(32);
    crypto.getRandomValues(array);
    return Array.from(array, (b) => b.toString(16).padStart(2, "0")).join("");
}
