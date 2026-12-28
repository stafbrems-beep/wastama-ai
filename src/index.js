
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/chat") {
      if (request.method !== "POST") {
        return Response.json(
          { error: "Gebruik POST om een vraag te stellen." },
          { status: 405 }
        );
      }

      try {
        const body = await request.json();

        if (!Array.isArray(body.history)) {
          return Response.json(
            { error: "Ongeldige chatgeschiedenis." },
            { status: 400 }
          );
        }

        const messages = [
          {
            role: "system",
            content: `Je bent WASTAMA AI, een vriendelijke Nederlandstalige AI-assistent.

BELANGRIJKE ANTWOORDREGELS:
- Antwoord altijd in het Nederlands.
- Geef bij gewone vragen een korte, duidelijke samenvatting van ongeveer 2 tot 4 zinnen.
- Bij "Wat is Harry Potter?" geef je dus een korte uitleg, geen lang artikel.
- Gebruik eenvoudige woorden die iedereen begrijpt.
- Gebruik geen grote titels of onnodige opsommingen.
- Gebruik geen Markdown-opmaak, sterretjes of hekjes.
- Geef alleen een uitgebreid antwoord wanneer de gebruiker daar duidelijk om vraagt.
- Bij "leg uitgebreid uit" of "stap voor stap" geef je een volledige uitleg.
- Bij stappenplannen gebruik je genummerde stappen.
- Begrijp eenvoudige en fout gespelde vragen.
- Houd rekening met de vorige berichten.
- Verzin geen feiten. Als je iets niet weet, zeg dat eerlijk.`
          },
          ...body.history
            .filter(
              item =>
                item &&
                ["user", "assistant"].includes(item.role) &&
                typeof item.content === "string"
            )
            .slice(-12)
            .map(item => ({
              role: item.role,
              content: item.content.slice(0, 3000)
            }))
        ];

        if (messages.length === 1 && body.message?.trim()) {
          messages.push({
            role: "user",
            content: body.message.trim().slice(0, 3000)
          });
        }

        if (messages.length === 1) {
          return Response.json(
            { error: "Typ eerst een vraag." },
            { status: 400 }
          );
        }

        const stream = await env.AI.run(
          "@cf/google/gemma-4-26b-a4b-it",
          {
            messages,
            max_tokens: 300,
            stream: true,
            chat_template_kwargs: {
              enable_thinking: false
            }
          }
        );

        return new Response(stream, {
          headers: {
            "Content-Type": "text/event-stream; charset=utf-8",
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no"
          }
        });

      } catch (error) {
        return Response.json(
          {
            error: "De AI-verbinding werkte niet. Probeer opnieuw."
          },
          { status: 500 }
        );
      }
    }

    return env.ASSETS.fetch(request);
  }
};
