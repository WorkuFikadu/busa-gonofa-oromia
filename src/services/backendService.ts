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

  async updateMonetaryDonationStatus(id: string, status: MonetaryDonation['status']): Promise<void> {
    await supabaseRest('gumaata_donations', 'PATCH', { status }, `?id=eq.${encodeURIComponent(id)}`);
  },

  async confirmMonetaryDonation(
    donationId: string,
    confirmationStatus: 'confirmed_paid' | 'not_paid' | 'pending_confirmation',
    note?: string
  ): Promise<{ confirmed: boolean; mode?: string }> {
    const token = typeof window !== 'undefined' ? sessionStorage.getItem('bg_auth_token_v1') : null;
    if (token) {
      try {
        const res = await fetch('/api/payments/confirm', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ donationId, confirmationStatus, note }),
        });
        if (res.ok) {
          return (await res.json()) as { confirmed: boolean; mode?: string };
        }
      } catch {
        // Fallback to offline/local state
      }
    }
    return { confirmed: false, mode: 'local-fallback' };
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

  async verifyGatewayPayment(payload: {
    txRef: string;
    gateway: string;
    externalReference?: string;
    targetAccount?: string;
    amountETB: number;
  }): Promise<{ verified: boolean; status: string; mode: string }> {
    try {
      const res = await fetch('/api/payments/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        return await res.json();
      }
    } catch {
      // Offline fallback
    }
    return {
      verified: Boolean(payload.externalReference?.trim() || payload.txRef.startsWith('BG-')),
      status: 'verified',
      mode: 'offline-local',
    };
  },

  async fetchCloudState(): Promise<{
    incidents: IncidentReport[];
    donations: MonetaryDonation[];
    manifests: InKindDonationManifest[];
    alerts: EarlyWarningDispatchAlert[];
  } | null> {
    if (!isSupabaseConfigured()) return null;
    try {
      const [rawInc, rawDon, rawMan, rawAlt] = await Promise.all([
        supabaseRest<Record<string, unknown>[]>('incidents', 'GET', undefined, '?order=created_at.desc&limit=50'),
        supabaseRest<Record<string, unknown>[]>('gumaata_donations', 'GET', undefined, '?order=created_at.desc&limit=50'),
        supabaseRest<Record<string, unknown>[]>('mana_kuusaa_manifests', 'GET', undefined, '?order=created_at.desc&limit=50'),
        supabaseRest<Record<string, unknown>[]>('early_warning_alerts', 'GET', undefined, '?order=created_at.desc&limit=30'),
      ]);

      const incidents: IncidentReport[] = (rawInc || []).map((r) => ({
        id: String(r.id),
        ticketNumber: String(r.ticket_number || r.id),
        category: (r.category as IncidentReport['category']) || 'other',
        severity: (r.severity as IncidentReport['severity']) || 'medium',
        clusterId: (r.cluster_id as ClusterId) || 'central_oromia',
        legacy_zone_id: String(r.legacy_zone_id || 'east_shawa'),
        zoneId: String(r.legacy_zone_id || 'east_shawa'),
        woreda: String(r.woreda || ''),
        kebele: String(r.kebele || ''),
        gare: r.gare ? String(r.gare) : undefined,
        specificLocation: String(r.specific_location || r.woreda || ''),
        affectedPeopleEstimated: Number(r.affected_people_estimated || 0),
        description: String(r.description || ''),
        reporterName: String(r.reporter_name || 'Field Reporter'),
        reporterPhone: String(r.reporter_phone || ''),
        reporterRole: (r.reporter_role as IncidentReport['reporterRole']) || 'citizen',
        status: (r.status as IncidentReport['status']) || 'pending',
        statusNotes: r.status_notes ? String(r.status_notes) : undefined,
        createdAt: String(r.created_at || new Date().toISOString()),
        updatedAt: String(r.updated_at || r.created_at || new Date().toISOString()),
        urgentNeeds: Array.isArray(r.urgent_needs) ? (r.urgent_needs as string[]) : [],
      }));

      const donations: MonetaryDonation[] = (rawDon || []).map((d) => {
        const status = (d.status as MonetaryDonation['status']) || 'pending';
        return {
          id: String(d.id),
          transactionHash: String(d.transaction_hash || d.id),
          donorName: String(d.donor_name || 'Contributor'),
          donorContact: String(d.donor_contact || ''),
          amountETB: Number(d.amount_etb || 0),
          paymentGateway: (d.payment_gateway as MonetaryDonation['paymentGateway']) || 'telebirr',
          clusterId: (d.cluster_id as ClusterId) || 'central_oromia',
          membershipTier: (d.membership_tier as MonetaryDonation['membershipTier']) || 'citizen',
          campaignId: String(d.campaign_id || 'camp-borena-drought'),
          campaignTitle: String(d.campaign_title || 'Busa Gonofaa Gumaata'),
          isAnonymous: Boolean(d.is_anonymous),
          status,
          adminConfirmationStatus:
            status === 'settled'
              ? 'confirmed_paid'
              : status === 'failed'
              ? 'not_paid'
              : 'pending_confirmation',
          timestamp: String(d.created_at || new Date().toISOString()),
          cryptographicQRHash: String(d.qr_hash || '0xSUPABASE'),
          smsReceiptCode: d.sms_receipt_code ? String(d.sms_receipt_code) : undefined,
        };
      });

      const manifests: InKindDonationManifest[] = (rawMan || []).map((m) => ({
        id: String(m.id),
        trackingCode: String(m.tracking_code || m.id),
        donorName: String(m.donor_name || 'Co-op'),
        donorPhone: String(m.donor_phone || ''),
        clusterId: (m.cluster_id as ClusterId) || 'southeast_oromia',
        legacy_zone_id: String(m.legacy_zone_id || 'arsi'),
        originZone: String(m.legacy_zone_id || 'arsi'),
        originWoreda: String(m.origin_woreda || ''),
        originKebele: m.origin_kebele ? String(m.origin_kebele) : undefined,
        propertyType: (m.property_type as InKindDonationManifest['propertyType']) || 'grain',
        itemDescription: String(m.item_description || ''),
        quantityUnits: String(m.quantity_units || ''),
        estimatedWeightKg: Number(m.estimated_weight_kg || 0),
        qaCheckGrade: (m.qa_check_grade as InKindDonationManifest['qaCheckGrade']) || 'Grade A',
        allocatedWarehouseId: String(m.allocated_warehouse_id || 'hub-adama'),
        allocatedWarehouseName: String(m.allocated_warehouse_id || 'Cluster Warehouse Hub'),
        status: (m.status as InKindDonationManifest['status']) || 'pledged',
        pledgeDate: String(m.created_at || new Date().toISOString()),
        qrPayload: String(m.qr_payload || 'BG-MK'),
      }));

      const alerts: EarlyWarningDispatchAlert[] = (rawAlt || []).map((a) => {
        const msgObj =
          typeof a.message === 'object' && a.message !== null
            ? (a.message as { om?: string; en?: string; am?: string })
            : null;
        const msgStr = String(a.message || '');
        return {
          id: String(a.id),
          clusterId: (a.cluster_id as ClusterId) || 'south_oromia',
          targetAanaalee: Array.isArray(a.target_aanaalee) ? (a.target_aanaalee as string[]) : [],
          hazardType: (a.hazard_type as EarlyWarningDispatchAlert['hazardType']) || 'drought',
          severity: (a.severity as EarlyWarningDispatchAlert['severity']) || 'watch',
          channel: (a.channel as EarlyWarningDispatchAlert['channel']) || 'Push + SMS',
          message: {
            om: msgObj?.om || msgStr,
            en: msgObj?.en || msgStr,
            am: msgObj?.am || msgStr,
          },
          recipientsReached: Number(a.recipients_reached || 0),
          timestamp: String(a.created_at || new Date().toISOString()),
        };
      });

      return { incidents, donations, manifests, alerts };
    } catch {
      return null;
    }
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
