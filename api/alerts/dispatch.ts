export async function POST(request: Request): Promise<Response> {
  try {
    const body = (await request.json()) as {
      clusterId?: string;
      targetAanaalee?: string[];
      hazardType?: string;
      severity?: string;
      channel?: string;
      message?: { om?: string; en?: string; am?: string };
    };

    const atKey = process.env.AFRICASTALKING_API_KEY;
    const atUser = process.env.AFRICASTALKING_USERNAME || 'sandbox';

    if (atKey && process.env.ALERT_BROADCAST_RECIPIENTS) {
      const form = new URLSearchParams({
        username: atUser,
        to: process.env.ALERT_BROADCAST_RECIPIENTS,
        message: `[BUSA GONOFA ${body.clusterId || 'OROMIA'}] ${body.message?.om || body.message?.en || ''}`,
      });
      const res = await fetch('https://api.africastalking.com/version1/messaging', {
        method: 'POST',
        headers: {
          apiKey: atKey,
          'Content-Type': 'application/x-www-form-urlencoded',
          Accept: 'application/json',
        },
        body: form.toString(),
      });
      const data = await res.json();
      return new Response(JSON.stringify({ mode: 'live-sms', data }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    return new Response(
      JSON.stringify({
        mode: 'sandbox',
        dispatchedCluster: body.clusterId,
        targetAanaalee: body.targetAanaalee || [],
        channel: body.channel || 'Push + SMS',
        timestamp: new Date().toISOString(),
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
