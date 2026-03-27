export const API = {
  DASHBOARD:   'https://n8n.srv1106984.hstgr.cloud/webhook/dashboard-data',
  CHAT:        'https://n8n.srv1106984.hstgr.cloud/webhook/broker-chat',
  CONFIG:      'https://n8n.srv1106984.hstgr.cloud/webhook/broker-config',
  REGISTER_TOKEN: 'https://n8n.srv1106984.hstgr.cloud/webhook/register-push-token',
  ACK_NOTIFICATION: 'https://kvrfjropatkptcdpdvvp.supabase.co/rest/v1/broker_notifications',
} as const;

// Supabase anon key — safe to expose in client (row-level security controls access)
export const SUPABASE_ANON_KEY = 'sb_publishable_pEKbR_rd759VhoDdv_h1Rw_GGKnAdYL'

// alternative anon: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9tZ3dpdGltbGh3d2ZmanNoY3dhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzM5ODM5MDIsImV4cCI6MjA4OTU1OTkwMn0.yOWcTqox1r9L4FvJFsvNosmxyRM8MJpILAClkZhDhco';

export const COLORS = {
  blue:       '#2563eb',
  blueBg:     '#eff6ff',
  red:        '#dc2626',
  redBg:      '#fef2f2',
  orange:     '#ea580c',
  orangeBg:   '#fff7ed',
  amber:      '#d97706',
  amberBg:    '#fffbeb',
  green:      '#16a34a',
  greenBg:    '#f0fdf4',
  purple:     '#7c3aed',
  purpleBg:   '#f5f3ff',
  slate:      '#475569',
  slateBg:    '#f8fafc',
  bg:         '#f8fafc',
  surface:    '#ffffff',
  border:     '#e2e8f0',
  text:       '#0f172a',
  textMuted:  '#64748b',
  textLight:  '#94a3b8',
};
