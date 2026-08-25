const api = {
  async getSites() {
    const res = await fetch('/api/sites')
    if (!res.ok) throw new Error('Failed to fetch sites')
    return res.json()
  },
  async getSite(siteId) {
    const res = await fetch(`/api/sites/${siteId}`)
    if (!res.ok) throw new Error('Failed to fetch site')
    return res.json()
  },
  async verifySite(siteId) {
    const res = await fetch(`/api/sites/${siteId}/verify`, { method: 'POST' })
    if (!res.ok) throw new Error('Verification failed')
    return res.json()
  },
  async getLedger() {
    const res = await fetch('/api/ledger')
    if (!res.ok) throw new Error('Failed to fetch ledger')
    return res.json()
  },
  async verifyLedger() {
    const res = await fetch('/api/ledger/verify')
    if (!res.ok) throw new Error('Failed to verify ledger')
    return res.json()
  },
  async tamperBlock(blockIndex) {
    const res = await fetch(`/api/ledger/tamper/${blockIndex}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ field: 'credits_minted', new_value: 999999 })
    })
    if (!res.ok) throw new Error('Failed to tamper block')
    return res.json()
  },
  async getCredits(status = null) {
    const url = status ? `/api/credits?status=${status}` : '/api/credits'
    const res = await fetch(url)
    if (!res.ok) throw new Error('Failed to fetch credits')
    return res.json()
  },
  async retireCredit(creditId) {
    const res = await fetch(`/api/credits/${creditId}/retire`, { method: 'POST' })
    if (!res.ok) throw new Error('Failed to retire credit')
    return res.json()
  }
}
export default api
