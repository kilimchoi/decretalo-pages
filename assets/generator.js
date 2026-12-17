(() => {
  "use strict";

  const DATA = {
    es: {
      presets: {
        wealth: "Theta 6 Hz (binaural o isocrónico) · Voz -18 dB o 17.5 kHz · 4x",
        self: "Alpha 10 Hz · Voz propia audible -12 dB · Subtítulos sincronizados",
        sleep: "Delta 2 Hz · 17.5 kHz Ultrasónico o mezcla suave -20 dB · Bucle nocturno",
        love: "Theta 6 Hz · Voz propia en primera persona · 2x–4x antes de dormir",
        career: "Alpha 10 Hz · Afirmaciones claras al despertar · 1x–2x",
        health: "Theta 6 Hz o Delta 2 Hz · Ritmo lento y pausado · 1x",
      },
      templates: {
        wealth: {
          affirmations: [
            (n, w) =>
              `${n ? `${n}, el ` : "El "}dinero fluye hacia mí con constancia, orden y claridad.\n${w ? `Ya disfruto con gratitud de ${w}.\n` : ""}Cada decisión que tomo multiplica mi tranquilidad financiera.\nRecibo ingresos estables y crecientes haciendo trabajo que valoro.\nAdministro mi abundancia con inteligencia, calma y confianza.\nMerezco vivir con holgura, libertad y paz mental. Hecho está.`,
            (n, w) =>
              `${n ? `Hoy, ${n}, ` : "Hoy "}elijo una relación serena y próspera con el dinero.\n${w ? `Agradezco que ${w} ya forma parte de mi realidad.\n` : ""}Las oportunidades bien remuneradas me encuentran con facilidad.\nMi mente reconoce soluciones creativas y caminos rentables cada día.\nPago mis compromisos con alivio y veo cómo mis ingresos regresan multiplicados.\nLa abundancia es mi estado natural.`,
          ],
          future: [
            (n, w) =>
              `Hola${n ? `, ${n}` : ""}. Te hablo desde tu futuro cercano, en una mañana tranquila y sin prisa.\nHoy reviso mis cuentas con una sonrisa serena porque la estabilidad económica ya es parte normal de nuestra vida.${w ? ` Recuerdo el día en que ${w} dejó de ser un deseo y se volvió un hecho cotidiano.` : ""}\nQué alivio haber soltado la tensión por el dinero y haber confiado en tu criterio. Ahora eliges tus proyectos desde la calma, ahorras con facilidad y disfrutas cada logro con gratitud.`,
            (n, w) =>
              `Ya es una realidad${n ? `, ${n}` : ""}. Despierto sin ansiedad financiera, con la certeza de que siempre hay más que suficiente.\n${w ? `Mirar atrás y ver cumplido ${w} me llena de orgullo tranquilo. ` : ""}Cada paso que diste con constancia rindió frutos mayores de los que imaginabas. Hoy trabajas con claridad, recibes una compensación justa y generosa, y compartes tu bienestar con total libertad.`,
          ],
          robotic: [
            (n, w) =>
              `${w ? `Ya tengo ${w} con total facilidad.\n` : "El dinero llega a mí de formas fáciles y constantes.\n"}Siempre tengo más dinero del que necesito.\nMis ingresos crecen cada mes con naturalidad.\n${n ? `${n}, la ` : "La "}abundancia financiera es completamente normal para mí.\nTodo lo que toco prospera.`,
            (n, w) =>
              `Soy un imán natural para la prosperidad y los ingresos constantes.\n${w ? `${w} ya es mío con calma y certeza.\n` : "Recibo oportunidades rentables cada semana.\n"}Vivo en holgura y tranquilidad financiera.\nEl dinero siempre trabaja a mi favor.`,
          ],
        },
        self: {
          affirmations: [
            (n, w) =>
              `${n ? `${n}, confío ` : "Confío "}profundamente en quién soy y en el valor que aporto.\n${w ? `Avanzo con seguridad porque ${w} ya vive en mí.\n` : ""}Mi presencia es serena, firme y naturalmente magnética.\nEstablezco límites sanos sin culpa y elijo relaciones que me respetan.\nSuelto la necesidad de aprobación externa; mi propia certeza es suficiente.\nMe trato con respeto, paciencia y orgullo todos los días.`,
            (n, w) =>
              `Me acepto, me respaldo y me hablo con claridad y respeto.\n${w ? `Me reconozco como alguien que vive ${w} con naturalidad.\n` : ""}Mi voz interior es mi mejor aliada.\nCamino con postura tranquila porque sé exactamente cuánto valgo.\nCada día fortaleciendo mi autoconcepto se refleja en todo lo que me rodea.`,
          ],
          future: [
            (n, w) =>
              `Hola${n ? `, ${n}` : ""}. Qué orgullo ver en quién nos convertimos.\nYa no dudas de tu lugar en ninguna habitación. Hablas con calma, decides sin miedo a quedar mal y te eliges primero sin sentir culpa.${w ? ` Aquello que tanto trabajaste —${w}— hoy se siente completamente natural en tu forma de caminar y expresarte.` : ""}\nGracias por haber cuidado tu diálogo interno cuando más importaba.`,
            (n, w) =>
              `Hoy me miro al espejo con paz absoluta${n ? `, ${n}` : ""}.\nLa versión insegura que se comparaba con todo el mundo quedó atrás. Ahora confías en tu intuición, sostienes límites firmes con suavidad y atraes personas que reflejan ese mismo respeto.${w ? ` Vivir ${w} ya no se siente lejano: es simplemente quién eres.` : ""}`,
          ],
          robotic: [
            (n, w) =>
              `Soy prioridad, soy suficiente y siempre soy elegido con respeto.\n${w ? `Vivo ${w} todos los días con total naturalidad.\n` : "Mi autoconcepto es firme, tranquilo y magnético.\n"}Confío en mí al cien por ciento.\n${n ? `${n}, todo ` : "Todo "}siempre se acomoda a mi favor.`,
            (n, w) =>
              `Me siento seguro, valioso y en paz conmigo mismo.\n${w ? `${w} ya es mi estado natural.\n` : "La gente me trata con admiración y respeto.\n"}Mi mente siempre elige pensamientos que me fortalecen.\nSoy completamente digno de lo mejor.`,
          ],
        },
        sleep: {
          affirmations: [
            (n, w) =>
              `${n ? `${n}, suelto ` : "Suelto "}por completo el peso del día.\nMi respiración se vuelve lenta, suave y profunda.\nCada músculo de mi cuerpo descansa en absoluta seguridad.\n${w ? `Mientras duermo, mi mente integra con calma ${w}.\n` : "Mientras duermo, mi mente ordena mis ideas y renueva mi energía.\n"}Me entrego a un descanso reparador y despierto con claridad.`,
            (n, w) =>
              `No hay nada que resolver esta noche; todo está en orden.\nMi mente se aquieta y mi sistema nervioso entra en calma profunda.\n${w ? `Duermo con la tranquilidad de saber que ${w} ya está en marcha.\n` : "Duermo en paz y me levanto descansado, enfocado y sereno.\n"}Merezco dormir profundamente de principio a fin.`,
          ],
          future: [
            (n, w) =>
              `Buenas noches${n ? `, ${n}` : ""}. Cierra los ojos sabiendo que todo salió mejor de lo que pensabas.\nDesde tu futuro te confirmo que el esfuerzo dio resultado y que hoy descansas sin preocupaciones.${w ? ` Incluso ${w} ya quedó resuelto con tranquilidad.` : ""} Suelta la mandíbula, relaja los hombros y deja que esta noche restaure cada parte de ti.`,
            (n, w) =>
              `Ya pasó lo difícil${n ? `, ${n}` : ""}. Ahora duermes profundo, te despiertas con energía y vives tus días con ligereza.\n${w ? `Esa meta que te quitaba el sueño —${w}— ya es una historia cumplida. ` : ""}Respira hondo una vez más y descansa con la certeza de que mañana te espera un gran día.`,
          ],
          robotic: [
            (n, w) =>
              `Mi mente está en calma y duermo profundamente toda la noche.\n${w ? `Mientras descanso, ${w} se integra con facilidad.\n` : "Mientras duermo, mi subconsciente trabaja a mi favor.\n"}Estoy seguro, relajado y en paz.\nDespierto descansado, tranquilo y con claridad.`,
            (n, w) =>
              `Suelto cada pensamiento y entro en un sueño profundo y reparador.\nMi cuerpo descansa por completo.\n${w ? `${w} ya es un hecho tranquilo en mi vida.\n` : "Todo en mi vida está en orden.\n"}Dormir bien es fácil y natural para mí.`,
          ],
        },
        love: {
          affirmations: [
            (n, w) =>
              `${n ? `${n}, soy ` : "Soy "}profundamente amado, elegido y correspondido con claridad.\n${w ? `Agradezco que ${w} se vive con calidez, respeto y tranquilidad.\n` : "La comunicación en mi vida afectiva es honesta, cercana y cariñosa.\n"}Me siento seguro de recibir amor estable sin juegos ni incertidumbre.\nAtraigo y sostengo un vínculo recíproco, leal y lleno de paz.\nEl amor sano es completamente natural para mí.`,
            (n, w) =>
              `Merezco un amor claro, constante y presente.\n${w ? `Disfruto con gratitud de ${w} cada día.\n` : "Soy una persona inolvidable, valorada y cuidada.\n"}Suelto la ansiedad y confío en la armonía de mi vida sentimental.\nCada conversación refleja afecto, respeto y compromiso genuino.`,
          ],
          future: [
            (n, w) =>
              `Hola${n ? `, ${n}` : ""}. Te escribo desde un fin de semana tranquilo, riendo en compañía de quien te ama con total claridad.\n${w ? `Recuerdo cuando deseabas ${w}, y hoy esa cercanía es lo más natural del mundo. ` : ""}Ya no hay dudas ni silencios incómodos: hay escucha, cariño constante y paz en el pecho. Gracias por haber mantenido alto tu amor propio.`,
            (n, w) =>
              `Qué bonito se siente amar sin ansiedad${n ? `, ${n}` : ""}.\nHoy vives una conexión cálida, recíproca y segura.${w ? ` Aquello que soñaste —${w}— forma parte de tu rutina diaria con total naturalidad.` : ""} Te sientes valorado en los pequeños detalles y en las grandes decisiones. El amor llegó para quedarse.`,
          ],
          robotic: [
            (n, w) =>
              `${w ? `${w} ya es una realidad feliz y estable.\n` : "Soy amado, elegido y priorizado con total claridad.\n"}La comunicación conmigo siempre es cálida, constante y cariñosa.\nSoy inolvidable y profundamente valorado.\nMi vida amorosa está llena de paz y reciprocidad.`,
            (n, w) =>
              `Siempre recibo amor leal, claro y correspondido.\n${w ? `Agradezco que ${w} ya se cumplió con facilidad.\n` : "Me eligen cada día con cariño y certeza.\n"}Mi corazón está en paz.\nEl amor sano fluye hacia mí sin esfuerzo.`,
          ],
        },
        career: {
          affirmations: [
            (n, w) =>
              `${n ? `${n}, mi ` : "Mi "}talento es reconocido, valorado y bien recompensado.\n${w ? `Disfruto con entusiasmo y enfoque de ${w}.\n` : "Atraigo proyectos y oportunidades laborales alineados con mi crecimiento.\n"}Tomo decisiones claras, comunico mis ideas con seguridad y entrego valor real.\nCada semana me acerco a niveles más altos de impacto y satisfacción profesional.\nLas puertas correctas se abren ante mí en el momento exacto.`,
            (n, w) =>
              `Trabajo con claridad, disciplina serena y propósito.\n${w ? `Agradezco que ${w} ya es parte de mi trayectoria profesional.\n` : "Confío en mi capacidad para aprender, liderar y resolver retos complejos.\n"}Rodeo mi carrera de personas íntegras que impulsan mi crecimiento.\nEl éxito profesional y la paz personal conviven en mi vida.`,
          ],
          future: [
            (n, w) =>
              `Hola${n ? `, ${n}` : ""}. Acabo de cerrar una semana excelente en un trabajo que de verdad disfrutas y donde valoran tu criterio.\n${w ? `Pienso en el momento en que te propusiste ${w}: lo lograste con más calma y solidez de lo que creías posible. ` : ""}Hoy tienes tiempo, ingresos a la altura de tu talento y la tranquilidad de saber que estás exactamente en el camino correcto.`,
            (n, w) =>
              `Mirando tu agenda hoy${n ? `, ${n}` : ""}, sientes orgullo tranquilo.\nElegiste apostar por tus capacidades y el resultado se nota.${w ? ` Haber alcanzado ${w} abrió nuevas puertas que antes ni veías.` : ""} Trabajas con autonomía, confianza y el respeto de tu equipo.`,
          ],
          robotic: [
            (n, w) =>
              `${w ? `Ya logré ${w} con éxito y tranquilidad.\n` : "Las mejores oportunidades laborales llegan a mí con facilidad.\n"}Mi trabajo es altamente valorado y excelentemente pagado.\nSoy competente, enfocado y seguro en cada proyecto.\nMi carrera crece con claridad y constancia.`,
            (n, w) =>
              `Siempre me eligen para las oportunidades que más me convienen.\n${w ? `${w} ya es parte de mi vida profesional.\n` : "Destaco con naturalidad por mi claridad y resultados.\n"}Avanzo con seguridad todos los días.\nEl éxito profesional es normal para mí.`,
          ],
        },
        health: {
          affirmations: [
            (n, w) =>
              `${n ? `${n}, mi ` : "Mi "}cuerpo es fuerte, equilibrado y lleno de energía vital.\n${w ? `Agradezco vivir cada día con ${w}.\n` : "Escucho las necesidades de mi cuerpo y lo cuido con hábitos constantes.\n"}Mi mente está despejada, serena y presente.\nCada descanso me renueva y cada comida nutre mi bienestar.\nMe siento ligero, activo y agradecido por mi salud.`,
            (n, w) =>
              `Elijo hábitos diarios que fortalecen mi energía, mi descanso y mi calma.\n${w ? `Disfruto con gratitud de ${w}.\n` : "Mi respiración es profunda y mi cuerpo responde con vitalidad.\n"}Me muevo con constancia y disfruto cuidar de mí sin presión.\nLa salud y el equilibrio son mi prioridad natural.`,
          ],
          future: [
            (n, w) =>
              `Hola${n ? `, ${n}` : ""}. Hoy te despiertas con energía real desde primera hora, sintiendo tu cuerpo ágil, descansado y en calma.\n${w ? `Qué gran decisión fue comprometerte con ${w}: hoy esos hábitos son automáticos y los disfrutas de verdad. ` : ""}Tu mente está clara, tu descanso es profundo y te sientes agradecido por cómo te cuidas.`,
            (n, w) =>
              `Se nota en tu postura y en tu ánimo${n ? `, ${n}` : ""}: cuidar tu bienestar cambió por completo tus días.\n${w ? `Vivir ${w} ya no requiere esfuerzo forzado; simplemente forma parte de quien eres. ` : ""}Tienes vitalidad sostenida, paz mental y un cuerpo fuerte que te acompaña en cada meta.`,
          ],
          robotic: [
            (n, w) =>
              `Mi cuerpo está sano, fuerte y lleno de energía todos los días.\n${w ? `Disfruto de ${w} con total naturalidad.\n` : "Cuidar mi salud es fácil y agradable para mí.\n"}Me siento ligero, enfocado y vital.\nCada día me siento mejor que el anterior.`,
            (n, w) =>
              `Tengo una energía estable, mente clara y descanso profundo.\n${w ? `${w} ya es mi realidad diaria.\n` : "Mi cuerpo responde con equilibrio y vitalidad.\n"}Amo cuidar de mí con constancia.\nLa salud abundante es mi estado natural.`,
          ],
        },
      },
    },

    en: {
      presets: {
        wealth: "6 Hz Theta (binaural or isochronic) · -18 dB voice or 17.5 kHz · 4x",
        self: "10 Hz Alpha · Own voice audible at -12 dB · Synced captions",
        sleep: "2 Hz Delta · 17.5 kHz Ultrasonic or soft -20 dB blend · Night loop",
        love: "6 Hz Theta · First-person own voice · 2x–4x before sleep",
        career: "10 Hz Alpha · Morning audible session · 1x–2x",
        health: "6 Hz Theta or 2 Hz Delta · Calm slow pacing · 1x",
      },
      templates: {
        wealth: {
          affirmations: [
            (n, w) =>
              `${n ? `${n}, money ` : "Money "}flows into my life with steadiness, clarity, and ease.\n${w ? `I am deeply grateful to already experience ${w}.\n` : ""}Every decision I make strengthens my financial calm and freedom.\nI earn generously from meaningful work and smart opportunities.\nI manage my wealth with confidence, wisdom, and peace of mind.\nAbundance is my normal everyday baseline.`,
            (n, w) =>
              `Today${n ? `, ${n},` : ""} I step into a calm, confident relationship with money.\n${w ? `Seeing ${w} materialize feels completely natural to me.\n` : ""}Well-paid opportunities and creative solutions find me easily.\nMy income grows steadily while my nervous system stays relaxed.\nI always have more than enough to save, enjoy, and share.`,
          ],
          future: [
            (n, w) =>
              `Hey${n ? ` ${n}` : ""} — this is you from the near future, checking in on a quiet, unhurried morning.\nI just glanced at our accounts and smiled, because steady financial breathing room is simply normal life now.${w ? ` I still remember the moment ${w} stopped being a wish and became everyday reality.` : ""}\nThank you for letting go of financial tension and trusting your own judgment. Everything compounds faster than you expect.`,
            (n, w) =>
              `It worked out even better than you pictured${n ? `, ${n}` : ""}.\nYou wake up with calm clarity instead of money stress.${w ? ` Experiencing ${w} feels grounded, natural, and deeply deserved.` : ""} You choose work you respect, earn generously, and move through your week with quiet confidence.`,
          ],
          robotic: [
            (n, w) =>
              `${w ? `I already have ${w} with complete ease.\n` : "Money comes to me easily and consistently.\n"}I always have more than enough money.\nMy income increases naturally every single month.\n${n ? `${n}, financial ` : "Financial "}abundance is completely normal for me.\nEverything I build prospers.`,
            (n, w) =>
              `I am a natural match for steady wealth and generous income.\n${w ? `${w} is already mine.\n` : "Profitable opportunities show up effortlessly.\n"}I feel completely safe and relaxed with money.\nProsperity always works in my favor.`,
          ],
        },
        self: {
          affirmations: [
            (n, w) =>
              `${n ? `${n}, I ` : "I "}trust myself, my voice, and the value I bring to every room.\n${w ? `I move with calm certainty because ${w} is already part of who I am.\n` : ""}My presence is grounded, clear, and naturally magnetic.\nI hold healthy boundaries without guilt and choose mutual respect.\nI no longer chase external validation; my own self-respect sets the standard.\nI speak to myself with patience, strength, and pride.`,
            (n, w) =>
              `My self-concept is steady, warm, and unshakeable.\n${w ? `Living ${w} feels completely natural to me.\n` : ""}My inner voice supports me instead of doubting me.\nI walk into new situations relaxed because I know my worth.\nEvery day, my outer world reflects the respect I give myself within.`,
          ],
          future: [
            (n, w) =>
              `Hey${n ? ` ${n}` : ""}. I wish you could feel how peaceful it is on this side.\nYou no longer second-guess yourself or shrink to keep the peace. You speak calmly, trust your instincts, and draw people who treat you with genuine respect.${w ? ` Everything you worked toward — ${w} — now feels effortless.` : ""}\nThank you for choosing to rewrite your inner dialogue.`,
            (n, w) =>
              `Looking in the mirror today${n ? `, ${n}` : ""}, there is zero comparison and zero noise.\nYou feel anchored in who you are.${w ? ` Having ${w} doesn't feel far away anymore — it's simply your baseline.` : ""} You trust yourself completely, and life responds to that quiet certainty.`,
          ],
          robotic: [
            (n, w) =>
              `I am always valued, respected, and chosen with clarity.\n${w ? `${w} is completely natural for me.\n` : "My self-concept is calm, confident, and magnetic.\n"}I trust myself completely.\n${n ? `${n}, everything ` : "Everything "}always works out in my favor.`,
            (n, w) =>
              `I am enough, I am confident, and I am deeply at peace with myself.\n${w ? `I already live ${w} effortlessly.\n` : "People naturally respect and appreciate me.\n"}My mind always chooses thoughts that lift me up.\nI am worthy of the very best.`,
          ],
        },
        sleep: {
          affirmations: [
            (n, w) =>
              `${n ? `${n}, I ` : "I "}release everything from today and allow my mind to settle.\nMy breathing slows down naturally with every exhale.\nMy shoulders drop, my jaw softens, and my whole body feels safe.\n${w ? `As I sleep, my subconscious calmly integrates ${w}.\n` : "As I sleep, my mind restores my clarity, peace, and energy.\n"}I sleep deeply through the night and wake up refreshed.`,
            (n, w) =>
              `Nothing needs to be solved tonight; everything is already unfolding in order.\nMy nervous system shifts gently into deep rest.\n${w ? `I fall asleep knowing ${w} is already handled.\n` : "Deep, uninterrupted sleep comes easily to me every night.\n"}I wake up clear-headed, rested, and steady.`,
          ],
          future: [
            (n, w) =>
              `Good night${n ? `, ${n}` : ""}. Close your eyes knowing everything worked out far more smoothly than you worried it would.\n${w ? `Even ${w} is already a calm, settled reality. ` : ""}Let your breath grow slow and heavy. There is nothing left to force tonight — just deep, restorative sleep.`,
            (n, w) =>
              `The restless nights are behind you${n ? `, ${n}` : ""}.\nNow you drift off effortlessly and wake up energized.${w ? ` That goal you kept thinking about — ${w} — is already done.` : ""} Take one slow exhale and let tonight renew every cell in your body.`,
          ],
          robotic: [
            (n, w) =>
              `My mind is quiet and I sleep deeply all night long.\n${w ? `While I sleep, ${w} integrates effortlessly.\n` : "While I sleep, my subconscious works in my favor.\n"}I am safe, calm, and completely relaxed.\nI wake up rested, clear, and energized.`,
            (n, w) =>
              `I let go of every thought and drift into deep restorative sleep.\nMy body relaxes completely.\n${w ? `${w} is already a peaceful reality in my life.\n` : "Everything in my life is in order.\n"}Sleeping deeply is easy and natural for me.`,
          ],
        },
        love: {
          affirmations: [
            (n, w) =>
              `${n ? `${n}, I ` : "I "}am deeply loved, prioritized, and met with clear consistency.\n${w ? `I am grateful that ${w} feels warm, safe, and effortless.\n` : "Communication in my love life is honest, affectionate, and steady.\n"}I feel relaxed receiving genuine care without mixed signals.\nI naturally attract and enjoy loyal, reciprocal love.\nHealthy, peaceful love is completely normal for me.`,
            (n, w) =>
              `I deserve clear, devoted, and emotionally present love.\n${w ? `I enjoy ${w} every single day with gratitude.\n` : "I am unforgettable, cherished, and deeply appreciated.\n"}I release anxiety and rest in the certainty of mutual devotion.\nEvery interaction reflects warmth, trust, and respect.`,
          ],
          future: [
            (n, w) =>
              `Hey${n ? ` ${n}` : ""} — writing from a calm weekend spent laughing with someone who chooses you openly every day.\n${w ? `I remember how much you wanted ${w}, and now that closeness feels completely natural. ` : ""}No overthinking, no mixed signals — just warmth, consistency, and deep peace. Thank you for never lowering your standards.`,
            (n, w) =>
              `Love feels so light now${n ? `, ${n}` : ""}.\nYou feel cherished in the small everyday moments and supported in the big ones.${w ? ` Experiencing ${w} is no longer a daydream — it is your real life.` : ""} Your heart is completely at ease.`,
          ],
          robotic: [
            (n, w) =>
              `${w ? `${w} is already my happy, steady reality.\n` : "I am loved, chosen, and prioritized with complete clarity.\n"}Communication with me is always warm, consistent, and affectionate.\nI am unforgettable and deeply cherished.\nMy love life is peaceful and mutual.`,
            (n, w) =>
              `I always receive loyal, clear, and devoted love.\n${w ? `I am so glad ${w} unfolded so easily.\n` : "I am chosen every day with certainty.\n"}My heart is completely calm.\nHealthy love flows to me effortlessly.`,
          ],
        },
        career: {
          affirmations: [
            (n, w) =>
              `${n ? `${n}, my ` : "My "}skills are recognized, respected, and generously rewarded.\n${w ? `I thrive every day inside ${w}.\n` : "Opportunities aligned with my strengths and goals open naturally.\n"}I communicate clearly, think calmly under pressure, and deliver real impact.\nMy career grows steadily alongside my personal freedom and peace.\nThe right doors open for me at the exact right time.`,
            (n, w) =>
              `I work with calm focus, sharp judgment, and genuine purpose.\n${w ? `I am grateful that ${w} is now part of my career.\n` : "I trust my ability to lead, learn quickly, and solve meaningful problems.\n"}I collaborate with people who value integrity and excellence.\nSuccess and balance belong together in my life.`,
          ],
          future: [
            (n, w) =>
              `Hey${n ? ` ${n}` : ""}. We just wrapped a genuinely rewarding week doing work that respects your talent and your time.\n${w ? `Looking back at when you set the intention for ${w}, it came together with more stability than you imagined. ` : ""}You feel respected, well-compensated, and excited about what comes next.`,
            (n, w) =>
              `Looking at your calendar today${n ? `, ${n}` : ""}, you feel quiet pride.\nBetting on your own capabilities paid off.${w ? ` Achieving ${w} unlocked momentum you didn't even see coming.` : ""} You have autonomy, strong income, and clarity every day.`,
          ],
          robotic: [
            (n, w) =>
              `${w ? `I have already achieved ${w} with ease.\n` : "The best career opportunities come to me naturally.\n"}My work is highly valued and generously paid.\nI am sharp, calm, and confident in everything I do.\nMy career moves upward effortlessly.`,
            (n, w) =>
              `I am always selected for the opportunities that fit me best.\n${w ? `${w} is already part of my life.\n` : "People immediately recognize my clarity and skill.\n"}I succeed with calm consistency.\nCareer success is completely normal for me.`,
          ],
        },
        health: {
          affirmations: [
            (n, w) =>
              `${n ? `${n}, my ` : "My "}body is strong, balanced, and full of steady energy.\n${w ? `I am grateful to experience ${w} every day.\n` : "I listen to my body and support it with simple, consistent habits.\n"}My mind feels clear, calm, and grounded.\nDeep rest restores me and nourishing choices feel natural.\nI appreciate my health and vitality every single day.`,
            (n, w) =>
              `Taking care of my body and nervous system comes naturally to me.\n${w ? `Living with ${w} feels grounded and sustainable.\n` : "Every breath brings calm focus and steady vitality.\n"}I move consistently, recover deeply, and treat myself with patience.\nStrong health is my everyday foundation.`,
          ],
          future: [
            (n, w) =>
              `Hey${n ? ` ${n}` : ""}. You wake up with genuine energy now — clear mind, relaxed body, zero drag.\n${w ? `Committing to ${w} was one of the best choices you ever made, and now those habits run on autopilot. ` : ""}You feel strong, rested, and deeply grateful for how good it feels to be in your own skin.`,
            (n, w) =>
              `It shows in your energy and calm${n ? `, ${n}` : ""}: putting your wellbeing first transformed every part of your day.\n${w ? `Enjoying ${w} no longer takes force — it's just how you live. ` : ""}Your body is resilient, your sleep is deep, and your focus stays clear.`,
          ],
          robotic: [
            (n, w) =>
              `My body is healthy, strong, and energized every day.\n${w ? `I experience ${w} easily and naturally.\n` : "Healthy habits are easy and enjoyable for me.\n"}My mind is clear and my energy stays steady.\nEvery day I feel stronger and calmer.`,
            (n, w) =>
              `I enjoy deep rest, clear focus, and natural vitality.\n${w ? `${w} is already my daily reality.\n` : "My body responds with balance and strength.\n"}I love taking care of myself consistently.\nVibrant health is my normal state.`,
          ],
        },
      },
    },
  };

  function initGenerator() {
    const root = document.querySelector("[data-script-generator]");
    if (!root) return;

    const lang = (document.documentElement.lang || "es")
      .toLowerCase()
      .startsWith("en")
      ? "en"
      : "es";
    const copy = DATA[lang];

    let goal = "wealth";
    let style = "affirmations";
    let variant = 0;

    const nameInput = root.querySelector("[data-gen-name]");
    const wishInput = root.querySelector("[data-gen-wish]");
    const outputEl = root.querySelector("[data-gen-output]");
    const statsEl = root.querySelector("[data-gen-stats]");
    const presetEl = root.querySelector("[data-gen-preset]");
    const statusEl = root.querySelector("[data-gen-status]");
    const copyBtn = root.querySelector("[data-gen-copy]");
    const shuffleBtn = root.querySelector("[data-gen-shuffle]");

    function cleanInput(input) {
      if (!input) return "";
      return input.value.trim().replace(/\s+/g, " ").slice(0, 90);
    }

    function render() {
      const variations = copy.templates[goal]?.[style] || [];
      if (!variations.length || !outputEl) return;
      const fn = variations[variant % variations.length];
      const name = cleanInput(nameInput);
      const wish = cleanInput(wishInput);
      const text = fn(name, wish);

      outputEl.textContent = text;

      const words = text.split(/\s+/).filter(Boolean).length;
      const seconds = Math.max(15, Math.round((words / 115) * 60));
      if (statsEl) {
        statsEl.textContent =
          lang === "en"
            ? `${words} words · ~${seconds}s spoken`
            : `${words} palabras · ~${seconds} s en voz`;
      }

      if (presetEl) {
        presetEl.textContent = copy.presets[goal] || "";
      }
    }

    root.querySelectorAll("[data-gen-goal]").forEach((btn) => {
      btn.addEventListener("click", () => {
        goal = btn.getAttribute("data-gen-goal") || "wealth";
        variant = 0;
        root.querySelectorAll("[data-gen-goal]").forEach((b) => {
          b.setAttribute("aria-pressed", b === btn ? "true" : "false");
        });
        render();
      });
    });

    root.querySelectorAll("[data-gen-style]").forEach((btn) => {
      btn.addEventListener("click", () => {
        style = btn.getAttribute("data-gen-style") || "affirmations";
        variant = 0;
        root.querySelectorAll("[data-gen-style]").forEach((b) => {
          b.setAttribute("aria-pressed", b === btn ? "true" : "false");
        });
        render();
      });
    });

    nameInput?.addEventListener("input", render);
    wishInput?.addEventListener("input", render);

    shuffleBtn?.addEventListener("click", () => {
      variant += 1;
      render();
      if (statusEl) {
        statusEl.textContent =
          lang === "en"
            ? "Loaded a fresh script variation."
            : "Nueva variación generada.";
      }
    });

    copyBtn?.addEventListener("click", async () => {
      const text = outputEl?.textContent || "";
      if (!text) return;
      try {
        await navigator.clipboard.writeText(text);
        if (statusEl) {
          statusEl.textContent =
            lang === "en"
              ? "Copied! Paste it into Decrétalo to record your own voice or render a 48 kHz subliminal."
              : "¡Copiado! Pégalo en Decrétalo para grabarlo con tu voz o crear tu subliminal a 48 kHz.";
        }
      } catch {
        // Fallback selection copy
        const range = document.createRange();
        range.selectNodeContents(outputEl);
        const sel = window.getSelection();
        sel?.removeAllRanges();
        sel?.addRange(range);
        if (statusEl) {
          statusEl.textContent =
            lang === "en"
              ? "Script selected — press Copy to paste it into Decrétalo."
              : "Guión seleccionado — cópialo para pegarlo en Decrétalo.";
        }
      }
    });

    render();
  }

  initGenerator();
})();
