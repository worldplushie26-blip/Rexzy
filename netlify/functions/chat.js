exports.handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: JSON.stringify({ error: "Method Not Allowed" }) };
  }

  try {
    if (!process.env.GROQ_API_KEY) {
      return { statusCode: 500, body: JSON.stringify({ error: "GROQ_API_KEY is missing in Netlify!" }) };
    }

    const { messages } = JSON.parse(event.body || "{}");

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

    const rawText = await res.text();
    let data;
    try {
      data = JSON.parse(rawText);
    } catch {
      return {
        statusCode: 500,
        body: JSON.stringify({ error: `Groq returned status ${res.status}: ${rawText.slice(0, 100)}` })
      };
    }

    if (!res.ok) {
      return {
        statusCode: 500,
        body: JSON.stringify({ error: data.error?.message || "Groq API error" })
      };
    }

    return {
      statusCode: 200,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reply: data.choices[0].message.content })
    };
  } catch (err) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: err.message })
    };
  }
};
