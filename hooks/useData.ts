import { useState, useEffect, useCallback } from 'react';
import { API } from '@/constants/api';

export interface Load {
  id: string;
  reference_number: string;
  status: string;
  priority: string;
  origin: string;
  destination: string;
  current_location: string;
  dispatcher_name: string;
  dispatcher?: string;
  scheduled_pickup: string;
  scheduled_delivery: string;
  urgency_level: string;
  hours_until_delivery: number | null;
  followup_count: number;
  updated_at: string;
}

export interface Notification {
  id: string;
  load_id: string | null;
  reference_number?: string;
  notification_type: string;
  message: string;
  is_read: boolean;
  sms_sent_at: string | null;
  push_sent_at: string | null;
  created_at: string;
}

export interface Summary {
  active_loads: number;
  critical_loads?: number;
  critical?: number;
  delayed_loads?: number;
  delayed?: number;
  delivering_24h?: number;
  due_24h?: number;
  delivered_today?: number;
  awaiting_replies?: number;
  escalated_loads?: number;
  escalated?: number;
  avg_response_time?: string;
}

export interface DashboardData {
  summary: Summary;
  recent_activity: Load[];
  unread_notifications: Notification[];
  generated_at: string;
}

export function useData(autoRefreshMs = 60000) {
  const [data, setData]       = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch(API.DASHBOARD);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json: DashboardData = await res.json();
      setData(json);
      setLastUpdated(new Date());
      setError(null);
    } catch (e: any) {
      setError(e.message || 'Failed to load data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
    const timer = setInterval(refresh, autoRefreshMs);
    return () => clearInterval(timer);
  }, [refresh, autoRefreshMs]);

  return { data, loading, error, refresh, lastUpdated };
}
