import {
  DashboardSummaryResponse,
  SalesDashboardResponse,
  OperationsDashboardResponse,
  FinancialDashboardResponse,
  ChatQueryResponse,
  LeadershipUpdateResponse,
  NotificationsResponse,
  UserProfileResponse
} from './types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export async function fetchDashboardSummary(): Promise<DashboardSummaryResponse> {
  const res = await fetch(`${API_BASE_URL}/api/dashboard/summary`, { cache: 'no-store' });
  if (!res.ok) {
    throw new Error(`Failed to fetch summary: ${res.statusText}`);
  }
  return res.json();
}

export async function fetchSalesDashboard(): Promise<SalesDashboardResponse> {
  const res = await fetch(`${API_BASE_URL}/api/dashboard/sales`, { cache: 'no-store' });
  if (!res.ok) {
    throw new Error(`Failed to fetch sales dashboard: ${res.statusText}`);
  }
  return res.json();
}

export async function fetchOperationsDashboard(): Promise<OperationsDashboardResponse> {
  const res = await fetch(`${API_BASE_URL}/api/dashboard/operations`, { cache: 'no-store' });
  if (!res.ok) {
    throw new Error(`Failed to fetch operations dashboard: ${res.statusText}`);
  }
  return res.json();
}

export async function fetchFinancialDashboard(): Promise<FinancialDashboardResponse> {
  const res = await fetch(`${API_BASE_URL}/api/dashboard/financial`, { cache: 'no-store' });
  if (!res.ok) {
    throw new Error(`Failed to fetch financial dashboard: ${res.statusText}`);
  }
  return res.json();
}

export async function sendChatQuery(query: string): Promise<ChatQueryResponse> {
  const res = await fetch(`${API_BASE_URL}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query }),
  });
  if (!res.ok) {
    throw new Error(`Failed to send query: ${res.statusText}`);
  }
  return res.json();
}

export async function fetchLeadershipUpdate(timeFrame: string = 'Q1 2026'): Promise<LeadershipUpdateResponse> {
  const res = await fetch(`${API_BASE_URL}/api/leadership-update`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ time_frame: timeFrame }),
  });
  if (!res.ok) {
    throw new Error(`Failed to fetch leadership update: ${res.statusText}`);
  }
  return res.json();
}

export async function fetchNotifications(): Promise<NotificationsResponse> {
  const res = await fetch(`${API_BASE_URL}/api/notifications`, { cache: 'no-store' });
  if (!res.ok) {
    throw new Error(`Failed to fetch notifications: ${res.statusText}`);
  }
  return res.json();
}

export async function fetchUserProfile(): Promise<UserProfileResponse> {
  const res = await fetch(`${API_BASE_URL}/api/user/profile`, { cache: 'no-store' });
  if (!res.ok) {
    throw new Error(`Failed to fetch user profile: ${res.statusText}`);
  }
  return res.json();
}

