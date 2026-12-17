// Cloudflare Pages Function: /api/chat
// Add OPENAI_API_KEY as a Cloudflare Pages secret before deploying.
export async function onRequestOptions() {
  return new Response(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    }
  });
}

export async function onRequestPost({ request, env }) {
  try {
    if (!env.OPENAI_API_KEY) {
      return Response.json(
        { error: "Server setup needed: add OPENAI_API_KEY in Cloudflare Pages → Settings → Variables and Secrets, then redeploy." },
        { status: 500 }
      );
    }

    const body = await request.json();
    const incoming = Array.isArray(body.messages) ? body.messages : [];
    if (!incoming.length) {
      return Response.json({ error: "Please enter a message and try again." }, { status: 400 });
    }

    const messages = incoming.slice(-20).map((m) => {
      const role = m.role === "assistant" ? "assistant" : "user";
      const text = typeof m.text === "string" ? m.text.slice(0, 12000) : "";
      if (role === "user" && typeof m.image === "string" && m.image.startsWith("data:image/")) {
        return {
          role,
          content: [
            { type: "text", text: text || "Please describe this image." },
            { type: "image_url", image_url: { url: m.image } }
          ]
        };
      }
      return { role, content: text };
    }).filter((m) => m.content && (typeof m.content === "string" || m.content.length));

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${env.OPENAI_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: "You are Flimax AI, a helpful, clear, and friendly general-purpose assistant." },
          ...messages
        ],
        temperature: 0.7,
        max_tokens: 1200
      })
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const detail = data?.error?.message || `AI provider returned ${response.status}.`;
      return Response.json({ error: detail }, { status: response.status >= 500 ? 502 : response.status });
    }

    const answer = data?.choices?.[0]?.message?.content;
    if (!answer) {
      return Response.json({ error: "The AI returned an empty response. Please try again." }, { status: 502 });
    }

    return Response.json({ answer });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Unexpected server error." },
      { status: 500 }
    );
  }
}
