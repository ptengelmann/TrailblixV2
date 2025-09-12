import type { NextApiRequest, NextApiResponse } from 'next'

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  console.log('Test API called')
  
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {
    // Test if we can access environment variables
    const hasApiKey = !!process.env.ANTHROPIC_API_KEY
    console.log('Has API key:', hasApiKey)
    console.log('API key starts with:', process.env.ANTHROPIC_API_KEY?.substring(0, 10))

    // Return a test response
    const testQuestions = [
      {
        question: "Test question 1",
        options: ["Option A", "Option B", "Option C", "Option D"],
        category: "test"
      },
      {
        question: "Test question 2", 
        options: ["Option A", "Option B", "Option C", "Option D"],
        category: "test"
      }
    ]

    return res.status(200).json({ questions: testQuestions })
  } catch (error) {
    console.error('Test API error:', error)
    return res.status(500).json({ error: 'Test failed' })
  }
}