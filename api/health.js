
export function GET(request) {
  return Response.json({
    success: true,
    message: "Hello from Scribble's backend!",
    status: "Backend is running"
  });
}
