import { NextRequest, NextResponse } from 'next/server'
import { apyfluxJobsAPI } from '@/lib/apyflux-jobs-api'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const query = searchParams.get('query')
    const location = searchParams.get('location')
    const experience = searchParams.get('experience')
    const type = searchParams.get('type')
    const industry = searchParams.get('industry')
    const trending = searchParams.get('trending')
    const company = searchParams.get('company')
    const test = searchParams.get('test')

    // Test endpoint to check API response structure
    if (test === 'true') {
      const testData = await apyfluxJobsAPI.testAPI()
      return NextResponse.json({
        success: true,
        data: testData,
        message: 'API test completed - check console for response structure'
      })
    }

    let jobs = []

    // Prepare search parameters
    const jobSearchParams = {
      query: query || undefined,
      location: location || undefined,
      experience: experience || undefined,
      type: type || undefined,
      industry: industry || undefined,
      limit: 50
    }

    if (trending === 'true') {
      // Fetch trending jobs
      jobs = await apyfluxJobsAPI.getTrendingJobs(industry || undefined)
    } else if (company) {
      // Fetch company jobs
      jobs = await apyfluxJobsAPI.getJobsByCompany(company)
    } else if (query || location || experience || type || industry) {
      // Search jobs with filters
      jobs = await apyfluxJobsAPI.searchJobs(jobSearchParams)
    } else {
      // Default: get trending jobs
      jobs = await apyfluxJobsAPI.getTrendingJobs()
    }

    // Remove duplicates based on application URL or title+company combination
    const seen = new Set()
    jobs = jobs.filter(job => {
      const key = job.applicationUrl || `${job.title}-${job.company}`.toLowerCase()
      if (seen.has(key)) {
        return false
      }
      seen.add(key)
      return true
    })

    // Sort by posted date (most recent first)
    jobs.sort((a, b) => new Date(b.postedDate).getTime() - new Date(a.postedDate).getTime())

    return NextResponse.json({
      success: true,
      data: jobs,
      total: jobs.length,
      timestamp: new Date().toISOString(),
      source: 'Apyflux Jobs API'
    })

  } catch (error) {
    console.error('Error in jobs API:', error)
    return NextResponse.json(
      { 
        error: 'Failed to fetch jobs',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { userSkills, targetRole, experience, location } = body

    if (!userSkills || !Array.isArray(userSkills) || userSkills.length === 0) {
      return NextResponse.json(
        { error: 'User skills array is required and must not be empty' },
        { status: 400 }
      )
    }

    if (!targetRole || typeof targetRole !== 'string') {
      return NextResponse.json(
        { error: 'Target role is required' },
        { status: 400 }
      )
    }

    const recommendations = await apyfluxJobsAPI.getJobRecommendations(
      userSkills,
      targetRole,
      experience || 'mid-level',
      location
    )

    return NextResponse.json({
      success: true,
      data: recommendations,
      total: recommendations.length,
      timestamp: new Date().toISOString(),
      source: 'Apyflux Jobs API'
    })

  } catch (error) {
    console.error('Error in job recommendations API:', error)
    return NextResponse.json(
      { 
        error: 'Failed to get job recommendations',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}
