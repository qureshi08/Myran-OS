import React from "react";
import { cn } from "@/lib/utils";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    error?: string;
}

export function Input({
    label,
    error,
    className,
    id,
    ...props
}: InputProps) {
    const inputId = id || label?.toLowerCase().replace(/\s+/g, "-");
    return (
        <div className="flex flex-col gap-1.5">
            {label && (
                <label
                    htmlFor={inputId}
                    className="text-[13px] font-medium text-[#111111]"
                    style={{ fontFamily: "var(--font-dm-sans), system-ui, sans-serif" }}
                >
                    {label}
                </label>
            )}
            <input
                id={inputId}
                className={cn(
                    "h-10 rounded-lg border border-[#E8E8E8] px-3 text-[14px] outline-none transition-all",
                    "focus:border-[#0F0F0F] focus:ring-[3px] focus:ring-[rgba(201,169,110,0.25)]",
                    "placeholder:text-[#999999]",
                    error && "border-[#C62828] focus:ring-[#FFEBEE]",
                    className
                )}
                style={{ fontFamily: "var(--font-dm-sans), system-ui, sans-serif" }}
                aria-describedby={error ? `${inputId}-error` : undefined}
                {...props}
            />
            {error && (
                <p
                    id={`${inputId}-error`}
                    className="text-[12px] text-[#C62828]"
                    style={{ fontFamily: "var(--font-dm-sans), system-ui, sans-serif" }}
                >
                    {error}
                </p>
            )}
        </div>
    );
}

interface TextareaProps
    extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
    label?: string;
    error?: string;
}

export function Textarea({
    label,
    error,
    className,
    id,
    ...props
}: TextareaProps) {
    const inputId = id || label?.toLowerCase().replace(/\s+/g, "-");
    return (
        <div className="flex flex-col gap-1.5">
            {label && (
                <label
                    htmlFor={inputId}
                    className="text-[13px] font-medium text-[#111111]"
                    style={{ fontFamily: "var(--font-dm-sans), system-ui, sans-serif" }}
                >
                    {label}
                </label>
            )}
            <textarea
                id={inputId}
                className={cn(
                    "rounded-lg border border-[#E8E8E8] px-3 py-2 text-[14px] outline-none transition-all resize-none",
                    "focus:border-[#0F0F0F] focus:ring-[3px] focus:ring-[rgba(201,169,110,0.25)]",
                    "placeholder:text-[#999999]",
                    error && "border-[#C62828] focus:ring-[#FFEBEE]",
                    className
                )}
                style={{ fontFamily: "var(--font-dm-sans), system-ui, sans-serif" }}
                aria-describedby={error ? `${inputId}-error` : undefined}
                {...props}
            />
            {error && (
                <p id={`${inputId}-error`} className="text-[12px] text-[#C62828]">
                    {error}
                </p>
            )}
        </div>
    );
}

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
    label?: string;
    error?: string;
    options: { value: string; label: string }[];
}

export function Select({
    label,
    error,
    options,
    className,
    id,
    ...props
}: SelectProps) {
    const inputId = id || label?.toLowerCase().replace(/\s+/g, "-");
    return (
        <div className="flex flex-col gap-1.5">
            {label && (
                <label
                    htmlFor={inputId}
                    className="text-[13px] font-medium text-[#111111]"
                    style={{ fontFamily: "var(--font-dm-sans), system-ui, sans-serif" }}
                >
                    {label}
                </label>
            )}
            <select
                id={inputId}
                className={cn(
                    "h-10 rounded-lg border border-[#E8E8E8] px-3 text-[14px] outline-none transition-all bg-white",
                    "focus:border-[#0F0F0F] focus:ring-[3px] focus:ring-[rgba(201,169,110,0.25)]",
                    error && "border-[#C62828] focus:ring-[#FFEBEE]",
                    className
                )}
                style={{ fontFamily: "var(--font-dm-sans), system-ui, sans-serif" }}
                {...props}
            >
                <option value="">Select…</option>
                {options.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                        {opt.label}
                    </option>
                ))}
            </select>
            {error && (
                <p className="text-[12px] text-[#C62828]">{error}</p>
            )}
        </div>
    );
}
