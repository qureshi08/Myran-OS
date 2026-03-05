"use client";

import React from "react";
import { Card } from "@/components/ui/Card";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { Settings, Shield, Bell, Users } from "lucide-react";

export default function SettingsPage() {
    return (
        <div className="max-w-[800px] mx-auto px-6 md:px-12 py-8 animate-fade-in">
            <h1 className="text-display-lg text-[#111111] mb-8">Settings</h1>

            <div className="space-y-6">
                <div>
                    <SectionLabel>General</SectionLabel>
                    <Card className="flex items-center gap-4 p-5">
                        <Settings size={20} className="text-[#999999]" />
                        <div>
                            <p className="text-heading-sm text-[#111111]">
                                Platform Settings
                            </p>
                            <p className="text-body-sm text-[#999999]">
                                Coming in Phase 2
                            </p>
                        </div>
                    </Card>
                </div>

                <div>
                    <SectionLabel>Team</SectionLabel>
                    <Card className="flex items-center gap-4 p-5">
                        <Users size={20} className="text-[#999999]" />
                        <div>
                            <p className="text-heading-sm text-[#111111]">Team Management</p>
                            <p className="text-body-sm text-[#999999]">
                                Manage studio members and roles
                            </p>
                        </div>
                    </Card>
                </div>

                <div>
                    <SectionLabel>Security</SectionLabel>
                    <Card className="flex items-center gap-4 p-5">
                        <Shield size={20} className="text-[#999999]" />
                        <div>
                            <p className="text-heading-sm text-[#111111]">
                                Security & Access
                            </p>
                            <p className="text-body-sm text-[#999999]">
                                Two-factor authentication, session management
                            </p>
                        </div>
                    </Card>
                </div>

                <div>
                    <SectionLabel>Notifications</SectionLabel>
                    <Card className="flex items-center gap-4 p-5">
                        <Bell size={20} className="text-[#999999]" />
                        <div>
                            <p className="text-heading-sm text-[#111111]">
                                Notification Preferences
                            </p>
                            <p className="text-body-sm text-[#999999]">
                                Email and in-app notification settings
                            </p>
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    );
}
