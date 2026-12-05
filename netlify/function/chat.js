export default async (req) => {
  if (req.method !== "POST") {
    return new Response("Method Not Allowed", { status: 405 });
  }

  const { messages } = await req.json();

  const res = await fetch("https://groq.com", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${process.env.GROQ_API_KEY}`
    },
    body: JSON.stringify({
      model: "llama-3.3-70b-versatile",
      messages
    })
  });

  const data = await res.json();
  if (!res.ok) {
    return Response.json({ error: data.error?.message || "Groq API error" }, { status: 500 });
  }

  return Response.json({ reply: data.choices[0].message.content });
};
