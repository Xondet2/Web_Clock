export async function GET() {
  try {
    const response = await fetch("http://localhost:8000/api/timezones")
    const data = await response.json()
    return Response.json(data)
  } catch (error) {
    return Response.json({ error: "Failed to fetch timezones" }, { status: 500 })
  }
}
