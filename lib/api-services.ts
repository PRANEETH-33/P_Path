export async function fetchJSON<T = any>(url: string, opts?: RequestInit): Promise<T> {
  const res = await fetch(url, opts)
  if (!res.ok) throw new Error(`Fetch error: ${res.status} ${res.statusText}`)
  return (await res.json()) as T
}

export async function postJSON<T = any>(url: string, body?: any): Promise<T> {
  return fetchJSON<T>(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined })
}

export default {
  fetchJSON,
  postJSON,
}

// Backwards-compatible named exports used by some widgets
export const jobMarketAPI = {
  async getTrendingSkills() {
    // Fallback: return mocked trends
    return [
      { skill: 'React', demand: 85, growth: 12, averageSalary: 1200000, jobCount: 150000 },
      { skill: 'Node.js', demand: 78, growth: 9, averageSalary: 1100000, jobCount: 95000 },
      { skill: 'Python', demand: 82, growth: 10, averageSalary: 1250000, jobCount: 120000 }
    ]
  }
}

export const learningAPI = {
  async getLiveCourses() {
    return [
      { id: 'c1', title: 'Intro to React', provider: 'YouTube', duration: '3h' },
      { id: 'c2', title: 'Advanced Node', provider: 'Udemy', duration: '6h' }
    ]
  }
}
