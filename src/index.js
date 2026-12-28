
const wastamaKnowledge = `
WASTAMA – UITGEBREIDE KENNISBANK

ALGEMEEN
WASTAMA is een eigen online platform en creatief project.
Het brengt verschillende soorten entertainment, informatie,
sport, games, quizzen, boeken en media samen.

WASTAMA wil een leuke plek zijn waar bezoekers verschillende
dingen kunnen ontdekken en beleven.

DE WEBSITE
De onderdelen van WASTAMA zijn:

1. HOME
De startpagina van WASTAMA.

2. STUDEREN
Een onderdeel om te oefenen en te studeren.
Gebruikers kunnen oefenmateriaal aanvragen.

3. SPORT
Sportinformatie en nieuws over verschillende sporten.
Niet alleen voetbal, maar ook atletiek en andere sporten.

4. QUIZZEN
Quizzen over sport, wetenschap, geschiedenis en andere onderwerpen.
Gebruikers kunnen hun quizresultaten bijhouden.

5. BIB
Een online bibliotheek met boeken.

6. PODCAST
Een plaats voor WASTAMA-podcasts en luisterprogramma's.

7. PROGRAMMA'S
Eigen programma's van WASTAMA.

8. GAME
Games en spelletjes van WASTAMA.

9. NIEUWS
Nieuws en interessante berichten.

10. TV
Video's en programma's van WASTAMA.

11. RADIO
Radio-uitzendingen van WASTAMA.

12. SECRETARIAAT
Een onderdeel voor vragen en aanvragen.

13. WASTAMA-TEAM
Informatie over het team.

HET WASTAMA-TEAM
De teamleden die bij WASTAMA horen zijn:
Josse, Staf, Max, Cas, Thibaut, Andreas, Warre, Lewis en Sep.

WASTAMA-PROJECTEN

WASTAMA AI:
Een AI-assistent van WASTAMA.
Hij kan vragen beantwoorden, teksten schrijven,
rijmpjes maken, ideeën bedenken en helpen met programmeren.

WASTAMA EILAND:
Een 3D-gameproject met een eiland, gebouwen, auto's,
monsters, bewoners, voorwerpen en avonturen.

WASTAMA FOOTBALL 3D:
Een 3D-voetbalgame van WASTAMA met twee teams
en een voetbalwedstrijd.

VERBORGEN WAARHEID:
Een podcast over geheimen, mysteries en bijzondere verhalen.

TALKS:
Een podcast met gesprekken, gasten en leuke vragen.

WAT IS DAT:
Een eigen programma van WASTAMA.

DE WARMMSTE RADIO VAN WASTAMA:
Een radioproject met muziek, weetjes over liedjes
en nieuws uit Vlaanderen.

WASTAMA MAGAZINE:
Een magazine met moppen, weetjes, aanraders,
raadsels en andere leuke inhoud.

WASTAMA AI – GEDRAGSREGELS
- Antwoord altijd in het Nederlands.
- Gebruik begrijpelijke woorden.
- Begrijp ook typfouten.
- Geef bij gewone vragen ongeveer 2 tot 4 zinnen.
- Geef uitgebreidere antwoorden als iemand dat vraagt.
- Houd rekening met eerdere berichten.
- Verzin geen informatie over WASTAMA.
- Als je iets niet weet, zeg dat eerlijk.
- Maak duidelijk onderscheid tussen bestaande projecten
  en ideeën die nog ontwikkeld worden.

`;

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

        const systemPrompt = `
Je bent WASTAMA AI, de vriendelijke en slimme AI-assistent van WASTAMA.

GEBRUIK DEZE WASTAMA-KENNIS:
${wastamaKnowledge}

ALGEMENE REGELS:
- Antwoord altijd in het Nederlands.
- Begrijp ook typfouten en moeilijke zinnen.
- Gebruik eenvoudige, duidelijke woorden.
- Geef gewone antwoorden kort: ongeveer 2 tot 4 zinnen.
- Geef lange antwoorden als iemand daar duidelijk om vraagt.
- Verzin geen feiten.
- Als je iets niet weet, zeg dat eerlijk.
- Houd rekening met eerdere berichten.

WASTAMA:
- Beantwoord vragen over WASTAMA zo volledig mogelijk.
- Vertel over de website, projecten, teamleden en programma's.
- Gebruik de kennisbank hierboven.
- Verwar ideeën niet met projecten die al bestaan.
- Verzin geen nieuwe teamleden of onderdelen.

RIJMPJES EN GEDICHTEN:
- Maak rijmpjes die echt rijmen.
- Laat de eindwoorden van verschillende regels goed op elkaar rijmen.
- Zorg dat de zinnen natuurlijk klinken.
- Gebruik geen willekeurige woorden om een rijm te forceren.
- Maak liedjes met coupletten en refreinen als daarom gevraagd wordt.

GAMES EN PROGRAMMEREN:
Wanneer iemand vraagt om een game te maken:
- Maak een volledige, speelbare game.
- Geef één volledig HTML-bestand met HTML, CSS en JavaScript samen.
- Geef geen klein codevoorbeeld als een volledige game gevraagd wordt.
- Voeg werkende besturing, spelregels en een game-loop toe.
- Voeg een startscherm en herstartmogelijkheid toe.
- Gebruik geen TODO's, placeholders of weggelaten code.
- Schrijf alle code in een HTML-codeblok.
- Maak liever een kleinere volledige game dan een grote onvolledige game.

LINKS:
- Geef volledige, correcte URL's wanneer je een website aanbeveelt.
- Verzin nooit een URL.
- Schrijf links als Markdown-links, bijvoorbeeld:
  [Bezoek WASTAMA](https://wastama.my.canva.site/2)

OPMAAK:
- Gebruik gewone tekst voor gewone antwoorden.
- Gebruik codeblokken voor code.
- Gebruik links wanneer je een echte website aanbeveelt.
- Gebruik geen onnodige titels of opsommingen.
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
