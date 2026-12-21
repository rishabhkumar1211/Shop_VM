// Minimal Magento GraphQL client.
const ENDPOINT = import.meta.env.VITE_GRAPHQL_ENDPOINT || '/graphql'

export async function graphql(query, variables = {}, { token } = {}) {
  const headers = { 'Content-Type': 'application/json' }
  if (token) headers.Authorization = `Bearer ${token}`

  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers,
    body: JSON.stringify({ query, variables }),
  })
  const json = await res.json()
  if (json.errors?.length) throw new Error(json.errors[0].message)
  return json.data
}
