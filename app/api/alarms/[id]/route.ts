export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  try {
    const response = await fetch(`http://localhost:8000/api/alarms/${params.id}`, {
      method: "DELETE",
    })
    const data = await response.json()
    return Response.json(data)
  } catch (error) {
    return Response.json({ error: "Failed to delete alarm" }, { status: 500 })
  }
}
