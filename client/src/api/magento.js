// Minimal Magento GraphQL client.
//
// The same path is used in dev and prod: Apache ignores Magento's .htaccess
// (AllowOverride None), so /graphql is not routed and index.php has to be
// explicit. In dev, vite proxies this path to VITE_MAGENTO_BACKEND_URL.
const ENDPOINT = import.meta.env.VITE_GRAPHQL_ENDPOINT || '/index.php/graphql'

export async function graphql(query, variables = {}, { token } = {}) {
  const headers = { 'Content-Type': 'application/json' }
  if (token) headers.Authorization = `Bearer ${token}`

  let res
  try {
    res = await fetch(ENDPOINT, {
      method: 'POST',
      headers,
      body: JSON.stringify({ query, variables }),
    })
  } catch {
    throw new Error('Cannot reach the server. Check your connection and try again.')
  }

  let json
  try {
    json = await res.json()
  } catch {
    // Basic-auth challenges, 404s and PHP fatals come back as HTML, not JSON
    throw new Error(`The server returned an unexpected response (HTTP ${res.status}).`)
  }

  if (json.errors?.length) {
    const [first] = json.errors
    // Always log the full payload: Magento answers with HTTP 500 and a generic
    // "Internal server error", so the console is the only place the trace lives.
    console.error('[graphql] request failed', json.errors)
    // debugMessage carries the real cause, but only while Magento is in
    // developer mode -- in production mode the generic message is all there is.
    throw new Error(first.extensions?.debugMessage || first.message)
  }

  if (!res.ok) {
    throw new Error(`The server returned HTTP ${res.status}.`)
  }

  return json.data
}

const PING = `
  query ShopVmPing {
    shopVmPing {
      status
      module
      store_code
      timestamp
    }
  }
`

/** Health check — handy for verifying the proxy/endpoint wiring. */
export async function ping() {
  const data = await graphql(PING)
  return data?.shopVmPing
}

const REGISTER_USER = `
  mutation ShopVmRegisterUser($input: ShopVmRegisterUserInput!) {
    shopVmRegisterUser(input: $input) {
      success
      message
      user {
        id
        name
        email
        role
        mobile_number
        created_at
      }
    }
  }
`

/**
 * Mutation shopVmRegisterUser. Throws on GraphQL/network errors; the message is
 * safe to show in the form (the resolver returns field-level messages).
 */
export async function registerUser({ name, email, role, password, mobileNumber }) {
  const input = { name, email, role, password }
  // mobile_number is optional and uniquely indexed; omit it when blank
  if (mobileNumber) input.mobile_number = mobileNumber

  const data = await graphql(REGISTER_USER, { input })
  return data?.shopVmRegisterUser
}

const LOGIN_USER = `
  query ShopVmUserLogin($input: ShopVmUserLoginInput!) {
    shopVmUserLogin(input: $input) {
      success
      message
      token
    }
  }
`

/**
 * Query shopVmUserLogin. Rejected credentials are a successful request with
 * success = false and a message that is safe to show in the form; only
 * malformed input and transport failures throw.
 */
export async function loginUser({ email, password }) {
  const data = await graphql(LOGIN_USER, { input: { email, password } })
  return data?.shopVmUserLogin
}
