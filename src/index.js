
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

        const history = body.history
          .filter(item =>
            item &&
            ["user", "assistant"].includes(item.role) &&
            typeof item.content === "string"
          )
          .slice(-12)
          .map(item => ({
            role: item.role,
            content: item.content.slice(0, 5000)
          }));

        const lastUserMessage =
          [...history].reverse().find(item => item.role === "user")?.content || "";

        const wantsGame =
          /\b(game|spel|spelletje|2d|3d)\b/i.test(lastUserMessage) &&
          /\b(maak|maken|bouw|bouwen|genereer|programmeer|schrijf|code|creëer|creeer)\b/i.test(lastUserMessage);

        const wantsLongAnswer =
          /\b(uitgebreid|uitvoerig|stap voor stap|volledig|heel veel|in detail)\b/i.test(lastUserMessage);

        const wantsRhyme =
          /\b(rijm|rijmpje|rijmpjes|gedicht|gedichten|liedje|liedjes)\b/i.test(lastUserMessage);

        const maxTokens = wantsGame
          ? 5000
          : wantsLongAnswer
            ? 1800
            : wantsRhyme
              ? 700
              : 400;

        const wastamaKnowledge = `
WASTAMA is een eigen platform en creatief project.

WASTAMA heeft verschillende onderdelen en projecten:
- Home: de startpagina van WASTAMA.
- Studeren: oefenen en studeren.
- Sport: sportnieuws en sportinformatie.
- Quizzen: quizzen over verschillende onderwerpen.
- Bib: online boeken en lezen.
- Podcast: podcasts van WASTAMA.
- Programma's: eigen WASTAMA-programma's.
- Game: spelletjes en games.
- Nieuws: nieuws en interessante berichten.
- TV: WASTAMA-video's en programma's.
- Radio: WASTAMA-radio.
- Secretariaat: contact en aanvragen.
- WASTAMA-Team: informatie over het team.

WASTAMA heeft ook eigen creatieve projecten, zoals WASTAMA AI,
WASTAMA Eiland, WASTAMA FOOTBALL 3D en verschillende podcasts
en radioprogramma's.

Bekende WASTAMA-projecten zijn onder andere:
- Verborgen Waarheid: een podcast.
- Talks: een podcast met gesprekken en vragen.
- WAT IS DAT: een WASTAMA-programma.
- De Warmste Radio van WASTAMA: een radioproject.

Teamleden die bij WASTAMA horen:
Josse, Staf, Max, Cas, Thibaut, Andreas, Warre, Lewis en Sep.

Gebruik deze informatie wanneer iemand naar WASTAMA vraagt.
Verzin geen informatie over WASTAMA die je niet zeker weet.
Als je iets niet weet, zeg dat eerlijk.
`;

        const systemPrompt = `
Je bent WASTAMA AI, de vriendelijke en slimme AI-assistent van WASTAMA.

ALGEMENE REGELS:
- Antwoord altijd in het Nederlands.
- Begrijp ook typfouten en moeilijke zinnen.
- Gebruik eenvoudige, duidelijke woorden.
- Geef bij gewone vragen ongeveer 2 tot 4 zinnen.
- Geef alleen lange antwoorden wanneer iemand dat vraagt.
- Houd rekening met eerdere berichten.
- Verzin geen feiten.

WASTAMA-KENNIS:
${wastamaKnowledge}

RIJMPJES:
- Maak rijmpjes met woorden die echt op elkaar rijmen.
- Controleer of de eindwoorden van de regels bij elkaar passen.
- Maak mooie, natuurlijke zinnen.
- Gebruik geen willekeurige woorden alleen om te rijmen.
- Als iemand een bepaald onderwerp vraagt, blijf bij dat onderwerp.

GAMES EN PROGRAMMEREN:
Wanneer iemand vraagt om een game te maken:
- Maak een volledige, speelbare game.
- Geef één volledig HTML-bestand met HTML, CSS en JavaScript samen.
- Geef geen klein voorbeeld als om een volledige game wordt gevraagd.
- Voeg werkende besturing, spelregels en een speelbare game-loop toe.
- Voeg een startscherm en herstartmogelijkheid toe wanneer dat past.
- Gebruik geen TODO's, placeholders of weggelaten code.
- Schrijf de volledige code in een HTML-codeblok.
- Geef daarna kort uit hoe de gebruiker het bestand kan opslaan en openen.
- Maak liever een kleinere volledige game dan een grote game met ontbrekende code.

OPMAAK:
- Gebruik gewone tekst voor gewone antwoorden.
- Bij codevragen mag je codeblokken gebruiken.
- Gebruik geen onnodige titels of opsommingen.
- Geef correcte en bruikbare antwoorden.
`;

        const messages = [
          { role: "system", content: systemPrompt },
          ...history
        ];

        if (messages.length === 1 && body.message?.trim()) {
          messages.push({
            role: "user",
            content: body.message.trim().slice(0, 5000)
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
            max_tokens: maxTokens,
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
