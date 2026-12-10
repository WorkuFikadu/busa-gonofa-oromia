import {
  IncidentReport,
  MonetaryDonation,
  InKindDonationManifest,
  Volunteer,
  EarlyWarningDispatchAlert,
  ClusterId,
} from '../types';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isSupabaseConfigured = (): boolean =>
  Boolean(SUPABASE_URL && SUPABASE_ANON_KEY && SUPABASE_URL.startsWith('http'));

async function supabaseRest<T>(
  table: string,
  method: 'GET' | 'POST' | 'PATCH',
  body?: unknown,
  query: string = ''
): Promise<T | null> {
  if (!isSupabaseConfigured()) return null;
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}${query}`, {
      method,
      headers: {
        apikey: SUPABASE_ANON_KEY!,
        Authorization: `Bearer ${SUPABASE_ANON_KEY!}`,
        'Content-Type': 'application/json',
        Prefer: 'return=representation',
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export const backendService = {
  async checkHealth(): Promise<{
    ok: boolean;
    mode: 'supabase' | 'local-indexeddb';
    clusters: number;
    serverReachable: boolean;
  }> {
    try {
      const res = await fetch('/api/health');
      if (res.ok) {
        const data = await res.json();
        return {
          ok: true,
          mode: data.supabaseConfigured ? 'supabase' : 'local-indexeddb',
          clusters: data.clusters || 6,
          serverReachable: true,
        };
      }
    } catch {
      // Static preview or offline mode
    }
    return {
      ok: true,
      mode: isSupabaseConfigured() ? 'supabase' : 'local-indexeddb',
      clusters: 6,
      serverReachable: false,
    };
  },

  async persistIncident(inc: IncidentReport): Promise<void> {
    await supabaseRest('incidents', 'POST', {
      id: inc.id,
      ticket_number: inc.ticketNumber,
      category: inc.category,
      severity: inc.severity,
      cluster_id: inc.clusterId,
      legacy_zone_id: inc.legacy_zone_id,
      woreda: inc.woreda,
      kebele: inc.kebele,
      gare: inc.gare,
      affected_people_estimated: inc.affectedPeopleEstimated,
      description: inc.description,
      reporter_name: inc.reporterName,
      reporter_phone: inc.reporterPhone,
      reporter_role: inc.reporterRole,
      status: inc.status,
      urgent_needs: inc.urgentNeeds,
    });
  },

  async updateIncident(id: string, status: string, notes: string): Promise<void> {
    await supabaseRest('incidents', 'PATCH', { status, status_notes: notes }, `?id=eq.${encodeURIComponent(id)}`);
  },

  async persistMonetaryDonation(d: MonetaryDonation): Promise<void> {
    await supabaseRest('gumaata_donations', 'POST', {
      id: d.id,
      transaction_hash: d.transactionHash,
      donor_name: d.donorName,
      donor_contact: d.donorContact,
      amount_etb: d.amountETB,
      payment_gateway: d.paymentGateway,
      cluster_id: d.clusterId,
      membership_tier: d.membershipTier,
      campaign_id: d.campaignId,
      campaign_title: d.campaignTitle,
      is_anonymous: d.isAnonymous,
      status: d.status,
      qr_hash: d.cryptographicQRHash,
      sms_receipt_code: d.smsReceiptCode,
    });
  },

  async persistInKindManifest(m: InKindDonationManifest): Promise<void> {
    await supabaseRest('mana_kuusaa_manifests', 'POST', {
      id: m.id,
      tracking_code: m.trackingCode,
      donor_name: m.donorName,
      donor_phone: m.donorPhone,
      cluster_id: m.clusterId,
      legacy_zone_id: m.legacy_zone_id,
      origin_woreda: m.originWoreda,
      origin_kebele: m.originKebele,
      property_type: m.propertyType,
      item_description: m.itemDescription,
      quantity_units: m.quantityUnits,
      estimated_weight_kg: m.estimatedWeightKg,
      qa_check_grade: m.qaCheckGrade,
      allocated_warehouse_id: m.allocatedWarehouseId,
      status: m.status,
      qr_payload: m.qrPayload,
    });
  },

  async persistVolunteer(v: Volunteer): Promise<void> {
    await supabaseRest('volunteers', 'POST', {
      id: v.id,
      full_name: v.fullName,
      phone: v.phone,
      email: v.email,
      cluster_id: v.clusterId,
      legacy_zone_id: v.legacy_zone_id,
      woreda: v.woreda,
      kebele: v.kebele,
      age_grade_tier: v.ageGradeTier,
      skills: v.skills,
      availability: v.availability,
      status: v.status,
      hours_logged: v.hoursLogged,
      certificate_code: v.certificateCode,
    });
  },

  async dispatchAlertWebhook(alert: Omit<EarlyWarningDispatchAlert, 'id' | 'timestamp'>): Promise<void> {
    try {
      await fetch('/api/alerts/dispatch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(alert),
      });
    } catch {
      // Offline / local fallback handled by state
    }
    await supabaseRest('early_warning_alerts', 'POST', {
      cluster_id: alert.clusterId,
      target_aanaalee: alert.targetAanaalee,
      hazard_type: alert.hazardType,
      severity: alert.severity,
      channel: alert.channel,
      message: alert.message,
      recipients_reached: alert.recipientsReached,
    });
  },

  async initiateGatewayPayment(payload: {
    amountETB: number;
    amountUSD?: number;
    currency?: 'ETB' | 'USD' | 'EUR' | 'GBP';
    gateway: string;
    clusterId: ClusterId;
    donorName: string;
    donorContact: string;
    campaignTitle: string;
    externalReference?: string;
  }): Promise<{ mode: 'live' | 'sandbox'; checkoutUrl?: string; txRef: string; targetAccount?: string }> {
    try {
      const res = await fetch('/api/payments/initiate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        return await res.json();
      }
    } catch {
      // Fallback when offline
    }
    return {
      mode: 'sandbox',
      txRef: payload.externalReference?.trim() || `BG-LOCAL-${Date.now()}`,
      targetAccount: payload.gateway === 'telebirr' ? '0919639519' : '1000309599164',
    };
  },
};
