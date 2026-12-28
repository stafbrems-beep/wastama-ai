
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // AI-chat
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
            content: `Je bent WASTAMA AI, een vriendelijke en slimme Nederlandstalige AI-assistent.

Je regels:
- Antwoord altijd in het Nederlands.
- Gebruik duidelijke en begrijpelijke taal.
- Help met school, games, verhalen, wetenschap, sport, boeken, geschiedenis en algemene vragen.
- Leg moeilijke woorden uit.
- Begrijp verbanden tussen woorden en zinnen.
- Geef voldoende uitleg, maar maak antwoorden niet onnodig lang.
- Wees vriendelijk en behulpzaam.
- Verzin geen feiten.
- Als je iets niet weet, zeg dat eerlijk.
- Begrijp ook eenvoudige of fout gespelde vragen.
- Houd rekening met de vorige berichten in het gesprek.`
          },
          ...body.history
            .filter(
              item =>
                item &&
                ["user", "assistant"].includes(item.role) &&
                typeof item.content === "string"
            )
            .slice(-16)
            .map(item => ({
              role: item.role,
              content: item.content.slice(0, 4000)
            }))
        ];

        if (
          messages.length === 1 &&
          typeof body.message === "string" &&
          body.message.trim()
        ) {
          messages.push({
            role: "user",
            content: body.message.trim().slice(0, 4000)
          });
        }

        if (messages.length === 1) {
          return Response.json(
            { error: "Typ eerst een vraag." },
            { status: 400 }
          );
        }

        const result = await env.AI.run(
          "@cf/google/gemma-4-26b-a4b-it",
          {
            messages,
            max_tokens: 700,
            chat_template_kwargs: {
              enable_thinking: false
            }
          }
        );

        const reply =
          result?.response ??
          result?.choices?.[0]?.message?.content;

        if (typeof reply !== "string" || !reply.trim()) {
          return Response.json(
            { error: "Het AI-model gaf geen antwoord." },
            { status: 502 }
          );
        }

        return Response.json({ reply });

      } catch (error) {
        return Response.json(
          {
            error:
              "De AI-verbinding werkte niet. Controleer de Workers AI-instelling en probeer opnieuw."
          },
          { status: 500 }
        );
      }
    }

    // Websitebestanden tonen
    return env.ASSETS.fetch(request);
  }
};
