const wastamaKnowledge = `
WASTAMA – UITGEBREIDE KENNISBANK

ALGEMEEN
WASTAMA is een eigen online platform en creatief project.
Het brengt entertainment, informatie, sport, games,
quizzen, boeken en media samen.

DE WEBSITE
De onderdelen van WASTAMA zijn:

1. HOME
De startpagina van WASTAMA.

2. STUDEREN
Een onderdeel om te oefenen en te studeren.
Gebruikers kunnen oefenmateriaal aanvragen.

3. SPORT
Sportinformatie over verschillende sporten,
zoals voetbal, atletiek en andere sporten.

4. QUIZZEN
Quizzen over sport, wetenschap, geschiedenis
en andere onderwerpen.

5. BIB
Een online bibliotheek met boeken.

6. PODCAST
Een plaats voor WASTAMA-podcasts.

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
De teamleden zijn:
Josse, Staf, Max, Cas, Thibaut, Andreas, Warre, Lewis en Sep.
Verzin geen extra teamleden en verzin niet wie het actiefst is.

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

BEKENDE PROGRAMMA'S EN MEDIA

KARREWIET:
Karrewiet is het jeugdjournaal van Ketnet en VRT.
Het brengt nieuws uit België en de rest van de wereld
op een begrijpelijke manier voor kinderen.
Het programma behandelt binnenlands nieuws,
buitenlands nieuws, wetenschap, maatschappij,
sport en verhalen van kinderen.
Karrewiet is bedoeld voor kinderen van ongeveer 9 tot 12 jaar.
Het is een bestaand programma van Ketnet en niet van WASTAMA.
Volgens de VRT is er van maandag tot vrijdag een nieuwe aflevering.
De officiële kijkpagina is:
https://www.vrt.be/vrtmax/a-z/karrewiet/

BELANGRIJKE REGEL OVER BEKENDE PROGRAMMA'S:
Als iemand vraagt wat een bekend programma zoals Karrewiet is,
leg dan uit wat het programma werkelijk is.
Zeg niet dat je niet weet of het bestaat omdat het niet in WASTAMA zit.
Maak duidelijk of het een programma van WASTAMA is of van een andere zender.
Verzin geen afleveringen, presentatoren of uitzenduren.
`;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // GEWONE AI-CHAT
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
- Beantwoord ook algemene vragen over de wereld.
- Een onderwerp hoeft geen onderdeel van WASTAMA te zijn om erover te mogen antwoorden.

WASTAMA:
- Beantwoord vragen over WASTAMA zo volledig mogelijk.
- Vertel over de website, projecten, teamleden en programma's.
- Gebruik de kennisbank hierboven.
- Verwar ideeën niet met projecten die al bestaan.
- Verzin geen nieuwe teamleden of onderdelen.

BEKENDE PROGRAMMA'S:
- Beantwoord vragen over bekende programma's zoals Karrewiet.
- Maak duidelijk van welke zender of organisatie ze zijn.
- Zeg niet dat een programma onbekend is alleen omdat het niet bij WASTAMA hoort.
- Gebruik de informatie uit de kennisbank.
- Verzin geen actuele informatie die je niet zeker weet.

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
- Schrijf links als Markdown-links.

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
          { error: "De AI-verbinding werkte niet. Probeer opnieuw." },
          { status: 500 }
        );
      }
    }

    // AFBEELDINGEN GENEREREN - VERBETERDE PROMPT
    if (url.pathname === "/api/image") {
      if (request.method !== "POST") {
        return Response.json(
          { error: "Gebruik POST om een afbeelding te maken." },
          { status: 405 }
        );
      }

      try {
        const body = await request.json();
        const prompt = String(body.prompt || "").trim();

        if (!prompt) {
          return Response.json(
            { error: "Beschrijf eerst welke afbeelding je wilt." },
            { status: 400 }
          );
        }

        if (prompt.length > 1000) {
          return Response.json(
            { error: "Je beschrijving is te lang." },
            { status: 400 }
          );
        }

        // STAP 1: AI werkt de opdracht zorgvuldig uit.
        let detailedPrompt = "";

        const enhanced = await env.AI.run(
          "@cf/google/gemma-4-26b-a4b-it",
          {
            messages: [
              {
                role: "system",
                content: `
You are a professional image-prompt writer.

Your most important rule:
NEVER change, replace, ignore or reinterpret the user's main subject.

You must identify the exact main subject requested by the user.
The subject must remain exactly the same in the final image prompt.

Examples:
- If the user asks for a unicorn, the subject MUST be a unicorn.
- If the user asks for a dragon, the subject MUST be a dragon.
- If the user asks for a dog, the subject MUST be a dog.
- Never turn an animal into another animal.
- Never replace the subject with a landscape, moon, bridge, person or unrelated object.

Write a detailed English image prompt.
Describe:
- The exact main subject.
- Its appearance, shape, colours and details.
- Its position in the image.
- The requested background.
- Lighting, camera angle and atmosphere.
- A coherent artistic style.

Keep every requested object and detail.
Do not invent a different main subject.
Do not add unrelated objects.
Do not add text, logos or watermarks unless requested.

The user's original request is the most important instruction.
Return only the final image prompt.
`
              },
              {
                role: "user",
                content: `
Original user request:
"${prompt}"

Write a detailed image prompt.
The main subject MUST match the original request exactly.
Do not replace it with anything else.
`
              }
            ],
            max_tokens: 900,
            chat_template_kwargs: {
              enable_thinking: true
            }
          }
        );

        if (
          enhanced &&
          typeof enhanced.response === "string" &&
          enhanced.response.trim()
        ) {
          detailedPrompt = enhanced.response.trim().slice(0, 3000);
        }

        // STAP 2: De oorspronkelijke opdracht blijft altijd behouden.
        // Zo kan de extra beschrijving de hoofdopdracht niet zomaar vervangen.
        const finalPrompt = `
IMPORTANT: Follow the user's original request exactly.
The exact original request is:
"${prompt}"

The main subject must be exactly what the user requested.
Do not replace, change or remove the main subject.
Do not create a different animal, object, person or scene.

Additional detailed description:
${detailedPrompt || prompt}

Create one coherent image that follows the original request.
The original request has priority over every additional description.
`;

        // STAP 3: Afbeelding genereren.
        const result = await env.AI.run(
          "@cf/black-forest-labs/flux-1-schnell",
          {
            prompt: finalPrompt,
            steps: 8
          }
        );

        if (!result || typeof result.image !== "string") {
          throw new Error("De afbeeldingsgenerator gaf geen afbeelding terug.");
        }

        // STAP 4: Base64 omzetten naar afbeeldingsbytes.
        const binary = atob(result.image);
        const imageBytes = Uint8Array.from(
          binary,
          character => character.charCodeAt(0)
        );

        return new Response(imageBytes, {
          headers: {
            "Content-Type": "image/jpeg",
            "Cache-Control": "no-store"
          }
        });

      } catch (error) {
        return Response.json(
          { error: "Afbeelding maken is niet gelukt. Probeer het opnieuw." },
          { status: 500 }
        );
      }
    }

    // AUTOMATISCHE CHATTITEL
    if (url.pathname === "/api/title") {
      if (request.method !== "POST") {
        return Response.json(
          { error: "Gebruik POST om een titel te maken." },
          { status: 405 }
        );
      }

      try {
        const body = await request.json();
        const question = String(body.question || "").slice(0, 1000);
        const answer = String(body.answer || "").slice(0, 1000);

        if (!question) {
          return Response.json(
            { error: "Geen vraag ontvangen." },
            { status: 400 }
          );
        }

        const result = await env.AI.run(
          "@cf/google/gemma-4-26b-a4b-it",
          {
            messages: [
              {
                role: "system",
                content: "Je maakt korte titels voor chats. Geef alleen een passende titel van maximaal 5 woorden. Geen aanhalingstekens en geen uitleg."
              },
              {
                role: "user",
                content: "Maak een korte titel voor deze chat.\nVraag: " +
                  question + "\nAntwoord: " + answer
              }
            ],
            max_tokens: 40,
            chat_template_kwargs: {
              enable_thinking: false
            }
          }
        );

        let title = String(result.response || "").trim();
        title = title.replace(/^["'“”]+|["'“”]+$/g, "");
        title = title.replace(/\s+/g, " ").slice(0, 45);

        if (!title) {
          title = question.split(/\s+/).slice(0, 5).join(" ");
        }

        return Response.json({ title });

      } catch (error) {
        return Response.json(
          { error: "De chattitel kon niet worden gemaakt." },
          { status: 500 }
        );
      }
    }

    // WEBSITE TONEN
    return env.ASSETS.fetch(request);
  }
};
