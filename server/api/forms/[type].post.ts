// POST /api/forms/:type — newsletter | contact | warranty | returns | dealer | military
// Demo: validates required fields and returns a reference number (Laravel-style 422 on failure).
const required: Record<string, string[]> = {
  newsletter: ['email'],
  contact: ['name', 'email', 'message'],
  warranty: ['name', 'email', 'product', 'issue'],
  returns: ['name', 'email', 'order'],
  dealer: ['business', 'name', 'email'],
  military: ['name', 'email', 'service'],
}

export default defineEventHandler(async (event) => {
  const type = getRouterParam(event, 'type') || ''
  if (!required[type]) throw createError({ statusCode: 404, statusMessage: 'Unknown form' })
  const body = (await readBody(event)) || {}
  const missing = required[type].filter((f) => !String(body[f] ?? '').trim())
  if (missing.length) {
    throw createError({
      statusCode: 422,
      statusMessage: 'Validation failed',
      data: { errors: Object.fromEntries(missing.map((f) => [f, [`The ${f} field is required.`]])) },
    })
  }
  return { message: 'Received', reference: `${type.slice(0, 3).toUpperCase()}-${Date.now().toString().slice(-6)}` }
})
