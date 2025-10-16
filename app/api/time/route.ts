export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const timezone = searchParams.get("timezone") || "UTC"

  try {
    const response = await fetch(`http://localhost:8000/api/time?timezone=${timezone}`)
    const data = await response.json()
    return Response.json(data)
  } catch (error) {
    return Response.json({ error: "Failed to fetch time" }, { status: 500 })
  }
}
