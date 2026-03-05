export type Json =
    | string
    | number
    | boolean
    | null
    | { [key: string]: Json | undefined }
    | Json[];

export type UserRole =
    | "studio_admin"
    | "studio_member"
    | "client_owner"
    | "client_collaborator"
    | "view_only";

export type BrandStatus =
    | "onboarding"
    | "active"
    | "in_delivery"
    | "retainer"
    | "paused"
    | "completed";

export type CampaignStatus =
    | "brief_received"
    | "in_production"
    | "in_review"
    | "revisions_requested"
    | "approved"
    | "delivered";

export type CampaignType = "editorial" | "lookbook" | "product" | "ad_creative";

export type RoundStatus =
    | "upcoming"
    | "in_production"
    | "submitted"
    | "in_client_review"
    | "revisions_requested"
    | "approved";

export type TaskStatus = "open" | "in_progress" | "done";
export type TaskPriority = "low" | "normal" | "high";
export type TaskOwner = "client" | "studio";

export type NoteType = "internal" | "client_facing";

export type ResourceType =
    | "product_images"
    | "mood_board"
    | "brand_guidelines"
    | "logo_files"
    | "references"
    | "colour_palettes"
    | "other";

export interface Brand {
    id: string;
    name: string;
    status: BrandStatus;
    region: string | null;
    budget_tier: string | null;
    account_manager: string | null;
    contact_name: string | null;
    contact_email: string | null;
    notes: string | null;
    created_at: string;
    updated_at: string;
    // Joined data
    collections?: Collection[];
    campaigns?: Campaign[];
    brand_members?: BrandMember[];
    tasks?: Task[];
}

export interface BrandMember {
    id: string;
    brand_id: string;
    user_id: string;
    role: UserRole;
    created_at: string;
    // Joined
    brand?: Brand;
}

export interface Invite {
    id: string;
    brand_id: string;
    email: string;
    role: UserRole;
    token: string;
    accepted: boolean;
    expires_at: string;
    created_at: string;
}

export interface Collection {
    id: string;
    brand_id: string;
    name: string;
    season: string | null;
    year: number | null;
    launch_date: string | null;
    status: "active" | "archived";
    description: string | null;
    created_at: string;
    updated_at: string;
    // Joined
    garments?: Garment[];
}

export interface Garment {
    id: string;
    collection_id: string;
    name: string;
    sku: string | null;
    category: string | null;
    colorways: string[] | null;
    fabric_notes: string | null;
    status: "active" | "archived";
    created_at: string;
    updated_at: string;
}

export interface Campaign {
    id: string;
    brand_id: string;
    name: string;
    type: CampaignType | null;
    status: CampaignStatus;
    brief_text: string | null;
    brief_file_url: string | null;
    timeline_start: string | null;
    timeline_end: string | null;
    budget_range: string | null;
    created_at: string;
    updated_at: string;
    // Joined
    submission_rounds?: SubmissionRound[];
    campaign_collections?: { collection_id: string; collection?: Collection }[];
}

export interface SubmissionRound {
    id: string;
    campaign_id: string;
    round_number: number;
    status: RoundStatus;
    submitted_at: string | null;
    client_feedback: string | null;
    approved_at: string | null;
    approved_by: string | null;
    created_at: string;
    updated_at: string;
    // Joined
    assets?: Asset[];
    campaign?: Campaign;
}

export interface Asset {
    id: string;
    round_id: string;
    file_url: string;
    thumbnail_url: string | null;
    file_name: string | null;
    file_type: string | null;
    file_format: string | null;
    file_size_kb: number | null;
    approval_status: "pending" | "approved" | "revision_requested";
    sort_order: number;
    created_at: string;
}

export interface AssetComment {
    id: string;
    asset_id: string;
    author_id: string;
    body: string;
    created_at: string;
}

export interface Resource {
    id: string;
    brand_id: string;
    type: ResourceType;
    file_url: string;
    file_name: string | null;
    version: number;
    status: "uploaded" | "requested" | "pending";
    uploaded_by: string | null;
    required: boolean;
    created_at: string;
}

export interface Task {
    id: string;
    brand_id: string;
    campaign_id: string | null;
    title: string;
    owner: TaskOwner;
    assignee_id: string | null;
    due_date: string | null;
    priority: TaskPriority;
    status: TaskStatus;
    is_internal: boolean;
    created_at: string;
    updated_at: string;
}

export interface Note {
    id: string;
    brand_id: string;
    campaign_id: string | null;
    author_id: string;
    body: string;
    type: NoteType;
    is_pinned: boolean;
    attachment_url: string | null;
    parent_id: string | null;
    created_at: string;
    edited_at: string | null;
    // Joined
    replies?: Note[];
}
