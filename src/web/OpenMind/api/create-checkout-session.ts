import type { IncomingMessage, ServerResponse } from 'node:http'

interface CreateCheckoutBody {
  amountCents?: unknown
  currency?: unknown
  hours?: unknown
  paidHours?: unknown
  freeHours?: unknown
  successUrl?: unknown
  cancelUrl?: unknown
}

interface StripeSessionPayload {
  id?: string
  url?: string
  status?: string
  payment_status?: string
  amount_total?: number
  currency?: string
  metadata?: Record<string, string>
  error?: { message?: string }
}

const STRIPE_API_BASE = 'https://api.stripe.com/v1/checkout/sessions'
const VALID_SESSION_ID = /^cs_(test|live)_[a-zA-Z0-9]+$/

function sendJson(res: ServerResponse, statusCode: number, payload: Record<string, unknown>): void {
  res.statusCode = statusCode
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.end(JSON.stringify(payload))
}

function isValidHttpUrl(value: unknown): value is string {
  if (typeof value !== 'string') return false
  try {
    const parsed = new URL(value)
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
  } catch {
    return false
  }
}

async function readJsonBody(req: IncomingMessage): Promise<CreateCheckoutBody | null> {
  const maybeBody = (req as IncomingMessage & { body?: unknown }).body
  if (maybeBody !== undefined) {
    if (typeof maybeBody === 'string') {
      try {
        return JSON.parse(maybeBody) as CreateCheckoutBody
      } catch {
        return null
      }
    }
    if (typeof maybeBody === 'object' && maybeBody !== null) {
      return maybeBody as CreateCheckoutBody
    }
    return null
  }

  const chunks: Buffer[] = []
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk)
  }
  const raw = Buffer.concat(chunks).toString('utf8').trim()
  if (!raw) return null
  try {
    return JSON.parse(raw) as CreateCheckoutBody
  } catch {
    return null
  }
}

function resolveSecretKey(env: Record<string, string | undefined>): string | null {
  const secretKey = (env.STRIPE_SECRET_KEY ?? '').trim()
  if (!secretKey.startsWith('sk_test_') && !secretKey.startsWith('sk_live_')) {
    return null
  }
  return secretKey
}

async function handleGetSession(
  req: IncomingMessage,
  res: ServerResponse,
  secretKey: string,
): Promise<void> {
  const requestUrl = new URL(req.url ?? '', 'http://localhost')
  const sessionId = requestUrl.searchParams.get('session_id')?.trim() ?? ''

  if (!VALID_SESSION_ID.test(sessionId)) {
    sendJson(res, 400, { error: 'Identificador de sesión de Stripe inválido.' })
    return
  }

  const stripeRes = await fetch(`${STRIPE_API_BASE}/${encodeURIComponent(sessionId)}`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${secretKey}`,
    },
  })

  const data = (await stripeRes.json()) as StripeSessionPayload
  if (!stripeRes.ok) {
    sendJson(res, stripeRes.status, {
      error: data.error?.message ?? 'No pudimos consultar la sesión en Stripe.',
    })
    return
  }

  const hours = Number(data.metadata?.hours ?? 0)
  const paidHours = Number(data.metadata?.paidHours ?? 0)

  sendJson(res, 200, {
    sessionId: data.id,
    status: data.status,
    paymentStatus: data.payment_status,
    amountCents: data.amount_total,
    currency: data.currency,
    hours: Number.isFinite(hours) && hours > 0 ? hours : undefined,
    paidHours: Number.isFinite(paidHours) && paidHours > 0 ? paidHours : undefined,
  })
}

async function handleCreateSession(
  req: IncomingMessage,
  res: ServerResponse,
  secretKey: string,
  env: Record<string, string | undefined>,
): Promise<void> {
  const body = await readJsonBody(req)
  if (!body) {
    sendJson(res, 400, { error: 'Cuerpo de solicitud inválido.' })
    return
  }

  const amountCents = typeof body.amountCents === 'number' ? Math.round(body.amountCents) : NaN
  const hours = typeof body.hours === 'number' ? Math.round(body.hours) : 0
  const paidHours = typeof body.paidHours === 'number' ? Math.round(body.paidHours) : 0
  const freeHours = typeof body.freeHours === 'number' ? Math.round(body.freeHours) : 0
  const rawCurrency = typeof body.currency === 'string'
    ? body.currency.trim().toLowerCase()
    : (env.VITE_STRIPE_CURRENCY ?? 'usd').trim().toLowerCase()

  if (!Number.isInteger(amountCents) || amountCents < 50 || amountCents > 99_999_900) {
    sendJson(res, 400, { error: 'El monto a cobrar es inválido para Stripe.' })
    return
  }

  if (!/^[a-z]{3}$/.test(rawCurrency)) {
    sendJson(res, 400, { error: 'La moneda configurada para Stripe no es válida.' })
    return
  }

  if (!isValidHttpUrl(body.successUrl) || !isValidHttpUrl(body.cancelUrl)) {
    sendJson(res, 400, { error: 'Las URLs de retorno de Stripe no son válidas.' })
    return
  }

  const productName = paidHours > 0
    ? `OpenMind · ${paidHours} ${paidHours === 1 ? 'hora' : 'horas'} de uso`
    : 'OpenMind · Horas de uso'

  const productDescription = hours > 0
    ? `${hours} ${hours === 1 ? 'hora' : 'horas'} totales (${freeHours} h gratis + ${paidHours} h facturadas)`
    : 'Crédito de uso para memoria compartida OpenMind'

  const form = new URLSearchParams({
    mode: 'payment',
    success_url: body.successUrl,
    cancel_url: body.cancelUrl,
    'line_items[0][quantity]': '1',
    'line_items[0][price_data][currency]': rawCurrency,
    'line_items[0][price_data][unit_amount]': String(amountCents),
    'line_items[0][price_data][product_data][name]': productName,
    'line_items[0][price_data][product_data][description]': productDescription,
    'metadata[hours]': String(hours),
    'metadata[paidHours]': String(paidHours),
    'metadata[freeHours]': String(freeHours),
  })

  const stripeRes = await fetch(STRIPE_API_BASE, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${secretKey}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: form.toString(),
  })

  const data = (await stripeRes.json()) as StripeSessionPayload
  if (!stripeRes.ok || !data.url) {
    sendJson(res, stripeRes.ok ? 502 : stripeRes.status, {
      error: data.error?.message ?? 'Stripe no pudo crear la sesión de pago.',
    })
    return
  }

  sendJson(res, 200, {
    sessionId: data.id,
    url: data.url,
  })
}

export async function handleStripeCheckoutRequest(
  req: IncomingMessage,
  res: ServerResponse,
  env: Record<string, string | undefined> = process.env,
): Promise<void> {
  const secretKey = resolveSecretKey(env)
  if (!secretKey) {
    sendJson(res, 500, {
      error: 'Falta configurar STRIPE_SECRET_KEY en las variables de entorno del servidor.',
    })
    return
  }

  try {
    if (req.method === 'POST') {
      await handleCreateSession(req, res, secretKey, env)
      return
    }
    if (req.method === 'GET') {
      await handleGetSession(req, res, secretKey)
      return
    }
    res.setHeader('Allow', 'GET, POST')
    sendJson(res, 405, { error: 'Método no permitido.' })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Error interno al comunicarse con Stripe.'
    sendJson(res, 502, { error: message })
  }
}

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  await handleStripeCheckoutRequest(req, res, process.env)
}
