/* ==========================================================================
   Decrétalo 2027 Vision Movie — Interactive Bilingual Funnel (EN / ES)
   Original implementation matching Midnight Studio design system.
   Backend hook: set window.DECRETALO_VISION_API_BASE before loading to enable
   live Stripe Embedded Checkout + S3 upload + Seedance 2.5 Flash / Muse Video 2.
   ========================================================================== */
(function () {
  "use strict";

  var STORAGE_KEY = "decretalo_vision_movie_draft_v1";
  var API_BASE = (window.DECRETALO_VISION_API_BASE || "").replace(/\/+$/, "");

  var COPY = {
    en: {
      brand: "Decrétalo",
      back: "Back",
      reset: "Reset",
      resetLink: "Start over",
      resetModal: {
        title: "Start over from scratch?",
        bodyFallback: "This clears your selected scenes, uploaded photos, and current progress.",
        bodySummary: "This clears {items} and returns you to the start.",
        previewNote: "Your 4s preview stays saved for this session.",
        sceneOne: "1 scene",
        sceneMany: "{n} scenes",
        selfieOne: "1 selfie",
        selfieMany: "{n} selfies",
        guestOne: "1 guest photo",
        guestMany: "{n} guest photos",
        board: "your uploaded board",
        audio: "your voice clip",
        keep: "Keep my movie",
        confirm: "Yes, start over",
      },
      continue: "Continue",
      stepOf: "Step {n} of {t}",
      stages: ["Board", "Selfie", "Look, clip & voice", "Cover & order"],
      priceOneTime: "Starting at $19.99 USD",
      subBilling: "One-time payment · No subscription",
      deliveryEst: "Private link by email in under 2 hours",
      guarantee: "14-day money-back guarantee",
      q1: {
        eyebrow: "2027 Vision Movie",
        title: "Do you feel like 2027 is your turning-point year?",
        sub: "A few quick questions · ~2 minutes",
        options: [
          { id: "yes", label: "Yes, I can feel it" },
          { id: "ready", label: "I'm ready to see it clearly" },
        ],
      },
      q2: {
        eyebrow: "Your focus",
        title: "What is your 2027 era?",
        sub: "Pick the main theme that feels closest to your next year.",
        options: [
          { id: "Adventure", label: "Adventure" },
          { id: "Love", label: "Love" },
          { id: "Career", label: "Career" },
          { id: "Home", label: "A new home" },
          { id: "Wellness", label: "Wellness" },
          { id: "Freedom", label: "Freedom" },
        ],
      },
      q3: {
        eyebrow: "Chapter",
        title: "What is this next chapter about?",
        sub: "This guides both your visual pacing and your spoken affirmation.",
        options: [
          { id: "fresh", label: "Starting fresh" },
          { id: "bet", label: "Betting on myself" },
          { id: "love", label: "Making space for love" },
          { id: "slow", label: "Slowing down with intention" },
          { id: "people", label: "Finding my people" },
          { id: "yes", label: "Saying yes to adventure" },
        ],
      },
      q4: {
        eyebrow: "Looking back",
        title: "It's December 31, 2027. What are you proudest of?",
        sub: "Choose the single win that matters most.",
        options: [
          { id: "home", label: "I moved into a space I love" },
          { id: "trip", label: "I took the trip I kept postponing" },
          { id: "love", label: "I welcomed healthy love" },
          { id: "job", label: "I stepped into work I'm proud of" },
          { id: "savings", label: "I hit my savings goal" },
          { id: "health", label: "I put my health first" },
        ],
      },
      q5: {
        eyebrow: "Setting",
        title: "Where do you picture yourself?",
        sub: "Choose a backdrop tone for your scenes.",
        options: [
          { id: "Paris", label: "Paris" },
          { id: "Bali", label: "Bali" },
          { id: "New York", label: "New York" },
          { id: "Italian coast", label: "Italian coast" },
          { id: "The Alps", label: "The Alps" },
          { id: "Right here", label: "Right here" },
          { id: "Somewhere new", label: "Somewhere new" },
        ],
      },
      q6: {
        eyebrow: "Identity",
        title: "Who are you becoming?",
        sub: "Select up to three words.",
        multi: 3,
        options: [
          { id: "Confident", label: "Confident" },
          { id: "Free", label: "Free" },
          { id: "Loved", label: "Loved" },
          { id: "Creative", label: "Creative" },
          { id: "Fearless", label: "Fearless" },
          { id: "At peace", label: "At peace" },
          { id: "Wealthy", label: "Wealthy" },
          { id: "Radiant", label: "Radiant" },
          { id: "Playful", label: "Playful" },
          { id: "Strong", label: "Strong" },
          { id: "Adventurous", label: "Adventurous" },
          { id: "Fulfilled", label: "Fulfilled" },
        ],
      },
      q7: {
        eyebrow: "Core line",
        title: "Pick your 2027 affirmation.",
        sub: "Record it clearly in your own voice, or softly blend it beneath the music.",
        options: [
          { id: "dream", label: "I am living the life I once only pictured." },
          { id: "timing", label: "I trust my pace and welcome what is mine." },
          { id: "space", label: "I make room every day for what lights me up." },
          { id: "choose", label: "This is the year I show up fully for myself." },
        ],
      },
      q8: {
        eyebrow: "Why mental rehearsal works",
        title: "See the year before you live it.",
        sub: "Pairing concrete first-person visuals with your own spoken affirmation makes abstract goals easier to recall and act on every day.",
        note: "Your photos are stored privately for up to 7 days to check quality and generate your preview and film, and are never used to train AI models.",
        cta: "See my vision board",
      },
      q9: {
        eyebrow: "Vision board",
        title: "How would you like to start?",
        sub: "Upload an existing collage or pick 6+ curated scenes in under 2 minutes.",
        uploadTitle: "Upload my own board",
        uploadSub: "JPG, PNG, HEIC, WebP",
        buildTitle: "Create my board now",
        buildSub: "Pick 6+ scenes · ~2 min",
        orLabel: "OR",
        fileAdded: "Selected board image",
        replace: "Replace",
      },
      builder: {
        eyebrow: "Board builder",
        title: "What belongs in your 2027?",
        sub: "Pick 6–12 photos for your best board (you can add more anytime).",
        picks: "{n} picked",
        picksProgress: "{n}/6 picked",
        readyNudge: "Great set — ready for your board!",
        readyNudgeMany: "{n} picked — your top 9 shine brightest on the board. Ready to see it?",
        minHint: "",
        minNeededErr: "Pick at least 6 photos first ({rem} more to go).",
        minNeededErrOne: "Pick 1 more photo to continue.",
        wishEmptyErr: "Type a wish first, then tap Add to board.",
        clear: "Clear",
        makeBtn: "See my board",
        makeBtnCountShort: "See my board ({n})",
        makeBtnCountLong: "See my board ({n} picked)",
        pickMoreBtn: "Pick {rem} more",
        more: "More photos",
        searchPlaceholder: "Search scenes (Paris, yoga…)",
        searchClear: "Clear search",
        noResults: "No scenes matched \"{q}\". Try \"Paris\", \"yoga\", \"home\", or \"coffee\".",
        zeroTitle: "No scenes for \u201c{q}\u201d",
        zeroSub: "Pin it as a custom wish card to your board.",
        zeroCta: "Add as a custom wish",
        zeroSearchAll: "Search all categories",
        zeroClear: "Clear search to browse all scenes",
        resultCount: "{n} matches",
        resultCountOne: "1 match",
        uploadShort: "Upload collage",
        uploadCardTitle: "Already have a 2027 vision board collage?",
        uploadCardSub: "Upload Pinterest/Canva collage — selfies come in Step 2 (not a single photo).",
        uploadCardCta: "Upload collage",
        extractSwapBtn: "Swap for a collage",
        extractPickScenesBtn: "Pick scenes instead",
        extractContinueAnyway: "Continue with this image anyway",
        wishHeaderBtn: "Write a custom wish",
        wishHeaderBtnShort: "Custom wish",
        wishModalTitle: "Write a custom wish",
        wishModalSub: "Pins as a text wish card on your board.",
        wishPlaceholder: "e.g. Ceramic studio in Oaxaca…",
        wishAdd: "Add wish",
        wishAddShort: "Wish",
        wishSubmit: "Add to board",
        wishCancel: "Cancel",
        wishHelper: "Up to 32 characters · pins straight to your board",
        wishLabel: "Custom wish",
        wishAddedToast: "Added \u201c{q}\u201d",
        wishDupToast: "Already on your board",
        undo: "Undo",
        addFromSearch: "Add as a custom wish",
        boardReadyEyebrow: "Your board",
        boardReadyTitle: "Your board is ready.",
        boardReadySub: "Check your image before continuing.",
        boardAttached: "Vision board attached",
        removeBoard: "Remove board",
        replaceBoard: "Replace",
        badBoardFile: "Please choose an image file (JPG, PNG, WebP, HEIC, or AVIF).",
        extracting: "Reading your vision board…",
        extractHeading: "We spotted these goals on your board",
        extractSub: "Tap your centerpiece moment, remove any misread, or add anything missed.",
        extractPlaceholder: "Add a missed goal…",
        extractAddBtn: "Add goal",
        extractNotBoard: "This looks like a single photo or selfie, not a multi-photo vision board collage. Swap it for your collage — or pick scenes from our library instead.",
        extractMaxHint: "Up to 30 goals per board — remove one to add another.",
        extractLooksGood: "Looks good",
        extractCenterpiece: "Centerpiece",
      },
      collage: {
        eyebrow: "Your board",
        title: "Your 2027 vision board",
        sub: "Switch layout or shuffle until the balance feels right.",
        mosaic: "Mosaic",
        scrapbook: "Scrapbook",
        shuffle: "Shuffle",
        cta: "Make my movie",
        editPhotos: "Edit photos",
        uploadOwn: "Upload my own board",
      },
      moment: {
        eyebrow: "Anchor scene",
        title: "What is your centerpiece moment?",
        sub: "Choose one scene to anchor the film. The rest of your board guides colors and details.",
        uploadSub: "Type the main goal from your board or tap a scene below. Your board inspires the rest.",
        inputPlaceholder: "e.g. Opening my studio, Italian coast…",
        orLabel: "OR PICK ONE",
        errEmpty: "Describe your centerpiece moment or tap one of the scenes below.",
      },
      people: {
        eyebrow: "Cast yourself",
        title: "Add your selfies.",
        sub: "Upload 1–3 clear solo photos. Checked briefly in memory for clarity — never stored before checkout.",
        dropTitle: "Add 1–3 solo selfies",
        dropSub: "JPG, PNG, HEIC · Facing camera, good light",
        dropBtn: "Take or choose a photo",
        guideYesPill: "Yes",
        guideYesCap: "Clear face",
        guideAvoidPill: "Avoid",
        guideAvoidCap: "Sunglasses / glare",
        guideGroupPill: "Solo per photo",
        guideGroupCap: "Upload guests separately below",
        checking: "Checking photo clarity…",
        checkOkSingle: "Clear solo face — looks great.",
        checkOkMulti: "All {n} photos look clear and match.",
        checkWarnTitle: "Fix flagged photo(s) to continue",
        checkKeepHint: "Remove or replace any flagged photo above (no sunglasses, glare, group shots, or blurry faces).",
        hintFixSelfie: "Remove or replace flagged photo(s) to continue",
        errFixSelfie: "Please remove or replace any flagged selfie (e.g. sunglasses, glare, blur, or wrong face) before continuing.",
        guestHeading: "Anyone else joining? (Optional, free)",
        guestSub: "Up to 3 adults (18+ with permission) and 1 pet.",
        addPartner: "+ Partner",
        addFriend: "+ Friend",
        addPet: "+ Pet",
        partnerLabel: "Partner (18+)",
        friendLabel: "Friend (18+)",
        petLabel: "Pet",
        firstName: "First name",
        addPhoto: "Add their photo",
        remove: "Remove",
        consent: "I confirm I'm 18+ and have permission from everyone shown.",
        errSelfie: "Add at least one clear solo selfie to continue.",
        errGuestPhoto: "Upload a photo for each added guest, or remove their row.",
        errConsent: "Confirm the 18+ permission box to continue.",
        hintSelfie: "Add at least 1 selfie to continue",
        hintGuest: "Add a photo for each guest to continue",
        hintConsent: "Confirm 18+ permission to continue",
        hintBoth: "Add 1 selfie & confirm 18+ to continue",
        skipSelfie: "No selfie handy? Skip & pick your look",
        backToSelfie: "Upload selfie instead",
        traitsKicker: "No photo handy · Quick look",
        traitsTitle: "Pick your traits for your free preview",
        traitsSub: "We'll preview a 4s clip with this look, then email you a private link after checkout to upload real selfie(s), partner, friend, or pet photo(s).",
        traitsGender: "Presentation",
        traitsSkin: "Skin tone",
        traitsHairColor: "Hair color",
        traitsHairLength: "Hair length",
        traitsExtras: "Details",
        traitsGlasses: "Wears glasses",
        traitsFacialHair: "Facial hair",
        genders: [
          { id: "woman", label: "Woman" },
          { id: "man", label: "Man" },
          { id: "androgynous", label: "Androgynous" },
        ],
        skinTones: [
          { id: "fair", swatch: "#F8DFCE", label: "Fair" },
          { id: "light", swatch: "#EAC2A1", label: "Light" },
          { id: "medium", swatch: "#D49E72", label: "Medium" },
          { id: "olive", swatch: "#B98556", label: "Olive" },
          { id: "brown", swatch: "#8C5835", label: "Brown" },
          { id: "deep", swatch: "#55331E", label: "Deep" },
        ],
        hairColors: [
          { id: "black", swatch: "#1D1F26", label: "Black" },
          { id: "dark_brown", swatch: "#3E2723", label: "Dark Brown" },
          { id: "light_brown", swatch: "#7B5538", label: "Light Brown" },
          { id: "blonde", swatch: "#D6B16A", label: "Blonde" },
          { id: "red", swatch: "#A14628", label: "Red" },
          { id: "silver", swatch: "#B8BDC7", label: "Silver" },
          { id: "bald", swatch: "transparent", label: "Bald" },
        ],
        hairLengths: [
          { id: "short", label: "Short" },
          { id: "medium", label: "Medium" },
          { id: "long", label: "Long" },
        ],
        deferredCastSummary: "Upload after checkout (link emailed)",
        uploadPageEyebrow: "Post-checkout upload",
        uploadPageTitle: "Upload your photos to start rendering.",
        uploadPageSub: "Add 1–3 clear solo selfies below — plus optional partner, friend, or pet photo(s).",
        uploadPageSubmit: "Submit photos & start my film",
        uploadPageSubmitting: "Uploading photos securely…",
        uploadPageDoneTitle: "Photos received — you're in queue!",
        uploadPageDoneSub: "We've emailed our studio and started preparing your 2027 Vision Movie. Your private link will arrive by email in under 2 hours.",
        uploadPageInvalid: "This upload link isn't valid or has expired. Reply to your confirmation email and we'll help right away.",
        uploadPageUnpaid: "Your payment is still confirming. Refresh this page in a moment to upload your photos.",
        uploadPageAlreadyNote: "We already have photos on file for this order — uploading below will replace them.",
        uploadPageLoading: "Loading your order details…",
      },
      style: {
        eyebrow: "Film stock",
        title: "Choose the look of your film.",
        sub: "Six distinct cinema aesthetics graded for vertical 1080p HD.",
        endEyebrow: "Final frame",
        endTitle: "Pick the final shot.",
        endSub: "How should your movie close?",
        surprise: "Surprise me",
        styles: [
          { id: "sun-bleached-16mm", img: "../../assets/styles-preview/sun-bleached-16mm.jpg?v=20261224v2", label: "Sun\u2011Bleached 16mm", tag: "Default", desc: "Pastel sky, airy peach grain" },
          { id: "golden-haze-35mm", img: "../../assets/styles-preview/golden-haze-35mm.jpg?v=20261224v2", label: "35mm Golden Haze", tag: "", desc: "Warm champagne horizon haze" },
          { id: "soft-super-8", img: "../../assets/styles-preview/soft-super-8.jpg?v=20261224v2", label: "Soft Super 8", tag: "", desc: "Creamy honey nostalgic glow" },
          { id: "midnight-velvet", img: "../../assets/styles-preview/midnight-velvet.jpg?v=20261224v2", label: "Midnight Velvet", tag: "", desc: "Indigo night, amber bokeh" },
          { id: "editorial-daylight", img: "../../assets/styles-preview/editorial-daylight.jpg?v=20261224v2", label: "Editorial Daylight", tag: "", desc: "Crisp limestone magazine light" },
          { id: "kodachrome-vintage", img: "../../assets/styles-preview/kodachrome-vintage.jpg?v=20261224v2", label: "Kodachrome Vintage", tag: "", desc: "Cerulean sky, rich 1968 color" },
        ],
        endings: [
          { id: "sea", label: "A sunset by the sea" },
          { id: "rooftop", label: "A toast on a rooftop" },
          { id: "smile", label: "A calm smile at the camera" },
          { id: "home", label: "A quiet morning at home" },
        ],
      },
      voice: {
        eyebrow: "Optional audio layer",
        title: "Read your 2027 affirmation out loud.",
        sub: "Optional — record up to 60s, upload a voice note, or continue with music only.",
        record: "Tap to record",
        stop: "Tap to stop",
        orUpload: "or",
        uploadAudio: "Upload audio",
        yourRecording: "YOUR RECORDING",
        reRecord: "Record again",
        removeAudio: "Remove",
        restorePrev: "Restore previous take",
        recUnsupported: "Microphone recording isn't available in this browser — upload a voice memo or continue with Music Only.",
        recDenied: "Microphone access was denied — allow mic access in your browser settings, upload a voice memo, or continue with Music Only.",
        recWebView: "Live recording isn't available in this in-app browser. Open this link in Safari or Chrome, upload a voice memo, or continue with Music Only.",
        recWebViewDenied: "Microphone access was blocked — enable Microphone for this app in Settings (or open in Safari/Chrome), upload a voice memo, or continue with Music Only.",
        recNoMic: "No microphone was found on this device — upload an audio file or continue with Music Only.",
        recInsecure: "Live recording requires HTTPS — upload an audio file or continue with Music Only.",
        recEmpty: "That recording was too short or empty — hold steady and try again.",
        copyLink: "Copy link",
        linkCopied: "Link copied",
        modes: [
          { id: "subliminal", short: "Soft Blend", label: "Softly blended under music", desc: "Tucked quietly beneath the score — hear the feeling, never an awkward voice note." },
          { id: "audible", short: "Clear Voice", label: "Clear voiceover", desc: "Your spoken affirmation warm and clear over gentle music." },
          { id: "music", short: "Music Only", label: "Instrumental score only", desc: "Skip voice recording and let your scenes and music lead." },
        ],
        continueMusic: "Continue with music",
        hintNeedAudio: "Record or upload your voice above to continue — or switch to Music Only.",
        hintStopRec: "Tap stop to finish your recording before continuing.",
        errNeedAudio: "Please record or upload your affirmation first — or select Music Only to skip.",
      },
      preview: {
        eyebrow: "Free storyboard preview",
        titleLoading: "Developing your 9-shot storyboard…",
        titleReady: "Your 2027 film storyboard is live.",
        titleFallback: "Your poster preview is ready.",
        subLoading: "Framing 9 cinematic shots of you in {style}. Usually ~10–20 seconds.",
        subReady: "All {n} personalized stills in {style} — every shot angle you'll see in the film. Full 1080p HD motion + voice unlock at checkout.",
        subFallback: "We couldn't generate live storyboard frames right now — your poster and film stock are ready below.",
        subRateLimited: "You've already generated today's free previews. Your poster and film stock are ready below.",
        pill: "PREVIEW",
        videoPill: "STORYBOARD REEL",
        videoLoading: "Framing your 9-shot storyboard (~10–20s)…",
        videoReadyNote: "Auto-playing storyboard preview · Full 1080p HD motion film + your voice unlocks at checkout.",
        stage1: "Reading your selfie & chosen film stock…",
        stage1Deferred: "Preparing your look & chosen film stock…",
        stage2: "Directing 9 cinematic camera angles…",
        stage3: "Developing color grade & analog grain…",
        stage4: "Almost ready — arranging your contact sheet…",
        guestNote: "Any guests or pets you added appear in your full rendered film.",
        cta: "Continue to voice & music",
        skipToCheckout: "Continue to voice & music",
        note: "Preview stills expire automatically and are never published.",
        checkoutStripLabel: "Your storyboard",
        videoBadgeShort: "Storyboard",
        videoPendingShort: "Developing…",
        videoTeaserLabel: "{n}-shot storyboard · full motion film unlocks below",
        styleMismatchNote: "Storyboard shown in {usedStyle}. Your final film renders in {chosenStyle}.",
        regenerateBtn: "Re-render in {chosenStyle}",
        tapToExpand: "Tap to expand",
        closePreview: "Close preview",
        lightboxVideoCap: "{label} · {angle}",
        filmEyebrow: "Your storyboard",
        filmTitleLoading: "Directing your 2027 storyboard…",
        filmTitleReady: "Every shot of your film, framed.",
        filmTitleFallback: "Your 2027 film is queued to animate.",
        filmSubLoading: "Generating all 9 personalized stills in {style} with varied cinematic camera angles. Usually ~10–20 seconds.",
        filmSubReady: "Preview all {n} shots in {style} below — tap any frame to inspect full-screen. Full 1080p HD motion + voice unlock at checkout.",
        filmSubFallback: "Live storyboard preview is unavailable right now — your full film will still animate every chosen moment in {style}.",
        filmSubRateLimited: "You've already used today's free previews — your full film will still animate every chosen moment in {style}.",
        filmStage1: "Reading your selfie & scene picks…",
        filmStage2: "Shooting 9 varied camera angles…",
        filmStage3: "Applying your chosen film stock & grain…",
        filmStage4: "Almost ready — laying out your storyboard…",
        filmVoicePlay: "Play with your voice",
        filmVoiceStop: "Mute voice",
        filmCta: "Continue to voice & music",
        filmWmText: "DECRÉTALO · PREVIEW",
        sbOpenLabel: "OPEN · 0:00–0:03",
        sbOpenSub: "Sheer linen balcony title opener — “My 2027 · a film by Decrétalo”",
        sbSheetTitle: "Full storyboard contact sheet",
        sbSheetSub: "Tap any shot to expand or step through all camera setups.",
        sbPause: "Pause",
        sbPlay: "Play",
        sbPrev: "Previous shot",
        sbNext: "Next shot",
      },
      poster: {
        eyebrow: "Cover art",
        title: "Choose your poster title.",
        sub: "Your film arrives with this clean 9:16 cover frame.",
        starring: "STARRING YOU",
        titles: ["My 2027", "Becoming Me", "This Is My Year", "The Life I Chose"],
        specs: "2027 · {era} · 15s–60s · 9:16",
      },
      email: {
        eyebrow: "Delivery",
        title: "Where should we send your private link?",
        sub: "We'll email a private 30-day download link in under 2 hours once your film is ready.",
        label: "Delivery email",
        placeholder: "you@example.com",
        disclosure: "Continuing saves your email and preferences so we can deliver your film and help you finish if you step away. Full files upload securely at checkout.",
        marketing: "Send me occasional tips and updates from Decrétalo. Optional, unsubscribe anytime.",
        errEmail: "Enter a valid email address.",
        cta: "Continue to checkout",
      },
      checkout: {
        eyebrow: "Choose your plan",
        title: "Your 2027 Vision Movie",
        planHeading: "Select your edition",
        nyBonusLine: "New Year Bonus (thru Jan 7): Free 2027 Vision Book PDF ($14.99 value)",
        nyBonusIncluded: "Included free: 2027 Vision Book PDF (New Year Bonus · $14.99 value)",
        secondStockLabel: "2nd film stock (for your bonus 60s cut)",
        ticketSpecs: "{specs}",
        priceCurrency: "USD",
        deliveryLabel: "Delivery",
        deliveryVal: "Private link in under 2 hours",
        emailLabel: "Send to",
        change: "Change",
        discountNote: "Promo codes accepted at Stripe Checkout.",
        trustLine: "14-day money-back guarantee · Photos deleted in 7 days",
        cta: "Secure checkout · {price}",
        watchSampleBtn: "Watch full 60s sample (with voice)",
        sampleModalCap: "Finished 60s sample film · audio on",
        summaryStyle: "Film stock",
        summaryHero: "Centerpiece",
        summaryHeroFallback: "Auto-selected",
        summaryAudio: "Audio mix",
        summaryBoard: "Board",
        summaryBoardUpload: "Uploaded board",
        summaryBoardBuild: "{n} curated scenes",
        summaryGuests: "Cast",
        summaryGuestsSolo: "Just you",
        summaryGuestsMulti: "You + {n} guest(s)",
        missingSelfies: "Add 1 solo selfie to continue.",
        readdSelfies: "Add selfie",
        missingBoard: "Re-upload your board to continue.",
        readdBoard: "Re-upload board",
        missingGuests: "Re-upload your guest photo(s) to continue.",
        missingAudio: "Re-record or re-upload your voice clip (or switch to Music Only) to continue.",
        readdAudio: "Add voice clip",
        timeoutNotice: "Connection timed out — please tap Checkout again.",
        localNotice: "Checkout is temporarily unavailable. Please try again shortly or email decretalo26@gmail.com.",
        termsHtml: 'By paying, you agree to our <a href="../terms/#vision-movie">Terms</a>, <a href="../terms/#vision-movie">14-day refund policy</a>, and <a href="../privacy/">Privacy Policy</a>.',
        plans: [
          {
            id: "standard",
            name: "Spark Cut",
            price: "$19.99",
            cents: 1999,
            seconds: 15,
            resolution: "720p",
            ticketSpecs: "15s · 720p · 1 film stock · music-only",
            summary: "15s, 720p, 1 film stock, music-only, <2 hr delivery",
            tag: "",
          },
          {
            id: "director",
            name: "Director's Cut",
            price: "$49.99",
            cents: 4999,
            seconds: 60,
            resolution: "1080p HD",
            ticketSpecs: "60s · 1080p HD · Full Film",
            summary: "60s, 1080p HD, choice of 6 film stocks, own voice, <2 hr, 1 free scene swap",
            tag: "Recommended",
          },
          {
            id: "collector",
            name: "Collector's Edition",
            price: "$69.99",
            cents: 6999,
            seconds: 60,
            resolution: "1080p HD",
            ticketSpecs: "2× 60s 1080p HD + 15s Stories + 6 Stills",
            summary: "60s 1080p HD + 2nd full 60s cut (2nd film stock) + 15s Stories cut + 6 printable stills + <2 hr + 1 free scene swap",
            tag: "Complete Set",
          },
        ],
      },
      upsells: {
        eyebrow: "Optional post-purchase add-ons",
        title: "Personalize your keepsake further.",
        sub: "Optional one-click extras — only offered after your order clears.",
        letterLabel: "Your letter (up to 400 characters)",
        letterPlaceholder: "Write a short note to your December 2027 self — we'll close your film with it read aloud in your own voice.",
        letterCount: "{n} / 400",
        items: [
          { id: "vision_book", title: "2027 Vision Book PDF", desc: "12-page printable magazine PDF (stills + script).", price: "+$14.99" },
          { id: "custom_song", title: "Custom End-Credits Song", desc: "Original song written from your 2027 goals + MP3 download.", price: "+$19.99" },
          { id: "express", title: "Express <30 min Delivery", desc: "Skip straight to the front of our queue for under 30-minute delivery.", price: "+$9.99" },
        ],
        appTitle: "Want custom daily audio rituals all year?",
        appSub: "Decrétalo is available on iPhone and Android in English and Spanish.",
        appCta: "Download Decrétalo",
        backHome: "Back to Vision Movie",
      },
      confirmed: {
        eyebrow: "Order confirmed",
        titlePending: "Confirming your payment…",
        subPending: "Hang tight for a moment while Stripe confirms your order.",
        titlePaid: "Thank you — your film is in queue.",
        deliveryStandard: "Your video will be delivered in under 2 hours.",
        deliveryAfterPhotos: "Your 2-hour delivery starts as soon as we receive your photos.",
        deliveryRush: "Your Express order is confirmed — you're prioritized for delivery in under 30 minutes.",
        emailNote: "We'll email your private 30-day download link as soon as your film is ready.",
        orderRef: "Order reference",
        upsellTitle: "Optional post-purchase add-ons",
        included: "Included",
        addBtn: "Add",
        backHome: "Back to Vision Movie",
        offlineNotice: "We couldn't verify this order status automatically right now. Check your email or contact decretalo26@gmail.com with your order reference.",
        rushConfirming: "Confirming your Express upgrade with Stripe…",
        uploadNeededTitle: "One last step: upload your photos",
        uploadNeededSub: "We also emailed this private link so you can upload your selfie(s), partner, friend, or pet photo(s) whenever you're ready.",
        uploadNeededBtn: "Upload my photos now",
      },
      categories: [
        { id: "All", label: "All" },
        { id: "Travel", label: "Travel" },
        { id: "Love", label: "Love" },
        { id: "Home", label: "Home" },
        { id: "Success", label: "Success" },
        { id: "Wellness", label: "Wellness" },
        { id: "Joy", label: "Joy" },
      ],
    },
    es: {
      brand: "Decrétalo",
      back: "Atrás",
      reset: "Reiniciar",
      resetLink: "Empezar de nuevo",
      resetModal: {
        title: "¿Empezar de nuevo desde cero?",
        bodyFallback: "Esto borrará tus escenas elegidas, fotos subidas y tu avance actual.",
        bodySummary: "Esto borrará {items} y te regresará al inicio.",
        previewNote: "Tu previa de 4s se conserva en esta sesión.",
        sceneOne: "1 escena",
        sceneMany: "{n} escenas",
        selfieOne: "1 selfie",
        selfieMany: "{n} selfies",
        guestOne: "1 foto de invitado",
        guestMany: "{n} fotos de invitados",
        board: "tu board subido",
        audio: "tu audio de voz",
        keep: "Seguir con mi película",
        confirm: "Sí, empezar de nuevo",
      },
      continue: "Continuar",
      stepOf: "Paso {n} de {t}",
      stages: ["Board", "Selfie", "Estilo, clip y voz", "Portada y pedido"],
      priceOneTime: "Desde $19.99 USD",
      subBilling: "Pago único · Sin suscripción",
      deliveryEst: "Enlace privado por correo en menos de 2 horas",
      guarantee: "Garantía de reembolso de 14 días",
      q1: {
        eyebrow: "Película de Visión 2027",
        title: "¿Sientes que el 2027 será un antes y un después?",
        sub: "Unas preguntas rápidas · ~2 min",
        options: [
          { id: "yes", label: "Sí, lo siento venir" },
          { id: "ready", label: "Quiero verlo con claridad" },
        ],
      },
      q2: {
        eyebrow: "Tu enfoque",
        title: "¿Cuál es tu etapa para el 2027?",
        sub: "Elige el tema principal de tu próximo año.",
        options: [
          { id: "Adventure", label: "Aventura" },
          { id: "Love", label: "Amor" },
          { id: "Career", label: "Carrera" },
          { id: "Home", label: "Nuevo hogar" },
          { id: "Wellness", label: "Bienestar" },
          { id: "Freedom", label: "Libertad" },
        ],
      },
      q3: {
        eyebrow: "Capítulo",
        title: "¿De qué trata tu nuevo capítulo?",
        sub: "Esto guía el ritmo visual y tu afirmación.",
        options: [
          { id: "fresh", label: "Empezar de cero" },
          { id: "bet", label: "Apostar por mí" },
          { id: "love", label: "Hacer espacio para el amor" },
          { id: "slow", label: "Vivir con más calma" },
          { id: "people", label: "Encontrar a mi gente" },
          { id: "yes", label: "Decir sí a la aventura" },
        ],
      },
      q4: {
        eyebrow: "Mirando atrás",
        title: "Es 31 de diciembre de 2027. ¿De qué te sientes más orgullo?",
        sub: "Elige el logro que más pesa.",
        options: [
          { id: "home", label: "Me mudé al espacio que soñaba" },
          { id: "trip", label: "Hice el viaje que tanto aplacé" },
          { id: "love", label: "Llegó un amor sano" },
          { id: "job", label: "Di el salto en mi carrera" },
          { id: "savings", label: "Cumplí mi meta de ahorro" },
          { id: "health", label: "Puse mi salud primero" },
        ],
      },
      q5: {
        eyebrow: "Escenario",
        title: "¿Dónde te imaginas?",
        sub: "Elige el ambiente de fondo para tus escenas.",
        options: [
          { id: "Paris", label: "París" },
          { id: "Bali", label: "Bali" },
          { id: "New York", label: "Nueva York" },
          { id: "Italian coast", label: "Costa italiana" },
          { id: "The Alps", label: "Los Alpes" },
          { id: "Right here", label: "Aquí mismo" },
          { id: "Somewhere new", label: "Un lugar inesperado" },
        ],
      },
      q6: {
        eyebrow: "Identidad",
        title: "¿En quién te estás convirtiendo?",
        sub: "Elige hasta tres palabras.",
        multi: 3,
        options: [
          { id: "Confident", label: "Segura/o" },
          { id: "Free", label: "Libre" },
          { id: "Loved", label: "Amada/o" },
          { id: "Creative", label: "Creativa/o" },
          { id: "Fearless", label: "Valiente" },
          { id: "At peace", label: "En paz" },
          { id: "Wealthy", label: "Abundante" },
          { id: "Radiant", label: "Radiante" },
          { id: "Playful", label: "Alegre" },
          { id: "Strong", label: "Fuerte" },
          { id: "Adventurous", label: "Aventurera/o" },
          { id: "Fulfilled", label: "Plena/o" },
        ],
      },
      q7: {
        eyebrow: "Tu decreto central",
        title: "Elige tu afirmación de 2027.",
        sub: "Podrás grabarla con voz clara o mezclarla suavemente bajo la música.",
        options: [
          { id: "dream", label: "Vivo la vida que antes solo imaginaba." },
          { id: "timing", label: "Confío en mi proceso y recibo lo que es mío." },
          { id: "space", label: "Hago espacio cada día para lo que me ilumina." },
          { id: "choose", label: "Este es el año en que me elijo por completo." },
        ],
      },
      q8: {
        eyebrow: "Por qué funciona visualizarlo",
        title: "Mira tu año antes de vivirlo.",
        sub: "Unir escenas concretas en primera persona con tu propia voz vuelve tus metas mucho más tangibles y fáciles de recordar cada día.",
        note: "Tus fotos se guardan de forma privada hasta por 7 días para validar su calidad y crear tu vista previa y película; jamás se usan para entrenar IA.",
        cta: "Ver mi vision board",
      },
      q9: {
        eyebrow: "Vision board",
        title: "¿Cómo quieres empezar?",
        sub: "Sube tu collage o arma uno con 6+ escenas en menos de 2 minutos.",
        uploadTitle: "Subir mi propio board",
        uploadSub: "JPG, PNG, HEIC, WebP",
        buildTitle: "Crear mi board ahora",
        buildSub: "Elige 6+ escenas · ~2 min",
        orLabel: "O",
        fileAdded: "Imagen seleccionada",
        replace: "Cambiar",
      },
      builder: {
        eyebrow: "Tu tablero",
        title: "¿Qué entra en tu 2027?",
        sub: "Elige 6–12 fotos para tu mejor board (puedes sumar más si quieres).",
        picks: "{n} elegidas",
        picksProgress: "{n}/6 elegidas",
        readyNudge: "¡Gran selección — listo para tu board!",
        readyNudgeMany: "{n} elegidas — tus primeras 9 lucen mejor en el board. ¿Lo vemos?",
        minHint: "",
        minNeededErr: "Elige al menos 6 fotos primero (te faltan {rem}).",
        minNeededErrOne: "Elige 1 foto más para continuar.",
        wishEmptyErr: "Escribe un deseo primero y toca Agregar al tablero.",
        clear: "Limpiar",
        makeBtn: "Ver mi tablero",
        makeBtnCountShort: "Ver mi tablero ({n})",
        makeBtnCountLong: "Ver mi tablero ({n} elegidas)",
        pickMoreBtn: "Elige {rem} más",
        more: "Más fotos",
        searchPlaceholder: "Buscar escenas (París, yoga…)",
        searchClear: "Limpiar búsqueda",
        noResults: "No encontramos escenas para \"{q}\". Prueba \"París\", \"yoga\", \"casa\" o \"café\".",
        zeroTitle: "Sin escenas para \u201c{q}\u201d",
        zeroSub: "Se guarda como tarjeta de deseo en tu tablero.",
        zeroCta: "Agregar como deseo",
        zeroSearchAll: "Buscar en todas las categorías",
        zeroClear: "Limpiar búsqueda y ver todas",
        resultCount: "{n} resultados",
        resultCountOne: "1 resultado",
        uploadShort: "Subir collage",
        uploadCardTitle: "¿Ya tienes tu collage de vision board 2027?",
        uploadCardSub: "Sube un collage de Pinterest/Canva — tu selfie va en el Paso 2 (no una foto sola).",
        uploadCardCta: "Subir collage",
        extractSwapBtn: "Cambiar por un collage",
        extractPickScenesBtn: "Elegir escenas mejor",
        extractContinueAnyway: "Continuar con esta imagen de todas formas",
        wishHeaderBtn: "Escribe un deseo propio",
        wishHeaderBtnShort: "Deseo propio",
        wishModalTitle: "Escribe un deseo propio",
        wishModalSub: "Se guarda como tarjeta de deseo en tu tablero.",
        wishPlaceholder: "Ej. Estudio de cerámica…",
        wishAdd: "Agregar deseo",
        wishAddShort: "Deseo",
        wishSubmit: "Agregar al tablero",
        wishCancel: "Cancelar",
        wishHelper: "Hasta 32 caracteres · va directo a tu tablero",
        wishLabel: "Deseo propio",
        wishAddedToast: "Agregado \u201c{q}\u201d",
        wishDupToast: "Ya está en tu tablero",
        undo: "Deshacer",
        addFromSearch: "Agregar como deseo",
        boardReadyEyebrow: "Tu board",
        boardReadyTitle: "Tu board está listo.",
        boardReadySub: "Revisa tu imagen antes de continuar.",
        boardAttached: "Vision board adjunto",
        removeBoard: "Quitar board",
        replaceBoard: "Cambiar",
        badBoardFile: "Elige una imagen válida (JPG, PNG, WebP, HEIC o AVIF).",
        extracting: "Leyendo tu vision board…",
        extractHeading: "Detectamos estas metas en tu board",
        extractSub: "Toca tu momento protagonista, quita cualquier error o agrega lo que falte.",
        extractPlaceholder: "Agrega una meta…",
        extractAddBtn: "Agregar",
        extractNotBoard: "Esto parece una foto sola o selfie, no un collage de vision board. Cámbialo por tu collage o elige escenas de nuestra galería.",
        extractMaxHint: "Máximo 30 metas por board — quita una para agregar otra.",
        extractLooksGood: "Se ve bien",
        extractCenterpiece: "Protagonista",
      },
      collage: {
        eyebrow: "Tu board",
        title: "Tu vision board 2027",
        sub: "Cambia el diseño o mezcla las escenas hasta que te encante.",
        mosaic: "Mosaico",
        scrapbook: "Scrapbook",
        shuffle: "Mezclar",
        cta: "Crear mi película",
        editPhotos: "Editar fotos",
        uploadOwn: "Subir mi propio board",
      },
      moment: {
        eyebrow: "Escena principal",
        title: "¿Cuál es tu momento protagonista?",
        sub: "Elige una escena central; el resto de tu board guía colores y detalles.",
        uploadSub: "Escribe la meta principal de tu board o toca una escena abajo. Tu board inspira el resto.",
        inputPlaceholder: "ej. Abrir mi estudio, costa italiana…",
        orLabel: "O ELIGE UNA",
        errEmpty: "Escribe tu momento central o toca una de las escenas abajo.",
      },
      people: {
        eyebrow: "Protagonista",
        title: "Sube tus selfies.",
        sub: "Añade 1–3 fotos claras solo de ti. Se revisan brevemente en memoria — no se guardan antes del pago.",
        dropTitle: "Añade 1–3 selfies individuales",
        dropSub: "JPG, PNG, HEIC · Frente a la cámara, buena luz",
        dropBtn: "Tomar o elegir foto",
        guideYesPill: "Sí",
        guideYesCap: "Rostro claro",
        guideAvoidPill: "Evitar",
        guideAvoidCap: "Lentes / reflejos",
        guideGroupPill: "1 por foto",
        guideGroupCap: "Sube invitados por separado",
        checking: "Revisando nitidez de tus fotos…",
        checkOkSingle: "Rostro claro — se ve genial.",
        checkOkMulti: "Las {n} fotos se ven claras y coinciden.",
        checkWarnTitle: "Corrige las fotos marcadas para continuar",
        checkKeepHint: "Quita o reemplaza las fotos marcadas arriba (sin lentes oscuros, reflejos, grupos ni rostros borrosos).",
        hintFixSelfie: "Quita o reemplaza las fotos marcadas para continuar",
        errFixSelfie: "Quita o reemplaza cualquier selfie marcada (p. ej. lentes oscuros, reflejos, desenfoque u otra persona) antes de continuar.",
        guestHeading: "¿Alguien más en tu película? (Opcional, gratis)",
        guestSub: "Hasta 3 adultos (18+ con su permiso) y 1 mascota.",
        addPartner: "+ Pareja",
        addFriend: "+ Amistad",
        addPet: "+ Mascota",
        partnerLabel: "Pareja (18+)",
        friendLabel: "Amistad (18+)",
        petLabel: "Mascota",
        firstName: "Nombre",
        addPhoto: "Subir su foto",
        remove: "Quitar",
        consent: "Confirmo que soy mayor de 18 y tengo permiso de cada persona mostrada.",
        errSelfie: "Sube al menos una selfie clara para continuar.",
        errGuestPhoto: "Sube una foto para cada invitado añadido, o quita su fila.",
        errConsent: "Marca la casilla de permiso 18+ para continuar.",
        hintSelfie: "Añade al menos 1 selfie para continuar",
        hintGuest: "Sube una foto por invitado para continuar",
        hintConsent: "Confirma el permiso 18+ para continuar",
        hintBoth: "Añade 1 selfie y confirma 18+ para continuar",
        skipSelfie: "¿Sin selfie ahora? Omitir y elegir rasgos",
        backToSelfie: "Subir selfie ahora",
        traitsKicker: "Sin foto ahora · Look rápido",
        traitsTitle: "Elige tus rasgos para tu vista previa",
        traitsSub: "Generaremos un adelanto de 4s con este estilo, y tras pagar te enviaremos un enlace privado para subir tus selfies y fotos de pareja, amigos o mascota.",
        traitsGender: "Presentación",
        traitsSkin: "Tono de piel",
        traitsHairColor: "Color de cabello",
        traitsHairLength: "Largo de cabello",
        traitsExtras: "Detalles",
        traitsGlasses: "Usa lentes",
        traitsFacialHair: "Barba / vello facial",
        genders: [
          { id: "woman", label: "Mujer" },
          { id: "man", label: "Hombre" },
          { id: "androgynous", label: "Andrógino" },
        ],
        skinTones: [
          { id: "fair", swatch: "#F8DFCE", label: "Muy clara" },
          { id: "light", swatch: "#EAC2A1", label: "Clara" },
          { id: "medium", swatch: "#D49E72", label: "Media" },
          { id: "olive", swatch: "#B98556", label: "Oliva" },
          { id: "brown", swatch: "#8C5835", label: "Morena" },
          { id: "deep", swatch: "#55331E", label: "Oscura" },
        ],
        hairColors: [
          { id: "black", swatch: "#1D1F26", label: "Negro" },
          { id: "dark_brown", swatch: "#3E2723", label: "Castaño osc." },
          { id: "light_brown", swatch: "#7B5538", label: "Castaño claro" },
          { id: "blonde", swatch: "#D6B16A", label: "Rubio" },
          { id: "red", swatch: "#A14628", label: "Rojizo" },
          { id: "silver", swatch: "#B8BDC7", label: "Canoso" },
          { id: "bald", swatch: "transparent", label: "Calvo/a" },
        ],
        hairLengths: [
          { id: "short", label: "Corto" },
          { id: "medium", label: "Medio" },
          { id: "long", label: "Largo" },
        ],
        deferredCastSummary: "Subir tras pagar (enlace por correo)",
        uploadPageEyebrow: "Subida post-compra",
        uploadPageTitle: "Sube tus fotos para iniciar tu película.",
        uploadPageSub: "Añade 1–3 selfies claras individuales y, si quieres, fotos de tu pareja, amistad o mascota.",
        uploadPageSubmit: "Enviar fotos y comenzar mi película",
        uploadPageSubmitting: "Subiendo tus fotos de forma segura…",
        uploadPageDoneTitle: "¡Fotos recibidas — ya estás en cola!",
        uploadPageDoneSub: "Ya notificamos al estudio para producir tu Película de Visión 2027. Recibirás tu enlace privado por correo en menos de 2 horas.",
        uploadPageInvalid: "Este enlace no es válido o expiró. Responde a tu correo de confirmación y te ayudamos.",
        uploadPageUnpaid: "Tu pago aún se está confirmando. Recarga esta página en un momento para subir tus fotos.",
        uploadPageAlreadyNote: "Ya recibimos fotos para este pedido — subir nuevas abajo las reemplazará.",
        uploadPageLoading: "Cargando detalles de tu pedido…",
      },
      style: {
        eyebrow: "Película y estilo",
        title: "Elige el estilo visual de tu película.",
        sub: "Seis estéticas cinematográficas distintas para vertical 1080p HD.",
        endEyebrow: "Toma final",
        endTitle: "Elige la toma final.",
        endSub: "¿Cómo quieres cerrar tu video?",
        surprise: "Sorpréndeme",
        styles: [
          { id: "sun-bleached-16mm", img: "../../assets/styles-preview/sun-bleached-16mm.jpg?v=20261224v2", label: "16mm Sol y Mar", tag: "Favorita", desc: "Cielo pastel, grano suave" },
          { id: "golden-haze-35mm", img: "../../assets/styles-preview/golden-haze-35mm.jpg?v=20261224v2", label: "35mm Bruma Dorada", tag: "", desc: "Contraluz cálido" },
          { id: "soft-super-8", img: "../../assets/styles-preview/soft-super-8.jpg?v=20261224v2", label: "Super 8 Suave", tag: "", desc: "Miel nostálgica" },
          { id: "midnight-velvet", img: "../../assets/styles-preview/midnight-velvet.jpg?v=20261224v2", label: "Terciopelo Nocturno", tag: "", desc: "Índigo y ámbar" },
          { id: "editorial-daylight", img: "../../assets/styles-preview/editorial-daylight.jpg?v=20261224v2", label: "Luz Editorial", tag: "", desc: "Claridad limpia de revista" },
          { id: "kodachrome-vintage", img: "../../assets/styles-preview/kodachrome-vintage.jpg?v=20261224v2", label: "Kodachrome Vintage", tag: "", desc: "Color intenso estilo 1968" },
        ],
        endings: [
          { id: "sea", label: "Un atardecer frente al mar" },
          { id: "rooftop", label: "Un brindis en una terraza" },
          { id: "smile", label: "Una sonrisa tranquila a cámara" },
          { id: "home", label: "Una mañana en paz en casa" },
        ],
      },
      voice: {
        eyebrow: "Capa de audio opcional",
        title: "Lee tu decreto de 2027 en voz alta.",
        sub: "Opcional — graba hasta 60s, sube una nota de voz o continúa solo con música.",
        record: "Toca para grabar",
        stop: "Toca para detener",
        orUpload: "o",
        uploadAudio: "Subir audio",
        yourRecording: "TU GRABACIÓN",
        reRecord: "Grabar de nuevo",
        removeAudio: "Quitar",
        restorePrev: "Restaurar toma anterior",
        recUnsupported: "La grabación no está disponible en este navegador — sube un audio o continúa con Solo música.",
        recDenied: "Se bloqueó el acceso al micrófono — actívalo en los ajustes del navegador, sube un audio o continúa con Solo música.",
        recWebView: "No se puede grabar en vivo en este navegador interno. Abre este enlace en Safari o Chrome, sube una nota de voz o continúa con Solo música.",
        recWebViewDenied: "Se bloqueó el micrófono — actívalo para esta app en Ajustes (o ábrelo en Safari/Chrome), sube una nota de voz o continúa con Solo música.",
        recNoMic: "No detectamos un micrófono — sube un archivo de audio o continúa con Solo música.",
        recInsecure: "La grabación requiere HTTPS — sube un archivo de audio o continúa con Solo música.",
        recEmpty: "La grabación quedó vacía o demasiado corta — inténtalo de nuevo.",
        copyLink: "Copiar enlace",
        linkCopied: "Enlace copiado",
        modes: [
          { id: "subliminal", short: "Mezcla suave", label: "Suavemente bajo la música", desc: "Tu voz integrada con sutileza — siente la intención, nunca una nota cruda." },
          { id: "audible", short: "Voz clara", label: "Voz en off clara", desc: "Tu afirmación cálida y clara sobre música suave." },
          { id: "music", short: "Solo música", label: "Solo banda sonora", desc: "Sin voz; deja que tus escenas y la música cuenten la historia." },
        ],
        continueMusic: "Continuar con música",
        hintNeedAudio: "Graba o sube tu voz arriba para continuar — o elige Solo música.",
        hintStopRec: "Toca detener para terminar tu grabación antes de continuar.",
        errNeedAudio: "Graba o sube tu decreto primero — o selecciona Solo música para omitir.",
      },
      preview: {
        eyebrow: "Storyboard gratis",
        titleLoading: "Revelando tus 9 tomas…",
        titleReady: "El storyboard de tu película 2027 está listo.",
        titleFallback: "Tu portada previa está lista.",
        subLoading: "Encuadrando 9 tomas cinematográficas en {style}. Suele tardar ~10–20 segundos.",
        subReady: "Las {n} tomas personalizadas en {style} — cada ángulo que verás en tu película. Movimiento 1080p HD y voz al pagar.",
        subFallback: "No pudimos generar el storyboard ahora — tu póster y estilo siguen listos abajo.",
        subRateLimited: "Ya usaste tus vistas previas gratis de hoy. Tu póster y estilo siguen listos abajo.",
        pill: "PREVIA",
        videoPill: "CARRETE STORYBOARD",
        videoLoading: "Encuadrando tus 9 tomas (~10–20s)…",
        videoReadyNote: "Previa automática del storyboard · Película 1080p HD completa + tu voz al pagar.",
        stage1: "Leyendo tu selfie y estilo elegido…",
        stage1Deferred: "Preparando tu look y estilo visual…",
        stage2: "Dirigiendo 9 ángulos de cámara…",
        stage3: "Revelando color y grano de película…",
        stage4: "Casi listo — armando tu hoja de contacto…",
        guestNote: "Tus invitados y mascotas aparecerán en la película final completa.",
        cta: "Continuar a voz y música",
        skipToCheckout: "Continuar a voz y música",
        note: "Las vistas previas caducan automáticamente y nunca se publican.",
        checkoutStripLabel: "Tu storyboard",
        videoBadgeShort: "Storyboard",
        videoPendingShort: "Revelando…",
        videoTeaserLabel: "Storyboard de {n} tomas · película en movimiento abajo",
        styleMismatchNote: "Storyboard en {usedStyle}. Tu película final usará {chosenStyle}.",
        regenerateBtn: "Regenerar en {chosenStyle}",
        tapToExpand: "Toca para ampliar",
        closePreview: "Cerrar vista previa",
        lightboxVideoCap: "{label} · {angle}",
        filmEyebrow: "Tu storyboard",
        filmTitleLoading: "Dirigiendo tu storyboard 2027…",
        filmTitleReady: "Cada toma de tu película, encuadrada.",
        filmTitleFallback: "Tu película 2027 incluirá tus escenas.",
        filmSubLoading: "Generando las 9 tomas personalizadas en {style} con ángulos de cámara variados. Suele tardar ~10–20 segundos.",
        filmSubReady: "Revisa las {n} tomas en {style} abajo — toca cualquier fotograma para ampliarlo. Película 1080p HD + voz al pagar.",
        filmSubFallback: "La vista previa no está disponible ahora — tu película completa animará tus escenas en {style}.",
        filmSubRateLimited: "Ya usaste tus vistas previas gratis de hoy — tu película completa animará tus escenas en {style}.",
        filmStage1: "Leyendo tu selfie y escenas elegidas…",
        filmStage2: "Encuadrando 9 ángulos cinematográficos…",
        filmStage3: "Aplicando tu estilo y grano de película…",
        filmStage4: "Casi listo — ordenando tu storyboard…",
        filmVoicePlay: "Reproducir con tu voz",
        filmVoiceStop: "Silenciar voz",
        filmCta: "Continuar a voz y música",
        filmWmText: "DECRÉTALO · PREVIA",
        sbOpenLabel: "OPEN · 0:00–0:03",
        sbOpenSub: "Apertura de cortinas de lino en balcón — “Mi 2027 · una película de Decrétalo”",
        sbSheetTitle: "Hoja de contacto completa",
        sbSheetSub: "Toca cualquier toma para ampliar o recorrer cada ángulo de cámara.",
        sbPause: "Pausar",
        sbPlay: "Reproducir",
        sbPrev: "Toma anterior",
        sbNext: "Siguiente toma",
      },
      poster: {
        eyebrow: "Portada",
        title: "Elige el título de tu póster.",
        sub: "Tu película incluye esta portada vertical limpia en 9:16.",
        starring: "PROTAGONISTA: TÚ",
        titles: ["Mi 2027", "La Nueva Etapa", "Este Es Mi Año", "La Vida Que Elegí"],
        specs: "2027 · {era} · 15s–60s · 9:16",
      },
      email: {
        eyebrow: "Entrega",
        title: "¿A qué correo enviamos tu enlace privado?",
        sub: "Te mandaremos un enlace privado de 30 días en menos de 2 horas cuando tu película esté lista.",
        label: "Correo de entrega",
        placeholder: "tu@correo.com",
        disclosure: "Al continuar guardamos tu correo y preferencias para entregarte tu película y ayudarte si sales antes de pagar. Tus archivos completos se suben de forma segura al pagar.",
        marketing: "Envíame novedades y consejos de Decrétalo. Opcional, cancela cuando quieras.",
        errEmail: "Escribe un correo válido.",
        cta: "Ir al pago",
      },
      checkout: {
        eyebrow: "Elige tu plan",
        title: "Tu Película de Visión 2027",
        planHeading: "Elige tu edición",
        nyBonusLine: "Bono Año Nuevo (hasta 7 ene): Libro de Visión 2027 PDF gratis ($14.99 valor)",
        nyBonusIncluded: "Incluido gratis: Libro de Visión 2027 PDF (Bono Año Nuevo · $14.99 valor)",
        secondStockLabel: "2.º estilo visual (para tu corte extra de 60s)",
        ticketSpecs: "{specs}",
        priceCurrency: "USD",
        deliveryLabel: "Entrega",
        deliveryVal: "Enlace privado en menos de 2 horas",
        emailLabel: "Enviar a",
        change: "Cambiar",
        discountNote: "Puedes aplicar códigos de descuento al pagar.",
        trustLine: "Garantía de 14 días · Fotos borradas en 7 días",
        cta: "Pago seguro · {price}",
        watchSampleBtn: "Ver ejemplo completo de 60s (con voz)",
        sampleModalCap: "Película de ejemplo de 60s · con audio",
        summaryStyle: "Estilo visual",
        summaryHero: "Momento central",
        summaryHeroFallback: "Elegido automáticamente",
        summaryAudio: "Mezcla de audio",
        summaryBoard: "Tablero",
        summaryBoardUpload: "Tablero subido",
        summaryBoardBuild: "{n} escenas elegidas",
        summaryGuests: "Reparto",
        summaryGuestsSolo: "Solo tú",
        summaryGuestsMulti: "Tú + {n} invitado(s)",
        missingSelfies: "Añade 1 selfie para continuar.",
        readdSelfies: "Añadir selfie",
        missingBoard: "Sube tu tablero para continuar.",
        readdBoard: "Subir tablero",
        missingGuests: "Vuelve a subir la foto de tu(s) invitado(s) para continuar.",
        missingAudio: "Vuelve a grabar o subir tu voz (o elige Solo música) para continuar.",
        readdAudio: "Añadir voz",
        timeoutNotice: "Se agotó el tiempo de conexión — pulsa Pago seguro de nuevo.",
        localNotice: "El pago no está disponible temporalmente. Inténtalo en un momento o escribe a decretalo26@gmail.com.",
        termsHtml: 'Al pagar aceptas los <a href="../../terms/#pelicula-de-vision">Términos</a>, la <a href="../../terms/#pelicula-de-vision">garantía de 14 días</a> y la <a href="../../privacy/">Privacidad</a>.',
        plans: [
          {
            id: "standard",
            name: "Corte Spark",
            price: "$19.99",
            cents: 1999,
            seconds: 15,
            resolution: "720p",
            ticketSpecs: "15s · 720p · 1 estilo visual · solo música",
            summary: "15s, 720p, 1 estilo visual, solo música, entrega en <2 h",
            tag: "",
          },
          {
            id: "director",
            name: "Corte del Director",
            price: "$49.99",
            cents: 4999,
            seconds: 60,
            resolution: "1080p HD",
            ticketSpecs: "60s · 1080p HD · Película completa",
            summary: "60s, 1080p HD, elección entre 6 estilos, tu propia voz, <2 h, 1 cambio de escena gratis",
            tag: "Recomendada",
          },
          {
            id: "collector",
            name: "Edición Coleccionista",
            price: "$69.99",
            cents: 6999,
            seconds: 60,
            resolution: "1080p HD",
            ticketSpecs: "2× 60s 1080p HD + 15s Stories + 6 fotogramas",
            summary: "60s 1080p HD + 2.º corte completo de 60s (2.º estilo) + corte 15s Stories + 6 fotogramas imprimibles + <2 h + 1 cambio gratis",
            tag: "Edición Completa",
          },
        ],
      },
      upsells: {
        eyebrow: "Extras opcionales post-compra",
        title: "Completa tu recuerdo 2027.",
        sub: "Extras opcionales en un clic — solo aparecen después de tu compra.",
        letterLabel: "Tu carta (máx. 400 caracteres)",
        letterPlaceholder: "Escribe una nota breve para tu yo de diciembre 2027 — cerraremos tu película con tu propia voz leyéndola.",
        letterCount: "{n} / 400",
        items: [
          { id: "vision_book", title: "Libro de Visión 2027 PDF", desc: "Revista imprimible de 12 páginas (fotogramas + guion).", price: "+$14.99" },
          { id: "custom_song", title: "Canción original de cierre", desc: "Canción creada a partir de tus metas 2027 + descarga MP3.", price: "+$19.99" },
          { id: "express", title: "Entrega Exprés <30 min", desc: "Prioridad inmediata en cola para recibirla en menos de 30 minutos.", price: "+$9.99" },
        ],
        appTitle: "¿Quieres audios personalizados todo el año?",
        appSub: "Decrétalo está en iPhone y Android en español e inglés.",
        appCta: "Descargar Decrétalo",
        backHome: "Volver al inicio",
      },
      confirmed: {
        eyebrow: "Pedido confirmado",
        titlePending: "Confirmando tu pago…",
        subPending: "Espera unos segundos mientras Stripe confirma tu pedido.",
        titlePaid: "Gracias — tu película está en cola.",
        deliveryStandard: "Tu video se entregará en menos de 2 horas.",
        deliveryAfterPhotos: "Tu entrega en menos de 2 horas comienza en cuanto recibamos tus fotos.",
        deliveryRush: "Tu pedido Exprés está confirmado: tienes prioridad para entrega en menos de 30 minutos.",
        emailNote: "Te enviaremos tu enlace privado de descarga (válido 30 días) en cuanto tu película esté lista.",
        orderRef: "Referencia del pedido",
        upsellTitle: "Extras opcionales post-compra",
        included: "Incluido",
        addBtn: "Añadir",
        backHome: "Volver al inicio",
        offlineNotice: "No pudimos verificar el estado del pedido automáticamente ahora. Revisa tu correo o escríbenos a decretalo26@gmail.com con tu referencia.",
        rushConfirming: "Confirmando tu entrega Exprés con Stripe…",
        uploadNeededTitle: "Último paso: sube tus fotos",
        uploadNeededSub: "También te enviamos este enlace por correo para subir tus selfies y fotos de pareja, amigos o mascota cuando estés lista/o.",
        uploadNeededBtn: "Subir mis fotos ahora",
      },
      categories: [
        { id: "All", label: "Todas" },
        { id: "Travel", label: "Viajes" },
        { id: "Love", label: "Amor" },
        { id: "Home", label: "Hogar" },
        { id: "Success", label: "Éxito" },
        { id: "Wellness", label: "Bienestar" },
        { id: "Joy", label: "Alegría" },
      ],
    },
  };

  /* 6 categories × 24 original scenes = 144 curated tiles */
  var SCENE_PALETTES = {
    Travel: "linear-gradient(155deg,#2a3e78 0%,#141a36 52%,#5c3d72 100%)",
    Love: "linear-gradient(155deg,#66264f 0%,#26112b 58%,#3b1c4a 100%)",
    Home: "linear-gradient(155deg,#5a3e2e 0%,#1f1526 55%,#2d1d42 100%)",
    Success: "linear-gradient(155deg,#6e4f1d 0%,#1f1734 56%,#172a52 100%)",
    Wellness: "linear-gradient(155deg,#1f5156 0%,#11192e 55%,#282351 100%)",
    Joy: "linear-gradient(155deg,#6c3d59 0%,#27153f 56%,#614620 100%)",
  };

  var SCENE_DATA = {
    Travel: [
      ["amalfi", "Amalfi Coast", "Costa Amalfitana"], ["paris", "Paris morning", "Mañana en París"],
      ["tokyo", "Tokyo nights", "Noches en Tokio"], ["bali", "Bali lagoon", "Laguna en Bali"],
      ["alps", "Swiss Alps", "Alpes suizos"], ["nyc", "New York lights", "Luces de Nueva York"],
      ["santorini", "Santorini sunset", "Atardecer en Santorini"], ["rome", "Rome piazza", "Plaza en Roma"],
      ["desert", "Desert skies", "Cielo del desierto"], ["iceland", "Northern glow", "Aurora boreal"],
      ["como", "Lake Como", "Lago de Como"], ["solo", "Solo getaway", "Viaje en solitario"],
      ["clouds", "Window seat", "Asiento de ventana"], ["roadtrip", "Coastal road trip", "Ruta por la costa"],
      ["morocco", "Riad courtyard", "Patio en Marruecos"], ["cappadocia", "Hot air balloons", "Globos aerostáticos"],
      ["vanlife", "Van by the sea", "Furgoneta junto al mar"], ["sakura", "Cherry blossoms", "Cerezos en flor"],
      ["passport", "New stamps", "Nuevos sellos"], ["lisbon", "Lisbon tram", "Tranvía de Lisboa"],
      ["kyoto", "Kyoto lantern lane", "Callejón en Kioto"], ["maldives", "Turquoise deck", "Muelle turquesa"],
      ["castle", "Old-world castle", "Castillo europeo"], ["skyline", "City rooftop", "Mirador urbano"],
    ],
    Love: [
      ["coffee", "Coffee date", "Cita de café"], ["arms", "Safe embrace", "Abrazo tranquilo"],
      ["letters", "Handwritten notes", "Cartas a mano"], ["sunday", "Slow Sunday", "Domingo lento"],
      ["song", "Dancing at home", "Bailando en casa"], ["hands", "Hand in hand", "De la mano"],
      ["family", "Family dinner", "Cena en familia"], ["trip2", "Trip for two", "Viaje de a dos"],
      ["movein", "Keys together", "Llaves juntos"], ["friends", "Chosen family", "Amigos del alma"],
      ["roses", "Fresh roses", "Rosas frescas"], ["movie", "Movie night", "Noche de cine"],
      ["date", "Candlelit dinner", "Cena a la luz"], ["beachlove", "Beach walk", "Paseo en la playa"],
      ["fire", "By the fire", "Junto a la chimenea"], ["bloom", "Spring picnic", "Picnic de primavera"],
      ["wedding", "Celebration toast", "Brindis especial"], ["engaged", "Sparkle moment", "Momento prometido"],
      ["sister", "Sister laughter", "Risas con mi hermana"], ["kitchen", "Cooking together", "Cocinando juntos"],
      ["reunion", "Airport reunion", "Reencuentro en aeropuerto"], ["letters2", "Voice memos", "Mensajes largos"],
      ["kindness", "Giving back", "Compartir con otros"], ["peaceful", "Just us", "Solo nosotros"],
    ],
    Home: [
      ["balcony", "Sunny balcony", "Balcón con sol"], ["keys", "New front door", "Puerta nueva"],
      ["reading", "Reading nook", "Rincón de lectura"], ["kitchen2", "Dream kitchen", "Cocina soñada"],
      ["vinyl", "Vinyl corner", "Rincón de vinilos"], ["closet", "Calm wardrobe", "Clóset ordenado"],
      ["dinner", "Hosted dinners", "Cenas con amigos"], ["spa", "Home spa", "Spa en casa"],
      ["pool", "Morning pool", "Piscina al amanecer"], ["gallery", "Gallery wall", "Pared de arte"],
      ["greenhouse", "Plant sanctuary", "Santuario de plantas"], ["villa", "Country villa", "Casa de campo"],
      ["fireside", "Warm living room", "Sala acogedora"], ["garden", "Indoor garden", "Jardín interior"],
      ["oceanview", "Ocean window", "Ventana al mar"], ["linen", "Fresh linen bed", "Sábanas limpias"],
      ["theater", "Cozy projector", "Proyector en casa"], ["herbs", "Herb garden", "Huerto en casa"],
      ["rooftop", "Private terrace", "Terraza privada"], ["studiohome", "Creative desk", "Escritorio creativo"],
      ["patio", "String lights", "Luces en el patio"], ["minimal", "Clutter-free room", "Espacio despejado"],
      ["petcorner", "Pet by the sofa", "Mascota en el sofá"], ["archway", "Warm sunlit hall", "Pasillo luminoso"],
    ],
    Success: [
      ["bizclass", "Business class", "Vuelo en ejecutiva"], ["dreamjob", "Dream role", "Trabajo ideal"],
      ["promotion", "Promotion", "Ascenso"], ["stage", "On the stage", "En el escenario"], ["bigcity", "Corner view", "Vista de ciudad"],
      ["signed", "Contract signed", "Contrato firmado"], ["spotlight", "In the spotlight", "En primer plano"],
      ["soldout", "Sold-out launch", "Lanzamiento agotado"], ["artstudio", "My own studio", "Mi propio estudio"],
      ["beachoffice", "Beach workspace", "Oficina frente al mar"], ["dreamcar", "New car keys", "Auto nuevo"],
      ["book", "First book", "Mi primer libro"], ["savings", "Calm bank balance", "Tranquilidad financiera"],
      ["shop", "Open sign on", "Mi tienda abierta"], ["freedom", "Time freedom", "Libertad de tiempo"],
      ["lens", "Behind the camera", "Detrás de cámara"], ["remote", "Work anywhere", "Trabajar desde donde sea"],
      ["leader", "Leading my team", "Liderando mi equipo"], ["win", "Milestone toast", "Celebrando un logro"],
      ["grad", "Graduation toss", "Graduación"], ["podcast", "On the mic", "Frente al micrófono"],
      ["degree", "New credential", "Nuevo título"], ["brand", "Packing orders", "Enviando pedidos"],
      ["award", "Big recognition", "Gran reconocimiento"], ["focus", "Deep work flow", "Enfoque total"],
    ],
    Wellness: [
      ["boxing", "Boxing class", "Clase de box"], ["run", "Morning run", "Correr al alba"],
      ["matcha", "Slow matcha", "Matcha con calma"], ["tennis", "Tennis court", "Cancha de tenis"],
      ["journal", "Morning pages", "Páginas de mañana"], ["market", "Farmers market", "Mercado local"],
      ["laps", "Morning swim", "Nadar temprano"], ["strength", "Feeling strong", "Más fuerza"],
      ["summit", "Mountain summit", "Cima de montaña"], ["skin", "Glowing skin", "Piel luminosa"],
      ["selfcare", "Sunday reset", "Reinicio de domingo"], ["nourish", "Colorful plate", "Comida real"],
      ["hydrate", "Clear energy", "Energía limpia"], ["unplug", "Offline hour", "Hora sin pantalla"],
      ["fresh", "Open windows", "Ventanas abiertas"], ["innerpeace", "Quiet breath", "Respiración serena"],
      ["surf", "Ocean surf", "Surf al amanecer"], ["sleep", "Deep restful sleep", "Sueño profundo"],
      ["stretch", "Evening stretch", "Estiramiento nocturno"], ["finish", "Finish line", "Línea de meta"],
      ["yoga", "Sunset yoga", "Yoga al atardecer"], ["walk", "Golden-hour walk", "Caminata dorada"],
      ["tea", "Herbal night tea", "Té nocturno"], ["posture", "Calm confidence", "Postura serena"],
    ],
    Joy: [
      ["flowers", "Fresh bouquet", "Ramo de flores"], ["carefree", "Ocean breeze", "Brisa del mar"],
      ["sunset", "Beach sunset", "Atardecer en la playa"], ["birthday", "Birthday wish", "Deseo de cumpleaños"],
      ["booth", "Photo booth", "Cabina de fotos"], ["swim", "Sunset swim", "Baño al atardecer"],
      ["tulips", "Tulip field", "Campo de tulipanes"], ["golden", "Countryside sunset", "Atardecer rural"],
      ["ferris", "Ferris wheel", "Rueda de la fortuna"],
      ["filmcam", "Shot on film", "En película"], ["little", "Slow morning coffee", "Café tranquilo"],
      ["skate", "Roller skating", "Patinar al sol"], ["concert", "Live music", "Música en vivo"],
      ["picnic2", "Park picnic", "Picnic en el parque"],
      ["pottery", "Pottery wheel", "Cerámica artesanal"], ["outdoor", "Outdoor movie", "Cine al aire libre"],
      ["aurora", "Milky Way", "Vía Láctea"], ["dance", "Spinning vinyl", "Vinilos en casa"],
      ["bakery", "Warm croissant", "Pan recién horneado"], ["icecream", "Summer gelato", "Helado de verano"],
      ["sunsetdrive", "Coastal drive", "Ruta por la costa"], ["spark", "Sparkler night", "Noche de bengalas"],
    ],
  };

  function buildCatalog() {
    var list = [];
    Object.keys(SCENE_DATA).forEach(function (cat) {
      SCENE_DATA[cat].forEach(function (item) {
        var id = cat.toLowerCase() + "_" + item[0];
        var effCat = (id === "success_bigcity" || id === "joy_dance") ? "Home" : cat;
        list.push({
          id: id,
          category: effCat,
          en: item[1],
          es: item[2],
          bg: SCENE_PALETTES[effCat],
          img: "../../assets/scenes/" + id + ".webp",
        });
      });
    });
    return list;
  }

  var SCENES = buildCatalog();
  var SCENE_MAP = {};
  SCENES.forEach(function (s) { SCENE_MAP[s.id] = s; });

  var FEATURED_SCENES = [
    "travel_amalfi",
    "travel_paris",
    "success_bizclass",
    "joy_flowers",
    "success_dreamjob",
    "home_balcony",
  ].filter(function (id) { return !!SCENE_MAP[id]; });

  function buildInterleavedScenes() {
    var cats = Object.keys(SCENE_DATA);
    var buckets = cats.map(function (cat) {
      return SCENES.filter(function (s) { return s.category === cat; });
    });
    var seen = {};
    var out = [];
    // Pin curated hero scenes near the top of the catalog without pre-selecting them
    FEATURED_SCENES.forEach(function (id) {
      if (SCENE_MAP[id] && !seen[id]) {
        seen[id] = true;
        out.push(SCENE_MAP[id]);
      }
    });
    var maxLen = 0;
    buckets.forEach(function (b) { if (b.length > maxLen) maxLen = b.length; });
    for (var i = 0; i < maxLen; i++) {
      for (var c = 0; c < buckets.length; c++) {
        var sc = buckets[c][i];
        if (sc && !seen[sc.id]) {
          seen[sc.id] = true;
          out.push(sc);
        }
      }
    }
    return out;
  }

  var INTERLEAVED_SCENES = buildInterleavedScenes();

  function defaultDraft() {
    return {
      step: "landing",
      q1: "",
      era: "Adventure",
      chapter: "",
      pride: "",
      setting: "",
      becoming: [],
      affirmationId: "",
      affirmation: "",
      boardRoute: "build",
      selectedScenes: [],
      customWishes: [],
      collageLayout: "scrapbook",
      sceneOrder: [],
      heroMomentId: "",
      heroMomentText: "",
      extractedScenes: [],
      boardMoodAesthetic: "",
      boardQuotes: [],
      style: "sun-bleached-16mm",
      secondStyle: "golden-haze-35mm",
      planTier: "director",
      futureLetterText: "",
      ending: "sea",
      audioMode: "music",
      posterTitle: "",
      email: "",
      marketingOptIn: false,
      consent18: false,
      discountCode: "",
      guests: [],
      selfieDeferred: false,
      updatedAt: 0,
      avatarTraits: {
        gender: "woman",
        skinTone: "light",
        hairColor: "dark_brown",
        hairLength: "long",
        glasses: false,
        facialHair: false,
      },
    };
  }

  var MAX_HERO_MOMENT_LEN = 64;
  var VALID_STEPS = {
    landing: 1, q1: 1, q2: 1, q3: 1, q4: 1, q5: 1, q6: 1, q7: 1, q8: 1, q9: 1,
    builder: 1, collage: 1, board_preview: 1, moment: 1, people: 1, preview: 1,
    style: 1, voice: 1, film_preview: 1, poster: 1, email: 1,
    checkout: 1, upsells: 1, confirmed: 1, upload_photos: 1,
  };
  var NEW_YEAR_BONUS_END_MS = Date.parse("2027-01-08T07:59:59Z");
  function isNewYearBonusActive(planId) {
    return (planId === "director" || planId === "collector") && Date.now() <= NEW_YEAR_BONUS_END_MS;
  }

  var VALID_STYLES = {
    "sun-bleached-16mm": 1, "golden-haze-35mm": 1, "soft-super-8": 1,
    "midnight-velvet": 1, "editorial-daylight": 1, "kodachrome-vintage": 1,
  };
  var VALID_ENDINGS = { sea: 1, rooftop: 1, smile: 1, home: 1 };
  var VALID_AUDIO_MODES = { subliminal: 1, audible: 1, music: 1 };
  var VALID_PLANS = { standard: 1, director: 1, collector: 1 };

  function loadDraft() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultDraft();
      var parsed = JSON.parse(raw);
      var merged = Object.assign(defaultDraft(), parsed || {});
      if (merged.step === "ending") merged.step = "voice";
      if (merged.step === "preview") merged.step = "film_preview";
      if (!VALID_STEPS[merged.step]) merged.step = "landing";
      if (merged.boardRoute !== "upload" && merged.boardRoute !== "build") merged.boardRoute = "build";
      if (!VALID_STYLES[merged.style]) merged.style = "sun-bleached-16mm";
      if (!VALID_STYLES[merged.secondStyle]) merged.secondStyle = "golden-haze-35mm";
      if (!VALID_ENDINGS[merged.ending]) merged.ending = "sea";
      if (!VALID_AUDIO_MODES[merged.audioMode]) merged.audioMode = "music";
      if (!VALID_PLANS[merged.planTier]) merged.planTier = "director";
      if (!Array.isArray(merged.guests)) merged.guests = [];
      if (!Array.isArray(merged.becoming)) merged.becoming = [];
      if (!Array.isArray(merged.customWishes)) merged.customWishes = [];
      var wishIds = {};
      merged.customWishes.forEach(function (w) { if (w && w.id) wishIds[w.id] = true; });
      if (Array.isArray(merged.selectedScenes)) {
        var seenSel = {};
        merged.selectedScenes = merged.selectedScenes.filter(function (id) {
          if ((!SCENE_MAP[id] && !wishIds[id]) || seenSel[id]) return false;
          seenSel[id] = true;
          return true;
        });
      } else {
        merged.selectedScenes = [];
      }
      if (Array.isArray(merged.sceneOrder)) {
        var seenOrd = {};
        merged.sceneOrder = merged.sceneOrder.filter(function (id) {
          if ((!SCENE_MAP[id] && !wishIds[id]) || seenOrd[id]) return false;
          seenOrd[id] = true;
          return true;
        });
      } else {
        merged.sceneOrder = merged.selectedScenes.slice();
      }
      if (merged.heroMomentId && !SCENE_MAP[merged.heroMomentId] && !wishIds[merged.heroMomentId]) {
        merged.heroMomentId = "";
      }
      if (typeof merged.heroMomentText !== "string") merged.heroMomentText = "";
      else merged.heroMomentText = merged.heroMomentText.trim().slice(0, MAX_HERO_MOMENT_LEN);
      if (!Array.isArray(merged.extractedScenes)) merged.extractedScenes = [];
      else {
        merged.extractedScenes = merged.extractedScenes
          .map(function (s) { return String(s || "").trim().slice(0, MAX_HERO_MOMENT_LEN); })
          .filter(Boolean)
          .slice(0, 20);
      }
      if (merged.boardRoute === "upload" && merged.extractedScenes.length > 0 && !merged.heroMomentText && !merged.heroMomentId) {
        merged.heroMomentText = merged.extractedScenes[0].slice(0, MAX_HERO_MOMENT_LEN);
      }
      if (!Array.isArray(merged.boardQuotes)) merged.boardQuotes = [];
      if (typeof merged.boardMoodAesthetic !== "string") merged.boardMoodAesthetic = "";
      merged.selfieDeferred = merged.selfieDeferred === true;
      if (typeof merged.updatedAt !== "number" || !isFinite(merged.updatedAt) || merged.updatedAt < 0) merged.updatedAt = 0;
      var defTraits = defaultDraft().avatarTraits;
      if (!merged.avatarTraits || typeof merged.avatarTraits !== "object") {
        merged.avatarTraits = defTraits;
      } else {
        merged.avatarTraits = {
          gender: (merged.avatarTraits.gender === "man" || merged.avatarTraits.gender === "androgynous") ? merged.avatarTraits.gender : "woman",
          skinTone: ["fair", "light", "medium", "olive", "brown", "deep"].indexOf(merged.avatarTraits.skinTone) !== -1 ? merged.avatarTraits.skinTone : defTraits.skinTone,
          hairColor: ["black", "dark_brown", "light_brown", "blonde", "red", "silver", "bald"].indexOf(merged.avatarTraits.hairColor) !== -1 ? merged.avatarTraits.hairColor : defTraits.hairColor,
          hairLength: ["short", "medium", "long"].indexOf(merged.avatarTraits.hairLength) !== -1 ? merged.avatarTraits.hairLength : defTraits.hairLength,
          glasses: merged.avatarTraits.glasses === true,
          facialHair: merged.avatarTraits.facialHair === true,
        };
      }
      return merged;
    } catch (_e) {
      return defaultDraft();
    }
  }

  function saveDraft(d) {
    if (d && d.step === "upload_photos") return;
    try {
      var payload = Object.assign({}, d, { updatedAt: Date.now() });
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch (_e) {
      /* ignore storage quota */
    }
  }

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function fmt(tpl, vars) {
    return String(tpl).replace(/\{(\w+)\}/g, function (_, k) {
      return vars[k] != null ? String(vars[k]) : "";
    });
  }

  var Q2_IMAGES = {
    Adventure: "../../assets/scenes/travel_amalfi.webp",
    Love: "../../assets/scenes/love_arms.webp",
    Career: "../../assets/scenes/success_bigcity.webp",
    Home: "../../assets/scenes/home_balcony.webp",
    Wellness: "../../assets/scenes/wellness_matcha.webp",
    Freedom: "../../assets/scenes/travel_roadtrip.webp",
  };

  var Q4_IMAGES = {
    home: "../../assets/scenes/home_keys.webp",
    trip: "../../assets/scenes/travel_cappadocia.webp",
    love: "../../assets/scenes/love_date.webp",
    job: "../../assets/scenes/success_bigcity.webp",
    savings: "../../assets/scenes/success_savings.webp",
    health: "../../assets/scenes/wellness_run.webp",
  };

  var Q5_IMAGES = {
    Paris: "../../assets/scenes/travel_paris.webp",
    Bali: "../../assets/scenes/travel_bali.webp",
    "New York": "../../assets/scenes/travel_nyc.webp",
    "Italian coast": "../../assets/scenes/travel_como.webp",
    "The Alps": "../../assets/scenes/travel_alps.webp",
    "Right here": "../../assets/scenes/home_fireside.webp",
    "Somewhere new": "../../assets/scenes/travel_desert.webp",
  };

  var Q7_IMAGES = {
    dream: "../../assets/scenes/joy_aurora.webp",
    timing: "../../assets/scenes/joy_golden.webp",
    space: "../../assets/scenes/home_archway.webp",
    choose: "../../assets/scenes/love_peaceful.webp",
  };

  var ENDING_IMAGES = {
    sea: "../../assets/scenes/joy_sunset.webp",
    rooftop: "../../assets/scenes/success_win.webp",
    smile: "../../assets/scenes/ending_smile.webp",
    home: "../../assets/scenes/home_linen.webp",
  };

  var ES_BECOMING_PHRASES = {
    Confident: "con confianza",
    Free: "en libertad",
    Loved: "con amor",
    Creative: "con creatividad",
    Fearless: "con valentía",
    "At peace": "en paz",
    Wealthy: "en abundancia",
    Radiant: "con luz propia",
    Playful: "con alegría",
    Strong: "con fuerza",
    Adventurous: "con espíritu aventurero",
    Fulfilled: "en plenitud",
  };

  function joinNatural(items, langCode) {
    if (!items.length) return "";
    if (items.length === 1) return items[0];
    if (langCode === "es") {
      if (items.length === 2) return items[0] + " y " + items[1];
      return items.slice(0, -1).join(", ") + " y " + items[items.length - 1];
    }
    if (items.length === 2) return items[0] + " and " + items[1];
    return items.slice(0, -1).join(", ") + ", and " + items[items.length - 1];
  }

  function resolveAffirmationId(d) {
    if (d.affirmationId) return d.affirmationId;
    var raw = (d.affirmation || "").trim();
    if (!raw) return "";
    var langs = ["en", "es"];
    for (var li = 0; li < langs.length; li++) {
      var match = COPY[langs[li]].q7.options.find(function (o) {
        return o.id === raw || o.label === raw;
      });
      if (match) return match.id;
    }
    return "";
  }

  function getAffirmationText(d, langCode) {
    var langCopy = COPY[langCode];
    var aid = resolveAffirmationId(d);
    if (aid) {
      var opt = langCopy.q7.options.find(function (o) { return o.id === aid; });
      if (opt) return opt.label;
    }
    return d.affirmation || langCopy.q7.options[0].label;
  }

  function getLocalizedPosterTitle(d, langCode) {
    var cur = (d.posterTitle || "").trim();
    var targetTitles = COPY[langCode].poster.titles;
    if (!cur) return targetTitles[0];
    if (targetTitles.indexOf(cur) !== -1) return cur;
    var otherLang = langCode === "es" ? "en" : "es";
    var otherIdx = COPY[otherLang].poster.titles.indexOf(cur);
    if (otherIdx !== -1 && targetTitles[otherIdx]) return targetTitles[otherIdx];
    return cur;
  }

  function buildScript(draft, lang) {
    var langCopy = COPY[lang];
    var base = getAffirmationText(draft, lang);
    var settingOpt = langCopy.q5.options.find(function (o) { return o.id === draft.setting; });
    var setting = settingOpt ? settingOpt.label : (draft.setting || (lang === "es" ? "el lugar que amo" : "where I feel most alive"));
    if (draft.setting === "Somewhere new") {
      setting = lang === "es" ? "un lugar nuevo" : "somewhere new";
    }
    if (lang === "es") {
      var esPhrases = (draft.becoming || []).slice(0, 3).map(function (id) {
        return ES_BECOMING_PHRASES[id] || String(id).toLowerCase();
      });
      var esStr = esPhrases.length ? joinNatural(esPhrases, "es") : "con confianza, en libertad y en paz";
      return (
        base +
        " En 2027 camino con calma en " +
        setting +
        ", viviendo " +
        esStr +
        ". Suelto lo que ya no encaja y agradezco cada paso que me trajo aquí. Ya está hecho."
      );
    }
    var enWords = (draft.becoming || []).slice(0, 3).map(function (id) {
      var opt = langCopy.q6.options.find(function (o) { return o.id === id; });
      return (opt ? opt.label : id).toLowerCase();
    });
    var enStr = enWords.length ? joinNatural(enWords, "en") : "confident, free, and at peace";
    return (
      base +
      " In 2027 I wake up grounded in " +
      setting +
      ", feeling " +
      enStr +
      ". I release what I outgrew and welcome every small step that brings this vision into focus. It is already unfolding."
    );
  }

  /* Main Controller */
  var root = document.getElementById("vm-app");
  if (!root) return;

  var lang = (document.documentElement.lang || "en").slice(0, 2) === "es" ? "es" : "en";
  var t = COPY[lang];
  var draft = loadDraft();

  var PREVIEW_SESSION_STORAGE_KEY = "vm_preview_session_key_v1";
  var PREVIEW_VIDEO_STORAGE_KEY = "vm_preview_video_v1";
  var PREVIEW_STILLS_STORAGE_KEY = "vm_preview_stills_v1";
  var PREVIEW_STILLS_TTL_MS = 2 * 60 * 60 * 1000;
  function loadOrCreatePreviewSessionKey() {
    try {
      var existing = window.sessionStorage.getItem(PREVIEW_SESSION_STORAGE_KEY);
      if (existing && /^[a-zA-Z0-9_-]{12,64}$/.test(existing)) return existing;
    } catch (_) {}
    var created = (window.crypto && typeof window.crypto.randomUUID === "function")
      ? ("vm_" + window.crypto.randomUUID().replace(/-/g, ""))
      : ("vm_" + Math.random().toString(36).slice(2) + Date.now().toString(36));
    try { window.sessionStorage.setItem(PREVIEW_SESSION_STORAGE_KEY, created); } catch (_) {}
    return created;
  }
  function loadSavedPreviewVideo() {
    try {
      var raw = window.sessionStorage.getItem(PREVIEW_VIDEO_STORAGE_KEY);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      if (parsed && typeof parsed.taskId === "string" && parsed.taskId.length > 10) return parsed;
    } catch (_) {}
    return null;
  }
  function savePreviewVideoMeta(meta) {
    try {
      if (meta && meta.taskId) window.sessionStorage.setItem(PREVIEW_VIDEO_STORAGE_KEY, JSON.stringify(meta));
      else window.sessionStorage.removeItem(PREVIEW_VIDEO_STORAGE_KEY);
    } catch (_) {}
  }
  function loadSavedPreviewStills() {
    try {
      var raw = window.sessionStorage.getItem(PREVIEW_STILLS_STORAGE_KEY);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      if (!parsed || parsed.status !== "ok" || !Array.isArray(parsed.frames) || !parsed.frames.length) return null;
      if (parsed.savedAt && Date.now() - parsed.savedAt > PREVIEW_STILLS_TTL_MS) {
        window.sessionStorage.removeItem(PREVIEW_STILLS_STORAGE_KEY);
        return null;
      }
      var safeFrames = parsed.frames.filter(function (f) {
        if (!f || typeof f !== "object") return false;
        var src = (typeof f.url === "string" && f.url) || (typeof f.dataUrl === "string" && f.dataUrl) || "";
        return /^https:\/\//i.test(src);
      });
      if (!safeFrames.length) return null;
      return {
        status: "ok",
        key: String(parsed.key || ""),
        frames: safeFrames,
        model: String(parsed.model || ""),
        usedStyle: String(parsed.usedStyle || ""),
        usedEnding: String(parsed.usedEnding || ""),
        seq: 0,
      };
    } catch (_) {
      return null;
    }
  }
  function savePreviewStills(previewState) {
    try {
      if (!previewState || previewState.status !== "ok" || !Array.isArray(previewState.frames) || !previewState.frames.length) {
        window.sessionStorage.removeItem(PREVIEW_STILLS_STORAGE_KEY);
        return;
      }
      // Persist only lightweight HTTPS frame URLs (never multi-MB base64 data URLs).
      var safeFrames = previewState.frames.map(function (f) {
        if (!f || typeof f !== "object") return null;
        var src = (typeof f.url === "string" && f.url) || (typeof f.dataUrl === "string" && f.dataUrl) || "";
        if (!/^https:\/\//i.test(src)) return null;
        var copy = {};
        Object.keys(f).forEach(function (k) {
          if (k === "dataUrl" && typeof f[k] === "string" && f[k].indexOf("data:") === 0) return;
          copy[k] = f[k];
        });
        return copy;
      }).filter(Boolean);
      if (!safeFrames.length) {
        window.sessionStorage.removeItem(PREVIEW_STILLS_STORAGE_KEY);
        return;
      }
      window.sessionStorage.setItem(PREVIEW_STILLS_STORAGE_KEY, JSON.stringify({
        status: "ok",
        key: String(previewState.key || ""),
        frames: safeFrames,
        model: String(previewState.model || ""),
        usedStyle: String(previewState.usedStyle || ""),
        usedEnding: String(previewState.usedEnding || ""),
        savedAt: Date.now(),
      }));
    } catch (_) {}
  }
  var initialSavedVid = loadSavedPreviewVideo();
  var initialSavedStills = loadSavedPreviewStills();

  /* Non-persistent local file previews (stay strictly on device until checkout) */
  var session = {
    boardFile: null,
    boardPreviewUrl: "",
    boardExtract: { status: "idle", seq: 0, isValidBoard: true, uncertainReads: [], suggestedFilmStock: "", sampleId: "", sampleToken: "", editsSentSig: "" },
    selfies: [], // { name, file, url }
    selfieCheck: { status: "idle", provider: "", model: "", photos: [], warnings: [], seq: 0 },
    previewSessionKey: loadOrCreatePreviewSessionKey(),
    preview: initialSavedStills || { status: "idle", key: "", frames: [], model: "", usedStyle: "", usedEnding: "", seq: 0 },
    previewVideo: {
      status: "idle",
      key: (initialSavedVid && initialSavedVid.key) || "",
      taskId: (initialSavedVid && initialSavedVid.taskId) || "",
      style: (initialSavedVid && initialSavedVid.style) || "",
      blobUrl: "",
      seq: 0,
      startedAt: 0,
    },
    previewVideoTick: null,
    guestPhotos: {}, // idx -> { name, file, url }
    audioFile: null,
    audioUrl: "",
    audioDurationSec: 0,
    recStartMs: 0,
    isRecording: false,
    recSeconds: 0,
    recError: "",
    recErrorKind: "",
    activeRecorderKind: "",
    linkCopied: false,
    linkCopyTimer: null,
    mediaRecorder: null,
    recTimer: null,
    recChunks: [],
    audioCtx: null,
    analyser: null,
    waveRaf: null,
    activeCategory: "All",
    sceneQuery: "",
    wishComposerOpen: false,
    wishDraftText: "",
    wishErrText: "",
    resetModalOpen: false,
    dockPulseKey: "",
    wishToast: null,
    wishToastTimer: null,
    allLimit: 24,
    sceneObserver: null,
    sceneScrollFallback: null,
    showDiscount: false,
    discountMsg: "",
    stillsNotice: "",
    validationErr: "",
    orderId: "",
    sessionId: "",
    upsellReturned: "",
    upsellSessionId: "",
    orderStatus: null, // { paid, rushDelivery, upsellStills, upsellPoster, status }
    orderError: "",
    upsellBusy: "",
    checkoutBusy: false,
    styleTouched: false,
    uploadToken: "",
    uploadCtx: null,
    uploadLoading: false,
    uploadBusy: false,
    uploadDone: false,
    uploadError: "",
    pricing: null,
    audioTouched: false,
    selfiesTouched: false,
    guestPhotosTouched: false,
    boardTouched: false,
    mediaHydrating: false,
    consentHighlight: false,
    prevAudioFile: null,
    prevAudioUrl: "",
    prevAudioDurationSec: 0,
    voiceSaveSeq: 0,
    voiceSaveTimer: null,
    embeddedCheckout: null,
    stripeMountSeq: 0,
    stripeJsPromise: null,
    mediaHydratePromise: null,
  };

  function ensureStripeJs(timeoutMs) {
    if (typeof window !== "undefined" && typeof window.Stripe === "function") {
      return Promise.resolve(window.Stripe);
    }
    if (typeof document === "undefined" || !document.createElement || !document.head || typeof document.head.appendChild !== "function") {
      return Promise.resolve(null);
    }
    if (!session.stripeJsPromise) {
      session.stripeJsPromise = new Promise(function (resolve) {
        var settled = false;
        function finish(val) {
          if (settled) return;
          settled = true;
          resolve(val || null);
        }
        var existing = document.querySelector && document.querySelector('script[src="https://js.stripe.com/v3/"]');
        var el = existing || document.createElement("script");
        el.addEventListener("load", function () {
          finish(typeof window.Stripe === "function" ? window.Stripe : null);
        }, { once: true });
        el.addEventListener("error", function () {
          session.stripeJsPromise = null;
          finish(null);
        }, { once: true });
        if (!existing) {
          el.src = "https://js.stripe.com/v3/";
          el.async = true;
          document.head.appendChild(el);
        } else if (typeof window.Stripe === "function") {
          finish(window.Stripe);
        }
      });
    }
    if (!timeoutMs || timeoutMs <= 0) return session.stripeJsPromise;
    return Promise.race([
      session.stripeJsPromise,
      new Promise(function (resolve) {
        window.setTimeout(function () { resolve(null); }, timeoutMs);
      }),
    ]);
  }

  /* On-device IndexedDB persistence for user media (never sent to any server before checkout; 24h TTL) */
  var MEDIA_IDB_NAME = "decretalo_vision_movie_media_v1";
  var MEDIA_IDB_STORE = "blobs";
  var MEDIA_IDB_TTL_MS = 24 * 60 * 60 * 1000;
  var mediaIdbPromise = null;

  function openMediaIdb() {
    if (mediaIdbPromise) return mediaIdbPromise;
    var idb = null;
    try {
      if (typeof window !== "undefined") idb = window.indexedDB;
    } catch (_e) {
      return Promise.resolve(null);
    }
    if (!idb) {
      return Promise.resolve(null);
    }
    mediaIdbPromise = new Promise(function (resolve) {
      try {
        var req = idb.open(MEDIA_IDB_NAME, 1);
        req.onupgradeneeded = function () {
          var db = req.result;
          if (!db.objectStoreNames.contains(MEDIA_IDB_STORE)) {
            db.createObjectStore(MEDIA_IDB_STORE);
          }
        };
        req.onsuccess = function () { resolve(req.result); };
        req.onerror = function () { resolve(null); };
        req.onblocked = function () { resolve(null); };
      } catch (_e) {
        resolve(null);
      }
    });
    return mediaIdbPromise;
  }

  function idbPutMedia(key, value) {
    return openMediaIdb().then(function (db) {
      if (!db) return;
      return new Promise(function (resolve) {
        try {
          var tx = db.transaction(MEDIA_IDB_STORE, "readwrite");
          tx.objectStore(MEDIA_IDB_STORE).put(value, key);
          tx.oncomplete = function () { resolve(); };
          tx.onerror = function () { resolve(); };
          tx.onabort = function () { resolve(); };
        } catch (_e) {
          resolve();
        }
      });
    });
  }

  function idbGetMedia(key) {
    return openMediaIdb().then(function (db) {
      if (!db) return null;
      return new Promise(function (resolve) {
        try {
          var tx = db.transaction(MEDIA_IDB_STORE, "readonly");
          var req = tx.objectStore(MEDIA_IDB_STORE).get(key);
          req.onsuccess = function () { resolve(req.result || null); };
          req.onerror = function () { resolve(null); };
        } catch (_e) {
          resolve(null);
        }
      });
    });
  }

  function idbDeleteMedia(key) {
    return openMediaIdb().then(function (db) {
      if (!db) return;
      return new Promise(function (resolve) {
        try {
          var tx = db.transaction(MEDIA_IDB_STORE, "readwrite");
          tx.objectStore(MEDIA_IDB_STORE).delete(key);
          tx.oncomplete = function () { resolve(); };
          tx.onerror = function () { resolve(); };
          tx.onabort = function () { resolve(); };
        } catch (_e) {
          resolve();
        }
      });
    });
  }

  function idbClearAllMedia() {
    return openMediaIdb().then(function (db) {
      if (!db) return;
      return new Promise(function (resolve) {
        try {
          var tx = db.transaction(MEDIA_IDB_STORE, "readwrite");
          tx.objectStore(MEDIA_IDB_STORE).clear();
          tx.oncomplete = function () { resolve(); };
          tx.onerror = function () { resolve(); };
          tx.onabort = function () { resolve(); };
        } catch (_e) {
          resolve();
        }
      });
    });
  }

  function restoreStoredFile(entry, fallbackName, fallbackType) {
    if (!entry || !entry.blob) return null;
    var name = entry.name || fallbackName;
    var type = entry.type || entry.blob.type || fallbackType;
    try {
      return new File([entry.blob], name, {
        type: type,
        lastModified: entry.lastModified || Date.now(),
      });
    } catch (_e) {
      try {
        var b = entry.blob;
        if (!b.name) b.name = name;
        return b;
      } catch (_e2) {
        return null;
      }
    }
  }

  function destroyEmbeddedCheckout() {
    session.stripeMountSeq = (session.stripeMountSeq || 0) + 1;
    var co = session.embeddedCheckout;
    session.embeddedCheckout = null;
    if (co && typeof co.destroy === "function") {
      try { co.destroy(); } catch (_e) { /* ignore */ }
    }
  }

  function clearPendingVoiceSave() {
    session.voiceSaveSeq = (session.voiceSaveSeq || 0) + 1;
    if (session.voiceSaveTimer) {
      clearTimeout(session.voiceSaveTimer);
      session.voiceSaveTimer = null;
    }
  }

  function savePreviewVoiceToS3(file, attempt, capturedKey, capturedSeq) {
    var tryNum = typeof attempt === "number" ? attempt : 0;
    try {
      var targetKey = capturedKey || session.previewSessionKey;
      var saveSeq = tryNum === 0 ? (clearPendingVoiceSave(), session.voiceSaveSeq) : capturedSeq;
      if (!API_BASE || !file || !targetKey || typeof fetch !== "function") return;
      if (!file.size || file.size > 15000000) return;
      if (saveSeq !== session.voiceSaveSeq || targetKey !== session.previewSessionKey) return;
      var ext = inferExt(file, "webm");
      var ct = String(file.type || "").split(";")[0].trim().toLowerCase() || (ext === "mp3" ? "audio/mpeg" : (ext === "m4a" ? "audio/mp4" : "audio/" + ext));
      if (ct === "audio/mp3") ct = "audio/mpeg";
      var qs = "sessionKey=" + encodeURIComponent(targetKey) +
        "&ext=" + encodeURIComponent(ext) +
        "&contentType=" + encodeURIComponent(ct);
      var handleFail = function (status, err) {
        if (saveSeq !== session.voiceSaveSeq || targetKey !== session.previewSessionKey) return;
        if (tryNum < 1 && (!status || status >= 500 || status === 429)) {
          session.voiceSaveTimer = setTimeout(function () {
            session.voiceSaveTimer = null;
            if (saveSeq !== session.voiceSaveSeq || targetKey !== session.previewSessionKey) return;
            savePreviewVoiceToS3(file, tryNum + 1, targetKey, saveSeq);
          }, 1500);
          return;
        }
        trackPostHog("vm_voice_save_error", {
          attempt: tryNum,
          status: status || 0,
          error_name: (err && err.name) ? String(err.name) : "",
          size_bytes: file.size,
          ext: ext,
          lang: lang,
        });
      };
      fetch(API_BASE + "/api/vision-movie/voice/save?" + qs, {
        method: "POST",
        headers: { "Content-Type": ct },
        body: file,
      }).then(function (res) {
        if (!res || !res.ok) handleFail(res ? res.status : 0, { name: "HttpStatusError" });
      }).catch(function (err) {
        handleFail(0, err);
      });
    } catch (err) {
      trackPostHog("vm_voice_save_error", {
        attempt: tryNum,
        status: 0,
        error_name: (err && err.name) ? String(err.name) : "",
        lang: lang,
      });
    }
  }

  function idbSaveAudio(file, durationSec) {
    if (!file) return idbDeleteMedia("audio");
    return idbPutMedia("audio", {
      blob: file,
      name: file.name || "affirmation.webm",
      type: file.type || "audio/webm",
      lastModified: file.lastModified || Date.now(),
      durationSec: isFinite(durationSec) && durationSec > 0 ? durationSec : 0,
      savedAt: Date.now(),
    });
  }

  function idbSaveSelfies(list) {
    var arr = Array.isArray(list) ? list.slice(0, 3) : [];
    if (!arr.length) return idbDeleteMedia("selfies");
    var items = arr
      .filter(function (s) { return s && s.file; })
      .map(function (s, idx) {
        return {
          blob: s.file,
          name: s.name || s.file.name || ("selfie-" + (idx + 1) + ".jpg"),
          type: s.file.type || "image/jpeg",
          lastModified: s.file.lastModified || Date.now(),
        };
      });
    if (!items.length) return idbDeleteMedia("selfies");
    return idbPutMedia("selfies", { items: items, savedAt: Date.now() });
  }

  function idbSaveGuestPhotos(map) {
    var src = map && typeof map === "object" ? map : {};
    var items = {};
    var count = 0;
    Object.keys(src).forEach(function (k) {
      var idx = parseInt(k, 10);
      var entry = src[k];
      if (!isFinite(idx) || idx < 0 || idx > 3 || !entry || !entry.file) return;
      items[String(idx)] = {
        blob: entry.file,
        name: entry.name || entry.file.name || ("guest-" + (idx + 1) + ".jpg"),
        type: entry.file.type || "image/jpeg",
        lastModified: entry.file.lastModified || Date.now(),
      };
      count += 1;
    });
    if (!count) return idbDeleteMedia("guests");
    return idbPutMedia("guests", { items: items, savedAt: Date.now() });
  }

  function idbSaveBoard(file) {
    if (!file) return idbDeleteMedia("board");
    return idbPutMedia("board", {
      blob: file,
      name: file.name || "vision-board.jpg",
      type: file.type || "image/jpeg",
      lastModified: file.lastModified || Date.now(),
      savedAt: Date.now(),
    });
  }

  function hydrateLocalMedia() {
    if (session.mediaHydratePromise) return session.mediaHydratePromise;
    var now = Date.now();
    session.mediaHydrating = true;
    session.mediaHydratePromise = Promise.all([
      idbGetMedia("audio"),
      idbGetMedia("selfies"),
      idbGetMedia("guests"),
      idbGetMedia("board"),
    ]).then(function (results) {
      session.mediaHydrating = false;
      var changed = false;
      var audioRec = results[0];
      if (audioRec && audioRec.savedAt && (now - audioRec.savedAt) > MEDIA_IDB_TTL_MS) {
        idbDeleteMedia("audio");
      } else if (audioRec && audioRec.blob && !session.audioTouched && !session.audioFile) {
        var restoredAudio = restoreStoredFile(audioRec, "affirmation.webm", "audio/webm");
        if (restoredAudio) {
          session.audioFile = restoredAudio;
          session.audioUrl = setPreviewUrl(restoredAudio);
          session.audioDurationSec = isFinite(audioRec.durationSec) && audioRec.durationSec > 0 ? audioRec.durationSec : 0;
          changed = true;
        }
      }
      var selfieRec = results[1];
      if (selfieRec && selfieRec.savedAt && (now - selfieRec.savedAt) > MEDIA_IDB_TTL_MS) {
        idbDeleteMedia("selfies");
      } else if (
        selfieRec &&
        Array.isArray(selfieRec.items) &&
        selfieRec.items.length &&
        !session.selfiesTouched &&
        session.selfies.length === 0
      ) {
        var restoredSelfies = [];
        selfieRec.items.slice(0, 3).forEach(function (item, idx) {
          var rf = restoreStoredFile(item, "selfie-" + (idx + 1) + ".jpg", "image/jpeg");
          if (rf) {
            restoredSelfies.push({ name: item.name || rf.name, file: rf, url: setPreviewUrl(rf) });
          }
        });
        if (restoredSelfies.length) {
          session.selfies = restoredSelfies;
          changed = true;
        }
      }
      var guestRec = results[2];
      if (guestRec && guestRec.savedAt && (now - guestRec.savedAt) > MEDIA_IDB_TTL_MS) {
        idbDeleteMedia("guests");
      } else if (
        guestRec &&
        guestRec.items &&
        typeof guestRec.items === "object" &&
        !session.guestPhotosTouched &&
        Array.isArray(draft.guests) &&
        draft.guests.length
      ) {
        Object.keys(guestRec.items).forEach(function (k) {
          var idx = parseInt(k, 10);
          if (!isFinite(idx) || idx < 0 || idx >= draft.guests.length) return;
          if (session.guestPhotos[idx] && session.guestPhotos[idx].file) return;
          var item = guestRec.items[k];
          var gf = restoreStoredFile(item, "guest-" + (idx + 1) + ".jpg", "image/jpeg");
          if (gf) {
            session.guestPhotos[idx] = { name: item.name || gf.name, file: gf, url: setPreviewUrl(gf) };
            changed = true;
          }
        });
      }
      var boardRec = results[3];
      if (boardRec && boardRec.savedAt && (now - boardRec.savedAt) > MEDIA_IDB_TTL_MS) {
        idbDeleteMedia("board");
      } else if (
        boardRec &&
        boardRec.blob &&
        !session.boardTouched &&
        !session.boardFile &&
        draft.boardRoute === "upload"
      ) {
        var restoredBoard = restoreStoredFile(boardRec, "vision-board.jpg", "image/jpeg");
        if (restoredBoard) {
          session.boardFile = restoredBoard;
          session.boardPreviewUrl = setPreviewUrl(restoredBoard);
          changed = true;
        }
      }
      var onMediaStep = ["board_preview", "moment", "people", "style", "film_preview", "voice", "poster", "email", "checkout"].indexOf(draft.step) !== -1;
      var checkoutEditable = draft.step !== "checkout" || (!session.embeddedCheckout && !document.getElementById("vm-embedded-checkout"));
      if ((changed || draft.step === "checkout") && onMediaStep && checkoutEditable) {
        render();
      }
    }).catch(function () {
      session.mediaHydrating = false;
      if (draft.step === "checkout" && !session.embeddedCheckout && !document.getElementById("vm-embedded-checkout")) {
        render();
      }
    });
    return session.mediaHydratePromise;
  }

  var LANDING_EL = document.getElementById("vm-landing");
  var STEPS = [
    "builder", "collage", "board_preview", "moment", "people", "style",
    "film_preview", "voice", "poster", "email", "checkout", "upsells",
  ];

  function stopAudioMeter() {
    if (session.waveRaf) {
      cancelAnimationFrame(session.waveRaf);
      session.waveRaf = null;
    }
    if (session.audioCtx) {
      try { session.audioCtx.close(); } catch (_e) { /* ignore */ }
      session.audioCtx = null;
    }
    session.analyser = null;
  }

  function stopActiveRecording() {
    stopAudioMeter();
    if (session.recTimer) {
      clearInterval(session.recTimer);
      session.recTimer = null;
    }
    if (session.pcmRecorder) {
      try {
        if (session.pcmRecorder.processor) {
          session.pcmRecorder.processor.onaudioprocess = null;
          session.pcmRecorder.processor.disconnect();
        }
        if (session.pcmRecorder.source) session.pcmRecorder.source.disconnect();
        if (session.pcmRecorder.gain) session.pcmRecorder.gain.disconnect();
        if (session.pcmRecorder.stream) {
          session.pcmRecorder.stream.getTracks().forEach(function (tr) { tr.stop(); });
        }
        if (session.pcmRecorder.ctx) session.pcmRecorder.ctx.close();
      } catch (_e) { /* ignore */ }
      session.pcmRecorder = null;
    }
    if (session.mediaRecorder && session.isRecording) {
      try {
        session.mediaRecorder.onstop = null;
        if (session.mediaRecorder.stream) {
          session.mediaRecorder.stream.getTracks().forEach(function (tr) { tr.stop(); });
        }
        if (session.mediaRecorder.state !== "inactive") session.mediaRecorder.stop();
      } catch (_e) { /* ignore */ }
    }
    session.isRecording = false;
    session.mediaRecorder = null;
    session.recStartMs = 0;
  }

  function stopStepMedia() {
    ["vm-film-voice-audio", "vm-film-preview-video", "vm-playback-audio"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el && typeof el.pause === "function") {
        try { el.pause(); } catch (_e) { /* ignore */ }
      }
    });
  }

  function clearUploadBoardState() {
    var oldUrl = session.boardPreviewUrl;
    session.boardFile = null;
    session.boardPreviewUrl = "";
    session.boardTouched = true;
    if (draft.step !== "upload_photos") idbSaveBoard(null);
    session.boardExtract = {
      status: "idle",
      seq: ((session.boardExtract && session.boardExtract.seq) || 0) + 1,
      isValidBoard: true,
      uncertainReads: [],
      suggestedFilmStock: "",
      sampleId: "",
      sampleToken: "",
      editsSentSig: "",
    };
    session.styleTouched = false;
    draft.boardRoute = "build";
    draft.extractedScenes = [];
    draft.boardMoodAesthetic = "";
    draft.boardQuotes = [];
    draft.heroMomentText = "";
    draft.heroMomentId = "";
    return oldUrl;
  }

  function syncBoardSampleEdits() {
    var be = session.boardExtract;
    if (!API_BASE || !be || !be.sampleId || !be.sampleToken || draft.boardRoute !== "upload") return;
    var themes = Array.isArray(draft.extractedScenes) ? draft.extractedScenes.slice(0, 20) : [];
    var centerpiece = String(draft.heroMomentText || "").trim().slice(0, MAX_HERO_MOMENT_LEN);
    var sig = JSON.stringify({ themes: themes, centerpiece: centerpiece });
    if (be.editsSentSig === sig) return;
    be.editsSentSig = sig;
    try {
      fetch(API_BASE + "/api/vision-movie/board/samples/" + encodeURIComponent(be.sampleId), {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: be.sampleToken, themes: themes, centerpiece: centerpiece }),
      }).catch(function () { /* fail-open telemetry */ });
    } catch (_e) { /* ignore */ }
  }

  function goTo(step) {
    closePreviewLightbox();
    var prevStep = draft.step;
    if ((prevStep === "board_preview" || prevStep === "moment") && (step === "people" || step === "moment")) {
      syncBoardSampleEdits();
    }
    if (draft.step === "voice" && step !== "voice" && session.isRecording) {
      stopActiveRecording();
    }
    if (prevStep !== step) {
      stopStepMedia();
      session.resetModalOpen = false;
      if (prevStep === "builder") {
        detachSceneInfiniteScroll();
        session.wishComposerOpen = false;
        session.wishErrText = "";
        clearWishToast();
      }
    }
    if (draft.step === "checkout" && step !== "checkout") {
      session.checkoutBusy = false;
    }
    if (step === "collage" && draft.boardRoute === "upload") {
      var staleBoardUrl = clearUploadBoardState();
      revokeSoon(staleBoardUrl);
    }
    if (step !== "landing") {
      document.querySelectorAll("#vm-landing video, #vm-landing audio").forEach(function (el) {
        try { el.pause(); } catch (_e) { /* ignore */ }
      });
    }
    if (prevStep === "checkout" && step !== "checkout") {
      destroyEmbeddedCheckout();
    }
    session.validationErr = "";
    session.stillsNotice = "";
    session.consentHighlight = false;
    draft.step = step;
    if (step !== "confirmed") saveDraft(draft);
    if (prevStep !== step) {
      trackPostHog("vm_step_viewed", {
        step: step,
        prev_step: prevStep,
        lang: lang,
        plan_tier: draft.planTier || "",
        board_route: draft.boardRoute || "",
      });
    }
    if (step === "preview") {
      draft.step = "film_preview";
      saveDraft(draft);
      launchDirectFilmPreview();
      render();
      ensurePreviewVideoTick();
      ensureStoryboardReelTick();
      window.scrollTo({ top: 0, behavior: "instant" });
      return;
    }
    if (step === "film_preview") {
      launchDirectFilmPreview();
      render();
      ensurePreviewVideoTick();
      ensureStoryboardReelTick();
      window.scrollTo({ top: 0, behavior: "instant" });
      return;
    }
    render();
    if (step !== "film_preview") {
      if (session.previewVideoTick) {
        clearInterval(session.previewVideoTick);
        session.previewVideoTick = null;
      }
      if (session.sbReel && session.sbReel.tick) {
        clearInterval(session.sbReel.tick);
        session.sbReel.tick = null;
      }
    }
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function autoBuildStarterBoard() {
    if (draft.selectedScenes && draft.selectedScenes.length >= 6) {
      draft.boardRoute = "build";
      if (!draft.sceneOrder || draft.sceneOrder.length !== draft.selectedScenes.length) {
        draft.sceneOrder = draft.selectedScenes.slice();
      }
      return;
    }
    var picks = [];
    function pushId(id) {
      if (id && SCENE_MAP[id] && picks.indexOf(id) === -1 && picks.length < 6) {
        picks.push(id);
      }
    }
    var settingMap = {
      "Paris": "travel_paris",
      "Bali": "travel_bali",
      "New York": "travel_nyc",
      "Italian coast": "travel_amalfi",
      "The Alps": "travel_alps",
      "Right here": "home_fireside",
      "Somewhere new": "travel_santorini",
    };
    var prideMap = {
      home: "home_balcony",
      trip: "travel_como",
      love: "love_coffee",
      job: "success_dreamjob",
      savings: "success_savings",
      health: "wellness_strength",
    };
    var chapterMap = {
      fresh: "wellness_fresh",
      bet: "success_stage",
      love: "love_arms",
      slow: "wellness_matcha",
      people: "love_friends",
      yes: "travel_roadtrip",
    };
    var eraMap = {
      Adventure: ["travel_amalfi", "travel_cappadocia", "joy_sunsetdrive"],
      Love: ["love_date", "love_beachlove", "love_sunday"],
      Career: ["success_bizclass", "success_soldout", "success_bigcity"],
      Home: ["home_kitchen2", "home_reading", "home_garden"],
      Wellness: ["wellness_run", "wellness_yoga", "wellness_nourish"],
      Freedom: ["success_freedom", "travel_maldives", "joy_carefree"],
    };
    var becomingMap = {
      Strong: "wellness_strength",
      Wealthy: "success_savings",
      Loved: "love_hands",
      Creative: "joy_pottery",
      "At peace": "wellness_innerpeace",
      Adventurous: "travel_iceland",
      Radiant: "wellness_skin",
      Playful: "joy_ferris",
      Fearless: "wellness_summit",
      Confident: "success_spotlight",
      Free: "travel_clouds",
      Fulfilled: "joy_flowers",
    };
    pushId(settingMap[draft.setting]);
    pushId(prideMap[draft.pride]);
    pushId(chapterMap[draft.chapter]);
    (eraMap[draft.era] || []).forEach(pushId);
    (draft.becoming || []).forEach(function (b) { pushId(becomingMap[b]); });
    ["travel_paris", "love_coffee", "home_balcony", "wellness_matcha", "success_bizclass", "joy_flowers"].forEach(pushId);
    draft.boardRoute = "build";
    draft.selectedScenes = picks.slice(0, 6);
    draft.sceneOrder = picks.slice(0, 6);
  }

  function prevStep() {
    if (draft.step === "builder" || draft.step === "q1") {
      goTo("landing");
      return;
    }
    if (draft.step === "collage" || draft.step === "board_preview") {
      goTo("builder");
      return;
    }
    if (draft.step === "moment") {
      goTo(draft.boardRoute === "upload" ? (session.boardPreviewUrl ? "board_preview" : "builder") : "collage");
      return;
    }
    if (draft.step === "people" && draft.boardRoute === "upload" && draft.extractedScenes.length > 0) {
      goTo(session.boardPreviewUrl ? "board_preview" : "builder");
      return;
    }
    var idx = STEPS.indexOf(draft.step);
    if (idx <= 0) {
      goTo("landing");
      return;
    }
    var target = STEPS[idx - 1];
    if ((target === "collage" || target === "board_preview") && draft.boardRoute === "upload") {
      target = session.boardPreviewUrl ? "board_preview" : "builder";
    }
    if (target === "board_preview" && draft.boardRoute !== "upload") {
      target = "collage";
    }
    goTo(target);
  }

  function setPreviewUrl(file) {
    return file ? URL.createObjectURL(file) : "";
  }

  function revokeSoon(url) {
    if (!url) return;
    window.setTimeout(function () {
      try { URL.revokeObjectURL(url); } catch (_e) { /* ignore */ }
    }, 150);
  }

  function formatTimer(sec) {
    var s = Math.max(0, Math.floor(sec || 0));
    var m = Math.floor(s / 60);
    var r = s % 60;
    return m + ":" + (r < 10 ? "0" : "") + r;
  }

  function resetAll() {
    stopActiveRecording();
    destroyEmbeddedCheckout();
    clearPendingVoiceSave();
    draft = defaultDraft();
    saveDraft(draft);
    var staleUrls = [session.boardPreviewUrl, session.audioUrl, session.prevAudioUrl];
    session.selfies.forEach(function (s) { if (s.url) staleUrls.push(s.url); });
    Object.keys(session.guestPhotos).forEach(function (k) {
      if (session.guestPhotos[k] && session.guestPhotos[k].url) staleUrls.push(session.guestPhotos[k].url);
    });
    session.boardFile = null;
    session.boardPreviewUrl = "";
    session.boardExtract = { status: "idle", seq: (session.boardExtract.seq || 0) + 1, isValidBoard: true, uncertainReads: [], suggestedFilmStock: "" };
    session.selfies = [];
    session.selfieCheck = { status: "idle", provider: "", model: "", photos: [], warnings: [], seq: (session.selfieCheck.seq || 0) + 1 };
    session.preview = { status: "idle", key: "", frames: [], model: "", seq: (session.preview.seq || 0) + 1 };
    savePreviewStills(null);
    if (session.previewVideoTick) { clearInterval(session.previewVideoTick); session.previewVideoTick = null; }
    // Keep session.previewSessionKey and any generated previewVideo intact so Reset cannot bypass the 1-video-per-session cap.
    session.guestPhotos = {};
    session.audioFile = null;
    session.audioUrl = "";
    session.audioDurationSec = 0;
    session.prevAudioFile = null;
    session.prevAudioUrl = "";
    session.prevAudioDurationSec = 0;
    session.consentHighlight = false;
    session.recStartMs = 0;
    session.activeCategory = "All";
    session.sceneQuery = "";
    session.wishComposerOpen = false;
    session.wishDraftText = "";
    session.wishErrText = "";
    session.resetModalOpen = false;
    session.dockPulseKey = "";
    clearWishToast();
    detachSceneInfiniteScroll();
    session.allLimit = 24;
    session.recSeconds = 0;
    session.recError = "";
    session.recErrorKind = "";
    session.activeRecorderKind = "";
    session.linkCopied = false;
    if (session.linkCopyTimer) {
      clearTimeout(session.linkCopyTimer);
      session.linkCopyTimer = null;
    }
    session.showDiscount = false;
    session.discountMsg = "";
    session.checkoutBusy = false;
    session.styleTouched = false;
    session.upsellBusy = "";
    session.validationErr = "";
    session.orderId = "";
    session.sessionId = "";
    session.orderStatus = null;
    session.orderError = "";
    session.upsellReturned = "";
    session.upsellSessionId = "";
    session.uploadToken = "";
    session.uploadCtx = null;
    session.uploadLoading = false;
    session.uploadBusy = false;
    session.uploadDone = false;
    session.uploadError = "";
    session.audioTouched = true;
    session.selfiesTouched = true;
    session.guestPhotosTouched = true;
    session.boardTouched = true;
    session.mediaHydrating = false;
    idbClearAllMedia();
    if (window.history && window.history.replaceState && window.location.search) {
      window.history.replaceState({}, "", window.location.pathname);
    }
    render();
    staleUrls.forEach(revokeSoon);
  }

  function foldText(str) {
    var s = String(str || "").toLowerCase();
    try {
      return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    } catch (_e) {
      return s;
    }
  }

  function getCustomWishScenes() {
    var list = Array.isArray(draft.customWishes) ? draft.customWishes : [];
    return list
      .filter(function (w) { return w && w.id && w.text; })
      .map(function (w) {
        return {
          id: w.id,
          category: "Custom",
          en: w.text,
          es: w.text,
          bg: "#f2e7dc",
          isCustom: true,
          text: w.text,
        };
      });
  }

  function resolveSceneById(id) {
    if (!id) return null;
    if (SCENE_MAP[id]) return SCENE_MAP[id];
    var list = Array.isArray(draft.customWishes) ? draft.customWishes : [];
    for (var i = 0; i < list.length; i++) {
      if (list[i] && list[i].id === id) {
        return {
          id: list[i].id,
          category: "Custom",
          en: list[i].text,
          es: list[i].text,
          bg: "#f2e7dc",
          isCustom: true,
          text: list[i].text,
        };
      }
    }
    return null;
  }

  var MAX_WISH_LEN = 32;

  function clipText(str, maxLen) {
    var s = String(str || "");
    if (typeof Array.from === "function") {
      try { return Array.from(s).slice(0, maxLen).join(""); } catch (_e) { /* ignore */ }
    }
    return s.slice(0, maxLen);
  }

  function clearWishToast() {
    if (session.wishToastTimer) {
      clearTimeout(session.wishToastTimer);
      session.wishToastTimer = null;
    }
    session.wishToast = null;
    var toastEl = document.getElementById("vm-wish-toast");
    if (toastEl) {
      toastEl.hidden = true;
      toastEl.innerHTML = "";
    }
  }

  function renderWishToastInner() {
    if (!session.wishToast) return "";
    return (
      '<span class="vm-wish-toast__text">' + esc(session.wishToast.text) + "</span>" +
      (session.wishToast.undoId
        ? '<button type="button" class="vm-wish-toast__undo" data-action="undo-wish">' + esc(t.builder.undo) + "</button>"
        : "")
    );
  }

  function showWishToast(text, undoId, undoRemoveDef) {
    if (session.wishToastTimer) {
      clearTimeout(session.wishToastTimer);
      session.wishToastTimer = null;
    }
    session.wishToast = { text: text, undoId: undoId || "", undoRemoveDef: !!undoRemoveDef };
    session.wishToastTimer = window.setTimeout(function () {
      session.wishToastTimer = null;
      session.wishToast = null;
      var el = document.getElementById("vm-wish-toast");
      if (el) {
        el.hidden = true;
        el.innerHTML = "";
      }
    }, 5500);
  }

  function renderEmptySceneCard(rawQuery) {
    var cleanQ = clipText(String(rawQuery || "").replace(/\s+/g, " ").trim(), MAX_WISH_LEN);
    var showSearchAll = session.activeCategory !== "All";
    return (
      '<div class="vm-empty-wrap">' +
        '<div class="vm-empty-card" role="status">' +
          '<span class="vm-empty-card__icon" aria-hidden="true">' + SVG_SPARKLE + "</span>" +
          '<h3 class="vm-empty-card__title">' + esc(fmt(t.builder.zeroTitle, { q: cleanQ })) + "</h3>" +
          '<p class="vm-empty-card__sub">' + esc(t.builder.zeroSub) + "</p>" +
          '<button type="button" class="vm-empty-card__cta" data-action="add-wish-from-search">' +
            SVG_PLUS + "<span>" + esc(t.builder.zeroCta) + "</span>" +
          "</button>" +
          (showSearchAll
            ? '<button type="button" class="vm-empty-card__alt" data-action="search-all-categories">' + esc(t.builder.zeroSearchAll) + "</button>"
            : "") +
        "</div>" +
        '<button type="button" class="vm-empty-clear" data-action="clear-search">' + esc(t.builder.zeroClear) + "</button>" +
      "</div>"
    );
  }

  function addCustomWish(rawText) {
    var cleaned = clipText(String(rawText || "").replace(/\s+/g, " ").trim(), MAX_WISH_LEN);
    if (!cleaned) return false;
    if (!Array.isArray(draft.customWishes)) draft.customWishes = [];
    if (!Array.isArray(draft.selectedScenes)) draft.selectedScenes = [];
    if (!Array.isArray(draft.sceneOrder)) draft.sceneOrder = [];
    var foldedClean = foldText(cleaned);
    var existing = draft.customWishes.find(function (w) {
      return w && foldText(w.text) === foldedClean;
    });
    var id;
    var isNewWish = !existing;
    if (existing) {
      id = existing.id;
    } else {
      id = "custom_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 6);
      draft.customWishes.push({ id: id, text: cleaned });
    }
    var wasSelected = draft.selectedScenes.indexOf(id) !== -1;
    var prevWishCount = draft.selectedScenes.length;
    if (!wasSelected) {
      draft.selectedScenes.push(id);
      draft.sceneOrder.push(id);
      maybeMarkDockPulse(prevWishCount, draft.selectedScenes.length);
    }
    trackPostHog("vm_custom_wish_added", {
      is_new: isNewWish,
      was_selected: wasSelected,
      text_len: cleaned.length,
      picks_count: draft.selectedScenes.length,
      step: draft.step,
      lang: lang,
    });
    session.activeCategory = "All";
    session.sceneQuery = "";
    session.wishComposerOpen = false;
    session.wishDraftText = "";
    session.wishErrText = "";
    if (wasSelected) {
      showWishToast(t.builder.wishDupToast, "", false);
    } else {
      showWishToast(fmt(t.builder.wishAddedToast, { q: existing ? existing.text : cleaned }), id, isNewWish);
    }
    saveDraft(draft);
    render();
    return true;
  }

  function detachSceneInfiniteScroll() {
    if (session.sceneObserver) {
      try { session.sceneObserver.disconnect(); } catch (_od) { /* ignore */ }
      session.sceneObserver = null;
    }
    if (session.sceneScrollFallback) {
      try { window.removeEventListener("scroll", session.sceneScrollFallback); } catch (_sr) { /* ignore */ }
      session.sceneScrollFallback = null;
    }
  }

  function buildSceneMoreHtml(qNorm, shownCount, totalCount) {
    if (!qNorm && session.activeCategory === "All" && shownCount < totalCount) {
      return '<div id="vm-scene-sentinel" class="vm-scene-sentinel" aria-hidden="true"></div>';
    }
    if (qNorm && totalCount > 0) {
      return '<span class="vm-scene-result-count">' + esc(totalCount === 1 ? t.builder.resultCountOne : fmt(t.builder.resultCount, { n: totalCount })) + "</span>";
    }
    return "";
  }

  function loadMoreScenesBatch() {
    if (draft.step !== "builder") { detachSceneInfiniteScroll(); return false; }
    var qNorm = foldText(String(session.sceneQuery || "").trim());
    if (qNorm || session.activeCategory !== "All") { detachSceneInfiniteScroll(); return false; }
    var gridEl = document.getElementById("vm-scene-grid");
    var moreWrap = document.getElementById("vm-scene-more-wrap");
    if (!gridEl) return false;
    var wishScenes = getCustomWishScenes();
    var matched = wishScenes.concat(INTERLEAVED_SCENES);
    var shown = Math.max(session.allLimit, wishScenes.length + 24);
    if (shown >= matched.length) {
      if (moreWrap) moreWrap.innerHTML = "";
      detachSceneInfiniteScroll();
      return false;
    }
    var nextEnd = Math.min(matched.length, shown + 24);
    var batch = matched.slice(shown, nextEnd);
    session.allLimit = nextEnd;
    gridEl.insertAdjacentHTML("beforeend", batch.map(renderSceneTile).join(""));
    if (nextEnd >= matched.length) {
      if (moreWrap) moreWrap.innerHTML = "";
      detachSceneInfiniteScroll();
      return false;
    }
    return true;
  }

  function attachSceneInfiniteScroll() {
    detachSceneInfiniteScroll();
    var sentinel = document.getElementById("vm-scene-sentinel");
    if (!sentinel) return;
    if (typeof window.IntersectionObserver === "function") {
      var obs = new window.IntersectionObserver(function (entries) {
        if (!entries.some(function (e) { return e.isIntersecting; })) return;
        var loaded = loadMoreScenesBatch();
        if (loaded && session.sceneObserver) {
          var s = document.getElementById("vm-scene-sentinel");
          if (s) {
            session.sceneObserver.unobserve(s);
            session.sceneObserver.observe(s);
          }
        }
      }, { rootMargin: "150px 0px" });
      session.sceneObserver = obs;
      obs.observe(sentinel);
    } else {
      var onScroll = function () {
        var s = document.getElementById("vm-scene-sentinel");
        if (!s) { detachSceneInfiniteScroll(); return; }
        var rect = s.getBoundingClientRect();
        if (rect.top <= (window.innerHeight || 800) + 500) {
          loadMoreScenesBatch();
        }
      };
      session.sceneScrollFallback = onScroll;
      window.addEventListener("scroll", onScroll, { passive: true });
    }
  }

  function renderSceneTile(sc) {
    var active = draft.selectedScenes.indexOf(sc.id) !== -1;
    if (sc.isCustom) {
      return (
        '<button type="button" class="vm-scene-tile vm-scene-tile--wish" data-scene="' + esc(sc.id) + '" aria-pressed="' + (active ? "true" : "false") + '">' +
          '<span class="vm-scene-tile__check" aria-hidden="true">' + (active ? SVG_CHECK : SVG_PLUS) + "</span>" +
          '<span class="vm-scene-wish__kicker">' + esc(t.builder.wishLabel) + "</span>" +
          '<span class="vm-scene-wish__text">' + esc(sc.text) + "</span>" +
        "</button>"
      );
    }
    return (
      '<button type="button" class="vm-scene-tile" data-scene="' + esc(sc.id) + '" aria-pressed="' + (active ? "true" : "false") + '" style="background:' + sc.bg + '">' +
        '<img class="vm-scene-tile__img" src="' + esc(sc.img) + '" alt="" loading="lazy" decoding="async" onerror="this.remove()">' +
        '<span class="vm-scene-tile__check" aria-hidden="true">' + (active ? SVG_CHECK : SVG_PLUS) + "</span>" +
        '<span class="vm-scene-tile__label">' + esc(sc[lang]) + "</span>" +
      "</button>"
    );
  }

  function getSelectedScenes() {
    var base = draft.sceneOrder && draft.sceneOrder.length === draft.selectedScenes.length
      ? draft.sceneOrder
      : draft.selectedScenes;
    return base.map(resolveSceneById).filter(Boolean);
  }

  function getEraLabel() {
    var opt = t.q2.options.find(function (o) { return o.id === draft.era; });
    return opt ? opt.label : (lang === "es" ? "Aventura" : "Adventure");
  }

  var SVG_ARROW_LEFT = '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true"><path d="M14.25 9H3.75M8.25 4.5 3.75 9l4.5 4.5" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var SVG_ARROW_RIGHT = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var SVG_CHECK = '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3.2 8.4 6.5 11.7 12.8 4.8" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var SVG_PLUS = '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M8 3.2v9.6M3.2 8h9.6" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>';
  var SVG_SPARKLE = '<svg width="15" height="15" viewBox="0 0 18 18" fill="none" aria-hidden="true"><path d="M9 2.2c.6 3.7 3.1 6.2 6.8 6.8-3.7.6-6.2 3.1-6.8 6.8-.6-3.7-3.1-6.2-6.8-6.8 3.7-.6 6.2-3.1 6.8-6.8Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>';
  var SVG_X = '<svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  var SVG_MIC = '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3" stroke="currentColor" stroke-width="1.75"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3M8.5 21h7" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/></svg>';
  var SVG_UPLOAD = '<svg width="16" height="16" viewBox="0 0 18 18" fill="none" aria-hidden="true"><path d="M9 12V3.5m0 0L5.5 7M9 3.5 12.5 7M3.25 12.75v1.1a1.4 1.4 0 0 0 1.4 1.4h8.7a1.4 1.4 0 0 0 1.4-1.4v-1.1" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var SVG_GRID = '<svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true"><rect x="3" y="3" width="5.8" height="5.8" rx="1.4" stroke="currentColor" stroke-width="1.75"/><rect x="11.2" y="3" width="5.8" height="5.8" rx="1.4" stroke="currentColor" stroke-width="1.75"/><rect x="3" y="11.2" width="5.8" height="5.8" rx="1.4" stroke="currentColor" stroke-width="1.75"/><rect x="11.2" y="11.2" width="5.8" height="5.8" rx="1.4" stroke="currentColor" stroke-width="1.75"/></svg>';
  var SVG_SHUFFLE = '<svg width="15" height="15" viewBox="0 0 18 18" fill="none" aria-hidden="true"><path d="M13 3.5h2.5V6M15.5 3.5 11.2 7.8M2.5 13.5l4.2-4.2M13 14.5h2.5V12M2.5 4.5h2.1l8.4 8.4c.6.6 1.2.9 2.1.9h.4" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var SVG_PORTRAIT = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="8.5" r="3.6" stroke="currentColor" stroke-width="1.75"/><path d="M5 19.5c1.2-3.4 3.9-5 7-5s5.8 1.6 7 5" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/></svg>';
  var SVG_CAMERA = '<svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M3 6.8A1.8 1.8 0 0 1 4.8 5h1.6l1.2-1.8h4.8L13.6 5h1.6A1.8 1.8 0 0 1 17 6.8v7.9a1.8 1.8 0 0 1-1.8 1.8H4.8A1.8 1.8 0 0 1 3 14.7V6.8Z" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round"/><circle cx="10" cy="10.5" r="2.8" stroke="currentColor" stroke-width="1.75"/></svg>';
  var SVG_LOCK = '<svg width="16" height="16" viewBox="0 0 18 18" fill="none" aria-hidden="true"><rect x="3.5" y="8" width="11" height="7.2" rx="2" stroke="currentColor" stroke-width="1.75"/><path d="M6 8V5.8a3 3 0 0 1 6 0V8" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/></svg>';
  var SVG_SHIELD = '<svg width="15" height="15" viewBox="0 0 18 18" fill="none" aria-hidden="true"><path d="M9 2.2 3.2 4.6v4.1c0 3.7 2.5 6.4 5.8 7.5 3.3-1.1 5.8-3.8 5.8-7.5V4.6L9 2.2Z" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round"/><path d="m6.4 9.1 1.8 1.8 3.5-3.6" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var SVG_EXPAND = '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M9.5 2.5h4v4M6.5 13.5h-4v-4M13.5 2.5 9 7M2.5 13.5 7 9" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var SVG_PLAY = '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M4.2 2.9 12.8 8l-8.6 5.1V2.9Z" fill="currentColor"/></svg>';
  var SVG_RIBBON = '<svg class="vm-ribbon" viewBox="0 0 124 72" fill="none" aria-hidden="true"><path d="M2 38C20 12 38 62 58 34C78 6 98 54 122 36" stroke="rgba(154,78,63,0.58)" stroke-width="1.35" stroke-linecap="round"/><path d="M2 32C24 58 46 14 70 40C92 60 106 20 122 36" stroke="rgba(92,80,71,0.26)" stroke-width="1.15" stroke-linecap="round"/><path d="M10 46C34 26 54 48 80 28C96 16 110 38 122 36" stroke="rgba(154,78,63,0.25)" stroke-width="1.05" stroke-linecap="round"/><circle cx="102" cy="24" r="2.2" fill="#9A4E3F" fill-opacity="0.62"/></svg>';
  var SVG_RIBBON_RIGHT = '<svg class="vm-ribbon vm-ribbon--right" viewBox="0 0 124 72" fill="none" aria-hidden="true"><path d="M2 38C20 12 38 62 58 34C78 6 98 54 122 36" stroke="rgba(154,78,63,0.58)" stroke-width="1.35" stroke-linecap="round"/><path d="M2 32C24 58 46 14 70 40C92 60 106 20 122 36" stroke="rgba(92,80,71,0.26)" stroke-width="1.15" stroke-linecap="round"/><path d="M10 46C34 26 54 48 80 28C96 16 110 38 122 36" stroke="rgba(154,78,63,0.25)" stroke-width="1.05" stroke-linecap="round"/><circle cx="102" cy="24" r="2.2" fill="#9A4E3F" fill-opacity="0.62"/></svg>';

  var PLAYBACK_BARS = [10, 18, 26, 14, 30, 22, 16, 28, 34, 20, 12, 24, 32, 19, 15, 29, 24, 13, 31, 27, 17, 25, 33, 21, 14, 22, 16, 11];

  var STAGE_MAP = {
    q1: 0, q2: 0, q3: 0, q4: 0, q5: 0, q6: 0, q7: 0, q8: 0, q9: 0,
    builder: 0, collage: 0, board_preview: 0, moment: 0,
    people: 1,
    style: 2, preview: 2, voice: 2, film_preview: 2,
    poster: 3, email: 3, checkout: 3,
  };

  function renderVideoWatermarkHtml(compact) {
    var wm = esc(t.preview.filmWmText || "DECRÉTALO · PREVIEW");
    if (compact) {
      return '<span class="vm-video-wm vm-video-wm--compact" aria-hidden="true"><span>' + wm + "</span></span>";
    }
    return (
      '<span class="vm-video-wm" aria-hidden="true">' +
        "<span>" + wm + "</span>" +
        "<span>" + wm + "</span>" +
        "<span>" + wm + "</span>" +
      "</span>"
    );
  }

  function getHeroMomentLabel() {
    if (draft.heroMomentId) {
      var sc = resolveSceneById(draft.heroMomentId);
      return sc ? sc[lang] : draft.heroMomentId;
    }
    return String(draft.heroMomentText || "").trim();
  }

  function getStyleObjById(id) {
    return t.style.styles.find(function (s) { return s.id === id; }) || t.style.styles[0];
  }

  function getStyleObj() {
    return getStyleObjById(draft.style);
  }

  function getPlanObj() {
    return t.checkout.plans.find(function (p) { return p.id === draft.planTier; }) || t.checkout.plans[1];
  }

  function resolvePlanById(tierId) {
    return t.checkout.plans.find(function (p) { return p.id === tierId; }) || getPlanObj();
  }

  var pixelTrackedKeys = {};
  function hasTrackedPixelKey(key) {
    if (pixelTrackedKeys[key]) return true;
    try {
      return !!(window.localStorage && window.localStorage.getItem(key) === "1");
    } catch (_e) {
      return false;
    }
  }

  function markTrackedPixelKey(key) {
    pixelTrackedKeys[key] = true;
    try {
      if (window.localStorage) window.localStorage.setItem(key, "1");
    } catch (_e) { /* ignore private mode */ }
  }

  function readCookie(name) {
    try {
      var parts = (document.cookie || "").split(";");
      for (var i = 0; i < parts.length; i++) {
        var pair = parts[i].trim();
        if (pair.indexOf(name + "=") === 0) {
          return decodeURIComponent(pair.slice(name.length + 1));
        }
      }
    } catch (_e) { /* ignore */ }
    return "";
  }

  function getMetaAttribution() {
    var fbp = readCookie("_fbp");
    var fbc = readCookie("_fbc");
    if (!fbc) {
      try {
        var fbclid = new URLSearchParams(window.location.search || "").get("fbclid");
        if (fbclid) {
          fbc = "fb.1." + Date.now() + "." + fbclid;
          try { window.sessionStorage.setItem("vm_fbc", fbc); } catch (_se) { /* ignore */ }
        } else {
          try { fbc = window.sessionStorage.getItem("vm_fbc") || ""; } catch (_se2) { /* ignore */ }
        }
      } catch (_e) { /* ignore */ }
    }
    var out = {};
    if (fbp) out.fbp = fbp.slice(0, 200);
    if (fbc) out.fbc = fbc.slice(0, 250);
    return (out.fbp || out.fbc) ? out : undefined;
  }

  function trackMetaPixel(eventName, params, eventID, dedupeKey) {
    if (dedupeKey && hasTrackedPixelKey(dedupeKey)) return false;
    try {
      if (typeof window.fbq !== "function") return false;
      if (eventID) {
        window.fbq("track", eventName, params || {}, { eventID: eventID });
      } else {
        window.fbq("track", eventName, params || {});
      }
      if (dedupeKey) markTrackedPixelKey(dedupeKey);
      return true;
    } catch (_e) {
      return false;
    }
  }

  function trackPostHog(eventName, props, dedupeKey) {
    if (dedupeKey && hasTrackedPixelKey(dedupeKey)) return false;
    try {
      if (!window.posthog || typeof window.posthog.capture !== "function") return false;
      window.posthog.capture(eventName, props || {});
      if (dedupeKey) markTrackedPixelKey(dedupeKey);
      return true;
    } catch (_e) {
      return false;
    }
  }

  function getSecondStyleId() {
    if (draft.secondStyle && draft.secondStyle !== draft.style) return draft.secondStyle;
    var alt = t.style.styles.find(function (s) { return s.id !== draft.style; });
    return alt ? alt.id : t.style.styles[0].id;
  }

  function getEndingLabel() {
    var opt = t.style.endings.find(function (e) { return e.id === draft.ending; });
    return opt ? opt.label : t.style.endings[0].label;
  }

  function getAudioModeLabel() {
    var opt = t.voice.modes.find(function (m) { return m.id === draft.audioMode; });
    return opt ? opt.label : t.voice.modes[0].label;
  }

  function getHeroImageUrl() {
    var styleObj = getStyleObj();
    var pv = session.preview;
    if (pv && pv.status === "ok" && Array.isArray(pv.frames) && pv.frames.length) {
      var heroFr = pv.frames.find(function (f) { return f && f.slot === "hero" && f.dataUrl; }) || pv.frames[0];
      if (heroFr && heroFr.dataUrl) return { url: heroFr.dataUrl, fallback: false };
    }
    if (session.selfies[0] && session.selfies[0].url) return { url: session.selfies[0].url, fallback: false };
    if (session.boardPreviewUrl) return { url: session.boardPreviewUrl, fallback: false };
    return { url: styleObj ? styleObj.img : "", fallback: true };
  }

  function hasResettableProgress() {
    if (draft.selectedScenes && draft.selectedScenes.length >= 1) return true;
    if (session.selfies && session.selfies.length >= 1) return true;
    if (session.boardFile || session.boardPreviewUrl) return true;
    if (session.guestPhotos && Object.keys(session.guestPhotos).length >= 1) return true;
    if (session.audioFile) return true;
    if (session.preview && session.preview.status === "ok" && Array.isArray(session.preview.frames) && session.preview.frames.length) return true;
    if (session.previewVideo && session.previewVideo.videoUrl) return true;
    if (draft.customMomentText && draft.customMomentText.trim()) return true;
    if (draft.email && draft.email.trim()) return true;
    return false;
  }

  function getResetModalBodyHtml() {
    var rm = t.resetModal;
    var parts = [];
    var sceneCount = draft.selectedScenes ? draft.selectedScenes.length : 0;
    var selfieCount = session.selfies ? session.selfies.length : 0;
    var guestCount = session.guestPhotos ? Object.keys(session.guestPhotos).length : 0;
    if (sceneCount === 1) parts.push(rm.sceneOne);
    else if (sceneCount > 1) parts.push(fmt(rm.sceneMany, { n: sceneCount }));
    if (session.boardFile || session.boardPreviewUrl) parts.push(rm.board);
    if (selfieCount === 1) parts.push(rm.selfieOne);
    else if (selfieCount > 1) parts.push(fmt(rm.selfieMany, { n: selfieCount }));
    if (guestCount === 1) parts.push(rm.guestOne);
    else if (guestCount > 1) parts.push(fmt(rm.guestMany, { n: guestCount }));
    if (session.audioFile) parts.push(rm.audio);
    var body;
    if (!parts.length) {
      body = rm.bodyFallback;
    } else if (parts.length === 1) {
      body = fmt(rm.bodySummary, { items: parts[0] });
    } else if (parts.length === 2) {
      body = fmt(rm.bodySummary, { items: parts[0] + (lang === "es" ? " y " : " and ") + parts[1] });
    } else {
      body = fmt(rm.bodySummary, {
        items: parts.slice(0, -1).join(", ") + (lang === "es" ? " y " : ", and ") + parts[parts.length - 1],
      });
    }
    var hasPreview = !!(session.previewVideo && session.previewVideo.videoUrl);
    return (
      "<p>" + esc(body) + "</p>" +
      (hasPreview ? '<p class="vm-reset-modal__note">' + esc(rm.previewNote) + "</p>" : "")
    );
  }

  function renderResetModalHtml() {
    if (!session.resetModalOpen) return "";
    var rm = t.resetModal;
    return (
      '<div class="vm-wish-modal-backdrop vm-reset-modal-backdrop" data-reset-backdrop="1" role="presentation">' +
        '<div class="vm-wish-modal vm-reset-modal" role="alertdialog" aria-modal="true" aria-labelledby="vm-reset-modal-title">' +
          '<div class="vm-wish-modal__head">' +
            '<div class="vm-wish-modal__titles">' +
              '<h3 id="vm-reset-modal-title">' + esc(rm.title) + "</h3>" +
              getResetModalBodyHtml() +
            "</div>" +
          "</div>" +
          '<div class="vm-reset-modal__actions">' +
            '<button type="button" class="vm-btn-primary vm-reset-modal__keep" data-action="cancel-reset">' + esc(rm.keep) + "</button>" +
            '<button type="button" class="vm-reset-modal__confirm" data-action="confirm-reset">' + esc(rm.confirm) + "</button>" +
          "</div>" +
        "</div>" +
      "</div>"
    );
  }

  function maybeMarkDockPulse(prevCount, nextCount) {
    if (prevCount < 6 && nextCount >= 6) {
      session.dockPulseKey = "6";
    } else if (prevCount < 12 && nextCount >= 12) {
      session.dockPulseKey = "12";
    } else {
      session.dockPulseKey = "";
    }
  }

  function renderStudioBar() {
    var isConfirmed = draft.step === "confirmed" || draft.step === "upload_photos";
    var idx = STEPS.indexOf(draft.step);
    var totalSteps = STEPS.length - 1; // exclude upsells from ratio
    var ratio = isConfirmed
      ? 1
      : (idx >= 0 ? Math.max(0.06, Math.min(1, (idx + 1) / totalSteps)) : 0.08);
    var stageIdx = STAGE_MAP[draft.step] != null ? STAGE_MAP[draft.step] : 0;
    var stageLabel = t.stages[stageIdx] || "";
    var centerHtml = draft.step === "upload_photos"
      ? esc(t.people.uploadPageEyebrow)
      : (draft.step === "confirmed"
          ? esc(t.confirmed.eyebrow)
          : esc(fmt(t.stepOf, { n: stageIdx + 1, t: t.stages.length })) +
            '<span class="vm-studio-bar__sub"> · ' + esc(stageLabel) + "</span>");
    return (
      '<header class="vm-studio-bar">' +
        '<div class="vm-studio-bar__inner">' +
          '<div class="vm-studio-bar__left">' +
            (isConfirmed
              ? ""
              : '<button type="button" class="vm-studio-bar__back" data-action="back" aria-label="' + esc(t.back) + '">' + SVG_ARROW_LEFT + "</button>") +
          "</div>" +
          '<span class="vm-studio-bar__label">' + centerHtml + "</span>" +
          '<div class="vm-studio-bar__right" aria-hidden="true"></div>' +
        "</div>" +
        '<div class="vm-studio-bar__rail" aria-hidden="true"><div class="vm-studio-bar__progress" style="--vm-progress:' + ratio.toFixed(3) + '"></div></div>' +
      "</header>"
    );
  }

  function renderStepWrap(modifier, inner) {
    var showReset = draft.step !== "confirmed" && draft.step !== "upload_photos";
    var resetFooterHtml = showReset
      ? '<div class="vm-step-reset-wrap">' +
          '<button type="button" class="vm-step-reset-btn" data-action="reset">' + esc(t.resetLink) + "</button>" +
        "</div>"
      : "";
    return renderStudioBar() + '<div class="vm-step' + (modifier ? " " + modifier : "") + '">' + inner + resetFooterHtml + "</div>" + renderResetModalHtml();
  }

  function renderPosterHtml() {
    var title = getLocalizedPosterTitle(draft, lang);
    var hero = getHeroImageUrl();
    var bgDiv = hero.url
      ? '<div class="vm-poster__bg' + (hero.fallback ? " vm-poster__bg--fallback" : "") + '" style="background-image:url(\'' + esc(hero.url) + '\')"></div>'
      : "";
    return (
      '<div class="vm-poster">' +
        bgDiv +
        '<div class="vm-poster__scrim"></div>' +
        '<div class="vm-poster__top">' +
          '<span>' + esc(t.poster.starring) + "</span>" +
          '<span class="vm-poster__badge">9:16</span>' +
        "</div>" +
        '<div class="vm-poster__bottom">' +
          '<span class="vm-poster__kicker">' + esc(lang === "es" ? "Decrétalo" : "2027 Edition") + "</span>" +
          '<h3 class="vm-poster__title">' + esc(title) + "</h3>" +
          '<p class="vm-poster__specs">' + esc(fmt(t.poster.specs, { era: getEraLabel() })) + "</p>" +
        "</div>" +
      "</div>"
    );
  }

  function renderQuizSingle(key, field, next, thumbMap) {
    var q = t[key];
    var current = draft[field];
    return (
      '<div class="vm-step-head">' +
        '<p class="eyebrow">' + esc(q.eyebrow) + "</p>" +
        "<h2>" + esc(q.title) + "</h2>" +
        "<p>" + esc(q.sub) + "</p>" +
      "</div>" +
      '<div class="vm-options' + (!thumbMap && q.options.length >= 6 ? " vm-options--grid2" : "") + '">' +
      q.options.map(function (opt) {
        var sel = current === opt.id || current === opt.label;
        var thumbUrl = thumbMap ? thumbMap[opt.id] : "";
        return (
          '<button type="button" class="vm-option' + (thumbUrl ? " vm-option--thumb" : "") + '" data-quiz-field="' + esc(field) + '" data-quiz-val="' + esc(field === "affirmation" ? opt.label : opt.id) + '" data-quiz-next="' + esc(next) + '" aria-pressed="' + (sel ? "true" : "false") + '">' +
            (thumbUrl
              ? '<span class="vm-option__main"><img class="vm-option__thumb" src="' + esc(thumbUrl) + '" alt="" loading="lazy" decoding="async"><span>' + esc(opt.label) + "</span></span>"
              : "<span>" + esc(opt.label) + "</span>") +
            (sel ? '<span class="vm-option__dot" aria-hidden="true"></span>' : '<span class="vm-option__chev" aria-hidden="true">' + SVG_ARROW_RIGHT + "</span>") +
          "</button>"
        );
      }).join("") +
      "</div>"
    );
  }

  function renderPhotoQuiz(key, field, next, imgMap, opts) {
    opts = opts || {};
    var q = t[key];
    var current = field === "affirmationId" ? resolveAffirmationId(draft) : draft[field];
    var gridCls = opts.gridClass || "vm-photo-grid";
    var pillOpt = null;
    var cards = [];
    q.options.forEach(function (opt) {
      if (opts.pillId && opt.id === opts.pillId) {
        pillOpt = opt;
        return;
      }
      var sel = current === opt.id || (field !== "affirmationId" && current === opt.label);
      var imgUrl = imgMap[opt.id] || "";
      var cardCls = "vm-photo-card" + (opts.quote ? " vm-photo-card--quote" : "");
      var imgLoadAttrs = cards.length < 4
        ? 'loading="eager" fetchpriority="high" decoding="async"'
        : 'loading="lazy" decoding="async"';
      cards.push(
        '<button type="button" class="' + cardCls + '" data-quiz-field="' + esc(field) + '" data-quiz-val="' + esc(opt.id) + '" data-quiz-next="' + esc(next) + '" aria-pressed="' + (sel ? "true" : "false") + '">' +
          (imgUrl ? '<img class="vm-photo-card__img" src="' + esc(imgUrl) + '" alt="" ' + imgLoadAttrs + '>' : "") +
          '<span class="vm-photo-card__check" aria-hidden="true">' + (sel ? SVG_CHECK : "") + "</span>" +
          (opts.quote
            ? '<span class="vm-photo-card__quote">' + esc(opt.label) + "</span>"
            : '<span class="vm-photo-card__label">' + esc(opt.label) + "</span>") +
        "</button>"
      );
    });
    var pillHtml = "";
    if (pillOpt) {
      var pSel = current === pillOpt.id || current === pillOpt.label;
      pillHtml =
        '<div class="vm-photo-pill-wrap">' +
          '<button type="button" class="vm-photo-pill" data-quiz-field="' + esc(field) + '" data-quiz-val="' + esc(pillOpt.id) + '" data-quiz-next="' + esc(next) + '" aria-pressed="' + (pSel ? "true" : "false") + '">' +
            '<span>' + esc(pillOpt.label) + "</span>" +
            SVG_ARROW_RIGHT +
          "</button>" +
        "</div>";
    }
    return (
      '<div class="vm-step-head' + (opts.tight ? " vm-step-head--tight" : "") + '">' +
        '<p class="eyebrow">' + esc(q.eyebrow) + "</p>" +
        "<h2>" + esc(q.title) + "</h2>" +
        "<p>" + esc(q.sub) + "</p>" +
      "</div>" +
      '<div class="' + gridCls + '">' + cards.join("") + "</div>" +
      pillHtml
    );
  }

  function renderStep() {
    var step = draft.step;
    var alertHtml = session.validationErr
      ? '<div class="vm-alert" role="alert"><p>' + esc(session.validationErr) + "</p></div>"
      : "";

    if (step === "q1") return renderStepWrap("vm-step--q1", renderQuizSingle("q1", "q1", "q2"));
    if (step === "q2") return renderStepWrap("vm-step--wide", renderPhotoQuiz("q2", "era", "q3", Q2_IMAGES, { tight: true }));
    if (step === "q3") return renderStepWrap("", renderQuizSingle("q3", "chapter", "q4"));
    if (step === "q4") return renderStepWrap("", renderQuizSingle("q4", "pride", "q5", Q4_IMAGES));
    if (step === "q5") return renderStepWrap("vm-step--medium", renderPhotoQuiz("q5", "setting", "q6", Q5_IMAGES, { tight: true, pillId: "Somewhere new" }));

    if (step === "q6") {
      var q6 = t.q6;
      return renderStepWrap("", (
        '<div class="vm-step-head">' +
          '<p class="eyebrow">' + esc(q6.eyebrow) + "</p>" +
          "<h2>" + esc(q6.title) + "</h2>" +
          "<p>" + esc(q6.sub) + "</p>" +
        "</div>" +
        '<div class="vm-options vm-options--chips">' +
        q6.options.map(function (opt) {
          var active = draft.becoming.indexOf(opt.id) !== -1;
          return (
            '<button type="button" class="vm-option vm-option--chip" data-multi-word="' + esc(opt.id) + '" aria-pressed="' + (active ? "true" : "false") + '">' +
              "<span>" + esc(opt.label) + "</span>" +
            "</button>"
          );
        }).join("") +
        "</div>" +
        '<div class="vm-actions">' +
          '<span class="vm-muted-note tabular" style="margin:0">' + draft.becoming.length + " / 3</span>" +
          '<button type="button" class="vm-btn-primary" data-action="goto" data-target="q7"><span>' + esc(t.continue) + "</span>" + SVG_ARROW_RIGHT + "</button>" +
        "</div>"
      ));
    }

    if (step === "q7") {
      return renderStepWrap("vm-step--medium", renderPhotoQuiz("q7", "affirmationId", "q8", Q7_IMAGES, { gridClass: "vm-photo-grid vm-photo-grid--quotes", quote: true, tight: true }));
    }

    if (step === "q8") {
      return renderStepWrap("vm-step--compact", (
        '<div class="vm-step-head">' +
          '<p class="eyebrow">' + esc(t.q8.eyebrow) + "</p>" +
          "<h2>" + esc(t.q8.title) + "</h2>" +
          "<p>" + esc(t.q8.sub) + "</p>" +
        "</div>" +
        '<div class="vm-notice">' + esc(t.q8.note) + "</div>" +
        '<div class="vm-actions vm-actions--center">' +
          '<button type="button" class="vm-btn-primary vm-btn-primary--full" data-action="auto-board"><span>' + esc(t.q8.cta) + "</span>" + SVG_ARROW_RIGHT + "</button>" +
        "</div>"
      ));
    }

    if (step === "q9") {
      var prevHtml = session.boardPreviewUrl
        ? '<div class="vm-file-preview">' +
            '<img src="' + esc(session.boardPreviewUrl) + '" alt="' + esc(t.q9.fileAdded) + '">' +
            '<div class="vm-file-preview__meta"><strong>' + esc(session.boardFile ? session.boardFile.name : t.q9.fileAdded) + "</strong><span>" + esc(t.q9.fileAdded) + "</span></div>" +
            '<button type="button" class="vm-btn-primary" data-action="goto" data-target="people"><span>' + esc(t.continue) + "</span>" + SVG_ARROW_RIGHT + "</button>" +
          "</div>"
        : "";
      return renderStepWrap("vm-step--compact", (
        '<div class="vm-step-head vm-step-head--tight">' +
          '<p class="eyebrow">' + esc(t.q9.eyebrow) + "</p>" +
          "<h2>" + esc(t.q9.title) + "</h2>" +
          "<p>" + esc(t.q9.sub) + "</p>" +
        "</div>" +
        '<div class="vm-route-stack">' +
          '<label class="vm-route-card" data-board-upload-label>' +
            '<input type="file" id="vm-board-file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif,image/avif,.jpg,.jpeg,.png,.webp,.heic,.heif,.avif">' +
            '<div class="vm-route-card__polaroids" aria-hidden="true">' +
              '<div class="vm-polaroid vm-polaroid--1"><img src="../../assets/scenes/travel_amalfi.webp" alt="" loading="eager"></div>' +
              '<div class="vm-polaroid vm-polaroid--2"><img src="../../assets/scenes/love_coffee.webp" alt="" loading="eager"></div>' +
              '<div class="vm-polaroid vm-polaroid--3"><img src="../../assets/scenes/home_balcony.webp" alt="" loading="eager"></div>' +
            "</div>" +
            '<div class="vm-route-card__body">' +
              '<span class="vm-route-card__icon" aria-hidden="true">' + SVG_UPLOAD + "</span>" +
              '<div class="vm-route-card__text"><strong>' + esc(t.q9.uploadTitle) + "</strong><span>" + esc(t.q9.uploadSub) + "</span></div>" +
              '<span class="vm-route-card__arrow" aria-hidden="true">' + SVG_ARROW_RIGHT + "</span>" +
            "</div>" +
          "</label>" +
          '<div class="vm-or-divider" aria-hidden="true"><span>' + esc(t.q9.orLabel) + "</span></div>" +
          '<button type="button" class="vm-route-card" data-action="route-build">' +
            '<div class="vm-route-card__banner" aria-hidden="true">' +
              '<img src="../../assets/scenes/wellness_matcha.webp" alt="" loading="eager">' +
              '<img src="../../assets/scenes/success_bizclass.webp" alt="" loading="eager">' +
              '<img src="../../assets/scenes/joy_flowers.webp" alt="" loading="eager">' +
            "</div>" +
            '<div class="vm-route-card__body">' +
              '<span class="vm-route-card__icon" aria-hidden="true">' + SVG_GRID + "</span>" +
              '<div class="vm-route-card__text"><strong>' + esc(t.q9.buildTitle) + "</strong><span>" + esc(t.q9.buildSub) + "</span></div>" +
              '<span class="vm-route-card__arrow" aria-hidden="true">' + SVG_ARROW_RIGHT + "</span>" +
            "</div>" +
          "</button>" +
          prevHtml +
        "</div>"
      ));
    }

    if (step === "builder") {
      var rawQuery = String(session.sceneQuery || "").replace(/\s+/g, " ").trim();
      var qNorm = foldText(rawQuery);
      var wishScenes = getCustomWishScenes();
      var basePool = session.activeCategory === "All"
        ? wishScenes.concat(INTERLEAVED_SCENES)
        : SCENES.filter(function (s) { return s.category === session.activeCategory; });
      var matched = qNorm
        ? basePool.filter(function (s) {
            return (
              foldText(s.en).indexOf(qNorm) !== -1 ||
              foldText(s.es).indexOf(qNorm) !== -1 ||
              foldText(s.category).indexOf(qNorm) !== -1 ||
              foldText(s.id).indexOf(qNorm) !== -1
            );
          })
        : basePool;
      var filtered = (!qNorm && session.activeCategory === "All")
        ? matched.slice(0, Math.max(session.allLimit, wishScenes.length + 24))
        : matched;
      var isZeroGlobal = !!(qNorm && !filtered.length && session.activeCategory === "All");
      var chosen = getSelectedScenes();
      var picksCount = chosen.length;
      var remPicks = Math.max(0, 6 - picksCount);
      var slotHtml = "";
      if (chosen.length) {
        slotHtml = chosen.map(function (sc) {
          return (
            '<div class="vm-dock-thumb' + (sc.isCustom ? " vm-dock-thumb--wish" : "") + '">' +
              (sc.isCustom
                ? '<span class="vm-dock-thumb__wish">' + esc(sc.text) + "</span>"
                : '<img src="' + esc(sc.img) + '" alt="' + esc(sc[lang]) + '">') +
              '<button type="button" class="vm-dock-thumb__x" data-scene="' + esc(sc.id) + '" aria-label="' + esc(t.people.remove + " " + sc[lang]) + '">' + SVG_X + "</button>" +
            "</div>"
          );
        }).join("");
      }
      for (var sl = chosen.length; sl < 6; sl++) {
        slotHtml += '<div class="vm-dock-slot" aria-hidden="true">' + (sl + 1) + "</div>";
      }
      var segHtml = "";
      for (var sg = 0; sg < 6; sg++) {
        segHtml += '<span class="' + (sg < picksCount ? "is-filled" : "") + '"></span>';
      }

      var gridHtml = filtered.length
        ? filtered.map(renderSceneTile).join("")
        : renderEmptySceneCard(rawQuery);

      var moreHtml = buildSceneMoreHtml(qNorm, filtered.length, matched.length);
      var wishLen = typeof Array.from === "function"
        ? Array.from(String(session.wishDraftText || "")).length
        : String(session.wishDraftText || "").length;

      var modalHtml = session.wishComposerOpen
        ? '<div class="vm-wish-modal-backdrop" data-wish-backdrop="1" role="presentation">' +
            '<div class="vm-wish-modal" role="dialog" aria-modal="true" aria-labelledby="vm-wish-modal-title">' +
              '<div class="vm-wish-modal__head">' +
                '<div class="vm-wish-modal__titles">' +
                  '<h3 id="vm-wish-modal-title">' + esc(t.builder.wishModalTitle) + "</h3>" +
                  "<p>" + esc(t.builder.wishModalSub) + "</p>" +
                "</div>" +
                '<button type="button" class="vm-wish-modal__close" data-action="close-wish" aria-label="' + esc(t.builder.wishCancel) + '">' + SVG_X + "</button>" +
              "</div>" +
              '<form class="vm-wish-modal__form' + (session.wishErrText ? " is-error" : "") + '" id="vm-wish-form" novalidate>' +
                '<input type="text" id="vm-wish-input" class="vm-wish-modal__input" maxlength="' + MAX_WISH_LEN + '" value="' + esc(session.wishDraftText || "") + '" placeholder="' + esc(t.builder.wishPlaceholder) + '" aria-label="' + esc(t.builder.wishModalTitle) + '" autocomplete="off" enterkeyhint="done">' +
                '<div class="vm-wish-modal__meta">' +
                  '<p class="vm-wish-err" id="vm-wish-err" role="alert" aria-live="polite"' + (session.wishErrText ? "" : " hidden") + ">" + esc(session.wishErrText || "") + "</p>" +
                  '<p class="vm-wish-helper" id="vm-wish-helper"' + (session.wishErrText ? " hidden" : "") + ">" + esc(t.builder.wishHelper) + "</p>" +
                  '<span class="vm-wish-count" id="vm-wish-count"' + (wishLen >= 24 ? "" : " hidden") + ">" + wishLen + "/" + MAX_WISH_LEN + "</span>" +
                "</div>" +
                '<div class="vm-wish-modal__actions">' +
                  '<button type="button" class="vm-wish-modal__cancel" data-action="close-wish">' + esc(t.builder.wishModalCancel || t.builder.wishCancel) + "</button>" +
                  '<button type="submit" class="vm-wish-modal__submit">' + SVG_SPARKLE + "<span>" + esc(t.builder.wishSubmit) + "</span></button>" +
                "</div>" +
              "</form>" +
            "</div>" +
          "</div>"
        : "";

      return (
        renderStepWrap("vm-step--grid", (
          '<div class="vm-step-head vm-step-head--tight">' +
            '<p class="eyebrow">' + esc(t.builder.eyebrow) + "</p>" +
            "<h2>" + esc(t.builder.title) + "</h2>" +
            "<p>" + esc(t.builder.sub) + "</p>" +
            '<label class="vm-upload-callout">' +
              '<input type="file" id="vm-board-file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif,image/avif,.jpg,.jpeg,.png,.webp,.heic,.heif,.avif" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">' +
              '<span class="vm-upload-callout__icon" aria-hidden="true">' + SVG_UPLOAD + "</span>" +
              '<span class="vm-upload-callout__body">' +
                '<strong>' + esc(t.builder.uploadCardTitle) + "</strong>" +
                '<span>' + esc(t.builder.uploadCardSub) + "</span>" +
              "</span>" +
              '<span class="vm-upload-callout__cta">' + esc(t.builder.uploadCardCta) + "</span>" +
            "</label>" +
            '<div class="vm-builder-actions">' +
              '<button type="button" class="vm-builder-pill" data-action="open-wish">' +
                SVG_SPARKLE +
                '<span class="vm-pill-full">' + esc(t.builder.wishHeaderBtn) + "</span>" +
                '<span class="vm-pill-short">' + esc(t.builder.wishHeaderBtnShort) + "</span>" +
              "</button>" +
            "</div>" +
          "</div>" +
          alertHtml +
          '<div class="vm-builder-sticky' + (isZeroGlobal ? " is-zero-global" : "") + '" id="vm-builder-sticky">' +
            '<div class="vm-builder-search-wrap">' +
              '<div class="vm-scene-search">' +
                '<svg class="vm-scene-search__icon" width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true"><circle cx="9" cy="9" r="6" stroke="currentColor" stroke-width="1.75"/><path d="m13.6 13.6 3.6 3.6" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/></svg>' +
                '<input type="search" id="vm-scene-search" class="vm-scene-search__input" placeholder="' + esc(t.builder.searchPlaceholder) + '" value="' + esc(session.sceneQuery || "") + '" aria-label="' + esc(t.builder.searchPlaceholder) + '" autocomplete="off" enterkeyhint="search">' +
                '<button type="button" id="vm-search-clear" class="vm-scene-search__clear" data-action="clear-search" aria-label="' + esc(t.builder.searchClear) + '"' + (rawQuery ? "" : " hidden") + ">" + SVG_X + "</button>" +
              "</div>" +
            "</div>" +
            '<div class="vm-tabs-wrap" id="vm-builder-tabs-wrap"' + (isZeroGlobal ? " hidden" : "") + ">" +
              '<div class="vm-tabs">' +
              t.categories.map(function (c) {
                return '<button type="button" class="vm-tab" data-cat="' + esc(c.id) + '" aria-pressed="' + (session.activeCategory === c.id) + '">' + esc(c.label) + "</button>";
              }).join("") +
              "</div>" +
            "</div>" +
          "</div>" +
          '<div class="vm-scene-grid' + (filtered.length ? "" : " is-empty") + '" id="vm-scene-grid">' +
            gridHtml +
          "</div>" +
          '<div id="vm-scene-more-wrap" style="text-align:center;margin-top:1.1rem">' + moreHtml + "</div>"
        )) +
        '<div class="vm-wish-toast" id="vm-wish-toast" role="status" aria-live="polite"' + (session.wishToast ? "" : " hidden") + ">" +
          renderWishToastInner() +
        "</div>" +
        '<div class="vm-builder-dock' + (picksCount >= 6 ? " is-ready" : "") + '">' +
          (picksCount >= 6
            ? '<p class="vm-dock-nudge' + (picksCount >= 12 ? " is-soft-limit" : "") + '" role="status" aria-live="polite">' +
                esc(picksCount >= 12 ? fmt(t.builder.readyNudgeMany, { n: picksCount }) : t.builder.readyNudge) +
              "</p>"
            : "") +
          '<p class="vm-dock-err" id="vm-dock-err" role="alert" aria-live="polite" hidden></p>' +
          '<div class="vm-builder-dock__inner">' +
            '<div class="vm-dock-strip">' + slotHtml + "</div>" +
            '<div class="vm-dock-progress-group">' +
              '<div class="vm-dock-count-row">' +
                '<span class="vm-dock-count">' + esc(picksCount < 6 ? fmt(t.builder.picksProgress, { n: picksCount }) : fmt(t.builder.picks, { n: picksCount })) + "</span>" +
                (picksCount > 0
                  ? '<button type="button" class="vm-btn-link vm-dock-clear" data-action="clear-scenes">' + esc(t.builder.clear) + "</button>"
                  : "") +
              "</div>" +
              '<span class="vm-dock-progress" aria-hidden="true">' + segHtml + "</span>" +
            "</div>" +
            '<div class="vm-dock-right">' +
              '<button type="button" class="vm-btn-primary' +
                (picksCount < 6
                  ? " is-disabled vm-dock-cta--locked"
                  : " vm-dock-cta--ready" + (session.dockPulseKey ? " is-just-ready" : "")) +
                '" data-action="goto" data-target="collage"' +
                (picksCount < 6 ? ' aria-disabled="true"' : "") +
                (session.dockPulseKey ? ' data-pulse-key="' + esc(session.dockPulseKey) + '"' : "") +
              ">" +
                (picksCount < 6
                  ? "<span>" + esc(fmt(t.builder.pickMoreBtn, { rem: remPicks })) + "</span>"
                  : '<span class="vm-cta-label-long">' + esc(fmt(t.builder.makeBtnCountLong, { n: picksCount })) + "</span>" +
                    '<span class="vm-cta-label-short">' + esc(fmt(t.builder.makeBtnCountShort, { n: picksCount })) + "</span>" +
                    SVG_ARROW_RIGHT) +
              "</button>" +
            "</div>" +
          "</div>" +
        "</div>" +
        modalHtml
      );
    }

    if (step === "collage") {
      var collageScenes = getSelectedScenes().slice(0, 9);
      var isScrapbook = draft.collageLayout === "scrapbook";
      var useThreeCol = collageScenes.length >= 7;
      return renderStepWrap("vm-step--compact", (
        '<div class="vm-step-head vm-step-head--tight">' +
          '<p class="eyebrow">' + esc(t.collage.eyebrow) + "</p>" +
          "<h2>" + esc(t.collage.title) + "</h2>" +
          "<p>" + esc(t.collage.sub) + "</p>" +
        "</div>" +
        '<div class="vm-collage-mat ' + (isScrapbook ? "vm-collage-mat--scrapbook" : "vm-collage-mat--mosaic") + '">' +
          '<div class="vm-collage-grid' + (useThreeCol ? " vm-collage-grid--3" : "") + '">' +
          collageScenes.map(function (sc) {
            return (
              '<div class="vm-collage-print' + (sc.isCustom ? " vm-collage-print--wish" : "") + '">' +
                (isScrapbook ? '<div class="vm-collage-print__frame">' : "") +
                (sc.isCustom
                  ? '<div class="vm-collage-wish"><span class="vm-collage-wish__kicker">' + esc(t.builder.wishLabel) + '</span><span class="vm-collage-wish__text">' + esc(sc.text) + "</span></div>"
                  : '<img src="' + esc(sc.img) + '" alt="' + esc(sc[lang]) + '" loading="eager" decoding="async">') +
                (isScrapbook ? "</div>" : "") +
              "</div>"
            );
          }).join("") +
          "</div>" +
          '<div class="vm-collage-plaque" aria-hidden="true">2027</div>' +
        "</div>" +
        '<div class="vm-collage-controls">' +
          '<div class="vm-layout-seg" role="group" aria-label="' + esc(lang === "es" ? "Modo de diseño" : "Layout mode") + '">' +
            '<button type="button" class="vm-layout-seg__btn" data-layout="mosaic" aria-pressed="' + (!isScrapbook) + '">' + esc(t.collage.mosaic) + "</button>" +
            '<button type="button" class="vm-layout-seg__btn" data-layout="scrapbook" aria-pressed="' + isScrapbook + '">' + esc(t.collage.scrapbook) + "</button>" +
          "</div>" +
          '<button type="button" class="vm-btn-ghost vm-btn-ghost--pill" data-action="shuffle-collage">' + SVG_SHUFFLE + "<span>" + esc(t.collage.shuffle) + "</span></button>" +
        "</div>" +
        '<div class="vm-collage-cta-stack">' +
          '<button type="button" class="vm-btn-primary vm-btn-primary--full" style="min-height:50px" data-action="goto" data-target="moment"><span>' + esc(t.collage.cta) + "</span>" + SVG_ARROW_RIGHT + "</button>" +
          '<button type="button" class="vm-btn-link" data-action="goto" data-target="builder">' + esc(t.collage.editPhotos) + "</button>" +
          '<label class="vm-btn-link" style="cursor:pointer">' +
            '<input type="file" id="vm-board-file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif,image/avif,.jpg,.jpeg,.png,.webp,.heic,.heif,.avif" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">' +
            SVG_UPLOAD + "<span>" + esc(t.collage.uploadOwn) + "</span>" +
          "</label>" +
        "</div>"
      ));
    }

    if (step === "board_preview") {
      if (!session.boardPreviewUrl) {
        return renderStepWrap("vm-step--compact", (
          '<div class="vm-step-head vm-step-head--tight">' +
            '<p class="eyebrow">' + esc(t.builder.boardReadyEyebrow) + "</p>" +
            "<h2>" + esc(t.q9.uploadTitle) + "</h2>" +
            "<p>" + esc(t.q9.uploadSub) + "</p>" +
          "</div>" +
          '<div class="vm-actions vm-actions--center">' +
            '<label class="vm-btn-primary vm-btn-primary--full" style="cursor:pointer">' +
              '<input type="file" id="vm-board-file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif,image/avif,.jpg,.jpeg,.png,.webp,.heic,.heif,.avif" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">' +
              SVG_UPLOAD + "<span>" + esc(t.q9.uploadTitle) + "</span>" +
            "</label>" +
            '<button type="button" class="vm-btn-link" data-action="remove-board">' + esc(t.back) + "</button>" +
          "</div>"
        ));
      }
      var be = session.boardExtract || { status: "idle", isValidBoard: true };
      var hasExtracted = Array.isArray(draft.extractedScenes) && draft.extractedScenes.length > 0;
      var boardNextTarget = hasExtracted ? "people" : "moment";
      var boardExtractHtml = "";
      if (be.status === "loading") {
        boardExtractHtml =
          '<div class="vm-selfie-check-box vm-selfie-check-box--checking vm-board-extract-status" role="status" aria-live="polite">' +
            '<span class="vm-selfie-spinner" aria-hidden="true"></span>' +
            "<span>" + esc(t.builder.extracting) + "</span>" +
          "</div>";
      } else {
        var notBoardBanner = be.status === "ok" && be.isValidBoard === false
          ? '<div class="vm-selfie-check-box vm-selfie-check-box--warn vm-board-extract-status" role="status" aria-live="polite">' +
              "<span>" + esc(t.builder.extractNotBoard) + "</span>" +
            "</div>"
          : "";
        var curHero = String(draft.heroMomentText || "").trim().toLowerCase();
        var chipsHtml = hasExtracted
          ? '<div class="vm-board-chips-wrap">' +
              '<p class="vm-board-chips__title">' + esc(t.builder.extractHeading) + "</p>" +
              '<p class="vm-board-chips__sub">' + esc(t.builder.extractSub) + "</p>" +
              '<div class="vm-goal-chips" role="list">' +
              draft.extractedScenes.map(function (label, ci) {
                var isStar = curHero && label.toLowerCase() === curHero;
                return (
                  '<div class="vm-goal-chip' + (isStar ? " is-centerpiece" : "") + '" role="listitem">' +
                    '<button type="button" class="vm-goal-chip__main" data-board-star="' + ci + '" aria-pressed="' + (isStar ? "true" : "false") + '">' +
                      (isStar ? '<span class="vm-goal-chip__star" aria-hidden="true">★</span>' : "") +
                      "<span>" + esc(label) + "</span>" +
                      (isStar ? '<span class="vm-goal-chip__badge">' + esc(t.builder.extractCenterpiece) + "</span>" : "") +
                    "</button>" +
                    '<button type="button" class="vm-goal-chip__x" data-board-remove="' + ci + '" aria-label="' + esc(t.people.remove + " " + label) + '">' + SVG_X + "</button>" +
                  "</div>"
                );
              }).join("") +
              "</div>" +
            "</div>"
          : "";
        var addGoalFormHtml = (be.status === "ok" || hasExtracted)
          ? '<form class="vm-wish-form vm-board-goal-form" id="vm-board-goal-form">' +
              '<input type="text" id="vm-board-goal-input" class="vm-wish-form__input" maxlength="' + MAX_HERO_MOMENT_LEN + '" placeholder="' + esc(t.builder.extractPlaceholder) + '" aria-label="' + esc(t.builder.extractPlaceholder) + '" autocomplete="off">' +
              '<button type="submit" class="vm-wish-form__btn">' + SVG_PLUS + "<span>" + esc(t.builder.extractAddBtn) + "</span></button>" +
            "</form>"
          : "";
        boardExtractHtml = notBoardBanner + chipsHtml + addGoalFormHtml;
      }
      return renderStepWrap("vm-step--compact", (
        '<div class="vm-step-head vm-step-head--tight">' +
          '<p class="eyebrow">' + esc(t.builder.boardReadyEyebrow) + "</p>" +
          "<h2>" + esc(t.builder.boardReadyTitle) + "</h2>" +
          "<p>" + esc(t.builder.boardReadySub) + "</p>" +
        "</div>" +
        '<div class="vm-board-polaroid">' +
          '<span class="vm-board-polaroid__tape" aria-hidden="true"></span>' +
          '<img id="vm-board-polaroid-img" src="' + esc(session.boardPreviewUrl) + '" alt="' + esc(t.builder.boardAttached) + '">' +
        "</div>" +
        alertHtml +
        '<div class="vm-board-polaroid__actions">' +
          '<label class="vm-btn-link" style="cursor:pointer">' +
            '<input type="file" id="vm-board-file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif,image/avif,.jpg,.jpeg,.png,.webp,.heic,.heif,.avif" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">' +
            SVG_UPLOAD + "<span>" + esc(t.builder.replaceBoard) + "</span>" +
          "</label>" +
          '<button type="button" class="vm-btn-link" data-action="remove-board">' + esc(t.builder.removeBoard) + "</button>" +
        "</div>" +
        '<div id="vm-board-extract-slot">' + boardExtractHtml + "</div>" +
        '<div class="vm-actions vm-actions--center vm-step-cta-dock vm-step-cta-dock--centered">' +
          (be.status === "ok" && be.isValidBoard === false && !hasExtracted
            ? '<div class="vm-board-invalid-actions">' +
                '<label for="vm-board-file" class="vm-btn-primary vm-btn-primary--full" style="cursor:pointer">' +
                  SVG_UPLOAD + "<span>" + esc(t.builder.extractSwapBtn) + "</span>" +
                "</label>" +
                '<button type="button" class="vm-btn-ghost vm-btn-primary--full" data-action="remove-board"><span>' + esc(t.builder.extractPickScenesBtn) + "</span></button>" +
                '<button type="button" class="vm-btn-link" data-action="goto" data-target="' + boardNextTarget + '">' + esc(t.builder.extractContinueAnyway) + "</button>" +
              "</div>"
            : '<button type="button" class="vm-btn-primary vm-btn-primary--full" data-action="goto" data-target="' + boardNextTarget + '"' + (be.status === "loading" ? ' disabled aria-disabled="true"' : "") + "><span>" + esc(be.status === "loading" ? t.builder.extracting : (hasExtracted ? t.builder.extractLooksGood : t.continue)) + "</span>" + (be.status === "loading" ? "" : SVG_ARROW_RIGHT) + "</button>") +
        "</div>"
      ));
    }

    if (step === "moment") {
      var isUploadMoment = draft.boardRoute === "upload";
      var list = isUploadMoment
        ? FEATURED_SCENES.map(resolveSceneById).filter(Boolean)
        : getSelectedScenes();
      var uploadFormHtml = isUploadMoment
        ? (
          '<form class="vm-wish-form" id="vm-moment-form" style="max-width:520px;margin:0 auto 0.25rem">' +
            '<input type="text" id="vm-moment-input" class="vm-wish-form__input" maxlength="' + MAX_HERO_MOMENT_LEN + '" placeholder="' + esc(t.moment.inputPlaceholder) + '" value="' + esc(draft.heroMomentText || "") + '" aria-label="' + esc(t.moment.title) + '" autocomplete="off">' +
            '<button type="submit" class="vm-wish-form__btn"><span>' + esc(t.continue) + "</span>" + SVG_ARROW_RIGHT + "</button>" +
          "</form>" +
          alertHtml +
          '<div class="vm-or-divider" style="max-width:520px;margin:0.9rem auto"><span>' + esc(t.moment.orLabel) + "</span></div>"
        )
        : "";
      return renderStepWrap("", (
        '<div class="vm-step-head">' +
          '<p class="eyebrow">' + esc(t.moment.eyebrow) + "</p>" +
          "<h2>" + esc(t.moment.title) + "</h2>" +
          "<p>" + esc(isUploadMoment ? t.moment.uploadSub : t.moment.sub) + "</p>" +
        "</div>" +
        uploadFormHtml +
        '<div class="vm-options vm-options--grid2">' +
        list.map(function (sc) {
          var sel = draft.heroMomentId === sc.id;
          return (
            '<button type="button" class="vm-option vm-option--thumb" data-moment="' + esc(sc.id) + '" aria-pressed="' + (sel ? "true" : "false") + '">' +
              '<span class="vm-option__main">' +
                (sc.isCustom
                  ? '<span class="vm-option__thumb vm-option__thumb--wish" aria-hidden="true">✦</span>'
                  : '<img class="vm-option__thumb" src="' + esc(sc.img) + '" alt="" loading="lazy" decoding="async">') +
                "<span>" + esc(sc[lang]) + "</span></span>" +
              (sel ? '<span class="vm-option__dot" aria-hidden="true"></span>' : '<span class="vm-option__chev" aria-hidden="true">' + SVG_ARROW_RIGHT + "</span>") +
            "</button>"
          );
        }).join("") +
        "</div>"
      ));
    }

    if (step === "people") {
      var adultCount = draft.guests.filter(function (g) { return g.role !== "pet"; }).length;
      var petCount = draft.guests.filter(function (g) { return g.role === "pet"; }).length;
      var isDeferred = draft.selfieDeferred === true;
      var tr = draft.avatarTraits || defaultDraft().avatarTraits;
      var allGuestsHavePhotos = draft.guests.every(function (_g, gi) {
        return !!(session.guestPhotos[gi] && session.guestPhotos[gi].file);
      });
      var hasSelfie = session.selfies.length > 0;
      var selfieChecking = !isDeferred && hasSelfie && !!(session.selfieCheck && session.selfieCheck.status === "checking");
      var selfieHasErrors = !isDeferred && hasSelfieCheckErrors();
      var readyPeople = isDeferred || (hasSelfie && draft.consent18 && allGuestsHavePhotos && !selfieChecking && !selfieHasErrors);
      var pendingHint = "";
      if (!isDeferred) {
        if (selfieChecking) pendingHint = t.people.checking;
        else if (selfieHasErrors) pendingHint = t.people.hintFixSelfie;
        else if (!hasSelfie && !draft.consent18) pendingHint = t.people.hintBoth;
        else if (!hasSelfie) pendingHint = t.people.hintSelfie;
        else if (!allGuestsHavePhotos) pendingHint = t.people.hintGuest;
        else if (!draft.consent18) pendingHint = t.people.hintConsent;
      }

      var guestRows = draft.guests.map(function (g, gi) {
        var gp = session.guestPhotos[gi];
        var label = g.role === "partner" ? t.people.partnerLabel : (g.role === "pet" ? t.people.petLabel : t.people.friendLabel);
        return (
          '<div class="vm-guest-row">' +
            '<div class="vm-guest-head"><span>' + esc(label) + '</span><button type="button" class="vm-btn-link" data-remove-guest="' + gi + '">' + esc(t.people.remove) + "</button></div>" +
            '<input class="vm-input" type="text" placeholder="' + esc(t.people.firstName) + '" value="' + esc(g.name || "") + '" data-guest-name="' + gi + '">' +
            (isDeferred
              ? ""
              : '<div class="vm-guest-photo-row">' +
                  (gp && gp.url ? '<img src="' + esc(gp.url) + '" alt="' + esc(g.name || label) + '">' : "") +
                  '<label class="vm-btn-ghost" style="cursor:pointer">' +
                    '<input type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif,image/avif,.jpg,.jpeg,.png,.webp,.heic,.heif,.avif" style="display:none" data-guest-file="' + gi + '">' +
                    esc(gp ? gp.name : t.people.addPhoto) +
                  "</label>" +
                "</div>") +
          "</div>"
        );
      }).join("");

      var traitsPickerHtml = isDeferred
        ? (
          '<div class="vm-traits-card" id="vm-traits-picker">' +
            '<div class="vm-traits-card__head">' +
              '<div>' +
                '<span class="vm-traits-card__kicker">' + esc(t.people.traitsKicker) + "</span>" +
                '<h3 class="vm-traits-card__title">' + esc(t.people.traitsTitle) + "</h3>" +
                '<p class="vm-traits-card__sub">' + esc(t.people.traitsSub) + "</p>" +
              "</div>" +
              '<button type="button" class="vm-btn-link vm-btn-link--inline" data-action="unskip-selfie">' + esc(t.people.backToSelfie) + "</button>" +
            "</div>" +
            '<div class="vm-traits-group">' +
              '<p class="vm-traits-label">' + esc(t.people.traitsGender) + "</p>" +
              '<div class="vm-traits-row-3">' +
              t.people.genders.map(function (gOpt) {
                return '<button type="button" class="vm-trait-btn" data-trait-key="gender" data-trait-val="' + esc(gOpt.id) + '" aria-pressed="' + (tr.gender === gOpt.id) + '">' + esc(gOpt.label) + "</button>";
              }).join("") +
              "</div>" +
            "</div>" +
            '<div class="vm-traits-group">' +
              '<p class="vm-traits-label">' + esc(t.people.traitsSkin) + "</p>" +
              '<div class="vm-traits-swatches">' +
              t.people.skinTones.map(function (st) {
                var sel = tr.skinTone === st.id;
                return (
                  '<button type="button" class="vm-trait-btn vm-trait-btn--swatch" data-trait-key="skinTone" data-trait-val="' + esc(st.id) + '" aria-pressed="' + sel + '">' +
                    '<span class="vm-trait-dot" style="background:' + esc(st.swatch) + '" aria-hidden="true">' + (sel ? SVG_CHECK : "") + "</span>" +
                    "<span>" + esc(st.label) + "</span>" +
                  "</button>"
                );
              }).join("") +
              "</div>" +
            "</div>" +
            '<div class="vm-traits-group">' +
              '<p class="vm-traits-label">' + esc(t.people.traitsHairColor) + "</p>" +
              '<div class="vm-traits-pills">' +
              t.people.hairColors.map(function (hc) {
                var sel = tr.hairColor === hc.id;
                return (
                  '<button type="button" class="vm-trait-btn vm-trait-btn--pill" data-trait-key="hairColor" data-trait-val="' + esc(hc.id) + '" aria-pressed="' + sel + '">' +
                    (hc.id !== "bald" ? '<span class="vm-trait-dot vm-trait-dot--sm" style="background:' + esc(hc.swatch) + '" aria-hidden="true"></span>' : "") +
                    "<span>" + esc(hc.label) + "</span>" +
                  "</button>"
                );
              }).join("") +
              "</div>" +
            "</div>" +
            (tr.hairColor !== "bald"
              ? '<div class="vm-traits-group">' +
                  '<p class="vm-traits-label">' + esc(t.people.traitsHairLength) + "</p>" +
                  '<div class="vm-traits-row-3">' +
                  t.people.hairLengths.map(function (hl) {
                    return '<button type="button" class="vm-trait-btn" data-trait-key="hairLength" data-trait-val="' + esc(hl.id) + '" aria-pressed="' + (tr.hairLength === hl.id) + '">' + esc(hl.label) + "</button>";
                  }).join("") +
                  "</div>" +
                "</div>"
              : "") +
            '<div class="vm-traits-group">' +
              '<p class="vm-traits-label">' + esc(t.people.traitsExtras) + "</p>" +
              '<div class="vm-traits-pills">' +
                '<button type="button" class="vm-trait-btn vm-trait-btn--pill" data-trait-toggle="glasses" aria-pressed="' + (!!tr.glasses) + '">' + esc(t.people.traitsGlasses) + "</button>" +
                '<button type="button" class="vm-trait-btn vm-trait-btn--pill" data-trait-toggle="facialHair" aria-pressed="' + (!!tr.facialHair) + '">' + esc(t.people.traitsFacialHair) + "</button>" +
              "</div>" +
            "</div>" +
          "</div>"
        )
        : "";

      var uploadedBoardPill = (draft.boardRoute === "upload" && session.boardPreviewUrl)
        ? (
          '<div class="vm-board-attached-pill">' +
            '<img src="' + esc(session.boardPreviewUrl) + '" alt="' + esc(t.builder.boardAttached) + '">' +
            '<div class="vm-board-attached-pill__meta">' +
              "<strong>" + esc(t.builder.boardAttached) + "</strong>" +
              (session.boardFile && session.boardFile.name ? "<span>" + esc(session.boardFile.name) + "</span>" : "") +
            "</div>" +
            '<button type="button" class="vm-btn-link vm-btn-link--inline" data-action="goto" data-target="board_preview">' + esc(t.builder.replaceBoard) + "</button>" +
          "</div>"
        )
        : "";

      var photoAreaHtml = isDeferred
        ? traitsPickerHtml
        : (
          '<label class="vm-upload-zone">' +
            '<input type="file" id="vm-selfie-files" accept="image/jpeg,image/png,image/webp,image/heic,image/heif,image/avif,.jpg,.jpeg,.png,.webp,.heic,.heif,.avif" multiple>' +
            '<span class="vm-upload-zone__well" aria-hidden="true">' + SVG_PORTRAIT + "</span>" +
            '<span class="vm-upload-zone__title">' + esc(t.people.dropTitle) + "</span>" +
            '<span class="vm-upload-zone__sub">' + esc(t.people.dropSub) + "</span>" +
            '<span class="vm-upload-zone__btn">' + SVG_CAMERA + "<span>" + esc(t.people.dropBtn) + "</span></span>" +
          "</label>" +
          '<div id="vm-skip-selfie-slot">' +
          (session.selfies.length && !hasSelfieCheckErrors()
            ? ""
            : '<div class="vm-skip-selfie-wrap">' +
                '<button type="button" class="vm-btn-link" data-action="skip-selfie">' + esc(t.people.skipSelfie) + " →</button>" +
              "</div>") +
          "</div>" +
          (session.selfies.length
            ? '<div class="vm-thumbs" id="vm-selfie-thumbs">' + session.selfies.map(function (sf, si) {
                var badgeHtml = renderSelfieThumbBadge(si);
                return '<div class="vm-thumb-wrap" data-selfie-idx="' + si + '"><img src="' + esc(sf.url) + '" alt="Selfie ' + (si + 1) + '">' + badgeHtml + '<button type="button" class="vm-thumb-remove" data-remove-selfie="' + si + '" aria-label="' + esc(t.people.remove) + '">' + SVG_X + "</button></div>";
              }).join("") + "</div>" +
              '<div id="vm-selfie-check-slot">' + renderSelfieCheckHtml() + "</div>"
            : '<div id="vm-selfie-check-slot"></div>') +
          '<div class="vm-guide-grid">' +
            '<button type="button" class="vm-guide-card vm-guide-card--action" data-action="trigger-selfie-upload" aria-label="' + esc(t.people.dropBtn) + ' — ' + esc(t.people.guideYesCap) + '">' +
              '<div class="vm-guide-card__img-wrap"><img src="../../assets/scenes/guide_yes.webp" alt="' + esc(t.people.guideYesCap) + '"><span class="vm-guide-pill vm-guide-pill--yes">' + esc(t.people.guideYesPill) + "</span></div>" +
              '<p class="vm-guide-card__cap">' + esc(t.people.guideYesCap) + "</p>" +
            "</button>" +
            '<div class="vm-guide-card vm-guide-card--muted" aria-hidden="true">' +
              '<div class="vm-guide-card__img-wrap vm-guide-card__img-wrap--glare"><img src="../../assets/scenes/guide_sunglasses.webp" alt="' + esc(t.people.guideAvoidCap) + '"><span class="vm-guide-pill vm-guide-pill--no">' + esc(t.people.guideAvoidPill) + "</span></div>" +
              '<p class="vm-guide-card__cap">' + esc(t.people.guideAvoidCap) + "</p>" +
            "</div>" +
            '<div class="vm-guide-card vm-guide-card--muted" aria-hidden="true">' +
              '<div class="vm-guide-card__img-wrap vm-guide-card__img-wrap--group"><img src="../../assets/scenes/guide_group.webp" alt="' + esc(t.people.guideGroupCap) + '"><span class="vm-guide-pill vm-guide-pill--warn">' + esc(t.people.guideGroupPill) + "</span></div>" +
              '<p class="vm-guide-card__cap">' + esc(t.people.guideGroupCap) + "</p>" +
            "</div>" +
          "</div>"
        );

      return renderStepWrap("vm-step--compact vm-step--people", (
        '<div class="vm-step-head vm-step-head--tight">' +
          '<p class="eyebrow">' + esc(t.people.eyebrow) + "</p>" +
          "<h2>" + esc(t.people.title) + "</h2>" +
          "<p>" + esc(t.people.sub) + "</p>" +
        "</div>" +
        uploadedBoardPill +
        alertHtml +
        photoAreaHtml +
        (isDeferred
          ? ""
          : '<label class="vm-check' + (session.consentHighlight && !draft.consent18 ? " is-attention" : "") + '" id="vm-consent-label">' +
              '<input type="checkbox" id="vm-consent"' + (draft.consent18 ? " checked" : "") + ">" +
              '<span class="vm-check__box" aria-hidden="true">' + SVG_CHECK + "</span>" +
              "<span>" + esc(t.people.consent) + "</span>" +
            "</label>") +
        '<div class="vm-guests-section">' +
          '<p style="font-weight:700;margin:0 0 0.1rem;font-size:0.9rem;color:var(--vm-ink)">' + esc(t.people.guestHeading) + "</p>" +
          '<p class="vm-muted-note" style="margin:0 0 0.5rem">' + esc(t.people.guestSub) + "</p>" +
          '<div class="vm-guests-btns">' +
            (adultCount < 3 ? '<button type="button" class="vm-btn-ghost vm-btn-ghost--pill" data-add-guest="partner">' + esc(t.people.addPartner) + "</button>" : "") +
            (adultCount < 3 ? '<button type="button" class="vm-btn-ghost vm-btn-ghost--pill" data-add-guest="friend">' + esc(t.people.addFriend) + "</button>" : "") +
            (petCount < 1 ? '<button type="button" class="vm-btn-ghost vm-btn-ghost--pill" data-add-guest="pet">' + esc(t.people.addPet) + "</button>" : "") +
          "</div>" +
          guestRows +
        "</div>" +
        '<div class="vm-step-cta-dock">' +
          '<p class="vm-pending-hint" id="vm-people-hint"' + (pendingHint ? "" : " hidden") + ">" + esc(pendingHint) + "</p>" +
          '<button type="button" class="vm-btn-primary vm-btn-primary--full' + (readyPeople ? "" : " is-pending") + '" data-action="submit-people"' + (selfieChecking || selfieHasErrors ? " disabled" : "") + ' aria-disabled="' + (!readyPeople) + '"><span>' + esc(selfieChecking ? t.people.checking : t.continue) + "</span>" + (selfieChecking ? "" : SVG_ARROW_RIGHT) + "</button>" +
        "</div>"
      ));
    }

    if (step === "style") {
      return renderStepWrap("vm-step--wide", (
        '<div class="vm-step-head vm-step-head--tight">' +
          '<p class="eyebrow">' + esc(t.style.eyebrow) + "</p>" +
          "<h2>" + esc(t.style.title) + "</h2>" +
          "<p>" + esc(t.style.sub) + "</p>" +
        "</div>" +
        '<div class="vm-style-picker">' +
        t.style.styles.map(function (st) {
          var sel = draft.style === st.id;
          return (
            '<button type="button" class="vm-style-pick" data-style="' + esc(st.id) + '" aria-pressed="' + (sel ? "true" : "false") + '">' +
              '<img class="vm-style-pick__img" src="' + esc(st.img) + '" alt="' + esc(st.label) + '" loading="eager">' +
              '<span class="vm-style-pick__tint" aria-hidden="true"></span>' +
              (st.tag ? '<span class="vm-style-card__tag">' + esc(st.tag) + "</span>" : "") +
              '<span class="vm-style-pick__check" aria-hidden="true">' + (sel ? SVG_CHECK : "") + "</span>" +
              '<span class="vm-style-pick__body">' +
                "<strong>" + esc(st.label) + "</strong>" +
                "<span>" + esc(st.desc) + "</span>" +
              "</span>" +
            "</button>"
          );
        }).join("") +
        "</div>" +
        '<div class="vm-actions vm-actions--center vm-step-cta-dock vm-step-cta-dock--centered">' +
          '<button type="button" class="vm-btn-primary" style="min-width:220px" data-action="goto" data-target="film_preview"><span>' + esc(t.continue) + "</span>" + SVG_ARROW_RIGHT + "</button>" +
        "</div>"
      ));
    }

    if (step === "voice") {
      var scriptText = buildScript(draft, lang);
      var dialRatio = Math.max(0, Math.min(1, (session.recSeconds || 0) / 60));
      var dialOffset = (1 - dialRatio).toFixed(4);
      var activeMode = t.voice.modes.find(function (m) { return m.id === draft.audioMode; }) || t.voice.modes[0];

      var instrumentHtml =
        '<div class="vm-voice-instrument' + (session.isRecording ? " is-recording" : "") + '">' +
          '<div class="vm-voice-row">' +
            SVG_RIBBON +
            '<div class="vm-dial-wrap">' +
              '<svg class="vm-dial-svg" viewBox="0 0 108 108" aria-hidden="true">' +
                '<circle class="vm-dial-track" cx="54" cy="54" r="48"/>' +
                '<circle class="vm-dial-progress" id="vm-dial-ring" cx="54" cy="54" r="48" pathLength="1" stroke-dasharray="1" stroke-dashoffset="' + dialOffset + '"/>' +
              "</svg>" +
              '<button type="button" class="vm-rec-orb' + (session.isRecording ? " is-recording" : "") + '" data-action="toggle-rec" aria-label="' + esc(session.isRecording ? t.voice.stop : t.voice.record) + '" aria-pressed="' + (session.isRecording ? "true" : "false") + '">' +
                (session.isRecording ? '<span class="vm-rec-orb__stop" aria-hidden="true"></span>' : SVG_MIC) +
              "</button>" +
            "</div>" +
            SVG_RIBBON_RIGHT +
          "</div>" +
          '<div class="vm-rec-status">' +
            '<span class="vm-rec-label">' + esc(session.isRecording ? t.voice.stop : t.voice.record) + "</span>" +
            '<p class="vm-rec-timer" id="vm-rec-timer">' + formatTimer(session.recSeconds) + " / 1:00</p>" +
          "</div>" +
          (!session.isRecording
            ? '<label class="vm-rec-upload">' +
                '<input type="file" id="vm-audio-file" accept="audio/*,audio/mp4,audio/x-m4a,audio/mpeg,audio/wav,.m4a,.mp3,.wav,.aac,.ogg,.webm">' +
                SVG_UPLOAD +
                "<span>" + esc(t.voice.uploadAudio) + "</span>" +
              "</label>"
            : "") +
        "</div>";

      var barsHtml = PLAYBACK_BARS.map(function (h, bi) {
        return '<span data-bar-idx="' + bi + '" style="height:' + h + 'px"></span>';
      }).join("");

      var hasAudioClip = !!(session.audioUrl && !session.isRecording);
      var durDisplay = session.audioDurationSec > 0 ? formatTimer(session.audioDurationSec) : "--:--";
      var clipName = session.audioFile && session.audioFile.name && !/^affirmation\.(webm|m4a|mp4|wav|aac|ogg)$/i.test(session.audioFile.name)
        ? session.audioFile.name
        : "";

      var hasPrevTake = !!(session.prevAudioFile && session.prevAudioUrl && !session.isRecording);
      var prevTakeDur = session.prevAudioDurationSec > 0 ? " (" + formatTimer(session.prevAudioDurationSec) + ")" : "";
      var restorePrevBtnHtml = hasPrevTake
        ? '<button type="button" class="vm-btn-ghost" data-action="restore-prev-audio">' + esc(t.voice.restorePrev + prevTakeDur) + "</button>"
        : "";

      var playerHtml = hasAudioClip
        ? '<div class="vm-player-card" id="vm-player-card">' +
            '<div class="vm-player-card__head">' +
              '<span class="vm-player-card__head-left"><span class="vm-player-card__dot" aria-hidden="true"></span><span>' + esc(t.voice.yourRecording) + "</span></span>" +
              (clipName ? '<span class="vm-player-card__file">' + esc(clipName) + "</span>" : "") +
            "</div>" +
            '<audio id="vm-playback-audio" src="' + esc(session.audioUrl) + '" preload="metadata" playsinline webkit-playsinline></audio>' +
            '<div class="vm-player-row">' +
              '<button type="button" class="vm-player-play" data-action="toggle-play-audio" aria-label="' + esc(lang === "es" ? "Reproducir grabación" : "Play recording") + '" aria-pressed="false">' +
                '<svg class="vm-player-play__tri" width="16" height="16" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M5 3.8v12.4c0 .7.75 1.15 1.36.78l10.2-6.2a.9.9 0 0 0 0-1.56L6.36 3.02A.9.9 0 0 0 5 3.8Z"/></svg>' +
                '<svg class="vm-player-play__pause" width="15" height="15" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><rect x="4.5" y="3.5" width="4" height="13" rx="1.2"/><rect x="11.5" y="3.5" width="4" height="13" rx="1.2"/></svg>' +
              "</button>" +
              '<div class="vm-player-wave" id="vm-player-wave" role="slider" aria-label="' + esc(lang === "es" ? "Progreso del audio" : "Audio progress") + '" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" tabindex="0">' + barsHtml + "</div>" +
              '<span class="vm-player-dur" id="vm-player-dur">0:00 / ' + durDisplay + "</span>" +
            "</div>" +
            '<div class="vm-player-actions">' +
              '<button type="button" class="vm-btn-ghost" data-action="toggle-rec">' + esc(t.voice.reRecord) + "</button>" +
              '<button type="button" class="vm-btn-ghost" data-action="remove-audio">' + esc(t.voice.removeAudio) + "</button>" +
              restorePrevBtnHtml +
            "</div>" +
          "</div>"
        : "";

      var voiceReady = hasAudioClip || (!session.isRecording && draft.audioMode === "music");
      var voicePendingHint = "";
      if (session.isRecording) voicePendingHint = t.voice.hintStopRec;
      else if (!voiceReady) voicePendingHint = t.voice.hintNeedAudio;

      var voiceCtaLabel = (!hasAudioClip && draft.audioMode === "music")
        ? t.voice.continueMusic
        : t.continue;

      var showCopyLinkBtn = !!(session.recError && (session.recErrorKind === "webview" || session.recErrorKind === "denied" || isInAppWebView()));
      var recErrorHtml = session.recError
        ? '<div class="vm-alert" role="alert" style="flex-direction:column;align-items:stretch;text-align:center;margin:0 0 0.9rem">' +
            "<p>" + esc(session.recError) + "</p>" +
            '<div style="display:flex;flex-wrap:wrap;justify-content:center;gap:0.5rem">' +
              '<button type="button" class="vm-btn-ghost" data-action="use-music-and-continue" data-fallback-source="rec_error"><span>' + esc(t.voice.continueMusic) + "</span>" + SVG_ARROW_RIGHT + "</button>" +
              (showCopyLinkBtn
                ? '<button type="button" class="vm-btn-ghost" data-action="copy-page-link"><span>' + esc(session.linkCopied ? t.voice.linkCopied : t.voice.copyLink) + "</span></button>"
                : "") +
            "</div>" +
          "</div>"
        : "";
      var voiceAlertHtml = (session.validationErr && session.validationErr === t.voice.errNeedAudio)
        ? '<div class="vm-alert" role="alert" style="flex-wrap:wrap;justify-content:center;text-align:center">' +
            "<p>" + esc(session.validationErr) + "</p>" +
            '<button type="button" class="vm-btn-ghost" data-action="use-music-and-continue" data-fallback-source="blocked_alert"><span>' + esc(t.voice.continueMusic) + "</span>" + SVG_ARROW_RIGHT + "</button>" +
          "</div>"
        : alertHtml;

      return renderStepWrap("vm-step--voice", (
        '<div class="vm-step-head vm-step-head--tight">' +
          '<p class="eyebrow">' + esc(t.voice.eyebrow) + "</p>" +
          "<h2>" + esc(t.voice.title) + "</h2>" +
          "<p>" + esc(t.voice.sub) + "</p>" +
        "</div>" +
        '<div class="vm-script-card">' + esc(scriptText) + "</div>" +
        (hasAudioClip ? playerHtml : instrumentHtml + (restorePrevBtnHtml ? '<div class="vm-player-actions vm-player-actions--restore">' + restorePrevBtnHtml + "</div>" : "")) +
        recErrorHtml +
        '<div class="vm-mix-group">' +
          '<div class="vm-mix-seg" role="group" aria-label="' + esc(lang === "es" ? "Modo de mezcla de audio" : "Audio mix mode") + '">' +
          t.voice.modes.map(function (m) {
            var sel = draft.audioMode === m.id;
            return (
              '<button type="button" class="vm-mix-btn" data-audio-mode="' + esc(m.id) + '" aria-pressed="' + (sel ? "true" : "false") + '">' +
                esc(m.short) +
              "</button>"
            );
          }).join("") +
          "</div>" +
          '<p class="vm-mix-caption">' + esc(activeMode.desc) + "</p>" +
        "</div>" +
        (voiceAlertHtml || "") +
        '<div class="vm-step-cta-dock vm-step-cta-dock--centered">' +
          (voiceAlertHtml ? "" : (voicePendingHint ? '<p class="vm-pending-hint">' + esc(voicePendingHint) + "</p>" : "")) +
          '<button type="button" class="vm-btn-primary vm-btn-primary--full' + (voiceReady ? "" : " is-pending") + '" data-action="submit-voice" aria-disabled="' + (!voiceReady) + '"><span>' + esc(voiceCtaLabel) + "</span>" + SVG_ARROW_RIGHT + "</button>" +
        "</div>"
      ));
    }

    if (step === "film_preview") {
      var pv = session.preview || { status: "idle", frames: [], usedStyle: "", startedAt: 0 };
      var pvFrames = (pv.status === "ok" && Array.isArray(pv.frames)) ? pv.frames : [];
      var fvReady = pvFrames.length > 0;
      var fvLoading = !fvReady && pv.status === "loading";
      var fvRateLimited = pv.status === "rate_limited";
      var fvStartTs = pv.startedAt || 0;
      var fvElapsed = fvStartTs ? Math.max(0, Math.floor((Date.now() - fvStartTs) / 1000)) : 0;
      var fvPct = Math.min(94, Math.round(12 + 82 * (1 - Math.exp(-fvElapsed / 10))));
      var fvStage = fvElapsed < 3
        ? t.preview.filmStage1
        : (fvElapsed < 8 ? t.preview.filmStage2 : (fvElapsed < 14 ? t.preview.filmStage3 : t.preview.filmStage4));
      var activeStyleId = (fvReady && pv.usedStyle) ? pv.usedStyle : draft.style;
      var fvStyleLabel = getStyleObjById(activeStyleId).label;
      var fvStyleDiffers = fvReady && !!pv.usedStyle && pv.usedStyle !== draft.style;
      var fvTitle = fvReady
        ? t.preview.filmTitleReady
        : (fvLoading ? t.preview.filmTitleLoading : t.preview.filmTitleFallback);
      var fvSub = fvReady
        ? fmt(t.preview.filmSubReady, { n: pvFrames.length, style: fvStyleLabel })
        : (fvLoading
            ? fmt(t.preview.filmSubLoading, { style: fvStyleLabel })
            : (fvRateLimited
                ? fmt(t.preview.filmSubRateLimited, { style: fvStyleLabel })
                : fmt(t.preview.filmSubFallback, { style: fvStyleLabel })));
      var reelIdx = 0;
      var reelPaused = false;
      if (session.sbReel) {
        reelIdx = Math.max(0, Math.min(Math.max(0, pvFrames.length - 1), session.sbReel.idx || 0));
        reelPaused = !!session.sbReel.paused;
      }
      var fvMedia = "";
      if (fvReady) {
        var curFr = pvFrames[reelIdx] || pvFrames[0];
        var curSrc = frameSrc(curFr);
        var curShotId = curFr.shotId || ("S0" + (reelIdx + 1));
        var curAngle = curFr.shotAngle || "";
        var curCounter = (reelIdx + 1) + " / " + pvFrames.length;
        var slidesHtml = pvFrames.map(function (fr, fi) {
          var isAct = fi === reelIdx;
          var kbClass = (fi % 2 === 0) ? "vm-sb-slide--a" : "vm-sb-slide--b";
          return (
            '<img class="vm-sb-slide ' + kbClass + (isAct ? " is-active" : "") + (reelPaused ? " is-paused" : "") + '" ' +
            'data-sb-slide="' + fi + '" src="' + esc(frameSrc(fr)) + '" alt="' + esc(fr.label || curShotId) + '" draggable="false">'
          );
        }).join("");
        var sheetHtml = pvFrames.map(function (fr, fi) {
          var sId = fr.shotId || ("S" + (fi + 1 < 10 ? "0" : "") + (fi + 1));
          var sAngle = fr.shotAngle || "";
          var isAct = fi === reelIdx;
          return (
            '<figure class="vm-sb-card' + (isAct ? " is-active" : "") + '" data-sb-card="' + fi + '">' +
              '<button type="button" class="vm-sb-card__frame"' + sbGradeAttr() + ' data-action="open-preview" data-preview-kind="still" data-preview-idx="' + fi + '" aria-label="' + esc(sId + " " + (fr.label || "") + (sAngle ? " — " + sAngle : "") + " — " + t.preview.tapToExpand) + '">' +
                '<img src="' + esc(frameSrc(fr)) + '" alt="' + esc(fr.label || sId) + '" loading="lazy" draggable="false">' +
                '<span class="vm-sb-card__num" aria-hidden="true">' + esc(sId) + "</span>" +
                '<span class="vm-expand-cue vm-expand-cue--sm" aria-hidden="true">' + SVG_EXPAND + "</span>" +
              "</button>" +
              '<figcaption class="vm-sb-card__meta">' +
                '<strong>' + esc(fr.label || sId) + "</strong>" +
                (sAngle ? '<span>' + esc(sAngle) + "</span>" : "") +
              "</figcaption>" +
            "</figure>"
          );
        }).join("");
        fvMedia =
          '<div class="vm-fvid-card vm-fvid-card--ready vm-sb-reel" id="vm-sb-reel">' +
            '<div class="vm-sb-reel__stage"' + sbGradeAttr() + '>' + slidesHtml + "</div>" +
            renderVideoWatermarkHtml(false) +
            '<span class="vm-preview-pill vm-preview-pill--vid" id="vm-sb-pill" aria-hidden="true">' + esc(curShotId + " · " + curCounter) + "</span>" +
            '<div class="vm-sb-reel__cap">' +
              '<strong id="vm-sb-cap-title">' + esc(curFr.label || "") + "</strong>" +
              '<span id="vm-sb-cap-angle"' + (curAngle ? "" : " hidden") + ">" + esc(curAngle + (curFr.durationHint ? " · " + curFr.durationHint : "")) + "</span>" +
            "</div>" +
            '<div class="vm-sb-reel__controls">' +
              '<button type="button" class="vm-sb-ctrl" data-action="sb-prev" aria-label="' + esc(t.preview.sbPrev) + '">‹</button>' +
              '<button type="button" class="vm-sb-ctrl vm-sb-ctrl--play" id="vm-sb-play-btn" data-action="sb-toggle-play" aria-label="' + esc(reelPaused ? t.preview.sbPlay : t.preview.sbPause) + '">' + (reelPaused ? "▶" : "❚❚") + "</button>" +
              '<button type="button" class="vm-sb-ctrl" data-action="sb-next" aria-label="' + esc(t.preview.sbNext) + '">›</button>' +
            "</div>" +
          "</div>" +
          (session.audioUrl
            ? '<audio id="vm-film-voice-audio" src="' + esc(session.audioUrl) + '" preload="auto"></audio>' +
              '<div class="vm-fvid-voice-row">' +
                '<button type="button" class="vm-btn-ghost vm-btn-ghost--pill" data-action="toggle-film-voice" id="vm-film-voice-btn">' + esc(t.preview.filmVoicePlay) + "</button>" +
              "</div>"
            : "") +
          (fvStyleDiffers
            ? '<div class="vm-sb-regen">' +
                '<p>' + esc(fmt(t.preview.styleMismatchNote, { usedStyle: fvStyleLabel, chosenStyle: getStyleObj().label })) + "</p>" +
                '<button type="button" class="vm-btn-ghost vm-btn-ghost--pill" data-action="regenerate-preview">' + esc(fmt(t.preview.regenerateBtn, { chosenStyle: getStyleObj().label })) + "</button>" +
              "</div>"
            : "") +
          '<p class="vm-preview-vid-note">' + esc(t.preview.videoReadyNote) + "</p>" +
          '<div class="vm-sb-open-note">' +
            '<span class="vm-sb-open-note__badge">' + esc(t.preview.sbOpenLabel) + "</span>" +
            '<p>' + esc(t.preview.sbOpenSub) + "</p>" +
          "</div>" +
          '<div class="vm-sb-sheet-head">' +
            '<h3>' + esc(t.preview.sbSheetTitle) + "</h3>" +
            '<p>' + esc(t.preview.sbSheetSub) + "</p>" +
          "</div>" +
          '<div class="vm-sb-grid" id="vm-sb-grid">' + sheetHtml + "</div>" +
          '<p class="vm-muted-note" style="text-align:center;margin-top:0.65rem">' + esc(t.preview.note) + "</p>";
      } else if (fvLoading) {
        var placeholderCards = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (n) {
          return '<div class="vm-sb-skel"><span>S0' + n + "</span></div>";
        }).join("");
        fvMedia =
          '<div class="vm-sb-loading-wrap" role="status" aria-live="polite">' +
            '<div class="vm-sb-loading-bar-wrap">' +
              '<div class="vm-fvid-bar-track vm-sb-bar-track" aria-hidden="true"><span id="vm-fvid-bar" style="width:' + fvPct + '%"></span></div>' +
              '<p class="vm-sb-loading-meta" id="vm-fvid-timer"><span class="tabular">' + formatTimer(fvElapsed) + "</span> · " + fvPct + "%</p>" +
              '<p class="vm-sb-loading-stage" id="vm-fvid-stage">' + esc(fvStage) + "</p>" +
            "</div>" +
            '<div class="vm-sb-grid vm-sb-grid--skel" aria-hidden="true">' + placeholderCards + "</div>" +
          "</div>";
      } else {
        fvMedia = renderPosterHtml();
      }
      return renderStepWrap("vm-step--wide vm-step--film-preview", (
        '<div class="vm-step-head vm-step-head--tight">' +
          '<p class="eyebrow">' + esc(t.preview.filmEyebrow) + "</p>" +
          "<h2>" + esc(fvTitle) + "</h2>" +
          "<p>" + esc(fvSub) + "</p>" +
        "</div>" +
        fvMedia +
        '<div class="vm-actions vm-actions--center vm-step-cta-dock vm-step-cta-dock--centered">' +
          '<button type="button" class="vm-btn-primary vm-btn-primary--full" data-action="goto" data-target="voice"><span>' + esc(t.preview.filmCta) + "</span>" + SVG_ARROW_RIGHT + "</button>" +
        "</div>"
      ));
    }

    if (step === "poster") {
      var curTitle = getLocalizedPosterTitle(draft, lang);
      return renderStepWrap("vm-step--narrow", (
        '<div class="vm-step-head vm-step-head--tight">' +
          '<p class="eyebrow">' + esc(t.poster.eyebrow) + "</p>" +
          "<h2>" + esc(t.poster.title) + "</h2>" +
          "<p>" + esc(t.poster.sub) + "</p>" +
        "</div>" +
        renderPosterHtml() +
        '<div class="vm-poster-titles">' +
        t.poster.titles.map(function (titleOpt) {
          var sel = curTitle === titleOpt;
          return (
            '<button type="button" class="vm-option" data-poster-title="' + esc(titleOpt) + '" aria-pressed="' + (sel ? "true" : "false") + '">' +
              "<span>" + esc(titleOpt) + "</span>" +
              (sel ? '<span class="vm-option__dot" aria-hidden="true"></span>' : "") +
            "</button>"
          );
        }).join("") +
        "</div>" +
        '<div class="vm-step-cta-dock">' +
          '<button type="button" class="vm-btn-primary vm-btn-primary--full" data-action="goto" data-target="email"><span>' + esc(t.continue) + "</span>" + SVG_ARROW_RIGHT + "</button>" +
        "</div>"
      ));
    }

    if (step === "email") {
      return renderStepWrap("vm-step--narrow", (
        '<div class="vm-step-head">' +
          '<p class="eyebrow">' + esc(t.email.eyebrow) + "</p>" +
          "<h2>" + esc(t.email.title) + "</h2>" +
          "<p>" + esc(t.email.sub) + "</p>" +
        "</div>" +
        alertHtml +
        '<div class="vm-field">' +
          '<label for="vm-email-input">' + esc(t.email.label) + "</label>" +
          '<input id="vm-email-input" class="vm-input" type="email" autocomplete="email" placeholder="' + esc(t.email.placeholder) + '" value="' + esc(draft.email) + '">' +
        "</div>" +
        '<p class="vm-muted-note" style="margin-top:0">' + esc(t.email.disclosure) + "</p>" +
        '<label class="vm-check">' +
          '<input type="checkbox" id="vm-marketing"' + (draft.marketingOptIn ? " checked" : "") + ">" +
          '<span class="vm-check__box" aria-hidden="true">' + SVG_CHECK + "</span>" +
          "<span>" + esc(t.email.marketing) + "</span>" +
        "</label>" +
        '<button type="button" class="vm-btn-primary vm-btn-primary--full" data-action="submit-email"><span>' + esc(t.email.cta) + "</span>" + SVG_ARROW_RIGHT + "</button>"
      ));
    }

    if (step === "preview") {
      var pv = session.preview || { status: "idle", frames: [] };
      var chosenStyle = getStyleObj().label;
      var pStyle = pv.usedStyle ? getStyleObjById(pv.usedStyle).label : chosenStyle;
      var styleDiffers = !!(pv.usedStyle && draft.style !== pv.usedStyle);
      var isReady = pv.status === "ok" && pv.frames.length > 0;
      var isFallback = pv.status === "fallback" || pv.status === "rate_limited";
      var pvTitle = isReady
        ? t.preview.titleReady
        : (isFallback ? t.preview.titleFallback : t.preview.titleLoading);
      var pvSub = isReady
        ? fmt(t.preview.subReady, { n: pv.frames.length, style: pStyle })
        : (pv.status === "rate_limited"
            ? t.preview.subRateLimited
            : (isFallback ? t.preview.subFallback : fmt(t.preview.subLoading, { style: pStyle })));
      var pvid = session.previewVideo || { status: "idle", blobUrl: "", style: "" };
      var hasVideo = pvid.status === "ready" && !!pvid.blobUrl && (!pvid.style || pvid.style === (pv.usedStyle || draft.style));
      var heroIdx = isReady ? pv.frames.findIndex(function (x) { return x && x.slot === "hero"; }) : 0;
      if (heroIdx < 0) heroIdx = 0;
      var pvGridCls = "vm-preview-grid" + (isReady && pv.frames.length === 2 ? " vm-preview-grid--2" : (isReady && pv.frames.length === 1 ? " vm-preview-grid--1" : ""));
      var pvElapsedSec = pv.startedAt ? Math.max(0, Math.floor((Date.now() - pv.startedAt) / 1000)) : 0;
      var pvStage1 = draft.selfieDeferred === true ? t.preview.stage1Deferred : t.preview.stage1;
      var pvStageMsg = pvElapsedSec < 4 ? pvStage1 : (pvElapsedSec < 8 ? t.preview.stage2 : (pvElapsedSec < 13 ? t.preview.stage3 : t.preview.stage4));
      var pvBody = isFallback
        ? renderPosterHtml()
        : (
            '<div class="' + pvGridCls + '" id="vm-preview-grid">' +
            (isReady
              ? pv.frames.map(function (fr, fi) {
                  var isHeroVid = fi === heroIdx && hasVideo;
                  var mediaHtml = isHeroVid
                    ? '<video src="' + esc(pvid.blobUrl) + '" poster="' + esc(fr.dataUrl) + '" autoplay muted loop playsinline webkit-playsinline controlsList="nodownload noplaybackrate" disablePictureInPicture oncontextmenu="return false"></video>' +
                      renderVideoWatermarkHtml(false) +
                      '<span class="vm-preview-pill vm-preview-pill--vid" aria-hidden="true">' + esc(t.preview.videoPill) + "</span>" +
                      '<span class="vm-expand-cue" aria-hidden="true">' + SVG_EXPAND + "</span>"
                    : '<img src="' + esc(frameSrc(fr)) + '" alt="' + esc(fr.label || ("Preview " + (fi + 1))) + '" draggable="false">' +
                      '<span class="vm-preview-pill" aria-hidden="true">' + esc(t.preview.pill) + "</span>" +
                      '<span class="vm-expand-cue" aria-hidden="true">' + SVG_EXPAND + "</span>";
                  return (
                    '<figure class="vm-preview-card' + (isHeroVid ? " vm-preview-card--video" : "") + '">' +
                      '<button type="button" class="vm-preview-card__frame vm-preview-card__frame--zoom" data-action="open-preview" data-preview-kind="' + (isHeroVid ? "video" : "still") + '" data-preview-idx="' + fi + '" aria-label="' + esc((fr.label || t.preview.checkoutStripLabel) + " — " + t.preview.tapToExpand) + '">' + mediaHtml + "</button>" +
                      '<figcaption class="vm-preview-card__cap">' + esc(fr.label || "") + "</figcaption>" +
                    "</figure>"
                  );
                }).join("")
              : [0, 1, 2].map(function () {
                  return (
                    '<div class="vm-preview-card vm-preview-card--loading" aria-hidden="true">' +
                      '<div class="vm-preview-card__frame vm-preview-skeleton"></div>' +
                      '<div class="vm-preview-skeleton-cap"></div>' +
                    "</div>"
                  );
                }).join("")) +
            "</div>" +
            (!isReady
              ? '<div class="vm-preview-progress" aria-hidden="true"><span></span></div>' +
                '<p class="vm-preview-timer" id="vm-preview-timer" role="status" aria-live="polite"><span class="tabular">' + formatTimer(pvElapsedSec) + "</span> · " + esc(pvStageMsg) + "</p>"
              : "") +
            (isReady && pvid.status === "loading"
              ? '<div class="vm-selfie-check-box vm-selfie-check-box--checking vm-preview-vid-status" role="status" aria-live="polite"><span class="vm-selfie-spinner" aria-hidden="true"></span><span>' + esc(t.preview.videoLoading) + "</span></div>"
              : "") +
            (isReady && hasVideo
              ? '<p class="vm-preview-vid-note">' + esc(t.preview.videoReadyNote) + "</p>"
              : "")
          );
      return renderStepWrap("vm-step--wide vm-step--preview", (
        '<div class="vm-step-head vm-step-head--tight" id="vm-preview-head">' +
          '<p class="eyebrow">' + esc(t.preview.eyebrow) + "</p>" +
          "<h2>" + esc(pvTitle) + "</h2>" +
          "<p>" + esc(pvSub) + "</p>" +
        "</div>" +
        '<div id="vm-preview-body">' + pvBody + "</div>" +
        (isReady && styleDiffers
          ? '<p class="vm-preview-style-note">' +
              esc(fmt(t.preview.styleMismatchNote, { usedStyle: pStyle, chosenStyle: chosenStyle })) +
              ' <button type="button" class="vm-btn-link vm-btn-link--inline" data-action="regenerate-preview">' +
                esc(fmt(t.preview.regenerateBtn, { chosenStyle: chosenStyle })) +
              "</button>" +
            "</p>"
          : "") +
        (draft.guests.length && !isFallback
          ? '<p class="vm-preview-guest-note">' + esc(t.preview.guestNote) + "</p>"
          : "") +
        '<p class="vm-muted-note" style="text-align:center;margin:0.35rem 0 0.8rem">' + esc(t.preview.note) + "</p>" +
        '<div class="vm-actions vm-actions--center" style="max-width:420px;width:100%;margin:0 auto">' +
          '<button type="button" class="vm-btn-primary vm-btn-primary--full" data-action="goto" data-target="voice"><span>' + esc(isReady ? t.preview.cta : t.preview.skipToCheckout) + "</span>" + SVG_ARROW_RIGHT + "</button>" +
        "</div>"
      ));
    }

    if (step === "checkout") {
      ensureStripeJs();
      var isDeferredCo = draft.selfieDeferred === true;
      var missingSelfies = !isDeferredCo && session.selfies.length === 0;
      var missingBoard = draft.boardRoute === "upload" && !session.boardFile;
      var missingGuests = !isDeferredCo && draft.guests.some(function (_g, gi) { return !session.guestPhotos[gi] || !session.guestPhotos[gi].file; });
      var missingAudio = draft.audioMode !== "music" && !session.audioFile;
      var blockedCheckout = missingSelfies || missingBoard || missingGuests || missingAudio;
      var activePlan = getPlanObj();
      var secondStyleId = getSecondStyleId();
      var styleLabel = getStyleObj().label;
      var boardSummary = draft.boardRoute === "upload"
        ? t.checkout.summaryBoardUpload
        : fmt(t.checkout.summaryBoardBuild, { n: draft.selectedScenes.length });
      var guestSummary = isDeferredCo
        ? t.people.deferredCastSummary
        : (draft.guests.length
            ? fmt(t.checkout.summaryGuestsMulti, { n: draft.guests.length })
            : t.checkout.summaryGuestsSolo);
      var hero = getHeroImageUrl();
      var previewFrames = (session.preview && session.preview.status === "ok" && session.preview.frames.length)
        ? session.preview.frames
        : [];
      var titleText = getLocalizedPosterTitle(draft, lang);
      var coVid = session.previewVideo || { status: "idle", blobUrl: "", style: "" };
      var coHasVideo = coVid.status === "ready" && !!coVid.blobUrl;
      var coHasCard = previewFrames.length > 0 || coHasVideo;
      var coPosterAttr = previewFrames.length ? ' poster="' + esc(frameSrc(previewFrames[0])) + '"' : "";
      var coVidLabel = (previewFrames.length && previewFrames[0].label) || titleText;
      var coNoteText = fmt(t.preview.videoTeaserLabel, { n: previewFrames.length || 9 });
      if (coHasVideo && coVid.style && coVid.style !== draft.style) {
        coNoteText += " (" + getStyleObjById(coVid.style).label + ")";
      }
      var ticketImgUrl = previewFrames.length ? frameSrc(previewFrames[0]) : hero.url;
      var coVideoSlotInner = coHasVideo
        ? '<video src="' + esc(coVid.blobUrl) + '"' + coPosterAttr + ' autoplay muted loop playsinline webkit-playsinline controlsList="nodownload noplaybackrate" disablePictureInPicture oncontextmenu="return false"></video>' +
          renderVideoWatermarkHtml(true) +
          '<span class="vm-expand-cue vm-expand-cue--sm" aria-hidden="true">' + SVG_EXPAND + "</span>" +
          '<span class="vm-co-video__pill" aria-hidden="true">' + esc(t.preview.videoBadgeShort) + "</span>"
        : (previewFrames.length
            ? '<img src="' + esc(frameSrc(previewFrames[0])) + '" alt="' + esc(previewFrames[0].label || titleText) + '" draggable="false">' +
              '<span class="vm-expand-cue vm-expand-cue--sm" aria-hidden="true">' + SVG_EXPAND + "</span>" +
              (coVid.status === "loading"
                ? '<span class="vm-co-video__pill vm-co-video__pill--loading" role="status" aria-live="polite"><span class="vm-selfie-spinner vm-selfie-spinner--xs" aria-hidden="true"></span><span>' + esc(t.preview.videoPendingShort) + "</span></span>"
                : "")
            : "");
      var coHeroCardHtml = coHasCard
        ? '<div class="vm-co-hero">' +
            '<button type="button" class="vm-co-video' + (coHasVideo ? " vm-co-video--playing" : "") + '"' + (coHasVideo ? "" : sbGradeAttr()) + ' id="vm-co-video-slot" data-action="open-preview" data-preview-kind="' + (coHasVideo ? "video" : "still") + '" data-preview-idx="0" aria-label="' + esc(coVidLabel + " — " + t.preview.tapToExpand) + '">' +
              coVideoSlotInner +
            "</button>" +
            '<div class="vm-co-hero__body">' +
              '<span class="vm-co-hero__kicker">' + esc(t.preview.checkoutStripLabel) + "</span>" +
              '<h2 class="vm-co-hero__title">' + esc(titleText) + "</h2>" +
              '<p class="vm-co-hero__specs">' + esc(activePlan.ticketSpecs) + "</p>" +
              '<p class="vm-co-hero__note" id="vm-co-video-note"' + (previewFrames.length > 1 || coHasVideo ? "" : " hidden") + ">" + esc(coNoteText) + "</p>" +
              (previewFrames.length
                ? '<div class="vm-ticket-strip vm-ticket-strip--co vm-ticket-strip--scroll" aria-label="' + esc(t.preview.checkoutStripLabel) + '">' +
                    previewFrames.slice(0, 9).map(function (fr, fi) {
                      return (
                        '<button type="button" class="vm-ticket-strip__thumb vm-ticket-strip__thumb--co vm-ticket-strip__thumb--btn"' + sbGradeAttr() + ' data-action="open-preview" data-preview-kind="still" data-preview-idx="' + fi + '" aria-label="' + esc(((fr.shotId ? fr.shotId + " · " : "") + (fr.label || ("Shot " + (fi + 1)))) + " — " + t.preview.tapToExpand) + '">' +
                          '<img src="' + esc(frameSrc(fr)) + '" alt="' + esc(fr.label || ("Shot " + (fi + 1))) + '" loading="lazy" draggable="false">' +
                        "</button>"
                      );
                    }).join("") +
                  "</div>"
                : "") +
            "</div>" +
          "</div>"
        : '<div class="vm-ticket vm-ticket--compact">' +
            (ticketImgUrl ? '<img class="vm-ticket__img" src="' + esc(ticketImgUrl) + '" alt="" draggable="false">' : "") +
            '<div class="vm-ticket__scrim" aria-hidden="true"></div>' +
            '<div class="vm-ticket__meta">' +
              '<span class="vm-ticket__kicker">' + esc(t.poster.starring) + "</span>" +
              '<h2 class="vm-ticket__title">' + esc(titleText) + "</h2>" +
              '<p class="vm-ticket__specs">' + esc(activePlan.ticketSpecs) + "</p>" +
              (coVid.status === "loading"
                ? '<span class="vm-co-video__pill vm-co-video__pill--loading vm-co-video__pill--ticket" role="status" aria-live="polite"><span class="vm-selfie-spinner vm-selfie-spinner--xs" aria-hidden="true"></span><span>' + esc(t.preview.videoPendingShort) + "</span></span>"
                : "") +
            "</div>" +
          "</div>";

      var secondStockHtml = activePlan.id === "collector"
        ? '<div class="vm-second-stock">' +
            '<label for="vm-second-style">' + esc(t.checkout.secondStockLabel) + "</label>" +
            '<select id="vm-second-style" class="vm-input vm-input--compact">' +
              t.style.styles.filter(function (s) { return s.id !== draft.style; }).map(function (s) {
                return '<option value="' + esc(s.id) + '"' + (s.id === secondStyleId ? " selected" : "") + ">" + esc(s.label) + "</option>";
              }).join("") +
            "</select>" +
          "</div>"
        : "";

      var plansHtml =
        '<div class="vm-plan-stack" role="radiogroup" aria-label="' + esc(t.checkout.planHeading) + '">' +
        t.checkout.plans.map(function (plan) {
          var sel = plan.id === activePlan.id;
          return (
            '<button type="button" class="vm-plan-card' + (sel ? " is-selected" : "") + '" role="radio" aria-checked="' + (sel ? "true" : "false") + '" data-plan-tier="' + esc(plan.id) + '">' +
              '<div class="vm-plan-card__top">' +
                '<div class="vm-plan-card__left">' +
                  '<span class="vm-plan-card__radio" aria-hidden="true">' + (sel ? SVG_CHECK : "") + "</span>" +
                  '<span class="vm-plan-card__name">' + esc(plan.name) + "</span>" +
                  (plan.tag ? '<span class="vm-option__tag">' + esc(plan.tag) + "</span>" : "") +
                "</div>" +
                '<span class="vm-plan-card__price">' + esc(plan.price) + "</span>" +
              "</div>" +
              '<p class="vm-plan-card__desc">' + esc(plan.summary) + "</p>" +
              (isNewYearBonusActive(plan.id) ? '<p class="vm-plan-bonus">' + esc(t.checkout.nyBonusLine) + "</p>" : "") +
            "</button>"
          );
        }).join("") +
        "</div>";

      var sampleBtnHtml =
        '<button type="button" class="vm-co-sample-btn" data-action="open-sample-film">' +
          SVG_PLAY + "<span>" + esc(t.checkout.watchSampleBtn) + "</span>" +
        "</button>";

      var summaryCardHtml =
        '<div class="vm-summary-card vm-summary-card--compact">' +
          '<div class="vm-summary-section">' +
            '<div class="vm-spec-grid">' +
              '<div><span class="vm-spec-item__label">' + esc(t.checkout.summaryStyle) + '</span><span class="vm-spec-item__val">' + esc(styleLabel) + "</span></div>" +
              '<div><span class="vm-spec-item__label">' + esc(t.checkout.summaryHero) + '</span><span class="vm-spec-item__val">' + esc(getHeroMomentLabel() || t.checkout.summaryHeroFallback) + "</span></div>" +
              '<div><span class="vm-spec-item__label">' + esc(t.checkout.summaryAudio) + '</span><span class="vm-spec-item__val">' + esc(getAudioModeLabel()) + "</span></div>" +
              '<div><span class="vm-spec-item__label">' + esc(t.checkout.summaryBoard) + '</span><span class="vm-spec-item__val">' + esc(boardSummary) + "</span></div>" +
              '<div><span class="vm-spec-item__label">' + esc(t.checkout.summaryGuests) + '</span><span class="vm-spec-item__val">' + esc(guestSummary) + "</span></div>" +
              '<div><span class="vm-spec-item__label">' + esc(t.checkout.deliveryLabel) + '</span><span class="vm-spec-item__val">' + esc(t.checkout.deliveryVal) + "</span></div>" +
            "</div>" +
          "</div>" +
          '<div class="vm-summary-section">' +
            '<div class="vm-delivery-row">' +
              '<div class="vm-delivery-email-group">' +
                '<span class="vm-delivery-row__label">' + esc(t.checkout.emailLabel) + "</span>" +
                '<span class="vm-delivery-email">' + esc(draft.email || "—") + "</span>" +
              "</div>" +
              '<button type="button" class="vm-btn-link vm-btn-link--inline" data-action="goto" data-target="email">' + esc(t.checkout.change) + "</button>" +
            "</div>" +
            '<p class="vm-promo-note">' + esc(t.checkout.discountNote) + "</p>" +
          "</div>" +
        "</div>";

      var showMissingAlerts = !session.mediaHydrating;
      var checkoutAlertsHtml =
        (showMissingAlerts && missingBoard
          ? '<div class="vm-alert" role="alert"><p>' + esc(t.checkout.missingBoard) + '</p><button type="button" class="vm-btn-ghost" data-action="goto" data-target="builder"><span>' + esc(t.checkout.readdBoard) + "</span>" + SVG_ARROW_RIGHT + "</button></div>"
          : "") +
        (showMissingAlerts && missingSelfies
          ? '<div class="vm-alert" role="alert"><p>' + esc(t.checkout.missingSelfies) + '</p><button type="button" class="vm-btn-ghost" data-action="goto" data-target="people"><span>' + esc(t.checkout.readdSelfies) + "</span>" + SVG_ARROW_RIGHT + "</button></div>"
          : "") +
        (showMissingAlerts && !missingSelfies && missingGuests
          ? '<div class="vm-alert" role="alert"><p>' + esc(t.checkout.missingGuests) + '</p><button type="button" class="vm-btn-ghost" data-action="goto" data-target="people"><span>' + esc(t.checkout.readdSelfies) + "</span>" + SVG_ARROW_RIGHT + "</button></div>"
          : "") +
        (showMissingAlerts && missingAudio
          ? '<div class="vm-alert" role="alert"><p>' + esc(t.checkout.missingAudio) + '</p><button type="button" class="vm-btn-ghost" data-action="goto" data-target="voice"><span>' + esc(t.checkout.readdAudio) + "</span>" + SVG_ARROW_RIGHT + "</button></div>"
          : "");

      return (
        renderStudioBar() +
        '<div class="vm-checkout-page" id="vm-checkout-page">' +
          '<div class="vm-step vm-step--narrow vm-step--checkout">' +
            coHeroCardHtml +
            sampleBtnHtml +
            plansHtml +
            secondStockHtml +
            checkoutAlertsHtml +
            '<div id="vm-stripe-slot"></div>' +
          "</div>" +
          '<div class="vm-checkout-dock" id="vm-checkout-dock">' +
            '<div class="vm-checkout-dock__inner">' +
              '<p class="vm-trust-line">' + SVG_SHIELD + "<span>" + esc(t.checkout.trustLine) + "</span></p>" +
              '<div class="vm-notice vm-notice--accent" id="vm-checkout-status" hidden></div>' +
              '<button type="button" class="vm-btn-primary vm-btn-primary--full vm-btn-primary--checkout" data-action="start-checkout"' + (blockedCheckout || session.checkoutBusy ? " disabled" : "") + ">" + SVG_LOCK + "<span>" + esc(fmt(t.checkout.cta, { price: activePlan.price })) + "</span></button>" +
            "</div>" +
          "</div>" +
          '<div class="vm-checkout-meta">' +
            summaryCardHtml +
            '<p class="vm-legal-note">' + t.checkout.termsHtml + "</p>" +
            '<div class="vm-step-reset-wrap">' +
              '<button type="button" class="vm-step-reset-btn" data-action="reset">' + esc(t.resetLink) + "</button>" +
            "</div>" +
          "</div>" +
        "</div>" +
        renderResetModalHtml()
      );
    }

    if (step === "upsells") {
      return renderStepWrap("vm-step--compact", (
        '<div class="vm-step-head">' +
          '<p class="eyebrow">' + esc(t.upsells.eyebrow) + "</p>" +
          "<h2>" + esc(t.upsells.title) + "</h2>" +
          "<p>" + esc(t.upsells.sub) + "</p>" +
        "</div>" +
        '<div class="vm-upsell-list">' +
        t.upsells.items.map(function (it) {
          return (
            '<div class="vm-upsell-card">' +
              "<div><strong>" + esc(it.title) + "</strong><p>" + esc(it.desc) + "</p></div>" +
              '<span class="vm-upsell-card__price">' + esc(it.price) + "</span>" +
            "</div>"
          );
        }).join("") +
        "</div>" +
        '<div class="vm-diff-banner" style="margin-top:1rem">' +
          "<div><h3>" + esc(t.upsells.appTitle) + "</h3><p>" + esc(t.upsells.appSub) + "</p></div>" +
          '<a class="vm-btn-ghost" href="../../' + (lang === "es" ? "descargar/" : "download/") + '">' + esc(t.upsells.appCta) + "</a>" +
        "</div>" +
        '<div class="vm-actions vm-actions--end">' +
          '<button type="button" class="vm-btn-primary" data-action="goto" data-target="landing">' + esc(t.upsells.backHome) + "</button>" +
        "</div>"
      ));
    }

    if (step === "upload_photos") {
      var upCtx = session.uploadCtx;
      var upAdultCount = draft.guests.filter(function (g) { return g.role !== "pet"; }).length;
      var upPetCount = draft.guests.filter(function (g) { return g.role === "pet"; }).length;
      var upAllGuestsHave = draft.guests.every(function (_g, gi) {
        return !!(session.guestPhotos[gi] && session.guestPhotos[gi].file);
      });
      var upHasSelfie = session.selfies.length > 0;
      var upChecking = upHasSelfie && !!(session.selfieCheck && session.selfieCheck.status === "checking");
      var upHasErrors = hasSelfieCheckErrors();
      var upReady = upHasSelfie && draft.consent18 && upAllGuestsHave && !session.uploadBusy && !upChecking && !upHasErrors;
      var upHint = "";
      if (upChecking) upHint = t.people.checking;
      else if (upHasErrors) upHint = t.people.hintFixSelfie;
      else if (!upHasSelfie && !draft.consent18) upHint = t.people.hintBoth;
      else if (!upHasSelfie) upHint = t.people.hintSelfie;
      else if (!upAllGuestsHave) upHint = t.people.hintGuest;
      else if (!draft.consent18) upHint = t.people.hintConsent;
      var upGuestRows = draft.guests.map(function (g, gi) {
        var gp = session.guestPhotos[gi];
        var label = g.role === "partner" ? t.people.partnerLabel : (g.role === "pet" ? t.people.petLabel : t.people.friendLabel);
        return (
          '<div class="vm-guest-row">' +
            '<div class="vm-guest-head"><span>' + esc(label) + '</span><button type="button" class="vm-btn-link" data-remove-guest="' + gi + '">' + esc(t.people.remove) + "</button></div>" +
            '<input class="vm-input" type="text" placeholder="' + esc(t.people.firstName) + '" value="' + esc(g.name || "") + '" data-guest-name="' + gi + '">' +
            '<div class="vm-guest-photo-row">' +
              (gp && gp.url ? '<img src="' + esc(gp.url) + '" alt="' + esc(g.name || label) + '">' : "") +
              '<label class="vm-btn-ghost" style="cursor:pointer">' +
                '<input type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif,image/avif,.jpg,.jpeg,.png,.webp,.heic,.heif,.avif" style="display:none" data-guest-file="' + gi + '">' +
                esc(gp ? gp.name : t.people.addPhoto) +
              "</label>" +
            "</div>" +
          "</div>"
        );
      }).join("");
      var upBodyHtml = "";
      if (session.uploadDone) {
        upBodyHtml =
          '<p class="vm-muted-note" style="text-align:center">' + esc(t.people.uploadPageDoneSub) + "</p>" +
          '<div class="vm-actions vm-actions--center" style="margin-top:1rem">' +
            '<button type="button" class="vm-btn-primary" data-action="finish-home">' + esc(t.confirmed.backHome) + "</button>" +
          "</div>";
      } else if (session.uploadLoading) {
        upBodyHtml = '<p class="vm-muted-note" style="text-align:center">' + esc(t.people.uploadPageLoading) + "</p>";
      } else if (session.uploadError && !upCtx) {
        upBodyHtml = '<div class="vm-alert" role="alert"><p>' + esc(session.uploadError) + "</p></div>";
      } else if (upCtx && !upCtx.paid) {
        upBodyHtml = '<div class="vm-alert" role="alert"><p>' + esc(t.people.uploadPageUnpaid) + "</p></div>";
      } else {
        upBodyHtml =
          (upCtx && upCtx.photosSubmittedAt ? '<div class="vm-notice"><p style="margin:0">' + esc(t.people.uploadPageAlreadyNote) + "</p></div>" : "") +
          (session.uploadError ? '<div class="vm-alert" role="alert"><p>' + esc(session.uploadError) + "</p></div>" : "") +
          alertHtml +
          '<label class="vm-upload-zone">' +
            '<input type="file" id="vm-selfie-files" accept="image/jpeg,image/png,image/webp,image/heic,image/heif,image/avif,.jpg,.jpeg,.png,.webp,.heic,.heif,.avif" multiple>' +
            '<span class="vm-upload-zone__well" aria-hidden="true">' + SVG_PORTRAIT + "</span>" +
            '<span class="vm-upload-zone__title">' + esc(t.people.dropTitle) + "</span>" +
            '<span class="vm-upload-zone__sub">' + esc(t.people.dropSub) + "</span>" +
            '<span class="vm-upload-zone__btn">' + SVG_CAMERA + "<span>" + esc(t.people.dropBtn) + "</span></span>" +
          "</label>" +
          (session.selfies.length
            ? '<div class="vm-thumbs" id="vm-selfie-thumbs">' + session.selfies.map(function (sf, si) {
                var upBadgeHtml = renderSelfieThumbBadge(si);
                return '<div class="vm-thumb-wrap" data-selfie-idx="' + si + '"><img src="' + esc(sf.url) + '" alt="Selfie ' + (si + 1) + '">' + upBadgeHtml + '<button type="button" class="vm-thumb-remove" data-remove-selfie="' + si + '" aria-label="' + esc(t.people.remove) + '">' + SVG_X + "</button></div>";
              }).join("") + "</div>" +
              '<div id="vm-selfie-check-slot">' + renderSelfieCheckHtml() + "</div>"
            : '<div id="vm-selfie-check-slot"></div>') +
          '<label class="vm-check' + (session.consentHighlight && !draft.consent18 ? " is-attention" : "") + '" id="vm-consent-label">' +
            '<input type="checkbox" id="vm-consent"' + (draft.consent18 ? " checked" : "") + ">" +
            '<span class="vm-check__box" aria-hidden="true">' + SVG_CHECK + "</span>" +
            "<span>" + esc(t.people.consent) + "</span>" +
          "</label>" +
          '<div class="vm-guests-section">' +
            '<p style="font-weight:700;margin:0 0 0.1rem;font-size:0.9rem;color:var(--vm-ink)">' + esc(t.people.guestHeading) + "</p>" +
            '<p class="vm-muted-note" style="margin:0 0 0.5rem">' + esc(t.people.guestSub) + "</p>" +
            '<div class="vm-guests-btns">' +
              (upAdultCount < 3 ? '<button type="button" class="vm-btn-ghost vm-btn-ghost--pill" data-add-guest="partner">' + esc(t.people.addPartner) + "</button>" : "") +
              (upAdultCount < 3 ? '<button type="button" class="vm-btn-ghost vm-btn-ghost--pill" data-add-guest="friend">' + esc(t.people.addFriend) + "</button>" : "") +
              (upPetCount < 1 ? '<button type="button" class="vm-btn-ghost vm-btn-ghost--pill" data-add-guest="pet">' + esc(t.people.addPet) + "</button>" : "") +
            "</div>" +
            upGuestRows +
          "</div>" +
          '<div class="vm-step-cta-dock">' +
            '<p class="vm-pending-hint" id="vm-people-hint"' + (upHint ? "" : " hidden") + ">" + esc(upHint) + "</p>" +
            '<button type="button" class="vm-btn-primary vm-btn-primary--full' + (upReady ? "" : " is-pending") + '" data-action="submit-deferred-photos"' + (session.uploadBusy || upChecking || upHasErrors ? " disabled" : "") + ' aria-disabled="' + (!upReady) + '"><span>' + esc(session.uploadBusy ? t.people.uploadPageSubmitting : (upChecking ? t.people.checking : t.people.uploadPageSubmit)) + "</span>" + (upChecking ? "" : SVG_ARROW_RIGHT) + "</button>" +
          "</div>";
      }
      return renderStepWrap("vm-step--compact vm-step--people", (
        '<div class="vm-step-head vm-step-head--tight">' +
          "<h2>" + esc(session.uploadDone ? t.people.uploadPageDoneTitle : t.people.uploadPageTitle) + "</h2>" +
          (session.uploadDone ? "" : "<p>" + esc(t.people.uploadPageSub) + "</p>") +
        "</div>" +
        (session.orderId
          ? '<div class="vm-info-rows" style="margin-bottom:0.8rem"><div class="vm-info-row"><span>' + esc(t.confirmed.orderRef) + '</span><strong class="tabular">' + esc(session.orderId.slice(0, 8).toUpperCase()) + "</strong></div></div>"
          : "") +
        upBodyHtml
      ));
    }

    if (step === "confirmed") {
      var st = session.orderStatus;
      var paid = !!(st && st.paid);
      var rush = !!(st && st.rushDelivery);
      var needsPhotos = !!(paid && st.needsPhotos && st.uploadToken);
      var waitingRush = (session.upsellReturned === "express" || session.upsellReturned === "rush") && !rush && !session.orderError;
      var deliveryMsg = needsPhotos ? t.confirmed.deliveryAfterPhotos : (rush ? t.confirmed.deliveryRush : t.confirmed.deliveryStandard);
      var uploadLinkUrl = needsPhotos
        ? (window.location.pathname + "?order=" + encodeURIComponent(session.orderId) + "&upload_token=" + encodeURIComponent(st.uploadToken))
        : "";
      return renderStepWrap("vm-step--compact", (
        '<div class="vm-step-head">' +
          "<h2>" + esc(paid ? t.confirmed.titlePaid : t.confirmed.titlePending) + "</h2>" +
          (paid ? "" : "<p>" + esc(t.confirmed.subPending) + "</p>") +
        "</div>" +
        (needsPhotos
          ? '<div class="vm-upload-cta-card" role="region" aria-label="' + esc(t.confirmed.uploadNeededTitle) + '">' +
              "<strong>" + esc(t.confirmed.uploadNeededTitle) + "</strong>" +
              "<p>" + esc(t.confirmed.uploadNeededSub) + "</p>" +
              '<a class="vm-btn-primary vm-btn-primary--full" href="' + esc(uploadLinkUrl) + '"><span>' + esc(t.confirmed.uploadNeededBtn) + "</span>" + SVG_ARROW_RIGHT + "</a>" +
            "</div>"
          : "") +
        (paid
          ? '<div class="vm-notice vm-notice--accent" role="status"><strong>' + esc(deliveryMsg) + "</strong></div>" +
            (waitingRush ? '<p class="vm-muted-note" style="text-align:center">' + esc(t.confirmed.rushConfirming) + "</p>" : "") +
            '<p class="vm-muted-note" style="text-align:center;color:var(--vm-muted)">' + esc(t.confirmed.emailNote) + "</p>"
          : "") +
        (session.orderError ? '<div class="vm-alert" role="alert"><p>' + esc(session.orderError) + "</p></div>" : "") +
        (session.orderId
          ? '<div class="vm-info-rows"><div class="vm-info-row"><span>' + esc(t.confirmed.orderRef) + '</span><strong class="tabular">' + esc(session.orderId.slice(0, 8).toUpperCase()) + "</strong></div></div>"
          : "") +
        (paid
          ? (function () {
              var hasFreeBook = st.freeVisionBookBonus === true || isNewYearBonusActive(st.planTier || draft.planTier);
              var visibleUpsells = t.upsells.items.filter(function (it) {
                return !(it.id === "vision_book" && hasFreeBook);
              });
              return (
                '<p style="font-weight:700;margin:1.25rem 0 0.45rem;font-size:0.95rem;color:var(--vm-ink)">' + esc(t.confirmed.upsellTitle) + "</p>" +
                (hasFreeBook ? '<p class="vm-plan-bonus vm-plan-bonus--confirmed">' + esc(t.checkout.nyBonusIncluded) + "</p>" : "") +
                '<div class="vm-upsell-list">' +
                visibleUpsells.map(function (it) {
                  var owned = (it.id === "express" && st.rushDelivery) ||
                    (it.id === "vision_book" && st.upsellVisionBook) ||
                    (it.id === "future_letter" && st.upsellFutureLetter) ||
                    (it.id === "custom_song" && st.upsellCustomSong);
                  var letterBox = (it.id === "future_letter" && !owned)
                    ? '<div class="vm-letter-wrap">' +
                        '<label for="vm-future-letter">' + esc(t.upsells.letterLabel) + "</label>" +
                        '<textarea id="vm-future-letter" class="vm-input vm-letter-input" maxlength="400" rows="3" placeholder="' + esc(t.upsells.letterPlaceholder) + '">' + esc(draft.futureLetterText || "") + "</textarea>" +
                        '<span class="vm-letter-count" id="vm-letter-count">' + esc(fmt(t.upsells.letterCount, { n: (draft.futureLetterText || "").length })) + "</span>" +
                      "</div>"
                    : "";
                  return (
                    '<div class="vm-upsell-card' + (it.id === "future_letter" && !owned ? " vm-upsell-card--stacked" : "") + '">' +
                      '<div class="vm-upsell-card__row">' +
                        "<div><strong>" + esc(it.title) + "</strong><p>" + esc(it.desc) + "</p></div>" +
                        (owned
                          ? '<span class="vm-option__tag">' + esc(t.confirmed.included) + "</span>"
                          : '<button type="button" class="vm-btn-ghost" data-buy-upsell="' + esc(it.id) + '"' + (session.upsellBusy ? " disabled" : "") + ">" + esc(session.upsellBusy === it.id ? "…" : t.confirmed.addBtn + " " + it.price) + "</button>") +
                      "</div>" +
                      letterBox +
                    "</div>"
                  );
                }).join("") +
                "</div>"
              );
            })()
          : "") +
        '<div class="vm-diff-banner" style="margin-top:1rem">' +
          "<div><h3>" + esc(t.upsells.appTitle) + "</h3><p>" + esc(t.upsells.appSub) + "</p></div>" +
          '<a class="vm-btn-ghost" href="../../' + (lang === "es" ? "descargar/" : "download/") + '">' + esc(t.upsells.appCta) + "</a>" +
        "</div>" +
        '<div class="vm-actions vm-actions--center">' +
          '<button type="button" class="vm-btn-primary" data-action="finish-home">' + esc(t.confirmed.backHome) + "</button>" +
        "</div>"
      ));
    }

    return "";
  }

  function captureFocusSelector() {
    var el = document.activeElement;
    if (!el || !root.contains(el)) return "";
    var attrs = [
      "data-multi-word", "data-cat", "data-scene", "data-layout",
      "data-style", "data-ending", "data-audio-mode", "data-poster-title",
      "data-action", "data-add-guest", "data-remove-guest", "data-remove-selfie",
    ];
    for (var i = 0; i < attrs.length; i++) {
      var val = el.getAttribute(attrs[i]);
      if (val != null) {
        return "[" + attrs[i] + '="' + val.replace(/"/g, '\\"') + '"]';
      }
    }
    return el.id ? "#" + el.id : "";
  }

  function render() {
    var onLanding = draft.step === "landing";
    document.body.setAttribute("data-vm-mode", onLanding ? "landing" : "studio");
    if (LANDING_EL) LANDING_EL.hidden = !onLanding;
    root.hidden = onLanding;
    if (onLanding || draft.step !== "builder") {
      detachSceneInfiniteScroll();
    }
    if (onLanding) {
      root.innerHTML = "";
      return;
    }
    var focusSel = (session.wishComposerOpen || session.resetModalOpen) ? "" : captureFocusSelector();
    root.innerHTML = renderStep();
    bindStepInputs();
    if (focusSel) {
      var nextEl = root.querySelector(focusSel);
      if (nextEl && typeof nextEl.focus === "function") {
        nextEl.focus({ preventScroll: true });
      }
    }
  }

  function startAudioMeter(stream) {
    stopAudioMeter();
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      var ctx = new AC();
      var src = ctx.createMediaStreamSource(stream);
      var analyser = ctx.createAnalyser();
      analyser.fftSize = 64;
      src.connect(analyser);
      session.audioCtx = ctx;
      session.analyser = analyser;
      var bins = new Uint8Array(analyser.frequencyBinCount);
      var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      function tick() {
        if (!session.isRecording || !session.analyser) return;
        analyser.getByteFrequencyData(bins);
        var bars = root.querySelectorAll(".vm-rec-wave span");
        if (!reduceMotion && bars.length) {
          for (var i = 0; i < bars.length; i++) {
            var val = bins[(i + 1) % bins.length] || 0;
            var scale = 0.22 + (val / 255) * 0.92;
            bars[i].style.transform = "scaleY(" + scale.toFixed(2) + ")";
          }
        }
        session.waveRaf = requestAnimationFrame(tick);
      }
      session.waveRaf = requestAnimationFrame(tick);
    } catch (_e) {
      /* gracefully fall back to static bars */
    }
  }

  function isInAppWebView() {
    var ua = (navigator.userAgent || "").toLowerCase();
    return /bytedance|tiktok|musical_ly|instagram|fbav|fban|fb_iab|line\/|snapchat|micromessenger|twitter|linkedinapp|; wv\)/.test(ua);
  }

  function pickSupportedAudioMime() {
    if (typeof MediaRecorder === "undefined" || typeof MediaRecorder.isTypeSupported !== "function") {
      return "";
    }
    var candidates = [
      "audio/webm;codecs=opus",
      "audio/webm",
      "audio/mp4;codecs=mp4a.40.2",
      "audio/mp4",
      "audio/aac",
      "audio/ogg;codecs=opus",
      "audio/ogg",
    ];
    for (var i = 0; i < candidates.length; i++) {
      try {
        if (MediaRecorder.isTypeSupported(candidates[i])) return candidates[i];
      } catch (_e) { /* ignore */ }
    }
    return "";
  }

  function cleanMimeAndExt(rawMime) {
    var base = String(rawMime || "").split(";")[0].trim().toLowerCase();
    if (base === "audio/mp4" || base === "audio/x-m4a" || base === "audio/m4a") {
      return { mime: "audio/mp4", ext: "m4a" };
    }
    if (base === "audio/aac" || base === "audio/x-aac") {
      return { mime: "audio/aac", ext: "aac" };
    }
    if (base === "audio/ogg" || base === "audio/opus") {
      return { mime: "audio/ogg", ext: "ogg" };
    }
    if (base === "audio/wav" || base === "audio/x-wav" || base === "audio/wave") {
      return { mime: "audio/wav", ext: "wav" };
    }
    if (base === "audio/mpeg" || base === "audio/mp3") {
      return { mime: "audio/mpeg", ext: "mp3" };
    }
    return { mime: "audio/webm", ext: "webm" };
  }

  function encodeWavMono16(chunks, sampleRate) {
    var totalLen = 0;
    for (var i = 0; i < chunks.length; i++) totalLen += chunks[i].length;
    var buffer = new ArrayBuffer(44 + totalLen * 2);
    var view = new DataView(buffer);
    function writeStr(off, s) {
      for (var k = 0; k < s.length; k++) view.setUint8(off + k, s.charCodeAt(k));
    }
    writeStr(0, "RIFF");
    view.setUint32(4, 36 + totalLen * 2, true);
    writeStr(8, "WAVE");
    writeStr(12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true); // PCM
    view.setUint16(22, 1, true); // mono
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeStr(36, "data");
    view.setUint32(40, totalLen * 2, true);
    var offset = 44;
    for (var c = 0; c < chunks.length; c++) {
      var arr = chunks[c];
      for (var j = 0; j < arr.length; j++) {
        var s = Math.max(-1, Math.min(1, arr[j]));
        view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
        offset += 2;
      }
    }
    return new Blob([buffer], { type: "audio/wav" });
  }

  function trackMicError(err, errorKind, stage) {
    trackPostHog("vm_voice_record_error", {
      error_name: (err && err.name) ? String(err.name) : "",
      error_message: (err && err.message) ? String(err.message).slice(0, 180) : "",
      error_kind: errorKind || "unknown",
      stage: stage || "unknown",
      is_webview: isInAppWebView(),
      has_get_user_media: !!(navigator.mediaDevices && typeof navigator.mediaDevices.getUserMedia === "function"),
      has_media_recorder: typeof MediaRecorder !== "undefined",
      lang: lang,
    });
  }

  function classifyMicErrorInfo(err) {
    if (window.isSecureContext === false && location.hostname !== "localhost" && location.hostname !== "127.0.0.1") {
      return { message: t.voice.recInsecure, kind: "insecure" };
    }
    var name = (err && err.name) || "";
    var inWebView = isInAppWebView();
    if (name === "NotAllowedError" || name === "PermissionDeniedError" || name === "SecurityError") {
      return { message: inWebView ? t.voice.recWebViewDenied : t.voice.recDenied, kind: "denied" };
    }
    if (name === "NotFoundError" || name === "DevicesNotFoundError") {
      return { message: t.voice.recNoMic, kind: "nomic" };
    }
    if (inWebView) {
      return { message: t.voice.recWebView, kind: "webview" };
    }
    return { message: t.voice.recUnsupported, kind: "unsupported" };
  }

  function copyCurrentPageLink() {
    var url = window.location.href;
    function markCopied() {
      session.linkCopied = true;
      if (session.linkCopyTimer) clearTimeout(session.linkCopyTimer);
      render();
      session.linkCopyTimer = setTimeout(function () {
        session.linkCopied = false;
        session.linkCopyTimer = null;
        if (draft.step === "voice") render();
      }, 3000);
    }
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      navigator.clipboard.writeText(url).then(markCopied).catch(function () {
        try {
          var ta = document.createElement("textarea");
          ta.value = url;
          ta.setAttribute("readonly", "");
          ta.style.position = "fixed";
          ta.style.opacity = "0";
          document.body.appendChild(ta);
          ta.select();
          document.execCommand("copy");
          document.body.removeChild(ta);
          markCopied();
        } catch (_e) { /* ignore */ }
      });
      return;
    }
    try {
      var ta = document.createElement("textarea");
      ta.value = url;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      markCopied();
    } catch (_e) { /* ignore */ }
  }

  function requestAudioStream() {
    var md = navigator.mediaDevices;
    if (!md || typeof md.getUserMedia !== "function") {
      return Promise.reject({ name: "NotSupportedError", message: "mediaDevices.getUserMedia unavailable" });
    }
    return md.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
    }).catch(function (err) {
      var name = (err && err.name) || "";
      if (name === "OverconstrainedError" || name === "TypeError" || name === "AbortError" || name === "NotReadableError") {
        return md.getUserMedia({ audio: true });
      }
      throw err;
    });
  }

  function finishRecordingBlob(blob, mime, ext, elapsedSec, recorderKind) {
    if (!blob || blob.size === 0) {
      session.recError = t.voice.recEmpty;
      session.recErrorKind = "empty";
      session.recSeconds = 0;
      trackMicError({ name: "EmptyBlobError", message: "Recorded blob empty" }, "empty", "empty_blob");
      render();
      return;
    }
    var dur = Math.max(0.2, elapsedSec || session.recSeconds || 0);
    var displacedPrevUrl = session.prevAudioUrl;
    var oldFile = session.audioFile;
    var oldUrl = session.audioUrl;
    var oldDur = session.audioDurationSec || 0;
    session.audioDurationSec = dur;
    session.recSeconds = 0;
    session.recError = "";
    session.recErrorKind = "";
    session.validationErr = "";
    if (draft.audioMode === "music") {
      draft.audioMode = "subliminal";
      saveDraft(draft);
    }
    trackPostHog("vm_voice_record_completed", {
      recorder: recorderKind || session.activeRecorderKind || "unknown",
      duration_sec: Math.round(dur * 10) / 10,
      size_bytes: blob.size,
      mime: mime || "",
      is_webview: isInAppWebView(),
      lang: lang,
    });
    session.activeRecorderKind = "";
    if (oldFile && oldUrl) {
      session.prevAudioFile = oldFile;
      session.prevAudioUrl = oldUrl;
      session.prevAudioDurationSec = oldDur;
    } else {
      displacedPrevUrl = displacedPrevUrl || oldUrl;
    }
    session.audioTouched = true;
    session.audioFile = new File([blob], "affirmation." + ext, { type: mime });
    session.audioUrl = URL.createObjectURL(blob);
    idbSaveAudio(session.audioFile, dur);
    savePreviewVoiceToS3(session.audioFile);
    render();
    if (displacedPrevUrl && displacedPrevUrl !== session.prevAudioUrl) {
      revokeSoon(displacedPrevUrl);
    }
  }

  function updateRecordingTick() {
    var elapsed = session.recStartMs ? Math.floor((Date.now() - session.recStartMs) / 1000) : session.recSeconds + 1;
    session.recSeconds = Math.min(60, Math.max(0, elapsed));
    if (session.recSeconds >= 60 && session.isRecording) {
      stopAndCommitRecording();
      return;
    }
    var timerEl = document.getElementById("vm-rec-timer");
    if (timerEl) timerEl.textContent = formatTimer(session.recSeconds) + " / 1:00";
    var ringEl = document.getElementById("vm-dial-ring");
    if (ringEl) {
      var offset = Math.max(0, 1 - session.recSeconds / 60).toFixed(4);
      ringEl.setAttribute("stroke-dashoffset", offset);
    }
  }

  function stopAndCommitRecording() {
    if (session.pcmRecorder) {
      var p = session.pcmRecorder;
      session.pcmRecorder = null;
      stopAudioMeter();
      clearInterval(session.recTimer);
      session.recTimer = null;
      session.isRecording = false;
      var elapsedPcm = session.recStartMs ? (Date.now() - session.recStartMs) / 1000 : session.recSeconds;
      session.recStartMs = 0;
      var pcmChunks = p.samples || [];
      var sr = (p.ctx && p.ctx.sampleRate) || 44100;
      try {
        if (p.processor) { p.processor.onaudioprocess = null; p.processor.disconnect(); }
        if (p.source) p.source.disconnect();
        if (p.gain) p.gain.disconnect();
        if (p.stream) p.stream.getTracks().forEach(function (tr) { tr.stop(); });
        if (p.ctx) p.ctx.close();
      } catch (_e) { /* ignore */ }
      var wavBlob = pcmChunks.length ? encodeWavMono16(pcmChunks, sr) : null;
      finishRecordingBlob(wavBlob, "audio/wav", "wav", elapsedPcm, "pcm");
      return;
    }
    if (session.mediaRecorder && session.mediaRecorder.state !== "inactive") {
      try {
        if (typeof session.mediaRecorder.requestData === "function") {
          session.mediaRecorder.requestData();
        }
      } catch (_e) { /* ignore */ }
      session.mediaRecorder.stop();
    }
  }

  function startPcmFallbackRecorder(stream) {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) throw new Error("No AudioContext");
    var ctx = new AC();
    if (ctx.state === "suspended" && typeof ctx.resume === "function") {
      ctx.resume().catch(function () { /* ignore */ });
    }
    var source = ctx.createMediaStreamSource(stream);
    var processor = ctx.createScriptProcessor(4096, 1, 1);
    var gain = ctx.createGain();
    gain.gain.value = 0;
    var samples = [];
    processor.onaudioprocess = function (ev) {
      if (!session.isRecording) return;
      var ch = ev.inputBuffer.getChannelData(0);
      samples.push(new Float32Array(ch));
    };
    source.connect(processor);
    processor.connect(gain);
    gain.connect(ctx.destination);
    session.pcmRecorder = { ctx: ctx, source: source, processor: processor, gain: gain, stream: stream, samples: samples };
    session.activeRecorderKind = "pcm";
    session.isRecording = true;
    session.recSeconds = 0;
    session.recStartMs = Date.now();
    session.recTimer = setInterval(updateRecordingTick, 500);
    trackPostHog("vm_voice_record_started", {
      recorder: "pcm",
      is_webview: isInAppWebView(),
      audio_mode: draft.audioMode,
      lang: lang,
    });
    render();
  }

  function toggleRecording() {
    if (session.isRecording) {
      stopAndCommitRecording();
      return;
    }
    if (window.isSecureContext === false && location.hostname !== "localhost" && location.hostname !== "127.0.0.1") {
      session.recError = t.voice.recInsecure;
      session.recErrorKind = "insecure";
      trackMicError({ name: "InsecureContextError", message: "Recording requires HTTPS" }, "insecure", "preflight");
      render();
      return;
    }
    if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== "function") {
      var missingInfo = isInAppWebView()
        ? { message: t.voice.recWebView, kind: "webview" }
        : { message: t.voice.recUnsupported, kind: "unsupported" };
      session.recError = missingInfo.message;
      session.recErrorKind = missingInfo.kind;
      trackMicError({ name: "NotSupportedError", message: "mediaDevices.getUserMedia unavailable" }, missingInfo.kind, "preflight");
      render();
      return;
    }
    session.recError = "";
    session.recErrorKind = "";
    requestAudioStream().then(function (stream) {
      var chosenMime = pickSupportedAudioMime();
      var mr = null;
      if (typeof MediaRecorder !== "undefined") {
        try {
          mr = chosenMime ? new MediaRecorder(stream, { mimeType: chosenMime }) : new MediaRecorder(stream);
        } catch (_e) {
          try { mr = new MediaRecorder(stream); } catch (_e2) { mr = null; }
        }
      }
      if (!mr) {
        try {
          startPcmFallbackRecorder(stream);
        } catch (setupErr) {
          try { stream.getTracks().forEach(function (tr) { tr.stop(); }); } catch (_s) { /* ignore */ }
          var pcmInfo = classifyMicErrorInfo(setupErr);
          session.recError = pcmInfo.message;
          session.recErrorKind = pcmInfo.kind;
          trackMicError(setupErr, pcmInfo.kind, "setup");
          render();
        }
        return;
      }
      session.recChunks = [];
      session.recSeconds = 0;
      session.recStartMs = Date.now();
      session.mediaRecorder = mr;
      session.activeRecorderKind = "mediarecorder";
      session.isRecording = true;
      mr.ondataavailable = function (ev) {
        if (ev.data && ev.data.size > 0) session.recChunks.push(ev.data);
      };
      mr.onerror = function (ev) {
        var rErr = (ev && ev.error) || { name: "MediaRecorderError", message: "MediaRecorder error" };
        stopAudioMeter();
        clearInterval(session.recTimer);
        session.recTimer = null;
        session.isRecording = false;
        session.recStartMs = 0;
        session.mediaRecorder = null;
        session.activeRecorderKind = "";
        try { stream.getTracks().forEach(function (tr) { tr.stop(); }); } catch (_s) { /* ignore */ }
        var rInfo = classifyMicErrorInfo(rErr);
        session.recError = rInfo.message;
        session.recErrorKind = rInfo.kind;
        trackMicError(rErr, rInfo.kind, "recorder_error");
        render();
      };
      mr.onstop = function () {
        stopAudioMeter();
        clearInterval(session.recTimer);
        session.recTimer = null;
        session.isRecording = false;
        var elapsedSec = session.recStartMs ? (Date.now() - session.recStartMs) / 1000 : session.recSeconds;
        session.recStartMs = 0;
        stream.getTracks().forEach(function (tr) { tr.stop(); });
        var rawMime = mr.mimeType || chosenMime || (session.recChunks[0] && session.recChunks[0].type) || "audio/webm";
        var info = cleanMimeAndExt(rawMime);
        var blob = new Blob(session.recChunks, { type: info.mime });
        session.mediaRecorder = null;
        finishRecordingBlob(blob, info.mime, info.ext, elapsedSec, "mediarecorder");
      };
      try {
        try {
          mr.start(250);
        } catch (_e) {
          mr.start();
        }
      } catch (startErr) {
        session.isRecording = false;
        session.recStartMs = 0;
        session.mediaRecorder = null;
        session.activeRecorderKind = "";
        try { stream.getTracks().forEach(function (tr) { tr.stop(); }); } catch (_s) { /* ignore */ }
        var startInfo = classifyMicErrorInfo(startErr);
        session.recError = startInfo.message;
        session.recErrorKind = startInfo.kind;
        trackMicError(startErr, startInfo.kind, "setup");
        render();
        return;
      }
      session.recTimer = setInterval(updateRecordingTick, 500);
      trackPostHog("vm_voice_record_started", {
        recorder: "mediarecorder",
        is_webview: isInAppWebView(),
        audio_mode: draft.audioMode,
        lang: lang,
      });
      render();
      startAudioMeter(stream);
    }).catch(function (err) {
      var errInfo = classifyMicErrorInfo(err);
      session.recError = errInfo.message;
      session.recErrorKind = errInfo.kind;
      trackMicError(err, errInfo.kind, "get_user_media");
      render();
    });
  }

  window.addEventListener("pagehide", function () {
    if (session.isRecording) stopActiveRecording();
  });

  function generateOrderId() {
    if (window.crypto && typeof window.crypto.randomUUID === "function") {
      return window.crypto.randomUUID();
    }
    return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (c) {
      var r = (Math.random() * 16) | 0;
      return (c === "x" ? r : (r & 0x3) | 0x8).toString(16);
    });
  }

  function inferExt(file, fallback) {
    var name = (file && file.name) || "";
    var dot = name.lastIndexOf(".");
    if (dot !== -1 && dot < name.length - 1) {
      return name.slice(dot + 1).replace(/[^a-z0-9]/gi, "").slice(0, 8).toLowerCase() || fallback;
    }
    var mime = ((file && file.type) || "").split(";")[0].toLowerCase();
    var map = {
      "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp",
      "image/heic": "heic", "image/heif": "heif", "image/avif": "avif",
      "audio/webm": "webm", "audio/mp4": "m4a", "audio/mpeg": "mp3",
      "audio/wav": "wav", "audio/m4a": "m4a", "audio/ogg": "ogg",
    };
    return map[mime] || fallback;
  }

  function inferContentType(file, fallback) {
    var raw = ((file && file.type) || "").split(";")[0].trim().toLowerCase();
    if (raw === "image/jpg") return "image/jpeg";
    if (raw) return raw;
    var ext = inferExt(file, "");
    var map = {
      jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp",
      heic: "image/heic", heif: "image/heif", avif: "image/avif",
      webm: "audio/webm", m4a: "audio/mp4", mp4: "audio/mp4", mp3: "audio/mpeg",
      wav: "audio/wav", ogg: "audio/ogg", opus: "audio/opus", aac: "audio/aac",
      flac: "audio/flac", caf: "audio/x-caf", "3gp": "audio/3gpp",
    };
    return map[ext] || fallback;
  }

  function fetchWithTimeout(url, opts, timeoutMs) {
    var ms = timeoutMs || 25000;
    if (typeof window.AbortController !== "function") {
      return fetch(url, opts);
    }
    var ctrl = new window.AbortController();
    var timer = window.setTimeout(function () { ctrl.abort(); }, ms);
    var merged = Object.assign({}, opts || {}, { signal: ctrl.signal });
    return fetch(url, merged).finally(function () {
      window.clearTimeout(timer);
    });
  }

  function uploadOrderAssets(orderId, opts) {
    var onlyPhotos = !!(opts && opts.onlyPhotos);
    var specs = [];
    if (!onlyPhotos && draft.boardRoute === "upload" && session.boardFile) {
      specs.push({
        role: "board",
        file: session.boardFile,
        contentType: inferContentType(session.boardFile, "image/jpeg"),
        ext: inferExt(session.boardFile, "jpg"),
      });
    }
    if (onlyPhotos || draft.selfieDeferred !== true) {
      session.selfies.forEach(function (sf, idx) {
        if (!sf || !sf.file) return;
        specs.push({
          role: "selfie-" + (idx + 1),
          selfieIdx: idx,
          file: sf.file,
          contentType: inferContentType(sf.file, "image/jpeg"),
          ext: inferExt(sf.file, "jpg"),
        });
      });
      draft.guests.forEach(function (g, gi) {
        var gp = session.guestPhotos[gi];
        if (!gp || !gp.file) return;
        specs.push({
          role: "guest-" + (gi + 1) + "-" + (g.role || "guest"),
          guestIdx: gi,
          guestMeta: { role: g.role || "guest", name: (g.name || "").trim() },
          file: gp.file,
          contentType: inferContentType(gp.file, "image/jpeg"),
          ext: inferExt(gp.file, "jpg"),
        });
      });
    }
    if (!onlyPhotos && draft.audioMode !== "music" && session.audioFile) {
      specs.push({
        role: "voice",
        file: session.audioFile,
        contentType: inferContentType(session.audioFile, "audio/webm"),
        ext: inferExt(session.audioFile, "webm"),
      });
    }

    if (!specs.length) {
      return Promise.resolve({ boardS3Key: null, selfieS3Keys: [], guestS3Keys: [], audioS3Key: null });
    }

    var boardS3Key = null;
    var selfieS3Keys = [];
    var guestS3Keys = [];
    var audioS3Key = null;
    var MAX_SAFE_IMAGE_UPLOAD_BYTES = 14000000;

    function dataUrlToJpegFile(dataUrl, origName) {
      try {
        if (!dataUrl || typeof atob !== "function" || typeof Uint8Array !== "function" || typeof Blob !== "function") {
          return null;
        }
        var comma = dataUrl.indexOf(",");
        if (comma === -1) return null;
        var bin = atob(dataUrl.slice(comma + 1));
        var bytes = new Uint8Array(bin.length);
        for (var i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
        var blob = new Blob([bytes], { type: "image/jpeg" });
        var baseName = String(origName || "photo").replace(/\.[^.]+$/, "") || "photo";
        return typeof File === "function" ? new File([blob], baseName + ".jpg", { type: "image/jpeg" }) : blob;
      } catch (_e) {
        return null;
      }
    }

    function prepareUploadSpec(spec) {
      if (spec.role === "voice") {
        if (spec.contentType === "video/mp4") spec.contentType = "audio/mp4";
        else if (spec.contentType === "video/webm") spec.contentType = "audio/webm";
        return Promise.resolve(spec);
      }
      if (!spec.file || !spec.file.size || spec.file.size <= MAX_SAFE_IMAGE_UPLOAD_BYTES) {
        return Promise.resolve(spec);
      }
      return downscaleSelfieDataUrl(spec.file, 2048, 0.86)
        .then(function (dataUrl) {
          var compressed = dataUrlToJpegFile(dataUrl, spec.file.name);
          if (compressed && compressed.size <= MAX_SAFE_IMAGE_UPLOAD_BYTES) return compressed;
          return downscaleSelfieDataUrl(spec.file, 1600, 0.80).then(function (smallerUrl) {
            return dataUrlToJpegFile(smallerUrl, spec.file.name) || compressed;
          });
        })
        .then(function (nextFile) {
          if (nextFile && nextFile.size > 0 && nextFile.size <= 15000000) {
            return Object.assign({}, spec, { file: nextFile, contentType: "image/jpeg", ext: "jpg" });
          }
          return spec;
        })
        .catch(function () { return spec; });
    }

    return Promise.all(
      specs.map(function (rawSpec) {
        return prepareUploadSpec(rawSpec).then(function (spec) {
          var qs =
            "orderId=" + encodeURIComponent(orderId) +
            "&role=" + encodeURIComponent(spec.role) +
            "&ext=" + encodeURIComponent(spec.ext) +
            "&contentType=" + encodeURIComponent(spec.contentType);
          function doUpload(attempt) {
            return fetchWithTimeout(API_BASE + "/api/vision-movie/uploads/direct?" + qs, {
              method: "POST",
              headers: { "Content-Type": spec.contentType },
              body: spec.file,
            }, 25000).catch(function (err) {
              if (attempt < 1) return doUpload(attempt + 1);
              throw err;
            });
          }
          return doUpload(0).then(function (upRes) {
            return upRes.json().catch(function () { return {}; }).then(function (data) {
              if (!upRes.ok || !data || !data.key) {
                throw new Error((data && data.error) || ("Failed uploading " + spec.role + " (" + upRes.status + ")."));
              }
              if (spec.role === "board") boardS3Key = data.key;
              else if (spec.selfieIdx != null) selfieS3Keys[spec.selfieIdx] = data.key;
              else if (spec.guestIdx != null && spec.guestMeta) {
                guestS3Keys[spec.guestIdx] = { role: spec.guestMeta.role, name: spec.guestMeta.name, key: data.key };
              }
              else if (spec.role === "voice") audioS3Key = data.key;
            });
          });
        });
      })
    ).then(function () {
      return {
        boardS3Key: boardS3Key,
        selfieS3Keys: selfieS3Keys.filter(Boolean),
        guestS3Keys: guestS3Keys.filter(Boolean),
        audioS3Key: audioS3Key,
      };
    });
  }

  function startCheckoutFlow(opts) {
    var statusEl = document.getElementById("vm-checkout-status");
    function showCheckoutStatus(msg) {
      if (statusEl) {
        statusEl.hidden = !msg;
        statusEl.textContent = msg || "";
      }
    }
    if (!API_BASE) {
      showCheckoutStatus(t.checkout.localNotice);
      return;
    }
    if (
      (!opts || !opts._afterHydrate) &&
      session.mediaHydratePromise &&
      ((draft.selfieDeferred !== true && session.selfies.length === 0) || (draft.audioMode !== "music" && !session.audioFile))
    ) {
      session.mediaHydratePromise.then(
        function () { startCheckoutFlow({ _afterHydrate: true }); },
        function () { startCheckoutFlow({ _afterHydrate: true }); }
      );
      return;
    }
    if (draft.selfieDeferred !== true && session.selfies.length === 0) {
      showCheckoutStatus(t.checkout.missingSelfies);
      return;
    }
    if (draft.boardRoute === "upload" && !session.boardFile) {
      showCheckoutStatus(t.checkout.missingBoard);
      return;
    }
    var missingGuestPhoto = draft.selfieDeferred !== true && draft.guests.some(function (_g, gi) {
      return !session.guestPhotos[gi] || !session.guestPhotos[gi].file;
    });
    if (missingGuestPhoto) {
      showCheckoutStatus(t.checkout.missingGuests);
      return;
    }
    if (draft.audioMode !== "music" && !session.audioFile) {
      showCheckoutStatus(t.checkout.missingAudio);
      return;
    }
    if (session.checkoutBusy) return;
    session.checkoutBusy = true;
    var coBtn = document.querySelector('[data-action="start-checkout"]');
    if (coBtn) coBtn.disabled = true;
    showCheckoutStatus(lang === "es" ? "Subiendo tus archivos de forma segura…" : "Uploading your files securely…");

    var orderId = generateOrderId();
    var selectedSceneLabels = (draft.boardRoute === "upload" && Array.isArray(draft.extractedScenes) && draft.extractedScenes.length)
      ? draft.extractedScenes.slice()
      : draft.selectedScenes.map(function (id) {
          var sc = resolveSceneById(id);
          return sc ? sc[lang] : id;
        });
    var heroMomentLabel = getHeroMomentLabel();

    uploadOrderAssets(orderId).then(function (uploaded) {
      function requestCheckoutSession(modeOverride) {
        var payloadObj = {
          orderId: orderId,
          lang: lang,
          currency: "usd",
          planTier: getPlanObj().id,
          email: draft.email,
          marketingOptIn: !!draft.marketingOptIn,
          seconds: getPlanObj().seconds,
          boardS3Key: uploaded.boardS3Key,
          selfieS3Keys: uploaded.selfieS3Keys,
          guestS3Keys: uploaded.guestS3Keys,
          audioS3Key: uploaded.audioS3Key,
          preferences: {
            q1: draft.q1,
            era: draft.era,
            chapter: draft.chapter,
            pride: draft.pride,
            setting: draft.setting,
            becoming: draft.becoming,
            affirmation: buildScript(draft, lang),
            style: draft.style,
            secondStyle: getPlanObj().id === "collector" ? getSecondStyleId() : "",
            planTier: getPlanObj().id,
            ending: draft.ending,
            audioMode: draft.audioMode,
            posterTitle: getLocalizedPosterTitle(draft, lang),
            boardRoute: draft.boardRoute,
            collageLayout: draft.collageLayout,
            selectedScenes: draft.selectedScenes,
            sceneOrder: draft.sceneOrder,
            selectedSceneLabels: selectedSceneLabels,
            extractedScenes: Array.isArray(draft.extractedScenes) ? draft.extractedScenes : [],
            boardMoodAesthetic: draft.boardMoodAesthetic || "",
            boardQuotes: Array.isArray(draft.boardQuotes) ? draft.boardQuotes : [],
            customWishes: (Array.isArray(draft.customWishes) ? draft.customWishes : []).map(function (w) { return w.text; }),
            heroMomentId: draft.heroMomentId,
            heroMomentLabel: heroMomentLabel,
            guests: draft.guests,
            guestCount: draft.guests.length,
            selfieDeferred: draft.selfieDeferred === true,
            avatarTraits: draft.selfieDeferred === true ? draft.avatarTraits : undefined,
            consent18: !!draft.consent18,
            previewGenerated: !!(session.preview && session.preview.status === "ok" && session.preview.frames.length),
            previewCount: (session.preview && session.preview.status === "ok") ? session.preview.frames.length : 0,
            selfieChecks: session.selfieCheck && session.selfieCheck.status === "ok"
              ? {
                  status: session.selfieCheck.status,
                  provider: session.selfieCheck.provider,
                  warnings: session.selfieCheck.warnings.slice(0, 12),
                }
              : undefined,
            metaAttribution: getMetaAttribution(),
          },
        };
        if (modeOverride === "hosted") payloadObj.checkoutMode = "hosted";
        return fetchWithTimeout(API_BASE + "/api/vision-movie/checkout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payloadObj),
        }).then(function (res) {
          return res.json().catch(function () { return {}; }).then(function (data) { return { ok: res.ok, data: data }; });
        });
      }
      showCheckoutStatus(lang === "es" ? "Creando sesión segura de Stripe…" : "Creating secure Stripe session…");
      return requestCheckoutSession("").then(function (result) {
        return { result: result, requestCheckoutSession: requestCheckoutSession };
      });
    }).then(function (bundle) {
      var result = bundle.result;
      var requestCheckoutSession = bundle.requestCheckoutSession;
      if (!result.ok || (!result.data.clientSecret && !result.data.checkoutUrl)) {
        showCheckoutStatus((result.data && result.data.error) || t.checkout.localNotice);
        return;
      }
      var checkoutOrderId = result.data.orderId || orderId;
      var checkoutPlan = resolvePlanById(result.data.planTier || getPlanObj().id);
      var checkoutCents = typeof result.data.totalCents === "number" && result.data.totalCents > 0
        ? result.data.totalCents
        : (checkoutPlan.cents || 4999);
      trackMetaPixel(
        "InitiateCheckout",
        {
          value: Number((checkoutCents / 100).toFixed(2)),
          currency: "USD",
          content_name: checkoutPlan.id,
          content_ids: ["vision_movie_" + checkoutPlan.id],
          content_type: "product",
          num_items: 1,
        },
        "ic_" + checkoutOrderId,
        "vm_fbq_ic_" + checkoutOrderId
      );
      var slot = document.getElementById("vm-stripe-slot");
      var wantsEmbedded = Boolean(slot && result.data.publishableKey && result.data.clientSecret);
      var stripeTimeoutMs = result.data.checkoutUrl ? 4000 : 12000;
      var readyStripe = wantsEmbedded ? ensureStripeJs(stripeTimeoutMs) : Promise.resolve(null);
      return readyStripe.then(function (stripeCtor) {
        var isEmbedded = Boolean(slot && (stripeCtor || window.Stripe) && result.data.publishableKey && result.data.clientSecret);
        trackPostHog(
          "vm_initiate_checkout",
          {
            order_id: checkoutOrderId,
            plan_tier: checkoutPlan.id,
            value_usd: Number((checkoutCents / 100).toFixed(2)),
            currency: "USD",
            lang: lang,
            checkout_mode: isEmbedded ? "embedded" : (result.data.checkoutUrl ? "hosted" : "unknown"),
          },
          "vm_ph_ic_" + checkoutOrderId
        );
        if (isEmbedded) {
          destroyEmbeddedCheckout();
          var mountSeq = session.stripeMountSeq;
          var restoreCheckoutDock = function () {
            var curSlot = document.getElementById("vm-stripe-slot");
            var curDock = document.getElementById("vm-checkout-dock");
            var curPage = document.getElementById("vm-checkout-page");
            if (curSlot) curSlot.innerHTML = "";
            if (curDock) curDock.classList.remove("is-hidden");
            if (curPage) curPage.classList.remove("has-stripe-open");
          };
          var fallbackToHostedCheckout = function () {
            if (result.data.checkoutUrl) {
              window.location.href = result.data.checkoutUrl;
              return;
            }
            showCheckoutStatus(lang === "es" ? "Abriendo pago seguro…" : "Opening secure checkout…");
            requestCheckoutSession("hosted").then(function (hostedRes) {
              if (hostedRes.ok && hostedRes.data && hostedRes.data.checkoutUrl) {
                window.location.href = hostedRes.data.checkoutUrl;
              } else {
                showCheckoutStatus((hostedRes.data && hostedRes.data.error) || t.checkout.localNotice);
              }
            }).catch(function () {
              showCheckoutStatus(t.checkout.localNotice);
            });
          };
          try {
            slot.innerHTML = '<div class="vm-stripe-mount" id="vm-embedded-checkout"></div>';
            var stripe = (stripeCtor || window.Stripe)(result.data.publishableKey);
            stripe.initEmbeddedCheckout({ clientSecret: result.data.clientSecret }).then(function (checkout) {
              if (mountSeq !== session.stripeMountSeq || draft.step !== "checkout" || !document.getElementById("vm-embedded-checkout")) {
                if (checkout && typeof checkout.destroy === "function") {
                  try { checkout.destroy(); } catch (_e) { /* ignore */ }
                }
                return;
              }
              session.embeddedCheckout = checkout;
              checkout.mount("#vm-embedded-checkout");
              var coDock = document.getElementById("vm-checkout-dock");
              var coPage = document.getElementById("vm-checkout-page");
              var curSlot = document.getElementById("vm-stripe-slot");
              if (coDock) coDock.classList.add("is-hidden");
              if (coPage) coPage.classList.add("has-stripe-open");
              if (curSlot && curSlot.scrollIntoView) curSlot.scrollIntoView({ behavior: "smooth", block: "start" });
            }).catch(function () {
              if (mountSeq !== session.stripeMountSeq) return;
              destroyEmbeddedCheckout();
              restoreCheckoutDock();
              fallbackToHostedCheckout();
            });
          } catch (_stripeErr) {
            destroyEmbeddedCheckout();
            restoreCheckoutDock();
            fallbackToHostedCheckout();
          }
        } else if (result.data.checkoutUrl) {
          window.location.href = result.data.checkoutUrl;
        } else {
          showCheckoutStatus(t.checkout.localNotice);
        }
      });
    }).catch(function (err) {
      var isAbort = err && err.name === "AbortError";
      showCheckoutStatus(isAbort ? t.checkout.timeoutNotice : ((err && err.message) || t.checkout.localNotice));
    }).finally(function () {
      session.checkoutBusy = false;
      var curCoBtn = document.querySelector('[data-action="start-checkout"]');
      if (curCoBtn) curCoBtn.disabled = false;
    });
  }

  function pollOrderStatus(attempt) {
    if (!API_BASE || !session.orderId || !session.sessionId) {
      session.orderError = t.confirmed.offlineNotice;
      render();
      return;
    }
    var tries = attempt || 0;
    var statusUrl =
      API_BASE +
      "/api/vision-movie/orders/" +
      encodeURIComponent(session.orderId) +
      "/status?session_id=" +
      encodeURIComponent(session.sessionId) +
      (session.upsellSessionId
        ? "&upsell_session_id=" + encodeURIComponent(session.upsellSessionId)
        : "");
    fetch(statusUrl)
      .then(function (res) {
        return res.json().then(function (data) { return { ok: res.ok, data: data }; });
      })
      .then(function (result) {
        if (!result.ok || !result.data) {
          session.orderError = t.confirmed.offlineNotice;
          render();
          return;
        }
        session.orderStatus = result.data;
        session.orderError = "";
        if (result.data.paid && !session.upsellReturned) {
          var paidOrderId = result.data.orderId || session.orderId;
          var paidPlan = resolvePlanById(result.data.planTier || draft.planTier);
          var isZeroTotal = typeof result.data.totalAmountCents === "number" && result.data.totalAmountCents === 0;
          var paidCents = isZeroTotal
            ? 0
            : (typeof result.data.totalAmountCents === "number" && result.data.totalAmountCents > 0
                ? result.data.totalAmountCents
                : (typeof result.data.baseAmountCents === "number" && result.data.baseAmountCents > 0
                    ? result.data.baseAmountCents
                    : (paidPlan.cents || 4999)));
          if (!isZeroTotal) {
            var paidCurrency = typeof result.data.currency === "string" && /^[a-z]{3}$/i.test(result.data.currency.trim())
              ? result.data.currency.trim().toUpperCase()
              : (session.pricing && session.pricing.currency ? session.pricing.currency.toUpperCase() : "USD");
            trackMetaPixel(
              "Purchase",
              {
                value: Number((paidCents / 100).toFixed(2)),
                currency: paidCurrency,
                content_name: paidPlan.id,
                content_ids: ["vision_movie_" + paidPlan.id],
                content_type: "product",
                num_items: 1,
              },
              "order_" + paidOrderId,
              "vm_fbq_purchase_" + paidOrderId
            );
          }
          var phCurrency = typeof result.data.currency === "string" && /^[a-z]{3}$/i.test(result.data.currency.trim())
            ? result.data.currency.trim().toUpperCase()
            : (session.pricing && session.pricing.currency ? session.pricing.currency.toUpperCase() : "USD");
          trackPostHog(
            "vm_purchase_completed",
            {
              order_id: paidOrderId,
              plan_tier: paidPlan.id,
              value_usd: Number((paidCents / 100).toFixed(2)),
              currency: phCurrency,
              lang: lang,
            },
            "vm_ph_purchase_" + paidOrderId
          );
        }
        render();
        var needsRushConfirm = (session.upsellReturned === "express" || session.upsellReturned === "rush") && !result.data.rushDelivery;
        if ((!result.data.paid || needsRushConfirm) && tries < 8) {
          window.setTimeout(function () { pollOrderStatus(tries + 1); }, 2000);
        }
      })
      .catch(function () {
        if (tries < 2) {
          window.setTimeout(function () { pollOrderStatus(tries + 1); }, 2000);
        } else {
          session.orderError = t.confirmed.offlineNotice;
          render();
        }
      });
  }

  function startUpsellCheckout(item) {
    if (!API_BASE || !session.orderId || !session.sessionId || session.upsellBusy) return;
    session.upsellBusy = item;
    session.orderError = "";
    render();
    var upsellPayload = { orderId: session.orderId, sessionId: session.sessionId, item: item };
    if (item === "future_letter" && draft.futureLetterText) {
      upsellPayload.futureLetterText = draft.futureLetterText.trim().slice(0, 400);
    }
    fetch(API_BASE + "/api/vision-movie/upsell", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(upsellPayload),
    })
      .then(function (res) {
        return res.json().then(function (data) { return { ok: res.ok, data: data }; });
      })
      .then(function (result) {
        if (!result.ok || !result.data || !result.data.checkoutUrl) {
          session.orderError = (result.data && result.data.error) || t.confirmed.offlineNotice;
          return;
        }
        window.location.href = result.data.checkoutUrl;
      })
      .catch(function () {
        session.orderError = t.confirmed.offlineNotice;
      })
      .finally(function () {
        session.upsellBusy = "";
        render();
      });
  }

  function downscaleSelfieDataUrl(file, maxDimArg, qualityArg) {
    return new Promise(function (resolve) {
      if (!file || typeof URL === "undefined" || typeof document === "undefined") {
        resolve(null);
        return;
      }
      var tmpUrl = "";
      try {
        tmpUrl = URL.createObjectURL(file);
      } catch (_e) {
        resolve(null);
        return;
      }
      var img = new Image();
      var done = false;
      function finish(val) {
        if (done) return;
        done = true;
        revokeSoon(tmpUrl);
        resolve(val);
      }
      img.onload = function () {
        try {
          var maxDim = maxDimArg || 512;
          var quality = qualityArg || 0.78;
          var w = img.naturalWidth || img.width || 0;
          var h = img.naturalHeight || img.height || 0;
          if (!w || !h) { finish(null); return; }
          var scale = Math.min(1, maxDim / Math.max(w, h));
          var tw = Math.max(1, Math.round(w * scale));
          var th = Math.max(1, Math.round(h * scale));
          var canvas = document.createElement("canvas");
          canvas.width = tw;
          canvas.height = th;
          var ctx = canvas.getContext("2d");
          if (!ctx) { finish(null); return; }
          ctx.drawImage(img, 0, 0, tw, th);
          var dataUrl = canvas.toDataURL("image/jpeg", quality);
          finish(dataUrl && dataUrl.indexOf("data:image/jpeg;base64,") === 0 ? dataUrl : null);
        } catch (_e) {
          finish(null);
        }
      };
      img.onerror = function () { finish(null); };
      img.src = tmpUrl;
    });
  }

  function serializeAvatarTraitsSig() {
    var tr = draft.avatarTraits || defaultDraft().avatarTraits;
    return [tr.gender, tr.skinTone, tr.hairColor, tr.hairLength, tr.glasses ? 1 : 0, tr.facialHair ? 1 : 0].join(":");
  }

  function getPreviewKey() {
    var sf = session.selfies[0];
    var sfSig = draft.selfieDeferred === true
      ? ("traits:" + serializeAvatarTraitsSig())
      : (sf && sf.file ? (sf.name + ":" + sf.file.size + ":" + (sf.file.lastModified || 0)) : "none");
    return [
      lang,
      draft.boardRoute || "",
      draft.style || "",
      draft.ending || "",
      draft.heroMomentId || "",
      draft.heroMomentText || "",
      draft.era || "",
      draft.setting || "",
      sfSig,
    ].join("|");
  }

  var FILM_GRADE_FILTERS = {
    "sun-bleached-16mm": {
      r: "0.092 0.177 0.261 0.357 0.453 0.548 0.642 0.735 0.825 0.898 0.971",
      g: "0.099 0.177 0.255 0.346 0.438 0.529 0.621 0.712 0.802 0.878 0.953",
      b: "0.113 0.184 0.256 0.338 0.421 0.504 0.590 0.677 0.765 0.841 0.918",
      sat: "0.96",
    },
    "golden-haze-35mm": {
      r: "0.050 0.144 0.239 0.344 0.449 0.552 0.655 0.756 0.852 0.935 1.000",
      g: "0.059 0.144 0.232 0.329 0.426 0.524 0.622 0.721 0.818 0.905 0.992",
      b: "0.069 0.143 0.221 0.307 0.393 0.481 0.572 0.664 0.758 0.846 0.935",
      sat: "1.08",
    },
    "soft-super-8": {
      r: "0.117 0.198 0.278 0.372 0.465 0.557 0.647 0.736 0.821 0.892 0.962",
      g: "0.113 0.186 0.260 0.348 0.437 0.526 0.614 0.701 0.788 0.863 0.938",
      b: "0.110 0.174 0.239 0.318 0.398 0.479 0.561 0.644 0.728 0.805 0.884",
      sat: "0.95",
    },
    "midnight-velvet": {
      r: "0.000 0.088 0.186 0.287 0.389 0.492 0.610 0.729 0.845 0.940 1.000",
      g: "0.006 0.104 0.204 0.304 0.404 0.504 0.618 0.732 0.844 0.934 1.000",
      b: "0.052 0.154 0.256 0.352 0.446 0.539 0.641 0.743 0.841 0.921 1.000",
      sat: "1.04",
    },
    "editorial-daylight": {
      r: "0.023 0.116 0.208 0.310 0.413 0.515 0.617 0.719 0.821 0.913 1.000",
      g: "0.028 0.119 0.210 0.311 0.411 0.512 0.613 0.714 0.815 0.907 1.000",
      b: "0.038 0.128 0.217 0.316 0.414 0.513 0.613 0.713 0.812 0.903 0.994",
      sat: "0.96",
    },
    "kodachrome-vintage": {
      r: "0.014 0.093 0.176 0.284 0.402 0.520 0.643 0.766 0.868 0.934 1.000",
      g: "0.017 0.098 0.184 0.291 0.402 0.512 0.631 0.751 0.856 0.926 0.996",
      b: "0.031 0.115 0.204 0.310 0.413 0.515 0.624 0.732 0.835 0.906 0.978",
      sat: "1.18",
    },
  };

  function ensureFilmGradeSvgDefs() {
    if (typeof document === "undefined" || !document.body || !document.createElementNS) return;
    if (document.getElementById("vm-film-grade-svg")) return;
    var ns = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(ns, "svg");
    svg.setAttribute("id", "vm-film-grade-svg");
    svg.setAttribute("width", "0");
    svg.setAttribute("height", "0");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("style", "position:absolute;width:0;height:0;overflow:hidden;pointer-events:none");
    var defs = document.createElementNS(ns, "defs");
    Object.keys(FILM_GRADE_FILTERS).forEach(function (stockId) {
      var f = FILM_GRADE_FILTERS[stockId];
      var flt = document.createElementNS(ns, "filter");
      flt.setAttribute("id", "vm-grade-" + stockId);
      flt.setAttribute("color-interpolation-filters", "sRGB");
      var xfer = document.createElementNS(ns, "feComponentTransfer");
      [["feFuncR", f.r], ["feFuncG", f.g], ["feFuncB", f.b]].forEach(function (pair) {
        var fn = document.createElementNS(ns, pair[0]);
        fn.setAttribute("type", "table");
        fn.setAttribute("tableValues", pair[1]);
        xfer.appendChild(fn);
      });
      var cm = document.createElementNS(ns, "feColorMatrix");
      cm.setAttribute("type", "saturate");
      cm.setAttribute("values", f.sat);
      flt.appendChild(xfer);
      flt.appendChild(cm);
      defs.appendChild(flt);
    });
    svg.appendChild(defs);
    document.body.appendChild(svg);
  }

  function sbGradeAttr() {
    ensureFilmGradeSvgDefs();
    var id = (draft && draft.style && FILM_GRADE_FILTERS[draft.style]) ? draft.style : "sun-bleached-16mm";
    return ' data-vm-grade="' + esc(id) + '"';
  }

  function frameSrc(fr) {
    return fr ? (fr.url || fr.dataUrl || "") : "";
  }

  var prevBodyOverflow = "";
  var lightboxActiveIdx = 0;
  function onLightboxKeydown(ev) {
    if (ev.key === "Escape") closePreviewLightbox();
    else if (ev.key === "ArrowLeft") stepPreviewLightbox(-1);
    else if (ev.key === "ArrowRight") stepPreviewLightbox(1);
  }

  function stepPreviewLightbox(delta) {
    var pv = session.preview;
    if (!pv || pv.status !== "ok" || !Array.isArray(pv.frames) || pv.frames.length < 2) return;
    var existing = document.getElementById("vm-lightbox");
    if (!existing || existing.getAttribute("data-lb-mode") !== "storyboard") return;
    var nextIdx = (lightboxActiveIdx + delta + pv.frames.length) % pv.frames.length;
    openPreviewLightbox("still", nextIdx);
  }

  function closePreviewLightbox() {
    var existing = document.getElementById("vm-lightbox");
    if (existing) {
      var vid = existing.querySelector("video");
      if (vid) { try { vid.pause(); } catch (_e) { /* ignore */ } }
      existing.remove();
      document.body.style.overflow = prevBodyOverflow;
      document.removeEventListener("keydown", onLightboxKeydown);
    }
  }

  function openPreviewLightbox(kind, idx) {
    var pv = session.preview;
    var pvid = session.previewVideo || { status: "idle", blobUrl: "" };
    var showVideo = kind === "video" && pvid.status === "ready" && !!pvid.blobUrl;
    var hasFrames = !!(pv && pv.status === "ok" && pv.frames.length);
    if (!showVideo && !hasFrames) return;
    var safeIdx = hasFrames ? Math.max(0, Math.min(pv.frames.length - 1, Number(idx) || 0)) : 0;
    lightboxActiveIdx = safeIdx;
    var fr = hasFrames ? pv.frames[safeIdx] : { label: t.preview.checkoutStripLabel, dataUrl: "", url: "" };
    var src = frameSrc(fr);
    var label = fr.label || t.preview.checkoutStripLabel;
    var shotPrefix = fr.shotId ? (fr.shotId + " · ") : "";
    var angleMeta = fr.shotAngle ? (fr.shotAngle + (fr.durationHint ? " · " + fr.durationHint : "")) : "";
    var cap = showVideo
      ? fmt(t.preview.lightboxVideoCap, { label: label, angle: angleMeta || t.preview.videoBadgeShort })
      : (shotPrefix + label + (angleMeta ? " — " + angleMeta : ""));
    var showNav = !showVideo && hasFrames && pv.frames.length > 1;

    closePreviewLightbox();
    prevBodyOverflow = document.body.style.overflow || "";
    document.body.style.overflow = "hidden";

    var overlay = document.createElement("div");
    overlay.id = "vm-lightbox";
    overlay.className = "vm-lightbox";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-label", cap);
    if (!showVideo) overlay.setAttribute("data-lb-mode", "storyboard");
    overlay.innerHTML =
      '<div class="vm-lightbox__backdrop" data-lb-close="1"></div>' +
      '<div class="vm-lightbox__dialog">' +
        '<button type="button" class="vm-lightbox__close" data-lb-close="1" aria-label="' + esc(t.preview.closePreview) + '">' + SVG_X + "</button>" +
        '<div class="vm-lightbox__media"' + (showVideo ? "" : sbGradeAttr()) + '>' +
          (showVideo
            ? '<video src="' + esc(pvid.blobUrl) + '"' + (src ? ' poster="' + esc(src) + '"' : "") + ' autoplay muted loop playsinline webkit-playsinline controlsList="nodownload noplaybackrate" disablePictureInPicture oncontextmenu="return false"></video>' +
              renderVideoWatermarkHtml(false)
            : '<img src="' + esc(src) + '" alt="' + esc(label) + '" draggable="false">') +
          (showNav
            ? '<button type="button" class="vm-lightbox__nav vm-lightbox__nav--prev" data-lb-step="-1" aria-label="' + esc(t.preview.sbPrev) + '">‹</button>' +
              '<button type="button" class="vm-lightbox__nav vm-lightbox__nav--next" data-lb-step="1" aria-label="' + esc(t.preview.sbNext) + '">›</button>'
            : "") +
        "</div>" +
        '<p class="vm-lightbox__cap">' + esc(cap) + (showNav ? " · " + (safeIdx + 1) + "/" + pv.frames.length : "") + "</p>" +
      "</div>";
    overlay.addEventListener("click", function (ev) {
      if (ev.target && ev.target.closest) {
        var stepBtn = ev.target.closest("[data-lb-step]");
        if (stepBtn) {
          stepPreviewLightbox(Number(stepBtn.getAttribute("data-lb-step")) || 0);
          return;
        }
        if (ev.target.closest("[data-lb-close]")) {
          closePreviewLightbox();
        }
      }
    });
    document.body.appendChild(overlay);
    document.addEventListener("keydown", onLightboxKeydown);
    var closeBtn = overlay.querySelector(".vm-lightbox__close");
    if (closeBtn && closeBtn.focus) closeBtn.focus();
  }

  function openSampleLightbox() {
    var sampleUrl = lang === "es"
      ? "../../assets/video/vision-movie-sample-es.mp4?v=20261224v5"
      : "../../assets/video/vision-movie-sample.mp4?v=20261224v2";
    var posterUrl = lang === "es"
      ? "../../assets/video/vision-movie-sample-es-poster.jpg?v=20261224v5"
      : "../../assets/video/vision-movie-sample-poster.jpg?v=20261224v2";
    var cap = t.checkout.sampleModalCap;

    trackPostHog("vm_checkout_sample_opened", {
      lang: lang,
      plan_tier: getPlanObj().id,
    });

    closePreviewLightbox();
    prevBodyOverflow = document.body.style.overflow || "";
    document.body.style.overflow = "hidden";

    var overlay = document.createElement("div");
    overlay.id = "vm-lightbox";
    overlay.className = "vm-lightbox";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-label", cap);
    overlay.innerHTML =
      '<div class="vm-lightbox__backdrop" data-lb-close="1"></div>' +
      '<div class="vm-lightbox__dialog">' +
        '<button type="button" class="vm-lightbox__close" data-lb-close="1" aria-label="' + esc(t.preview.closePreview) + '">' + SVG_X + "</button>" +
        '<div class="vm-lightbox__media vm-lightbox__media--sample">' +
          '<video src="' + esc(sampleUrl) + '" poster="' + esc(posterUrl) + '" controls autoplay playsinline webkit-playsinline preload="auto"></video>' +
        "</div>" +
        '<p class="vm-lightbox__cap">' + esc(cap) + "</p>" +
      "</div>";
    overlay.addEventListener("click", function (ev) {
      if (ev.target && ev.target.closest && ev.target.closest("[data-lb-close]")) {
        closePreviewLightbox();
      }
    });
    document.body.appendChild(overlay);
    document.addEventListener("keydown", onLightboxKeydown);
    var sampleVid = overlay.querySelector("video");
    if (sampleVid && sampleVid.play) {
      try {
        var playPromise = sampleVid.play();
        if (playPromise && playPromise.catch) playPromise.catch(function () { /* autoplay gated */ });
      } catch (_e) { /* ignore */ }
    }
    var closeBtn = overlay.querySelector(".vm-lightbox__close");
    if (closeBtn && closeBtn.focus) closeBtn.focus();
  }

  function invalidatePreview() {
    closePreviewLightbox();
    var prevSeq = session.preview && session.preview.seq ? session.preview.seq : 0;
    if (session.previewTick) { clearInterval(session.previewTick); session.previewTick = null; }
    if (session.sbReel && session.sbReel.tick) { clearInterval(session.sbReel.tick); session.sbReel.tick = null; }
    session.sbReel = { idx: 0, paused: false, tick: null };
    session.preview = { status: "idle", key: "", frames: [], model: "", usedStyle: "", usedEnding: "", seq: prevSeq + 1 };
    savePreviewStills(null);
    if (session.previewVideoTick) { clearInterval(session.previewVideoTick); session.previewVideoTick = null; }
    if (session.previewVideo && session.previewVideo.blobUrl) revokeSoon(session.previewVideo.blobUrl);
    session.previewVideo = { status: "idle", key: "", taskId: "", blobUrl: "", seq: ((session.previewVideo && session.previewVideo.seq) || 0) + 1, startedAt: 0 };
  }

  function ensureStoryboardReelDom() {
    var pv = session.preview;
    if (!pv || pv.status !== "ok" || !Array.isArray(pv.frames) || !pv.frames.length) return;
    if (!session.sbReel) session.sbReel = { idx: 0, paused: false, tick: null };
    var idx = Math.max(0, Math.min(pv.frames.length - 1, session.sbReel.idx || 0));
    session.sbReel.idx = idx;
    var fr = pv.frames[idx];
    var sId = fr.shotId || ("S" + (idx + 1 < 10 ? "0" : "") + (idx + 1));
    var pill = document.getElementById("vm-sb-pill");
    if (pill) pill.textContent = sId + " · " + (idx + 1) + " / " + pv.frames.length;
    var capTitle = document.getElementById("vm-sb-cap-title");
    if (capTitle) capTitle.textContent = fr.label || "";
    var capAngle = document.getElementById("vm-sb-cap-angle");
    if (capAngle) {
      var angleText = (fr.shotAngle || "") + (fr.durationHint ? ((fr.shotAngle ? " · " : "") + fr.durationHint) : "");
      capAngle.textContent = angleText;
      capAngle.hidden = !angleText;
    }
    var playBtn = document.getElementById("vm-sb-play-btn");
    if (playBtn) {
      playBtn.textContent = session.sbReel.paused ? "▶" : "❚❚";
      playBtn.setAttribute("aria-label", session.sbReel.paused ? t.preview.sbPlay : t.preview.sbPause);
    }
    document.querySelectorAll("[data-sb-slide]").forEach(function (el) {
      var si = Number(el.getAttribute("data-sb-slide"));
      el.classList.toggle("is-active", si === idx);
      el.classList.toggle("is-paused", !!session.sbReel.paused);
    });
    document.querySelectorAll("[data-sb-card]").forEach(function (el) {
      el.classList.toggle("is-active", Number(el.getAttribute("data-sb-card")) === idx);
    });
  }

  function stepStoryboardReel(delta) {
    var pv = session.preview;
    if (!pv || pv.status !== "ok" || !Array.isArray(pv.frames) || !pv.frames.length) return;
    if (!session.sbReel) session.sbReel = { idx: 0, paused: false, tick: null };
    session.sbReel.idx = ((session.sbReel.idx || 0) + delta + pv.frames.length) % pv.frames.length;
    ensureStoryboardReelDom();
  }

  function ensureStoryboardReelTick() {
    if (session.sbReel && session.sbReel.tick) {
      clearInterval(session.sbReel.tick);
      session.sbReel.tick = null;
    }
    var pv = session.preview;
    if (draft.step !== "film_preview" || !pv || pv.status !== "ok" || !Array.isArray(pv.frames) || pv.frames.length < 2) return;
    if (!session.sbReel) session.sbReel = { idx: 0, paused: false, tick: null };
    if (session.sbReel.paused) return;
    session.sbReel.tick = window.setInterval(function () {
      var curPv = session.preview;
      if (draft.step !== "film_preview" || !curPv || curPv.status !== "ok" || !Array.isArray(curPv.frames) || curPv.frames.length < 2 || !session.sbReel || session.sbReel.paused) {
        if (session.sbReel && session.sbReel.tick) { clearInterval(session.sbReel.tick); session.sbReel.tick = null; }
        return;
      }
      if (document.hidden || document.getElementById("vm-lightbox")) return;
      stepStoryboardReel(1);
    }, 3200);
  }

  function ensurePreviewVideoTick() {
    if (session.previewVideoTick) { clearInterval(session.previewVideoTick); session.previewVideoTick = null; }
    if (draft.step !== "film_preview" || !session.preview || session.preview.status !== "loading") return;
    session.previewVideoTick = window.setInterval(function () {
      if (draft.step !== "film_preview" || !session.preview || session.preview.status !== "loading") {
        clearInterval(session.previewVideoTick);
        session.previewVideoTick = null;
        return;
      }
      var s = Math.max(0, Math.floor((Date.now() - (session.preview.startedAt || Date.now())) / 1000));
      var pct = Math.min(94, Math.round(12 + 82 * (1 - Math.exp(-s / 10))));
      var stage = s < 3
        ? t.preview.filmStage1
        : (s < 8 ? t.preview.filmStage2 : (s < 14 ? t.preview.filmStage3 : t.preview.filmStage4));
      var barEl = document.getElementById("vm-fvid-bar");
      var timerEl = document.getElementById("vm-fvid-timer");
      var stageEl = document.getElementById("vm-fvid-stage");
      if (barEl) barEl.style.width = pct + "%";
      if (timerEl) timerEl.innerHTML = '<span class="tabular">' + formatTimer(s) + "</span> · " + pct + "%";
      if (stageEl) stageEl.textContent = stage;
    }, 1000);
  }

  function patchCheckoutPreviewVideo() {
    if (draft.step !== "checkout") return;
    var slot = document.getElementById("vm-co-video-slot");
    var pv = session.preview;
    var pvid = session.previewVideo || { status: "idle", blobUrl: "" };
    var hasVideo = pvid.status === "ready" && !!pvid.blobUrl;
    if (!slot || !pv || pv.status !== "ok" || !pv.frames.length) {
      if ((hasVideo || (!slot && pvid.status !== "loading")) && !session.embeddedCheckout && !document.getElementById("vm-embedded-checkout")) render();
      return;
    }
    var heroFrame = pv.frames[0];
    var hSrc = frameSrc(heroFrame);
    slot.classList.toggle("vm-co-video--playing", hasVideo);
    slot.setAttribute("data-preview-kind", hasVideo ? "video" : "still");
    slot.setAttribute("aria-label", (heroFrame.label || getLocalizedPosterTitle(draft, lang)) + " — " + t.preview.tapToExpand);
    slot.innerHTML = hasVideo
      ? '<video src="' + esc(pvid.blobUrl) + '" poster="' + esc(hSrc) + '" autoplay muted loop playsinline webkit-playsinline controlsList="nodownload noplaybackrate" disablePictureInPicture oncontextmenu="return false"></video>' +
        renderVideoWatermarkHtml(true) +
        '<span class="vm-expand-cue vm-expand-cue--sm" aria-hidden="true">' + SVG_EXPAND + "</span>" +
        '<span class="vm-co-video__pill" aria-hidden="true">' + esc(t.preview.videoBadgeShort) + "</span>"
      : '<img src="' + esc(hSrc) + '" alt="' + esc(heroFrame.label || "") + '" draggable="false">' +
        '<span class="vm-expand-cue vm-expand-cue--sm" aria-hidden="true">' + SVG_EXPAND + "</span>";
    var noteEl = document.getElementById("vm-co-video-note");
    if (noteEl) {
      noteEl.hidden = pv.frames.length < 2 && !hasVideo;
      noteEl.textContent = fmt(t.preview.videoTeaserLabel, { n: pv.frames.length });
    }
  }

  function refreshPreviewVideoStep() {
    if (session.previewVideoTick && (!session.previewVideo || session.previewVideo.status !== "loading")) {
      clearInterval(session.previewVideoTick);
      session.previewVideoTick = null;
    }
    if (draft.step === "preview" || draft.step === "film_preview") render();
    else if (draft.step === "checkout") patchCheckoutPreviewVideo();
  }

  function pollPreviewVideo(taskId, key, mySeq, attempt, immediate) {
    if (session.previewVideo.seq !== mySeq || attempt > 80) {
      if (session.previewVideo.seq === mySeq && session.previewVideo.status === "loading") {
        session.previewVideo = { status: "skipped", key: key, taskId: "", blobUrl: "", seq: mySeq, startedAt: 0 };
        trackPostHog("vm_preview_video_failed", { reason: "timeout", lang: lang });
        refreshPreviewVideoStep();
      }
      return;
    }
    window.setTimeout(function () {
      if (session.previewVideo.seq !== mySeq) return;
      fetch(API_BASE + "/api/vision-movie/preview/video/" + encodeURIComponent(taskId))
        .then(function (res) {
          if (session.previewVideo.seq !== mySeq) return null;
          if (res.status === 202) {
            pollPreviewVideo(taskId, key, mySeq, attempt + 1, false);
            return null;
          }
          if (!res.ok) {
            savePreviewVideoMeta(null);
            session.previewVideo = { status: "skipped", key: key, taskId: "", blobUrl: "", seq: mySeq, startedAt: 0 };
            trackPostHog("vm_preview_video_failed", { reason: "http_error", status: res.status, lang: lang });
            refreshPreviewVideoStep();
            return null;
          }
          return res.blob();
        })
        .then(function (blob) {
          if (!blob || session.previewVideo.seq !== mySeq) return;
          var oldUrl = session.previewVideo.blobUrl;
          var lockedStyle = session.previewVideo.style || "";
          session.previewVideo = { status: "ready", key: key, taskId: taskId, style: lockedStyle, blobUrl: URL.createObjectURL(blob), seq: mySeq, startedAt: session.previewVideo.startedAt || 0 };
          savePreviewVideoMeta({ taskId: taskId, key: key, style: lockedStyle });
          trackPostHog(
            "vm_preview_video_ready",
            { lang: lang, style: lockedStyle || draft.style },
            "vm_ph_pvid_" + session.previewSessionKey + "_" + key
          );
          if (oldUrl) revokeSoon(oldUrl);
          refreshPreviewVideoStep();
        })
        .catch(function () {
          if (session.previewVideo.seq !== mySeq) return;
          if (attempt < 4) pollPreviewVideo(taskId, key, mySeq, attempt + 1, false);
          else {
            session.previewVideo = { status: "skipped", key: key, taskId: "", blobUrl: "", seq: mySeq, startedAt: 0 };
            trackPostHog("vm_preview_video_failed", { reason: "network_error", lang: lang });
            refreshPreviewVideoStep();
          }
        });
    }, immediate ? 0 : 3500);
  }

  function replaySavedPreviewVideo() {
    var saved = session.previewVideo;
    if (!API_BASE || !saved || !saved.taskId) return false;
    if (saved.status === "ready" && saved.blobUrl) return true;
    if (saved.status === "loading") return true;
    var mySeq = (saved.seq || 0) + 1;
    session.previewVideo = {
      status: "loading",
      key: saved.key || "",
      taskId: saved.taskId,
      style: saved.style || "",
      blobUrl: "",
      seq: mySeq,
      startedAt: Date.now(),
    };
    ensurePreviewVideoTick();
    pollPreviewVideo(saved.taskId, saved.key || "", mySeq, 0, true);
    return true;
  }

  function startPreviewVideo(heroFrame, key, preserveStartedAt) {
    var cleanEmail = (draft.email || "").trim();
    if (!API_BASE || !heroFrame || !heroFrame.dataUrl || (!cleanEmail && !session.previewSessionKey)) return;
    // Cap video preview generation to 1 per session: even if the user goes back and uploads a different photo/style, keep showing the same video.
    if (session.previewVideo.status === "rate_limited") return;
    if (session.previewVideo.status === "ready" && session.previewVideo.blobUrl) return;
    if (session.previewVideo.status === "loading" && session.previewVideo.taskId) return;
    if (session.previewVideo.taskId && replaySavedPreviewVideo()) return;
    if (session.previewVideo.key === key && session.previewVideo.status === "loading" && !preserveStartedAt) return;
    var mySeq = ((session.previewVideo && session.previewVideo.seq) || 0) + 1;
    var startedAt = (preserveStartedAt && session.previewVideo && session.previewVideo.startedAt)
      ? session.previewVideo.startedAt
      : Date.now();
    var reqVidStyle = draft.style || (session.preview && session.preview.usedStyle) || "sun-bleached-16mm";
    session.previewVideo = { status: "loading", key: key, taskId: "", style: reqVidStyle, blobUrl: "", seq: mySeq, startedAt: startedAt };
    ensurePreviewVideoTick();
    trackPostHog("vm_preview_video_started", {
      lang: lang,
      style: draft.style,
      has_voice: !!session.audioUrl,
      board_route: draft.boardRoute || "",
    });

    var videoPayload = {
      sessionKey: session.previewSessionKey,
      heroImage: heroFrame.dataUrl,
      style: draft.style || (session.preview && session.preview.usedStyle) || "sun-bleached-16mm",
      heroMomentId: draft.heroMomentId || "",
      heroMomentLabel: getHeroMomentLabel() || heroFrame.label || "",
    };
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) videoPayload.email = cleanEmail;

    fetch(API_BASE + "/api/vision-movie/preview/video", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(videoPayload),
    })
      .then(function (res) {
        return res.json().then(function (data) { return { ok: res.ok, status: res.status, data: data }; });
      })
      .then(function (result) {
        if (session.previewVideo.seq !== mySeq) return;
        if (result.ok && result.data && result.data.status === "skipped") {
          session.previewVideo = { status: "skipped", key: key, taskId: "", blobUrl: "", seq: mySeq, startedAt: 0 };
          refreshPreviewVideoStep();
          return;
        }
        if (result.status === 429) {
          session.previewVideo = { status: "rate_limited", key: key, taskId: "", blobUrl: "", seq: mySeq, startedAt: 0 };
          trackPostHog("vm_preview_video_failed", { reason: "rate_limited", status: 429, lang: lang });
          refreshPreviewVideoStep();
          return;
        }
        if (!result.ok || !result.data || result.data.status !== "submitted" || !result.data.taskId) {
          session.previewVideo = { status: "skipped", key: key, taskId: "", blobUrl: "", seq: mySeq, startedAt: 0 };
          trackPostHog("vm_preview_video_failed", { reason: "submit_failed", status: result.status, lang: lang });
          refreshPreviewVideoStep();
          return;
        }
        session.previewVideo.status = "loading";
        session.previewVideo.taskId = result.data.taskId;
        if (result.data.style) session.previewVideo.style = result.data.style;
        savePreviewVideoMeta({ taskId: result.data.taskId, key: key, style: session.previewVideo.style || reqVidStyle });
        refreshPreviewVideoStep();
        ensurePreviewVideoTick();
        pollPreviewVideo(result.data.taskId, key, mySeq, 0);
      })
      .catch(function () {
        if (session.previewVideo.seq !== mySeq) return;
        session.previewVideo = { status: "skipped", key: key, taskId: "", blobUrl: "", seq: mySeq, startedAt: 0 };
        trackPostHog("vm_preview_video_failed", { reason: "network_error", lang: lang });
        refreshPreviewVideoStep();
      });
  }

  function buildFilmVideoKey(heroFrame) {
    return [
      lang,
      draft.style || "",
      draft.ending || "",
      draft.heroMomentId || "",
      getHeroMomentLabel(),
      (heroFrame && heroFrame.label) || "",
    ].join("|");
  }

  var sceneRefCache = {};
  function loadSceneRefDataUrl(sceneId) {
    return new Promise(function (resolve) {
      if (!sceneId || typeof fetch !== "function" || typeof FileReader === "undefined") {
        resolve(null);
        return;
      }
      if (Object.prototype.hasOwnProperty.call(sceneRefCache, sceneId)) {
        resolve(sceneRefCache[sceneId]);
        return;
      }
      var sc = resolveSceneById(sceneId);
      if (!sc || !sc.img) {
        resolve(null);
        return;
      }
      var done = false;
      var timer = window.setTimeout(function () {
        if (!done) { done = true; resolve(null); }
      }, 4000);
      function finish(val) {
        if (done) return;
        done = true;
        window.clearTimeout(timer);
        if (val) sceneRefCache[sceneId] = val;
        resolve(val);
      }
      fetch(sc.img, { credentials: "same-origin" })
        .then(function (res) { return res.ok ? res.blob() : null; })
        .then(function (blob) {
          if (!blob || (blob.type && !/^image\/(?:jpeg|png|webp)$/i.test(blob.type))) { finish(null); return; }
          var reader = new FileReader();
          reader.onload = function () {
            var out = typeof reader.result === "string" ? reader.result : "";
            finish(/^data:image\/(?:jpeg|png|webp);base64,/i.test(out) && out.length <= 350000 ? out : null);
          };
          reader.onerror = function () { finish(null); };
          reader.readAsDataURL(blob);
        })
        .catch(function () { finish(null); });
    });
  }

  function launchDirectFilmPreview() {
    var pvKey = getPreviewKey();
    var pv = session.preview;
    if (pv && pv.status === "ok" && pv.key === pvKey && Array.isArray(pv.frames) && pv.frames.length) {
      return;
    }
    if (pv && pv.status === "loading" && pv.key === pvKey) {
      return;
    }
    runPreviewGeneration({ storyboard: true });
  }

  function launchFilmPreview() {
    launchDirectFilmPreview();
    goTo("film_preview");
    ensureStoryboardReelTick();
  }

  function runPreviewGeneration(opts) {
    var singleSlot = opts && opts.singleSlot === "hero" ? "hero" : "";
    var isStoryboard = !!(opts && opts.storyboard && !singleSlot);
    var chainVideo = !!(opts && opts.chainVideo && !isStoryboard);
    var key = getPreviewKey();
    if (session.preview.status === "ok" && session.preview.key === key && session.preview.frames.length) {
      if (draft.step === "film_preview") ensureStoryboardReelTick();
      return;
    }
    if (session.preview.status === "loading" && session.preview.key === key) {
      return;
    }
    var nextSeq = (session.preview && session.preview.seq ? session.preview.seq : 0) + 1;
    var isDeferred = draft.selfieDeferred === true;
    var cleanEmail = (draft.email || "").trim();
    var hasValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail);
    if (!API_BASE || (!isDeferred && !session.selfies.length) || (!hasValidEmail && !session.previewSessionKey)) {
      session.preview = { status: "fallback", key: key, frames: [], model: "", usedStyle: "", usedEnding: "", seq: nextSeq };
      savePreviewStills(null);
      if (draft.step === "preview" || draft.step === "film_preview") render();
      return;
    }
    var reqStyle = draft.style;
    var reqEnding = draft.ending;
    var startedAt = Date.now();
    if (session.sbReel && session.sbReel.tick) { clearInterval(session.sbReel.tick); session.sbReel.tick = null; }
    session.sbReel = { idx: 0, paused: false, tick: null };
    session.preview = { status: "loading", key: key, frames: [], model: "", usedStyle: reqStyle, usedEnding: reqEnding, seq: nextSeq, startedAt: startedAt };
    savePreviewStills(null);
    if (chainVideo) {
      var vidSeq = ((session.previewVideo && session.previewVideo.seq) || 0) + 1;
      session.previewVideo = { status: "loading", key: "", taskId: "", style: reqStyle, blobUrl: "", seq: vidSeq, startedAt: startedAt };
    }
    ensurePreviewVideoTick();
    if (session.previewTick) { clearInterval(session.previewTick); session.previewTick = null; }
    session.previewTick = window.setInterval(function () {
      if (session.preview.status !== "loading" || session.preview.seq !== nextSeq) {
        clearInterval(session.previewTick);
        session.previewTick = null;
        return;
      }
      var tEl = document.getElementById("vm-preview-timer");
      if (!tEl) return;
      var s = Math.max(0, Math.floor((Date.now() - (session.preview.startedAt || Date.now())) / 1000));
      var pvS1 = draft.selfieDeferred === true ? t.preview.stage1Deferred : t.preview.stage1;
      var msg = s < 3 ? pvS1 : (s < 8 ? t.preview.stage2 : (s < 14 ? t.preview.stage3 : t.preview.stage4));
      tEl.innerHTML = '<span class="tabular">' + formatTimer(s) + "</span> · " + esc(msg);
    }, 1000);
    if (draft.step === "preview" || draft.step === "film_preview") render();

    var isUploadBoard = draft.boardRoute === "upload";
    var selectedSceneIds = isUploadBoard ? [] : draft.selectedScenes.slice();
    var selectedSceneLabels = isUploadBoard
      ? (Array.isArray(draft.extractedScenes) ? draft.extractedScenes.slice() : [])
      : selectedSceneIds.map(function (id) {
          var sc = resolveSceneById(id);
          return sc ? sc[lang] : id;
        });
    var heroMomentId = draft.heroMomentId || "";
    var heroMomentLabel = getHeroMomentLabel();
    var secondarySceneId = selectedSceneIds.find(function (id) { return id && id !== heroMomentId; }) || "";

    var dataUrlPromise = isDeferred
      ? Promise.resolve(null)
      : downscaleSelfieDataUrl(session.selfies[0].file, 640, 0.82);
    var heroSceneRefPromise = heroMomentId ? loadSceneRefDataUrl(heroMomentId) : Promise.resolve(null);

    Promise.all([dataUrlPromise, heroSceneRefPromise])
      .then(function (pair) {
        var dataUrl = pair[0];
        var heroSceneImage = pair[1];
        if (session.preview.seq !== nextSeq) return null;
        if (!isDeferred && !dataUrl) {
          session.preview = { status: "fallback", key: key, frames: [], model: "", usedStyle: "", usedEnding: "", seq: nextSeq };
          trackPostHog("vm_preview_stills_failed", { reason: "downscale_failed", lang: lang, style: reqStyle });
          if (draft.step === "preview" || draft.step === "film_preview") render();
          return null;
        }
        trackPostHog("vm_preview_requested", {
          lang: lang,
          style: reqStyle,
          ending: reqEnding,
          era: draft.era || "",
          setting: draft.setting || "",
          selected_scene_count: selectedSceneLabels.length,
          selfie_count: isDeferred ? 0 : session.selfies.length,
          selfie_deferred: isDeferred,
          storyboard: isStoryboard,
        });
        var previewMetaAttr = getMetaAttribution();
        var stillsPayload = {
          sessionKey: session.previewSessionKey,
          lang: lang,
          planTier: getPlanObj().id,
          style: reqStyle,
          ending: reqEnding,
          era: draft.era,
          setting: draft.setting,
          heroMomentId: heroMomentId,
          heroMomentLabel: heroMomentLabel,
          secondarySceneId: secondarySceneId,
          sceneIds: selectedSceneIds.slice(0, 12),
          sceneLabels: selectedSceneLabels,
          storyboard: isStoryboard,
        };
        if (heroSceneImage) stillsPayload.heroSceneImage = heroSceneImage;
        if (previewMetaAttr) stillsPayload.metaAttribution = previewMetaAttr;
        if (isDeferred) stillsPayload.avatarTraits = draft.avatarTraits || defaultDraft().avatarTraits;
        else stillsPayload.selfie = dataUrl;
        if (singleSlot) stillsPayload.singleSlot = singleSlot;
        if (hasValidEmail) stillsPayload.email = cleanEmail;
        return fetch(API_BASE + "/api/vision-movie/preview/stills", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(stillsPayload),
        }).then(function (res) {
          return res.json().then(function (data) { return { status: res.status, ok: res.ok, data: data }; });
        });
      })
      .then(function (result) {
        if (!result || session.preview.seq !== nextSeq) return;
        if (result.status === 429) {
          session.preview = { status: "rate_limited", key: key, frames: [], model: "", usedStyle: "", usedEnding: "", seq: nextSeq };
          if (chainVideo) {
            session.previewVideo = { status: "rate_limited", key: "", taskId: "", blobUrl: "", seq: ((session.previewVideo && session.previewVideo.seq) || 0) + 1, startedAt: 0 };
          }
          trackPostHog("vm_preview_stills_failed", { reason: "rate_limited", status: 429, lang: lang, style: reqStyle });
          if (draft.step === "preview" || draft.step === "film_preview" || draft.step === "checkout") render();
          return;
        }
        if (!result.ok || !result.data || result.data.status !== "ok" || !Array.isArray(result.data.frames) || !result.data.frames.length) {
          session.preview = { status: "fallback", key: key, frames: [], model: "", usedStyle: "", usedEnding: "", seq: nextSeq };
          if (chainVideo) {
            session.previewVideo = { status: "skipped", key: "", taskId: "", blobUrl: "", seq: ((session.previewVideo && session.previewVideo.seq) || 0) + 1, startedAt: 0 };
          }
          trackPostHog("vm_preview_stills_failed", { reason: "api_error", status: result.status, lang: lang, style: reqStyle });
          if (draft.step === "preview" || draft.step === "film_preview" || draft.step === "checkout") render();
          return;
        }
        var stillsDurationMs = Math.max(0, Date.now() - (session.preview.startedAt || Date.now()));
        session.preview = {
          status: "ok",
          key: key,
          frames: result.data.frames,
          model: result.data.model || "",
          usedStyle: reqStyle,
          usedEnding: reqEnding,
          seq: nextSeq,
        };
        savePreviewStills(session.preview);
        var previewPlan = getPlanObj();
        trackMetaPixel(
          "ViewContent",
          {
            value: Number(((previewPlan.cents || 4999) / 100).toFixed(2)),
            currency: "USD",
            content_name: "vision_movie_preview",
            content_category: lang,
          },
          "vc_" + session.previewSessionKey,
          "vm_fbq_vc_" + session.previewSessionKey
        );
        trackPostHog(
          "vm_preview_stills_ready",
          {
            lang: lang,
            style: reqStyle,
            ending: reqEnding,
            model: result.data.model || "",
            frame_count: result.data.frames.length,
            duration_ms: stillsDurationMs,
          },
          "vm_ph_vc_" + session.previewSessionKey
        );
        if (chainVideo) {
          var chainHero = result.data.frames.find(function (f) { return f && f.slot === "hero" && f.dataUrl; }) || result.data.frames[0];
          if (chainHero) {
            startPreviewVideo(chainHero, buildFilmVideoKey(chainHero), true);
          } else {
            session.previewVideo = { status: "skipped", key: "", taskId: "", blobUrl: "", seq: ((session.previewVideo && session.previewVideo.seq) || 0) + 1, startedAt: 0 };
          }
        }
        if (session.previewVideoTick) { clearInterval(session.previewVideoTick); session.previewVideoTick = null; }
        if (draft.step === "preview" || draft.step === "film_preview" || draft.step === "checkout") render();
        if (draft.step === "film_preview") ensureStoryboardReelTick();
      })
      .catch(function () {
        if (session.preview.seq !== nextSeq) return;
        session.preview = { status: "fallback", key: key, frames: [], model: "", usedStyle: "", usedEnding: "", seq: nextSeq };
        if (chainVideo) {
          session.previewVideo = { status: "skipped", key: "", taskId: "", blobUrl: "", seq: ((session.previewVideo && session.previewVideo.seq) || 0) + 1, startedAt: 0 };
        }
        trackPostHog("vm_preview_stills_failed", { reason: "network_error", lang: lang, style: reqStyle });
        if (draft.step === "preview" || draft.step === "film_preview" || draft.step === "checkout") render();
      });
  }

  function renderSelfieThumbBadge(si) {
    var sc = session.selfieCheck;
    if (!sc || sc.status !== "ok" || !Array.isArray(sc.photos)) return "";
    var match = sc.photos.find(function (p) { return p && p.index === si; });
    if (!match) return "";
    var hasWarn = Array.isArray(match.warnings) && match.warnings.length > 0;
    if (hasWarn) {
      return '<span class="vm-thumb-status vm-thumb-status--warn" role="img" aria-label="' + esc(match.warnings[0]) + '" title="' + esc(match.warnings[0]) + '">!</span>';
    }
    return '<span class="vm-thumb-status vm-thumb-status--ok" role="img" aria-label="' + esc(lang === "es" ? "Correcto" : "OK") + '">✓</span>';
  }

  function hasSelfieCheckErrors() {
    return !!(
      session.selfies.length > 0 &&
      session.selfieCheck &&
      session.selfieCheck.status === "ok" &&
      Array.isArray(session.selfieCheck.warnings) &&
      session.selfieCheck.warnings.length > 0
    );
  }

  function renderSelfieCheckHtml() {
    var sc = session.selfieCheck;
    if (!session.selfies.length || !sc || sc.status === "idle") return "";
    if (sc.status === "checking") {
      return (
        '<div class="vm-selfie-check-box vm-selfie-check-box--checking" role="status" aria-live="polite">' +
          '<span class="vm-selfie-spinner" aria-hidden="true"></span>' +
          "<span>" + esc(t.people.checking) + "</span>" +
        "</div>"
      );
    }
    if (sc.status === "ok") {
      if (sc.warnings && sc.warnings.length > 0) {
        return (
          '<div class="vm-selfie-check-box vm-selfie-check-box--warn" role="alert" aria-live="polite">' +
            '<p class="vm-selfie-check-title">' + esc(t.people.checkWarnTitle) + "</p>" +
            '<ul class="vm-selfie-check-list">' +
              sc.warnings.slice(0, 6).map(function (w) { return "<li>" + esc(w) + "</li>"; }).join("") +
            "</ul>" +
            '<p class="vm-selfie-check-hint">' + esc(t.people.checkKeepHint) + "</p>" +
          "</div>"
        );
      }
      var okText = session.selfies.length === 1
        ? t.people.checkOkSingle
        : fmt(t.people.checkOkMulti, { n: session.selfies.length });
      return (
        '<div class="vm-selfie-check-box vm-selfie-check-box--ok" role="status" aria-live="polite">' +
          '<span class="vm-selfie-check-dot" aria-hidden="true"></span>' +
          "<span>" + esc(okText) + "</span>" +
        "</div>"
      );
    }
    return "";
  }

  function updateSelfieCheckUI() {
    var slot = document.getElementById("vm-selfie-check-slot");
    if (slot) slot.innerHTML = renderSelfieCheckHtml();
    if (draft.step === "people" || draft.step === "upload_photos") {
      var isUp = draft.step === "upload_photos";
      var isDef = !isUp && draft.selfieDeferred === true;
      var hasS = session.selfies.length > 0;
      var checking = !isDef && hasS && !!(session.selfieCheck && session.selfieCheck.status === "checking");
      var hasErrors = !isDef && hasSelfieCheckErrors();
      var allGP = draft.guests.every(function (_g, gi) { return !!(session.guestPhotos[gi] && session.guestPhotos[gi].file); });
      var readyP = isDef || (hasS && draft.consent18 && allGP && !checking && !hasErrors && !(isUp && session.uploadBusy));
      var pHint = "";
      if (!isDef) {
        if (checking) pHint = t.people.checking;
        else if (hasErrors) pHint = t.people.hintFixSelfie;
        else if (!hasS && !draft.consent18) pHint = t.people.hintBoth;
        else if (!hasS) pHint = t.people.hintSelfie;
        else if (!allGP) pHint = t.people.hintGuest;
        else if (!draft.consent18) pHint = t.people.hintConsent;
      }
      var hintEl = document.getElementById("vm-people-hint");
      if (hintEl) {
        hintEl.textContent = pHint;
        hintEl.hidden = !pHint;
      }
      if (!isUp && !isDef) {
        var skipSlot = document.getElementById("vm-skip-selfie-slot");
        if (skipSlot) {
          skipSlot.innerHTML = (hasS && !hasErrors)
            ? ""
            : '<div class="vm-skip-selfie-wrap">' +
                '<button type="button" class="vm-btn-link" data-action="skip-selfie">' + esc(t.people.skipSelfie) + " →</button>" +
              "</div>";
        }
      }
      var btnSelector = isUp ? '[data-action="submit-deferred-photos"]' : '[data-action="submit-people"]';
      var subBtn = document.querySelector && document.querySelector(btnSelector);
      if (subBtn) {
        var btnBusy = isUp && session.uploadBusy;
        subBtn.disabled = checking || hasErrors || btnBusy;
        subBtn.setAttribute("aria-disabled", String(!readyP));
        if (subBtn.classList && subBtn.classList.toggle) subBtn.classList.toggle("is-pending", !readyP);
        var btnLabel = btnBusy ? t.people.uploadPageSubmitting : (checking ? t.people.checking : (isUp ? t.people.uploadPageSubmit : t.continue));
        subBtn.innerHTML = "<span>" + esc(btnLabel) + "</span>" + (checking ? "" : SVG_ARROW_RIGHT);
      }
    }
    var thumbsWrap = document.getElementById("vm-selfie-thumbs");
    if (!thumbsWrap) return;
    thumbsWrap.querySelectorAll(".vm-thumb-wrap[data-selfie-idx]").forEach(function (el) {
      var oldBadge = el.querySelector(".vm-thumb-status");
      if (oldBadge) oldBadge.remove();
      var idx = parseInt(el.getAttribute("data-selfie-idx"), 10);
      var badgeHtml = renderSelfieThumbBadge(idx);
      if (badgeHtml) {
        var btn = el.querySelector(".vm-thumb-remove");
        if (btn) btn.insertAdjacentHTML("beforebegin", badgeHtml);
        else el.insertAdjacentHTML("beforeend", badgeHtml);
      }
    });
  }

  function runBoardExtraction(file) {
    var nextSeq = ((session.boardExtract && session.boardExtract.seq) || 0) + 1;
    if (!API_BASE || !file) {
      session.boardExtract = { status: "idle", seq: nextSeq, isValidBoard: true, uncertainReads: [], suggestedFilmStock: "" };
      return;
    }
    var startedAt = Date.now();
    session.boardExtract = { status: "loading", seq: nextSeq, isValidBoard: true, uncertainReads: [], suggestedFilmStock: "" };
    if (draft.step === "board_preview") render();

    downscaleSelfieDataUrl(file, 1536, 0.86)
      .then(function (dataUrl) {
        if (session.boardExtract.seq !== nextSeq) return null;
        if (!dataUrl) {
          trackPostHog("vm_board_extracted", {
            status: "downscale_failed",
            duration_ms: Date.now() - startedAt,
            theme_count: 0,
            is_valid_board: true,
            lang: lang,
          });
          session.boardExtract = { status: "skipped", seq: nextSeq, isValidBoard: true, uncertainReads: [], suggestedFilmStock: "" };
          if (draft.step === "board_preview") render();
          return null;
        }
        return fetchWithTimeout(API_BASE + "/api/vision-movie/board/extract", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ image: dataUrl, lang: lang }),
        }, 35000).then(function (res) {
          return res.json().then(function (data) { return { ok: res.ok, status: res.status, data: data }; });
        });
      })
      .then(function (result) {
        if (!result || session.boardExtract.seq !== nextSeq) return;
        if (!result.ok || !result.data || result.data.status !== "ok") {
          trackPostHog("vm_board_extracted", {
            status: result.status === 429 ? "rate_limited" : "api_error",
            duration_ms: Date.now() - startedAt,
            theme_count: 0,
            is_valid_board: true,
            lang: lang,
          });
          session.boardExtract = { status: "skipped", seq: nextSeq, isValidBoard: true, uncertainReads: [], suggestedFilmStock: "" };
          if (draft.step === "board_preview") render();
          return;
        }
        var d = result.data;
        if (draft.boardRoute !== "upload") return;
        var isValidBoard = d.isValidBoard !== false;
        var themes = isValidBoard && Array.isArray(d.themes)
          ? d.themes.map(function (th) { return String(th && th.label || "").trim().slice(0, MAX_HERO_MOMENT_LEN); }).filter(Boolean).slice(0, 30)
          : [];
        draft.extractedScenes = themes;
        draft.boardMoodAesthetic = String(d.moodAesthetic || "").trim().slice(0, 180);
        draft.boardQuotes = Array.isArray(d.quotes) ? d.quotes.slice(0, 8) : [];
        var hasUserHero = !!((draft.heroMomentText || "").trim() || draft.heroMomentId);
        if (isValidBoard && !hasUserHero) {
          if (d.centerpieceSuggestion) {
            draft.heroMomentText = String(d.centerpieceSuggestion).trim().slice(0, MAX_HERO_MOMENT_LEN);
            draft.heroMomentId = "";
          } else if (themes.length) {
            draft.heroMomentText = themes[0].slice(0, MAX_HERO_MOMENT_LEN);
            draft.heroMomentId = "";
          }
        }
        if (
          isValidBoard &&
          draft.step === "board_preview" &&
          !session.styleTouched &&
          d.suggestedFilmStock &&
          t.style.styles.some(function (s) { return s.id === d.suggestedFilmStock; })
        ) {
          draft.style = d.suggestedFilmStock;
        }
        saveDraft(draft);
        session.boardExtract = {
          status: "ok",
          seq: nextSeq,
          isValidBoard: isValidBoard,
          uncertainReads: Array.isArray(d.uncertainReads) ? d.uncertainReads : [],
          suggestedFilmStock: d.suggestedFilmStock || "",
          sampleId: typeof d.sampleId === "string" ? d.sampleId : "",
          sampleToken: typeof d.sampleToken === "string" ? d.sampleToken : "",
          editsSentSig: "",
        };
        trackPostHog("vm_board_extracted", {
          status: "ok",
          duration_ms: Date.now() - startedAt,
          theme_count: themes.length,
          is_valid_board: isValidBoard,
          confidence: typeof d.confidence === "number" ? d.confidence : null,
          mood_aesthetic: String(d.moodAesthetic || "").slice(0, 140),
          model: String(d.model || ""),
          lang: lang,
        });
        if (draft.step === "board_preview") render();
      })
      .catch(function () {
        if (session.boardExtract.seq !== nextSeq) return;
        trackPostHog("vm_board_extracted", {
          status: "network_error",
          duration_ms: Date.now() - startedAt,
          theme_count: 0,
          is_valid_board: true,
          lang: lang,
        });
        session.boardExtract = { status: "skipped", seq: nextSeq, isValidBoard: true, uncertainReads: [], suggestedFilmStock: "" };
        if (draft.step === "board_preview") render();
      });
  }

  function runSelfieValidation() {
    var nextSeq = (session.selfieCheck && session.selfieCheck.seq ? session.selfieCheck.seq : 0) + 1;
    if (!API_BASE || !session.selfies.length) {
      session.selfieCheck = { status: "idle", provider: "", model: "", photos: [], warnings: [], seq: nextSeq };
      updateSelfieCheckUI();
      return;
    }
    session.selfieCheck = { status: "checking", provider: "", model: "", photos: [], warnings: [], seq: nextSeq };
    updateSelfieCheckUI();
    var snapshot = session.selfies.slice(0, 3);
    var validateStartedAt = Date.now();
    Promise.all(snapshot.map(function (sf) { return downscaleSelfieDataUrl(sf.file); }))
      .then(function (urls) {
        if (session.selfieCheck.seq !== nextSeq) return null;
        var sentIndices = [];
        var images = [];
        urls.forEach(function (u, i) {
          if (u) {
            sentIndices.push(i);
            images.push(u);
          }
        });
        if (!images.length) {
          trackPostHog("vm_selfie_validated", {
            status: "no_image",
            duration_ms: Date.now() - validateStartedAt,
            warning_count: 0,
            lang: lang,
          });
          session.selfieCheck = { status: "idle", provider: "", model: "", photos: [], warnings: [], seq: nextSeq };
          updateSelfieCheckUI();
          return null;
        }
        return fetchWithTimeout(API_BASE + "/api/vision-movie/selfies/validate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ lang: lang, sessionKey: session.previewSessionKey, images: images }),
        }, 25000)
          .then(function (res) {
            return res.json().then(function (data) { return { ok: res.ok, status: res.status, data: data, sentIndices: sentIndices }; });
          });
      })
      .then(function (result) {
        if (!result || session.selfieCheck.seq !== nextSeq) return;
        if (!result.ok || !result.data || result.data.status !== "ok") {
          trackPostHog("vm_selfie_validated", {
            status: "api_error",
            http_status: result.status || 0,
            duration_ms: Date.now() - validateStartedAt,
            warning_count: 0,
            lang: lang,
          });
          session.selfieCheck = { status: "idle", provider: "", model: "", photos: [], warnings: [], seq: nextSeq };
          updateSelfieCheckUI();
          return;
        }
        var sentIndices = result.sentIndices;
        var mappedPhotos = (Array.isArray(result.data.photos) ? result.data.photos : []).map(function (p, pos) {
          var origIdx = sentIndices[p && typeof p.index === "number" ? p.index : pos];
          if (origIdx === undefined) origIdx = pos;
          var warns = (Array.isArray(p.warnings) ? p.warnings : []).map(function (w) {
            var localPos = sentIndices.indexOf(origIdx);
            if (localPos !== -1 && localPos !== origIdx) {
              return String(w).replace(new RegExp("Selfie #" + (localPos + 1) + "\\b"), "Selfie #" + (origIdx + 1));
            }
            return String(w);
          });
          return {
            index: origIdx,
            faceCount: p.faceCount,
            hasObstruction: !!p.hasObstruction,
            obstructionReason: p.obstructionReason || "",
            clearFace: !!p.clearFace,
            samePersonAsFirst: p.samePersonAsFirst !== false,
            warnings: warns,
          };
        });
        var allWarnings = [];
        mappedPhotos.forEach(function (mp) {
          mp.warnings.forEach(function (w) { allWarnings.push(w); });
        });
        trackPostHog("vm_selfie_validated", {
          status: "ok",
          duration_ms: Date.now() - validateStartedAt,
          warning_count: allWarnings.length,
          lang: lang,
        });
        session.selfieCheck = {
          status: "ok",
          provider: result.data.provider || "",
          model: result.data.model || "",
          photos: mappedPhotos,
          warnings: allWarnings,
          seq: nextSeq,
        };
        if (allWarnings.length === 0 && session.validationErr === t.people.errFixSelfie) {
          session.validationErr = "";
        }
        updateSelfieCheckUI();
      })
      .catch(function (err) {
        if (session.selfieCheck.seq !== nextSeq) return;
        trackPostHog("vm_selfie_validated", {
          status: (err && err.name === "AbortError") ? "timeout" : "network_error",
          duration_ms: Date.now() - validateStartedAt,
          warning_count: 0,
          lang: lang,
        });
        session.selfieCheck = { status: "idle", provider: "", model: "", photos: [], warnings: [], seq: nextSeq };
        updateSelfieCheckUI();
      });
  }

  function bindStepInputs() {
    var boardGoalForm = document.getElementById("vm-board-goal-form");
    if (boardGoalForm) {
      boardGoalForm.addEventListener("submit", function (ev) {
        ev.preventDefault();
        var gi = document.getElementById("vm-board-goal-input");
        if (!gi) return;
        var cleaned = String(gi.value || "").replace(/\s+/g, " ").trim().slice(0, MAX_HERO_MOMENT_LEN);
        if (!cleaned) return;
        if (!Array.isArray(draft.extractedScenes)) draft.extractedScenes = [];
        var existingMatch = draft.extractedScenes.find(function (s) { return s.toLowerCase() === cleaned.toLowerCase(); });
        if (existingMatch) {
          draft.heroMomentText = existingMatch.slice(0, MAX_HERO_MOMENT_LEN);
          draft.heroMomentId = "";
          session.validationErr = "";
          trackPostHog("vm_board_chip_toggled", { action: "star", lang: lang });
          saveDraft(draft);
          render();
          return;
        }
        if (draft.extractedScenes.length >= 30) {
          session.validationErr = t.builder.extractMaxHint;
          render();
          return;
        }
        draft.extractedScenes.push(cleaned);
        if (!(draft.heroMomentText || "").trim() || draft.extractedScenes.length === 1) {
          draft.heroMomentText = cleaned.slice(0, MAX_HERO_MOMENT_LEN);
          draft.heroMomentId = "";
        }
        session.validationErr = "";
        trackPostHog("vm_board_chip_toggled", { action: "add", lang: lang });
        saveDraft(draft);
        render();
      });
    }

    var momentForm = document.getElementById("vm-moment-form");
    var momentInput = document.getElementById("vm-moment-input");
    if (momentInput) {
      momentInput.addEventListener("input", function () {
        draft.heroMomentText = String(momentInput.value || "").slice(0, MAX_HERO_MOMENT_LEN);
        if (draft.heroMomentText.trim()) draft.heroMomentId = "";
        saveDraft(draft);
      });
    }
    if (momentForm) {
      momentForm.addEventListener("submit", function (ev) {
        ev.preventDefault();
        var cleaned = String(momentInput ? momentInput.value : draft.heroMomentText || "")
          .replace(/\s+/g, " ")
          .trim()
          .slice(0, MAX_HERO_MOMENT_LEN);
        if (!cleaned) {
          session.validationErr = t.moment.errEmpty;
          render();
          return;
        }
        draft.heroMomentText = cleaned;
        draft.heroMomentId = "";
        trackPostHog("vm_moment_selected", {
          moment_id: "upload_custom",
          is_custom: true,
          text_len: cleaned.length,
          board_route: draft.boardRoute || "",
          lang: lang,
        });
        goTo("people");
      });
    }

    var searchInput = document.getElementById("vm-scene-search");
    if (searchInput) {
      searchInput.addEventListener("input", function () {
        session.sceneQuery = searchInput.value || "";
        var rawQuery = session.sceneQuery.replace(/\s+/g, " ").trim();
        var qNorm = foldText(rawQuery);
        var clearBtn = document.getElementById("vm-search-clear");
        if (clearBtn) clearBtn.hidden = !rawQuery;
        var gridEl = document.getElementById("vm-scene-grid");
        var moreWrap = document.getElementById("vm-scene-more-wrap");
        if (!gridEl) return;
        var wishScenes = getCustomWishScenes();
        var basePool = session.activeCategory === "All"
          ? wishScenes.concat(INTERLEAVED_SCENES)
          : SCENES.filter(function (s) { return s.category === session.activeCategory; });
        var matched = qNorm
          ? basePool.filter(function (s) {
              return (
                foldText(s.en).indexOf(qNorm) !== -1 ||
                foldText(s.es).indexOf(qNorm) !== -1 ||
                foldText(s.category).indexOf(qNorm) !== -1 ||
                foldText(s.id).indexOf(qNorm) !== -1
              );
            })
          : basePool;
        var filtered = (!qNorm && session.activeCategory === "All")
          ? matched.slice(0, Math.max(session.allLimit, wishScenes.length + 24))
          : matched;
        var isZeroGlobal = !!(qNorm && !filtered.length && session.activeCategory === "All");
        var stickyEl = document.getElementById("vm-builder-sticky");
        var tabsWrapEl = document.getElementById("vm-builder-tabs-wrap");
        if (stickyEl) stickyEl.classList.toggle("is-zero-global", isZeroGlobal);
        if (tabsWrapEl) tabsWrapEl.hidden = isZeroGlobal;
        gridEl.classList.toggle("is-empty", !filtered.length);
        gridEl.innerHTML = filtered.length
          ? filtered.map(renderSceneTile).join("")
          : renderEmptySceneCard(rawQuery);
        if (moreWrap) {
          moreWrap.innerHTML = buildSceneMoreHtml(qNorm, filtered.length, matched.length);
        }
        attachSceneInfiniteScroll();
      });
    }
    attachSceneInfiniteScroll();

    var wishForm = document.getElementById("vm-wish-form");
    if (wishForm) {
      var wishInputEl = document.getElementById("vm-wish-input");
      if (wishInputEl) {
        wishInputEl.addEventListener("input", function () {
          session.wishDraftText = clipText(wishInputEl.value || "", MAX_WISH_LEN);
          session.wishErrText = "";
          var we = document.getElementById("vm-wish-err");
          var wh = document.getElementById("vm-wish-helper");
          var wc = document.getElementById("vm-wish-count");
          if (we) { we.textContent = ""; we.hidden = true; }
          if (wh) wh.hidden = false;
          if (wc) {
            var curLen = typeof Array.from === "function"
              ? Array.from(session.wishDraftText).length
              : session.wishDraftText.length;
            wc.textContent = curLen + "/" + MAX_WISH_LEN;
            wc.hidden = curLen < 24;
          }
          wishForm.classList.remove("is-error");
        });
      }
      wishForm.addEventListener("submit", function (ev) {
        ev.preventDefault();
        var wi = document.getElementById("vm-wish-input");
        if (!wi) return;
        if (!addCustomWish(wi.value)) {
          session.wishErrText = t.builder.wishEmptyErr;
          var errEl = document.getElementById("vm-wish-err");
          var helperEl = document.getElementById("vm-wish-helper");
          if (helperEl) helperEl.hidden = true;
          if (errEl) {
            errEl.textContent = t.builder.wishEmptyErr;
            errEl.hidden = false;
          }
          wishForm.classList.remove("is-error");
          void wishForm.offsetWidth;
          wishForm.classList.add("is-error");
          try { wi.focus(); } catch (_fe) { /* ignore */ }
          trackPostHog("vm_wish_empty_submit", {
            picks_count: draft.selectedScenes.length,
            lang: lang,
          });
        }
      });
    }

    function isAllowedBoardImage(file) {
      if (!file) return false;
      var mt = String(file.type || "").split(";")[0].trim().toLowerCase();
      if (mt && /^image\/(jpeg|jpg|png|webp|heic|heif|avif)$/.test(mt)) return true;
      var name = String(file.name || "");
      return !mt && /\.(jpe?g|png|webp|heic|heif|avif)$/i.test(name);
    }

    var boardPolaroidImg = document.getElementById("vm-board-polaroid-img");
    if (boardPolaroidImg) {
      boardPolaroidImg.addEventListener("error", function () {
        var badUrl = clearUploadBoardState();
        trackPostHog("vm_board_upload_rejected", {
          reason: "decode_error",
          step: draft.step,
          lang: lang,
        });
        session.validationErr = t.builder.badBoardFile;
        goTo("builder");
        revokeSoon(badUrl);
      });
    }

    var boardInput = document.getElementById("vm-board-file");
    if (boardInput) {
      boardInput.addEventListener("change", function () {
        var f = boardInput.files && boardInput.files[0];
        if (!f) return;
        if (!isAllowedBoardImage(f)) {
          trackPostHog("vm_board_upload_rejected", {
            reason: "invalid_type",
            step: draft.step,
            lang: lang,
          });
          boardInput.value = "";
          session.validationErr = t.builder.badBoardFile;
          render();
          return;
        }
        var oldBoardUrl = session.boardPreviewUrl;
        var fromStep = draft.step;
        session.validationErr = "";
        session.styleTouched = false;
        session.boardFile = f;
        session.boardPreviewUrl = setPreviewUrl(f);
        session.boardTouched = true;
        if (draft.step !== "upload_photos") idbSaveBoard(f);
        draft.boardRoute = "upload";
        draft.extractedScenes = [];
        draft.boardMoodAesthetic = "";
        draft.boardQuotes = [];
        draft.heroMomentText = "";
        draft.heroMomentId = "";
        trackPostHog("vm_board_uploaded", {
          mime_type: String(f.type || "").split(";")[0].trim().toLowerCase() || "unknown",
          size_kb: Math.round((f.size || 0) / 1024),
          from_step: fromStep,
          lang: lang,
        });
        if (draft.step === "q9" || draft.step === "collage" || draft.step === "builder" || draft.step === "board_preview") {
          goTo("board_preview");
        } else {
          saveDraft(draft);
          render();
        }
        runBoardExtraction(f);
        revokeSoon(oldBoardUrl);
      });
    }

    var selfieInput = document.getElementById("vm-selfie-files");
    if (selfieInput) {
      selfieInput.addEventListener("change", function () {
        var files = Array.prototype.slice.call(selfieInput.files || []);
        var added = 0;
        files.forEach(function (f) {
          if (session.selfies.length >= 3) return;
          session.selfies.push({ name: f.name, file: f, url: setPreviewUrl(f) });
          added += 1;
        });
        if (added > 0) {
          session.selfiesTouched = true;
          if (draft.step !== "upload_photos") idbSaveSelfies(session.selfies);
          trackPostHog("vm_selfie_uploaded", {
            added_count: added,
            total_count: session.selfies.length,
            board_route: draft.boardRoute || "",
            lang: lang,
          });
        }
        session.validationErr = "";
        render();
        if (added > 0) runSelfieValidation();
      });
    }

    root.querySelectorAll("[data-guest-file]").forEach(function (inp) {
      inp.addEventListener("change", function () {
        var gi = inp.getAttribute("data-guest-file");
        var f = inp.files && inp.files[0];
        if (!f) return;
        var oldGuestUrl = session.guestPhotos[gi] ? session.guestPhotos[gi].url : "";
        session.guestPhotos[gi] = { name: f.name, file: f, url: setPreviewUrl(f) };
        if (draft.step !== "upload_photos") idbSaveGuestPhotos(session.guestPhotos);
        trackPostHog("vm_guest_photo_uploaded", {
          role: draft.guests[gi] ? draft.guests[gi].role : "guest",
          board_route: draft.boardRoute || "",
          lang: lang,
        });
        session.validationErr = "";
        render();
        revokeSoon(oldGuestUrl);
      });
    });

    root.querySelectorAll("[data-guest-name]").forEach(function (inp) {
      inp.addEventListener("input", function () {
        var gi = parseInt(inp.getAttribute("data-guest-name"), 10);
        if (draft.guests[gi]) {
          draft.guests[gi].name = inp.value;
          saveDraft(draft);
        }
      });
    });

    var consentBox = document.getElementById("vm-consent");
    if (consentBox) {
      consentBox.addEventListener("change", function () {
        draft.consent18 = !!consentBox.checked;
        if (draft.consent18) session.consentHighlight = false;
        trackPostHog("vm_consent_toggled", {
          checked: draft.consent18,
          has_selfie: session.selfies.length > 0,
          board_route: draft.boardRoute || "",
          lang: lang,
        });
        saveDraft(draft);
        render();
      });
    }

    var playbackAudio = document.getElementById("vm-playback-audio");
    var playerCard = document.getElementById("vm-player-card");
    var playerWave = document.getElementById("vm-player-wave");
    var playerDur = document.getElementById("vm-player-dur");
    if (playbackAudio && playerCard) {
      function syncPlayerUi() {
        var metaDur = isFinite(playbackAudio.duration) && playbackAudio.duration > 0 ? playbackAudio.duration : 0;
        if (metaDur > 0) session.audioDurationSec = metaDur;
        var dur = metaDur || (session.audioDurationSec > 0 ? session.audioDurationSec : 0);
        var cur = playbackAudio.currentTime || 0;
        var ratio = dur > 0 ? Math.max(0, Math.min(1, cur / dur)) : 0;
        var pct = Math.round(ratio * 100);
        if (playerDur) {
          playerDur.textContent = formatTimer(cur) + " / " + (dur > 0 ? formatTimer(dur) : "--:--");
        }
        if (playerWave) {
          playerWave.setAttribute("aria-valuenow", String(pct));
          var spans = playerWave.querySelectorAll("span");
          var playedCount = Math.round(ratio * spans.length);
          for (var si = 0; si < spans.length; si++) {
            spans[si].classList.toggle("is-played", si < playedCount);
          }
        }
      }
      playbackAudio.addEventListener("loadedmetadata", syncPlayerUi);
      playbackAudio.addEventListener("timeupdate", syncPlayerUi);
      playbackAudio.addEventListener("play", function () {
        playerCard.classList.add("is-playing");
        var pBtn = playerCard.querySelector('[data-action="toggle-play-audio"]');
        if (pBtn) pBtn.setAttribute("aria-pressed", "true");
      });
      playbackAudio.addEventListener("pause", function () {
        playerCard.classList.remove("is-playing");
        var pBtn = playerCard.querySelector('[data-action="toggle-play-audio"]');
        if (pBtn) pBtn.setAttribute("aria-pressed", "false");
      });
      playbackAudio.addEventListener("ended", function () {
        playbackAudio.currentTime = 0;
        playerCard.classList.remove("is-playing");
        var pBtn = playerCard.querySelector('[data-action="toggle-play-audio"]');
        if (pBtn) pBtn.setAttribute("aria-pressed", "false");
        syncPlayerUi();
      });
      if (playerWave) {
        playerWave.addEventListener("click", function (ev) {
          var rect = playerWave.getBoundingClientRect();
          if (!rect.width || !isFinite(playbackAudio.duration) || playbackAudio.duration <= 0) return;
          var frac = Math.max(0, Math.min(1, (ev.clientX - rect.left) / rect.width));
          playbackAudio.currentTime = frac * playbackAudio.duration;
          syncPlayerUi();
        });
        playerWave.addEventListener("keydown", function (ev) {
          if (!isFinite(playbackAudio.duration) || playbackAudio.duration <= 0) return;
          if (ev.key === "ArrowRight") {
            ev.preventDefault();
            playbackAudio.currentTime = Math.min(playbackAudio.duration, playbackAudio.currentTime + 2);
            syncPlayerUi();
          } else if (ev.key === "ArrowLeft") {
            ev.preventDefault();
            playbackAudio.currentTime = Math.max(0, playbackAudio.currentTime - 2);
            syncPlayerUi();
          }
        });
      }
    }

    var audioInput = document.getElementById("vm-audio-file");
    if (audioInput) {
      audioInput.addEventListener("change", function () {
        var f = audioInput.files && audioInput.files[0];
        if (!f) return;
        if (f.size === 0) {
          session.recError = t.voice.recEmpty;
          session.recErrorKind = "empty";
          trackPostHog("vm_voice_upload_error", {
            error_kind: "empty",
            mime: f.type || "",
            ext: inferExt(f, ""),
            is_webview: isInAppWebView(),
            lang: lang,
          });
          render();
          return;
        }
        var displacedPrevUrl = session.prevAudioUrl;
        if (session.audioFile && session.audioUrl) {
          session.prevAudioFile = session.audioFile;
          session.prevAudioUrl = session.audioUrl;
          session.prevAudioDurationSec = session.audioDurationSec || 0;
        }
        session.audioTouched = true;
        session.audioFile = f;
        session.audioUrl = setPreviewUrl(f);
        session.audioDurationSec = 0;
        session.recError = "";
        session.recErrorKind = "";
        session.validationErr = "";
        if (draft.audioMode === "music") {
          draft.audioMode = "subliminal";
          saveDraft(draft);
        }
        idbSaveAudio(f, 0);
        savePreviewVoiceToS3(f);
        trackPostHog("vm_voice_upload_completed", {
          size_bytes: f.size,
          mime: f.type || "",
          ext: inferExt(f, ""),
          is_webview: isInAppWebView(),
          lang: lang,
        });
        render();
        if (displacedPrevUrl && displacedPrevUrl !== session.prevAudioUrl) {
          revokeSoon(displacedPrevUrl);
        }
        var AC = window.AudioContext || window.webkitAudioContext;
        if (AC && typeof f.arrayBuffer === "function") {
          var decodeCtx = null;
          f.arrayBuffer().then(function (buf) {
            decodeCtx = new AC();
            return decodeCtx.decodeAudioData(buf);
          }).then(function (audioBuf) {
            if (session.audioFile === f && audioBuf && isFinite(audioBuf.duration) && audioBuf.duration > 0) {
              session.audioDurationSec = audioBuf.duration;
              idbSaveAudio(f, audioBuf.duration);
              var dEl = document.getElementById("vm-player-dur");
              var pEl = document.getElementById("vm-playback-audio");
              if (dEl) {
                var curT = pEl ? (pEl.currentTime || 0) : 0;
                dEl.textContent = formatTimer(curT) + " / " + formatTimer(audioBuf.duration);
              }
            }
          }).catch(function () {
            /* fallback to loadedmetadata or --:-- */
          }).finally(function () {
            if (decodeCtx && typeof decodeCtx.close === "function") {
              try { decodeCtx.close(); } catch (_e) { /* ignore */ }
            }
          });
        }
      });
    }

    var emailInp = document.getElementById("vm-email-input");
    if (emailInp) {
      var syncEmailValue = function () {
        draft.email = emailInp.value;
        saveDraft(draft);
      };
      emailInp.addEventListener("input", syncEmailValue);
      emailInp.addEventListener("change", syncEmailValue);
    }

    var mktBox = document.getElementById("vm-marketing");
    if (mktBox) {
      mktBox.addEventListener("change", function () {
        draft.marketingOptIn = !!mktBox.checked;
        saveDraft(draft);
      });
    }

    var discInp = document.getElementById("vm-discount-input");
    if (discInp) {
      discInp.addEventListener("input", function () {
        draft.discountCode = discInp.value.trim();
        saveDraft(draft);
      });
    }

    var secondSel = document.getElementById("vm-second-style");
    if (secondSel) {
      secondSel.addEventListener("change", function () {
        draft.secondStyle = secondSel.value;
        saveDraft(draft);
      });
    }

    var letterInp = document.getElementById("vm-future-letter");
    if (letterInp) {
      letterInp.addEventListener("input", function () {
        draft.futureLetterText = letterInp.value.slice(0, 400);
        saveDraft(draft);
        var cEl = document.getElementById("vm-letter-count");
        if (cEl) cEl.textContent = fmt(t.upsells.letterCount, { n: draft.futureLetterText.length });
      });
    }
  }

  document.addEventListener("keydown", function (ev) {
    if (ev.key === "Escape" && session.resetModalOpen) {
      ev.preventDefault();
      session.resetModalOpen = false;
      trackPostHog("vm_reset_cancelled", { from_step: draft.step, method: "escape", lang: lang });
      render();
      var rEsc = document.querySelector('[data-action="reset"]');
      if (rEsc && rEsc.focus) rEsc.focus();
      return;
    }
    if (ev.key === "Escape" && session.wishComposerOpen && draft.step === "builder") {
      ev.preventDefault();
      session.wishComposerOpen = false;
      session.wishDraftText = "";
      session.wishErrText = "";
      render();
      var wtEsc = document.querySelector('[data-action="open-wish"]');
      if (wtEsc && wtEsc.focus) wtEsc.focus();
    }
  });

  document.addEventListener("click", function (ev) {
    if (ev.target && ev.target.getAttribute && ev.target.getAttribute("data-reset-backdrop") === "1" && root.contains(ev.target)) {
      ev.preventDefault();
      session.resetModalOpen = false;
      trackPostHog("vm_reset_cancelled", { from_step: draft.step, method: "backdrop", lang: lang });
      render();
      var rBd = document.querySelector('[data-action="reset"]');
      if (rBd && rBd.focus) rBd.focus();
      return;
    }
    if (ev.target && ev.target.getAttribute && ev.target.getAttribute("data-wish-backdrop") === "1" && root.contains(ev.target)) {
      ev.preventDefault();
      session.wishComposerOpen = false;
      session.wishDraftText = "";
      session.wishErrText = "";
      render();
      var wtBd = document.querySelector('[data-action="open-wish"]');
      if (wtBd && wtBd.focus) wtBd.focus();
      return;
    }

    var startBtn = ev.target.closest("[data-vm-start]");
    if (startBtn) {
      ev.preventDefault();
      var chosenPlan = startBtn.getAttribute("data-vm-plan");
      if (chosenPlan === "standard" || chosenPlan === "director" || chosenPlan === "collector") {
        draft.planTier = chosenPlan;
        saveDraft(draft);
      }
      goTo("builder");
      return;
    }

    var btn = ev.target.closest("button");
    if (!btn || !root.contains(btn)) return;

    var qField = btn.getAttribute("data-quiz-field");
    if (qField) {
      draft[qField] = btn.getAttribute("data-quiz-val") || "";
      if (qField === "affirmationId") draft.affirmation = "";
      goTo(btn.getAttribute("data-quiz-next") || "q2");
      return;
    }

    var multiWord = btn.getAttribute("data-multi-word");
    if (multiWord) {
      var i = draft.becoming.indexOf(multiWord);
      if (i !== -1) draft.becoming.splice(i, 1);
      else if (draft.becoming.length < 3) draft.becoming.push(multiWord);
      saveDraft(draft);
      render();
      return;
    }

    var cat = btn.getAttribute("data-cat");
    if (cat) {
      session.activeCategory = cat;
      render();
      return;
    }

    var boardStarIdx = btn.getAttribute("data-board-star");
    if (boardStarIdx != null) {
      var bsi = parseInt(boardStarIdx, 10);
      var starLabel = draft.extractedScenes && draft.extractedScenes[bsi];
      if (starLabel) {
        draft.heroMomentText = String(starLabel).slice(0, MAX_HERO_MOMENT_LEN);
        draft.heroMomentId = "";
        session.validationErr = "";
        trackPostHog("vm_board_chip_toggled", { action: "star", lang: lang });
        saveDraft(draft);
        render();
      }
      return;
    }

    var boardRemIdx = btn.getAttribute("data-board-remove");
    if (boardRemIdx != null) {
      var bri = parseInt(boardRemIdx, 10);
      if (Array.isArray(draft.extractedScenes) && bri >= 0 && bri < draft.extractedScenes.length) {
        var removedLabel = draft.extractedScenes[bri];
        draft.extractedScenes.splice(bri, 1);
        if (String(draft.heroMomentText || "").trim().toLowerCase() === String(removedLabel || "").toLowerCase()) {
          draft.heroMomentText = draft.extractedScenes.length ? String(draft.extractedScenes[0]).slice(0, MAX_HERO_MOMENT_LEN) : "";
        }
        session.validationErr = "";
        trackPostHog("vm_board_chip_toggled", { action: "remove", lang: lang });
        saveDraft(draft);
        render();
      }
      return;
    }

    var sceneId = btn.getAttribute("data-scene");
    if (sceneId) {
      var si = draft.selectedScenes.indexOf(sceneId);
      var prevSceneCount = draft.selectedScenes.length;
      var toggleAction = si !== -1 ? "remove" : "add";
      if (si !== -1) {
        draft.selectedScenes.splice(si, 1);
        draft.sceneOrder = draft.sceneOrder.filter(function (id) { return id !== sceneId; });
      } else {
        draft.selectedScenes.push(sceneId);
        draft.sceneOrder.push(sceneId);
      }
      maybeMarkDockPulse(prevSceneCount, draft.selectedScenes.length);
      trackPostHog("vm_scene_toggled", {
        action: toggleAction,
        scene_id: sceneId,
        source: btn.classList && btn.classList.contains("vm-dock-thumb__x") ? "dock" : "tile",
        is_custom: sceneId.indexOf("custom_") === 0,
        picks_count: draft.selectedScenes.length,
        step: draft.step,
        lang: lang,
      });
      saveDraft(draft);
      render();
      return;
    }

    var layout = btn.getAttribute("data-layout");
    if (layout) {
      draft.collageLayout = layout;
      saveDraft(draft);
      render();
      return;
    }

    var momentId = btn.getAttribute("data-moment");
    if (momentId) {
      draft.heroMomentId = momentId;
      draft.heroMomentText = "";
      trackPostHog("vm_moment_selected", {
        moment_id: momentId,
        is_custom: momentId.indexOf("custom_") === 0,
        board_route: draft.boardRoute || "",
        lang: lang,
      });
      goTo("people");
      return;
    }

    var addGuest = btn.getAttribute("data-add-guest");
    if (addGuest) {
      draft.guests.push({ role: addGuest, name: "" });
      saveDraft(draft);
      render();
      return;
    }

    var remGuest = btn.getAttribute("data-remove-guest");
    if (remGuest != null) {
      var rIdx = parseInt(remGuest, 10);
      var oldGuestUrl = session.guestPhotos[rIdx] ? session.guestPhotos[rIdx].url : "";
      draft.guests.splice(rIdx, 1);
      var reindexed = {};
      Object.keys(session.guestPhotos).forEach(function (k) {
        var n = parseInt(k, 10);
        if (n < rIdx) reindexed[n] = session.guestPhotos[k];
        else if (n > rIdx) reindexed[n - 1] = session.guestPhotos[k];
      });
      session.guestPhotos = reindexed;
      session.guestPhotosTouched = true;
      if (draft.step !== "upload_photos") idbSaveGuestPhotos(reindexed);
      saveDraft(draft);
      render();
      revokeSoon(oldGuestUrl);
      return;
    }

    var remSelfie = btn.getAttribute("data-remove-selfie");
    if (remSelfie != null) {
      var idx = parseInt(remSelfie, 10);
      var oldSelfieUrl = session.selfies[idx] ? session.selfies[idx].url : "";
      session.selfies.splice(idx, 1);
      session.selfiesTouched = true;
      if (draft.step !== "upload_photos") idbSaveSelfies(session.selfies);
      trackPostHog("vm_selfie_removed", {
        remaining_count: session.selfies.length,
        board_route: draft.boardRoute || "",
        lang: lang,
      });
      if (idx === 0) invalidatePreview();
      if (session.validationErr === t.people.errFixSelfie) session.validationErr = "";
      render();
      revokeSoon(oldSelfieUrl);
      runSelfieValidation();
      return;
    }

    var styleId = btn.getAttribute("data-style");
    if (styleId) {
      draft.style = styleId;
      session.styleTouched = true;
      trackPostHog("vm_style_selected", {
        style_id: styleId,
        board_route: draft.boardRoute || "",
        lang: lang,
      });
      saveDraft(draft);
      render();
      return;
    }

    var endingId = btn.getAttribute("data-ending");
    if (endingId) {
      draft.ending = endingId;
      trackPostHog("vm_ending_selected", {
        ending_id: endingId,
        is_surprise: false,
        board_route: draft.boardRoute || "",
        lang: lang,
      });
      saveDraft(draft);
      render();
      return;
    }

    var audioMode = btn.getAttribute("data-audio-mode");
    if (audioMode) {
      draft.audioMode = audioMode;
      session.validationErr = "";
      saveDraft(draft);
      render();
      return;
    }

    var posterTitle = btn.getAttribute("data-poster-title");
    if (posterTitle) {
      draft.posterTitle = posterTitle;
      saveDraft(draft);
      render();
      return;
    }

    var buyUpsell = btn.getAttribute("data-buy-upsell");
    if (buyUpsell) {
      startUpsellCheckout(buyUpsell);
      return;
    }

    var planTier = btn.getAttribute("data-plan-tier");
    if (planTier) {
      destroyEmbeddedCheckout();
      draft.planTier = planTier;
      saveDraft(draft);
      render();
      return;
    }

    var traitKey = btn.getAttribute("data-trait-key");
    if (traitKey) {
      var traitVal = btn.getAttribute("data-trait-val") || "";
      if (!draft.avatarTraits || typeof draft.avatarTraits !== "object") draft.avatarTraits = defaultDraft().avatarTraits;
      draft.avatarTraits[traitKey] = traitVal;
      invalidatePreview();
      saveDraft(draft);
      render();
      return;
    }

    var traitToggle = btn.getAttribute("data-trait-toggle");
    if (traitToggle) {
      if (!draft.avatarTraits || typeof draft.avatarTraits !== "object") draft.avatarTraits = defaultDraft().avatarTraits;
      draft.avatarTraits[traitToggle] = !draft.avatarTraits[traitToggle];
      invalidatePreview();
      saveDraft(draft);
      render();
      return;
    }

    var action = btn.getAttribute("data-action");
    if (!action) return;

    if (action === "back") prevStep();
    else if (action === "reset") {
      if (hasResettableProgress()) {
        session.resetModalOpen = true;
        trackPostHog("vm_reset_prompt_opened", {
          from_step: draft.step,
          picks_count: draft.selectedScenes.length,
          has_board_upload: !!(session.boardFile || session.boardPreviewUrl),
          selfie_count: session.selfies.length,
          has_audio: !!session.audioFile,
          has_preview_video: !!(session.previewVideo && session.previewVideo.videoUrl),
          board_route: draft.boardRoute || "",
          lang: lang,
        });
        render();
        var keepBtn = root.querySelector('[data-action="cancel-reset"]');
        if (keepBtn && typeof keepBtn.focus === "function") keepBtn.focus();
        return;
      }
      trackPostHog("vm_reset_clicked", {
        from_step: draft.step,
        picks_count: draft.selectedScenes.length,
        has_board_upload: !!(session.boardFile || session.boardPreviewUrl),
        selfie_count: session.selfies.length,
        board_route: draft.boardRoute || "",
        confirmed_modal: false,
        lang: lang,
      });
      resetAll();
    }
    else if (action === "cancel-reset") {
      session.resetModalOpen = false;
      trackPostHog("vm_reset_cancelled", { from_step: draft.step, method: "button", lang: lang });
      render();
      var resetTrigger = root.querySelector('[data-action="reset"]');
      if (resetTrigger && typeof resetTrigger.focus === "function") resetTrigger.focus();
    }
    else if (action === "confirm-reset") {
      session.resetModalOpen = false;
      trackPostHog("vm_reset_clicked", {
        from_step: draft.step,
        picks_count: draft.selectedScenes.length,
        has_board_upload: !!(session.boardFile || session.boardPreviewUrl),
        selfie_count: session.selfies.length,
        board_route: draft.boardRoute || "",
        confirmed_modal: true,
        lang: lang,
      });
      resetAll();
    }
    else if (action === "trigger-selfie-upload") {
      var sInp = document.getElementById("vm-selfie-files");
      if (sInp && typeof sInp.click === "function") {
        trackPostHog("vm_guide_card_upload_clicked", { lang: lang });
        sInp.click();
      }
    }
    else if (action === "finish-home") {
      resetAll();
      window.scrollTo({ top: 0, behavior: "instant" });
    }
    else if (action === "goto") {
      var targetStep = btn.getAttribute("data-target");
      if (draft.step === "builder" && targetStep === "collage" && getSelectedScenes().length < 6) {
        var rem = Math.max(1, 6 - getSelectedScenes().length);
        var dockErr = document.getElementById("vm-dock-err");
        if (dockErr) {
          dockErr.textContent = rem === 1 ? t.builder.minNeededErrOne : fmt(t.builder.minNeededErr, { rem: rem });
          dockErr.hidden = false;
          dockErr.classList.remove("is-pulsing");
          void dockErr.offsetWidth;
          dockErr.classList.add("is-pulsing");
        }
        var grid = document.getElementById("vm-scene-grid");
        if (grid && typeof grid.scrollIntoView === "function") {
          try {
            var rect = grid.getBoundingClientRect();
            if (rect.top > window.innerHeight || rect.bottom < 0) {
              grid.scrollIntoView({ behavior: "smooth", block: "start" });
            }
          } catch (_se) { /* ignore */ }
        }
        trackPostHog("vm_builder_blocked_cta", {
          picks_count: draft.selectedScenes.length,
          remaining: rem,
          lang: lang,
        });
        return;
      }
      goTo(targetStep);
    }
    else if (action === "auto-board") {
      autoBuildStarterBoard();
      goTo("collage");
    }
    else if (action === "route-build") {
      var prevBoardUrl = clearUploadBoardState();
      goTo("builder");
      revokeSoon(prevBoardUrl);
    } else if (action === "open-wish") {
      session.wishComposerOpen = true;
      session.wishDraftText = "";
      session.wishErrText = "";
      render();
      var wOpenInput = document.getElementById("vm-wish-input");
      if (wOpenInput && wOpenInput.focus) {
        wOpenInput.focus();
      }
    } else if (action === "close-wish") {
      session.wishComposerOpen = false;
      session.wishDraftText = "";
      session.wishErrText = "";
      render();
      var wTrigger = document.querySelector('[data-action="open-wish"]');
      if (wTrigger && wTrigger.focus) wTrigger.focus();
    } else if (action === "clear-search") {
      session.sceneQuery = "";
      render();
      var si = document.getElementById("vm-scene-search");
      if (si) si.focus();
    } else if (action === "search-all-categories") {
      session.activeCategory = "All";
      render();
      var siAll = document.getElementById("vm-scene-search");
      if (siAll) siAll.focus();
    } else if (action === "undo-wish") {
      var toastData = session.wishToast;
      if (toastData && toastData.undoId) {
        var uid = toastData.undoId;
        draft.selectedScenes = (draft.selectedScenes || []).filter(function (id) { return id !== uid; });
        draft.sceneOrder = (draft.sceneOrder || []).filter(function (id) { return id !== uid; });
        if (toastData.undoRemoveDef && Array.isArray(draft.customWishes)) {
          draft.customWishes = draft.customWishes.filter(function (w) { return w && w.id !== uid; });
        }
        if (draft.heroMomentId === uid) draft.heroMomentId = "";
        saveDraft(draft);
      }
      clearWishToast();
      render();
    } else if (action === "remove-board") {
      trackPostHog("vm_board_removed", {
        from_step: draft.step,
        lang: lang,
      });
      var oldBu = clearUploadBoardState();
      goTo("builder");
      revokeSoon(oldBu);
    } else if (action === "add-wish-from-search") {
      addCustomWish(session.sceneQuery);
    } else if (action === "more-scenes") {
      session.allLimit += 24;
      render();
    } else if (action === "clear-scenes") {
      trackPostHog("vm_scenes_cleared", {
        prev_count: draft.selectedScenes.length,
        step: draft.step,
        lang: lang,
      });
      draft.selectedScenes = [];
      draft.sceneOrder = [];
      draft.heroMomentId = "";
      session.dockPulseKey = "";
      saveDraft(draft);
      render();
    } else if (action === "toggle-play-audio") {
      var aud = document.getElementById("vm-playback-audio");
      if (aud) {
        if (aud.paused) {
          var playRes = aud.play();
          if (playRes && typeof playRes.catch === "function") playRes.catch(function () {});
        } else {
          aud.pause();
        }
      }
    } else if (action === "shuffle-collage") {
      var arr = draft.sceneOrder.length === draft.selectedScenes.length
        ? draft.sceneOrder.slice()
        : draft.selectedScenes.slice();
      for (var k = arr.length - 1; k > 0; k--) {
        var j = Math.floor(Math.random() * (k + 1));
        var tmp = arr[k]; arr[k] = arr[j]; arr[j] = tmp;
      }
      draft.sceneOrder = arr;
      saveDraft(draft);
      render();
    } else if (action === "submit-voice") {
      if (session.isRecording) {
        session.validationErr = t.voice.hintStopRec;
        render();
        return;
      }
      if (!session.audioUrl && draft.audioMode !== "music") {
        session.validationErr = t.voice.errNeedAudio;
        render();
        return;
      }
      goTo("poster");
    } else if (action === "use-music-and-continue") {
      stopActiveRecording();
      trackPostHog("vm_voice_music_fallback_clicked", {
        source: btn.getAttribute("data-fallback-source") || "unknown",
        is_webview: isInAppWebView(),
        rec_error_kind: session.recErrorKind || "",
        lang: lang,
      });
      draft.audioMode = "music";
      session.recError = "";
      session.recErrorKind = "";
      session.validationErr = "";
      saveDraft(draft);
      goTo("poster");
    } else if (action === "copy-page-link") {
      trackPostHog("vm_voice_copy_link_clicked", {
        is_webview: isInAppWebView(),
        rec_error_kind: session.recErrorKind || "",
        lang: lang,
      });
      copyCurrentPageLink();
    } else if (action === "skip-selfie") {
      draft.selfieDeferred = true;
      session.validationErr = "";
      invalidatePreview();
      trackPostHog("vm_selfie_skipped_for_traits", {
        board_route: draft.boardRoute || "",
        lang: lang,
      });
      saveDraft(draft);
      render();
    } else if (action === "unskip-selfie") {
      draft.selfieDeferred = false;
      session.validationErr = "";
      invalidatePreview();
      saveDraft(draft);
      render();
    } else if (action === "submit-deferred-photos") {
      submitDeferredPhotos();
    } else if (action === "submit-people") {
      if (draft.selfieDeferred === true) {
        goTo("style");
        return;
      }
      if (session.selfies.length > 0 && session.selfieCheck && session.selfieCheck.status === "checking") {
        render();
        return;
      }
      if (hasSelfieCheckErrors()) {
        trackPostHog("vm_people_blocked", {
          reason: "selfie_validation_error",
          warning_count: session.selfieCheck.warnings.length,
          board_route: draft.boardRoute || "",
          lang: lang,
        });
        session.validationErr = t.people.errFixSelfie;
        render();
        return;
      }
      if (!session.selfies.length) {
        trackPostHog("vm_people_blocked", {
          reason: "missing_selfie",
          board_route: draft.boardRoute || "",
          lang: lang,
        });
        session.validationErr = t.people.errSelfie;
        render();
        return;
      }
      var missingGuestPhoto = draft.guests.some(function (_g, gi) {
        return !session.guestPhotos[gi] || !session.guestPhotos[gi].file;
      });
      if (missingGuestPhoto) {
        trackPostHog("vm_people_blocked", {
          reason: "missing_guest_photo",
          board_route: draft.boardRoute || "",
          lang: lang,
        });
        session.validationErr = t.people.errGuestPhoto;
        render();
        return;
      }
      if (!draft.consent18) {
        trackPostHog("vm_people_blocked", {
          reason: "missing_consent",
          board_route: draft.boardRoute || "",
          lang: lang,
        });
        session.consentHighlight = true;
        session.validationErr = t.people.errConsent;
        render();
        var consentLbl = document.getElementById("vm-consent-label");
        if (consentLbl && consentLbl.scrollIntoView) {
          consentLbl.scrollIntoView({ behavior: "smooth", block: "center" });
        }
        return;
      }
      goTo("style");
    } else if (action === "regenerate-preview") {
      invalidatePreview();
      runPreviewGeneration({ storyboard: true });
    } else if (action === "sb-prev") {
      if (session.sbReel) session.sbReel.paused = true;
      stepStoryboardReel(-1);
      ensureStoryboardReelTick();
    } else if (action === "sb-next") {
      if (session.sbReel) session.sbReel.paused = true;
      stepStoryboardReel(1);
      ensureStoryboardReelTick();
    } else if (action === "sb-toggle-play") {
      if (!session.sbReel) session.sbReel = { idx: 0, paused: false, tick: null };
      session.sbReel.paused = !session.sbReel.paused;
      ensureStoryboardReelDom();
      ensureStoryboardReelTick();
    } else if (action === "open-preview") {
      openPreviewLightbox(btn.getAttribute("data-preview-kind") || "still", btn.getAttribute("data-preview-idx") || "0");
    } else if (action === "open-sample-film") {
      openSampleLightbox();
    } else if (action === "surprise-ending") {
      var ends = t.style.endings;
      draft.ending = ends[Math.floor(Math.random() * ends.length)].id;
      trackPostHog("vm_ending_selected", {
        ending_id: draft.ending,
        is_surprise: true,
        board_route: draft.boardRoute || "",
        lang: lang,
      });
      goTo("voice");
    } else if (action === "toggle-rec") {
      toggleRecording();
    } else if (action === "remove-audio") {
      stopActiveRecording();
      clearPendingVoiceSave();
      var displacedPrevUrlRm = session.prevAudioUrl;
      if (session.audioFile && session.audioUrl) {
        session.prevAudioFile = session.audioFile;
        session.prevAudioUrl = session.audioUrl;
        session.prevAudioDurationSec = session.audioDurationSec || 0;
      }
      session.audioTouched = true;
      session.audioFile = null;
      session.audioUrl = "";
      session.audioDurationSec = 0;
      idbDeleteMedia("audio");
      session.recStartMs = 0;
      session.recSeconds = 0;
      session.recError = "";
      session.recErrorKind = "";
      render();
      if (displacedPrevUrlRm && displacedPrevUrlRm !== session.prevAudioUrl) {
        revokeSoon(displacedPrevUrlRm);
      }
    } else if (action === "restore-prev-audio") {
      if (session.prevAudioFile && session.prevAudioUrl) {
        stopActiveRecording();
        var curFile = session.audioFile;
        var curUrl = session.audioUrl;
        var curDur = session.audioDurationSec || 0;
        session.audioFile = session.prevAudioFile;
        session.audioUrl = session.prevAudioUrl;
        session.audioDurationSec = session.prevAudioDurationSec || 0;
        if (curFile && curUrl) {
          session.prevAudioFile = curFile;
          session.prevAudioUrl = curUrl;
          session.prevAudioDurationSec = curDur;
        } else {
          session.prevAudioFile = null;
          session.prevAudioUrl = "";
          session.prevAudioDurationSec = 0;
        }
        session.audioTouched = true;
        session.recError = "";
        session.recErrorKind = "";
        session.validationErr = "";
        if (draft.audioMode === "music") {
          draft.audioMode = "subliminal";
          saveDraft(draft);
        }
        idbSaveAudio(session.audioFile, session.audioDurationSec);
        savePreviewVoiceToS3(session.audioFile);
        trackPostHog("vm_voice_restored_prev", {
          duration_sec: Math.round((session.audioDurationSec || 0) * 10) / 10,
          lang: lang,
        });
        render();
      }
    } else if (action === "toggle-film-voice") {
      var fvAud = document.getElementById("vm-film-voice-audio");
      var fvVid = document.getElementById("vm-film-preview-video");
      var fvBtn = document.getElementById("vm-film-voice-btn");
      if (fvAud) {
        if (fvAud.paused) {
          try { fvAud.currentTime = 0; } catch (_e) { /* ignore */ }
          if (fvVid) { try { fvVid.currentTime = 0; fvVid.play(); } catch (_e) { /* ignore */ } }
          fvAud.onended = function () {
            if (fvBtn) fvBtn.textContent = t.preview.filmVoicePlay;
          };
          fvAud.onpause = function () {
            if (fvBtn) fvBtn.textContent = t.preview.filmVoicePlay;
          };
          var vp = fvAud.play();
          if (vp && typeof vp.then === "function") {
            vp.then(function () {
              if (fvBtn && !fvAud.paused) fvBtn.textContent = t.preview.filmVoiceStop;
            }).catch(function () {
              if (fvBtn) fvBtn.textContent = t.preview.filmVoicePlay;
            });
          } else if (fvBtn && !fvAud.paused) {
            fvBtn.textContent = t.preview.filmVoiceStop;
          }
        } else {
          fvAud.pause();
          if (fvBtn) fvBtn.textContent = t.preview.filmVoicePlay;
        }
      }
    } else if (action === "skip-voice") {
      draft.audioMode = "music";
      launchFilmPreview();
    } else if (action === "submit-email") {
      var emailEl = document.getElementById("vm-email-input");
      var liveEmail = emailEl ? emailEl.value : draft.email;
      var trimmedEmail = String(liveEmail || "").trim();
      draft.email = trimmedEmail;
      var emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail);
      if (!emailOk) {
        trackPostHog("vm_email_blocked", {
          reason: trimmedEmail ? "invalid_format" : "empty",
          had_input: trimmedEmail.length > 0,
          plan_tier: draft.planTier || "",
          board_route: draft.boardRoute || "",
          lang: lang,
        });
        session.validationErr = t.email.errEmail;
        render();
        var errEmailEl = document.getElementById("vm-email-input");
        if (errEmailEl) {
          if (errEmailEl.scrollIntoView) errEmailEl.scrollIntoView({ behavior: "smooth", block: "center" });
          if (errEmailEl.focus) errEmailEl.focus();
        }
        return;
      }
      saveDraft(draft);
      try {
        var qsLead = new URLSearchParams(window.location.search || "");
        var leadDomain = draft.email.split("@")[1] || "";
        trackPostHog("vm_email_submitted", {
          lang: lang,
          plan_tier: getPlanObj().id,
          style: draft.style,
          audio_mode: draft.audioMode,
          marketing_opt_in: !!draft.marketingOptIn,
          email_domain: leadDomain.toLowerCase(),
        });
        if (API_BASE && typeof fetch === "function") {
          fetch(API_BASE + "/api/vision-movie/leads", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            keepalive: true,
            body: JSON.stringify({
              email: draft.email,
              sessionKey: session.previewSessionKey,
              lang: lang,
              planTier: getPlanObj().id,
              marketingOptIn: !!draft.marketingOptIn,
              style: draft.style,
              audioMode: draft.audioMode,
              utmSource: qsLead.get("utm_source") || "",
              utmMedium: qsLead.get("utm_medium") || "",
              utmCampaign: qsLead.get("utm_campaign") || "",
              utmContent: qsLead.get("utm_content") || "",
              metaAttribution: getMetaAttribution(),
            }),
          }).catch(function () { /* non-blocking lead capture */ });
        }
      } catch (_le) { /* ignore */ }
      goTo("checkout");
    } else if (action === "start-checkout") {
      startCheckoutFlow();
    }
  });

  function attachAutoHideControls(frameEl, videoEl, delayMs) {
    if (!frameEl || !videoEl) return;
    var hideTimer = null;
    var ms = delayMs || 1800;
    function clearHideTimer() {
      if (hideTimer) {
        clearTimeout(hideTimer);
        hideTimer = null;
      }
    }
    function hideNow() {
      clearHideTimer();
      frameEl.classList.remove("show-controls");
    }
    function showBriefly() {
      if (videoEl.paused || videoEl.ended) {
        hideNow();
        return;
      }
      frameEl.classList.add("show-controls");
      clearHideTimer();
      hideTimer = setTimeout(function () {
        frameEl.classList.remove("show-controls");
        hideTimer = null;
      }, ms);
    }
    frameEl.addEventListener("pointerenter", showBriefly);
    frameEl.addEventListener("pointermove", showBriefly);
    frameEl.addEventListener("pointerleave", hideNow);
    videoEl.addEventListener("play", hideNow);
    videoEl.addEventListener("pause", hideNow);
    videoEl.addEventListener("ended", hideNow);
  }

  // Custom minimal hero sample player (no native browser controls)
  var heroPlayer = document.querySelector("[data-hero-player]");
  if (heroPlayer) {
    var heroVideo = heroPlayer.querySelector("[data-hero-video]");
    var heroPlayBtn = heroPlayer.querySelector("[data-hero-play]");
    var heroMuteBtn = heroPlayer.querySelector("[data-hero-mute]");
    var heroBar = heroPlayer.querySelector("[data-hero-progress]");
    attachAutoHideControls(heroPlayer, heroVideo, 1800);
    function syncHeroUi() {
      if (!heroVideo) return;
      var playing = !heroVideo.paused && !heroVideo.ended;
      heroPlayer.classList.toggle("is-playing", playing);
      if (heroPlayBtn) {
        heroPlayBtn.setAttribute("aria-pressed", playing ? "true" : "false");
        heroPlayBtn.setAttribute(
          "aria-label",
          lang === "es"
            ? (playing ? "Pausar película de muestra" : "Reproducir película de muestra")
            : (playing ? "Pause sample film" : "Play sample film")
        );
      }
      if (heroMuteBtn) {
        heroMuteBtn.setAttribute("aria-pressed", heroVideo.muted ? "true" : "false");
        heroMuteBtn.setAttribute(
          "aria-label",
          lang === "es"
            ? (heroVideo.muted ? "Activar sonido" : "Silenciar película de muestra")
            : (heroVideo.muted ? "Unmute sample film" : "Mute sample film")
        );
      }
    }
    function toggleHeroPlayback() {
      if (!heroVideo) return;
      if (heroVideo.paused || heroVideo.ended) {
        var pr = heroVideo.play();
        if (pr && typeof pr.catch === "function") pr.catch(function () {});
      } else {
        heroVideo.pause();
      }
    }
    if (heroVideo) {
      heroVideo.addEventListener("click", toggleHeroPlayback);
      heroVideo.addEventListener("play", syncHeroUi);
      heroVideo.addEventListener("pause", syncHeroUi);
      heroVideo.addEventListener("ended", function () {
        if (heroBar) heroBar.style.transform = "scaleX(0)";
        syncHeroUi();
      });
      heroVideo.addEventListener("timeupdate", function () {
        if (!heroBar || !isFinite(heroVideo.duration) || heroVideo.duration <= 0) return;
        var ratio = Math.max(0, Math.min(1, heroVideo.currentTime / heroVideo.duration));
        heroBar.style.transform = "scaleX(" + ratio.toFixed(4) + ")";
      });
    }
    if (heroPlayBtn) {
      heroPlayBtn.addEventListener("click", function (ev) {
        ev.stopPropagation();
        toggleHeroPlayback();
      });
    }
    if (heroMuteBtn && heroVideo) {
      heroMuteBtn.addEventListener("click", function (ev) {
        ev.stopPropagation();
        heroVideo.muted = !heroVideo.muted;
        syncHeroUi();
      });
    }
  }

  // Paid-funnel header narrowing (hide off-funnel nav links for ad traffic)
  var qs = new URLSearchParams(window.location.search || "");
  getMetaAttribution();
  if (
    (qs.get("utm_source") || qs.get("fbclid") || qs.get("ttclid") || qs.get("gclid")) &&
    document.body &&
    document.body.classList
  ) {
    document.body.classList.add("vm-paid-funnel");
  }

  // Board + Selfie -> Film Showcase Triptych (Claire & Sofia + Chapter Scrubber)
  var showcaseEl = document.querySelector("[data-showcase]");
  if (showcaseEl) {
    var SAMPLES = lang === "es"
      ? {
          sofia_mx: {
            board: "../../assets/video/board-sofia-mx.jpg?v=20261224v3",
            selfie: "../../assets/video/selfie-sofia-mx.jpg?v=20261224v3",
            video: "../../assets/video/vision-movie-sample-es.mp4?v=20261224v5",
            poster: "../../assets/video/vision-movie-sample-es-poster.jpg?v=20261224v5",
            wide: false,
            labelEs: "Película de Sofía · 16mm Solar · Ejemplo en español",
            chapters: [
              { sec: 0, time: "00:00", label: "Reinicio" },
              { sec: 10, time: "00:10", label: "Proyecto" },
              { sec: 22, time: "00:22", label: "Santorini" },
              { sec: 46, time: "00:46", label: "Amor" },
            ],
          },
          founder_es: {
            board: "../../assets/video/board-sofia.jpg?v=20261224v1",
            selfie: "../../assets/video/selfie-sofia.jpg?v=20261224v1",
            video: "../../assets/video/sample-founder-es.mp4?v=20261224v2",
            poster: "../../assets/video/sample-founder-es-poster.jpg?v=20261224v2",
            wide: false,
            labelEs: "Película de Camila · 35mm Bruma Dorada · Ejemplo en español",
            chapters: [
              { sec: 0, time: "00:00", label: "Mañana" },
              { sec: 21, time: "00:21", label: "Fuerza" },
              { sec: 39, time: "00:39", label: "Costa" },
              { sec: 45, time: "00:45", label: "Amigos" },
            ],
          },
        }
      : {
          claire: {
            board: "../../assets/video/board-claire.jpg?v=20261224v2",
            selfie: "../../assets/video/selfie-claire.jpg?v=20261224v2",
            video: "../../assets/video/vision-movie-sample.mp4?v=20261224v2",
            poster: "../../assets/video/vision-movie-sample-poster.jpg?v=20261224v2",
            wide: false,
            labelEn: "Claire's 2027 film · Sun-Bleached 16mm · Fictional example",
            chapters: [
              { sec: 0, time: "00:00", label: "Paris opening" },
              { sec: 21, time: "00:21", label: "Santorini" },
              { sec: 27, time: "00:27", label: "Freedom" },
              { sec: 51, time: "00:51", label: "Love" },
            ],
          },
          sofia: {
            board: "../../assets/video/board-sofia-p400.jpg?v=20261224v1",
            selfie: "../../assets/video/selfie-sofia.jpg?v=20261224v1",
            video: "../../assets/video/sample-sofia.mp4?v=20261224v2",
            poster: "../../assets/video/sample-sofia-poster.jpg?v=20261224v2",
            wide: false,
            labelEn: "Sofia's 2027 film · 35mm Golden Haze · Fictional example",
            chapters: [
              { sec: 0, time: "00:00", label: "Morning" },
              { sec: 21, time: "00:21", label: "Strength" },
              { sec: 39, time: "00:39", label: "Coastal work" },
              { sec: 45, time: "00:45", label: "Friends toast" },
            ],
          },
        };
    var scTriptych = showcaseEl.querySelector(".vm-triptych");
    var scBoardImg = showcaseEl.querySelector("[data-sc-board]");
    var scSelfieImg = showcaseEl.querySelector("[data-sc-selfie]");
    var scPlayer = showcaseEl.querySelector("[data-sc-player]");
    var scVideo = showcaseEl.querySelector("[data-sc-video]");
    var scPlayBtn = showcaseEl.querySelector("[data-sc-play]");
    var scMuteBtn = showcaseEl.querySelector("[data-sc-mute]");
    var scBar = showcaseEl.querySelector("[data-sc-progress]");
    var scChaptersWrap = showcaseEl.querySelector("[data-sc-chapters]");
    var scNote = showcaseEl.querySelector("[data-sc-note]");
    attachAutoHideControls(scPlayer, scVideo, 1800);
    var activeSampleKey = lang === "es" ? "sofia_mx" : "claire";
    var pendingSeekSec = null;
    var pendingSeekAt = 0;
    var seekRetryDone = false;

    function clearPendingSeek() {
      pendingSeekSec = null;
      pendingSeekAt = 0;
      seekRetryDone = false;
    }

    function applyPendingSeek() {
      if (pendingSeekSec === null || !scVideo || scVideo.readyState < 1) return false;
      var target = pendingSeekSec;
      if (isFinite(scVideo.duration) && scVideo.duration > 0) {
        target = Math.max(0, Math.min(scVideo.duration - 0.1, target));
      }
      if (scVideo.seekable && scVideo.seekable.length > 0) {
        var maxSeekable = scVideo.seekable.end(scVideo.seekable.length - 1);
        if (isFinite(maxSeekable) && maxSeekable > 0 && target > maxSeekable) {
          return false;
        }
      }
      try {
        scVideo.currentTime = target;
        if (scBar && isFinite(scVideo.duration) && scVideo.duration > 0) {
          scBar.style.transform = "scaleX(" + Math.max(0, Math.min(1, target / scVideo.duration)).toFixed(4) + ")";
        }
        return true;
      } catch (_e) {
        return false;
      }
    }

    function setActiveChapterByTime(sec) {
      var chs = SAMPLES[activeSampleKey].chapters;
      var activeIdx = 0;
      for (var i = 0; i < chs.length; i++) {
        if (sec + 0.35 >= chs[i].sec) activeIdx = i;
      }
      if (scChaptersWrap) {
        var btns = scChaptersWrap.querySelectorAll(".vm-chapter-btn");
        for (var j = 0; j < btns.length; j++) {
          btns[j].classList.toggle("is-active", j === activeIdx);
        }
      }
    }

    function syncScUi() {
      if (!scVideo || !scPlayer) return;
      var playing = !scVideo.paused && !scVideo.ended;
      scPlayer.classList.toggle("is-playing", playing);
      if (scPlayBtn) scPlayBtn.setAttribute("aria-pressed", playing ? "true" : "false");
      if (scMuteBtn) scMuteBtn.setAttribute("aria-pressed", scVideo.muted ? "true" : "false");
    }

    function renderChapters(key) {
      if (!scChaptersWrap || !SAMPLES[key]) return;
      scChaptersWrap.innerHTML = SAMPLES[key].chapters.map(function (ch, idx) {
        return '<button type="button" class="vm-chapter-btn' + (idx === 0 ? " is-active" : "") + '" data-chapter-sec="' + ch.sec + '"><span>' + esc(ch.time) + "</span>" + esc(ch.label) + "</button>";
      }).join("");
    }

    function selectSample(key) {
      var data = SAMPLES[key];
      if (!data || !scVideo) return;
      activeSampleKey = key;
      clearPendingSeek();
      showcaseEl.querySelectorAll("[data-sample-switch]").forEach(function (tab) {
        tab.setAttribute("aria-selected", tab.getAttribute("data-sample-switch") === key ? "true" : "false");
      });
      if (scBoardImg) scBoardImg.src = data.board;
      if (scSelfieImg) scSelfieImg.src = data.selfie;
      if (scTriptych) scTriptych.classList.toggle("vm-triptych--wide", Boolean(data.wide));
      if (scPlayer) scPlayer.classList.toggle("vm-triptych__player--wide", Boolean(data.wide));
      if (scNote) scNote.textContent = lang === "es" ? data.labelEs : data.labelEn;
      scVideo.pause();
      scVideo.src = data.video;
      scVideo.poster = data.poster;
      try { scVideo.load(); } catch (_e) { /* ignore */ }
      scVideo.currentTime = 0;
      if (scBar) scBar.style.transform = "scaleX(0)";
      renderChapters(key);
      syncScUi();
    }

    function toggleScPlay() {
      if (!scVideo) return;
      if (scVideo.paused || scVideo.ended) {
        if (heroVideo && !heroVideo.paused) heroVideo.pause();
        var pr = scVideo.play();
        if (pr && typeof pr.catch === "function") pr.catch(function () {});
      } else {
        clearPendingSeek();
        scVideo.pause();
      }
    }

    showcaseEl.addEventListener("click", function (ev) {
      var tab = ev.target.closest("[data-sample-switch]");
      if (tab) {
        selectSample(tab.getAttribute("data-sample-switch"));
        return;
      }
      var chBtn = ev.target.closest("[data-chapter-sec]");
      if (chBtn && scVideo) {
        var targetSec = Number(chBtn.getAttribute("data-chapter-sec") || "0");
        pendingSeekSec = targetSec;
        pendingSeekAt = Date.now();
        seekRetryDone = false;
        setActiveChapterByTime(targetSec);
        if (scBar && isFinite(scVideo.duration) && scVideo.duration > 0) {
          scBar.style.transform = "scaleX(" + Math.max(0, Math.min(1, targetSec / scVideo.duration)).toFixed(4) + ")";
        }
        var soughtNow = false;
        if (scVideo.readyState >= 1) {
          soughtNow = applyPendingSeek();
        } else {
          try { scVideo.load(); } catch (_e) { /* ignore */ }
        }
        if (heroVideo && !heroVideo.paused) heroVideo.pause();
        var pr2 = scVideo.play();
        if (pr2 && typeof pr2.then === "function") {
          pr2.then(function () {
            if (pendingSeekSec !== null && (!soughtNow || Math.abs(scVideo.currentTime - pendingSeekSec) > 1.5)) {
              if (!seekRetryDone) {
                seekRetryDone = true;
                applyPendingSeek();
              }
            }
          }).catch(function () {});
        }
        return;
      }
      if (ev.target.closest("[data-sc-mute]") && scVideo) {
        ev.stopPropagation();
        scVideo.muted = !scVideo.muted;
        syncScUi();
        return;
      }
      if (ev.target.closest("[data-sc-play]") || ev.target === scVideo) {
        ev.stopPropagation();
        toggleScPlay();
      }
    });

    if (scVideo) {
      scVideo.addEventListener("loadedmetadata", function () {
        if (pendingSeekSec !== null) applyPendingSeek();
      });
      scVideo.addEventListener("canplay", function () {
        if (pendingSeekSec === null) return;
        if (Math.abs(scVideo.currentTime - pendingSeekSec) <= 1.5 || seekRetryDone) {
          if (Math.abs(scVideo.currentTime - pendingSeekSec) <= 1.5) clearPendingSeek();
          return;
        }
        seekRetryDone = true;
        applyPendingSeek();
      });
      scVideo.addEventListener("seeked", function () {
        if (pendingSeekSec === null) return;
        if (Math.abs(scVideo.currentTime - pendingSeekSec) <= 1.5 || Date.now() - pendingSeekAt > 1500 || seekRetryDone) {
          clearPendingSeek();
          setActiveChapterByTime(scVideo.currentTime);
        }
      });
      scVideo.addEventListener("play", syncScUi);
      scVideo.addEventListener("pause", syncScUi);
      scVideo.addEventListener("ended", function () {
        clearPendingSeek();
        if (scBar) scBar.style.transform = "scaleX(0)";
        syncScUi();
      });
      scVideo.addEventListener("timeupdate", function () {
        if (pendingSeekSec !== null) {
          if (Math.abs(scVideo.currentTime - pendingSeekSec) <= 1.5 || Date.now() - pendingSeekAt > 2000) {
            clearPendingSeek();
          } else {
            return;
          }
        }
        if (scBar && isFinite(scVideo.duration) && scVideo.duration > 0) {
          var ratio = Math.max(0, Math.min(1, scVideo.currentTime / scVideo.duration));
          scBar.style.transform = "scaleX(" + ratio.toFixed(4) + ")";
        }
        setActiveChapterByTime(scVideo.currentTime);
      });
    }
    renderChapters(activeSampleKey);
  }

  // Interactive 6 Film Stock Previewer
  var stockStudio = document.querySelector("[data-stock-studio]");
  if (stockStudio) {
    var stImg = stockStudio.querySelector("[data-stock-img]");
    var stName = stockStudio.querySelector("[data-stock-name]");
    var stDesc = stockStudio.querySelector("[data-stock-desc]");
    stockStudio.addEventListener("click", function (ev) {
      var chip = ev.target.closest("[data-stock-id]");
      if (!chip) return;
      var sid = chip.getAttribute("data-stock-id");
      var stObj = (t.style && t.style.styles || []).find(function (s) { return s.id === sid; });
      if (!stObj) return;
      stockStudio.querySelectorAll("[data-stock-id]").forEach(function (b) {
        b.setAttribute("aria-pressed", b === chip ? "true" : "false");
      });
      if (stImg) stImg.src = "../../assets/styles-preview/" + sid + ".jpg?v=20261224v2";
      if (stName) stName.textContent = stObj.label;
      if (stDesc) stDesc.textContent = stObj.desc;
    });
  }

  // Live 3-Mode Synced Audio Mix Demo Player (Soft Blend / Clear Voice / Music Only)
  var audioStudio = document.querySelector("[data-audio-studio]");
  if (audioStudio) {
    var aEl = audioStudio.querySelector("[data-audio-el]");
    var aPlay = audioStudio.querySelector("[data-audio-play]");
    var aFill = audioStudio.querySelector("[data-audio-fill]");
    var aCur = audioStudio.querySelector("[data-audio-cur]");
    var aDesc = audioStudio.querySelector("[data-audio-desc]");
    var AUDIO_MODES = {
      blend: {
        src: "../../assets/audio/vm-demo-blend.mp3?v=20261224v1",
        srcEs: "../../assets/audio/vm-demo-es-blend.mp3?v=20261226v1",
        descEn: "Your voice softly tucked beneath the soundtrack — ideal for effortless daily replays.",
        descEs: "Tu voz integrada suavemente bajo la música — ideal para escuchar cada mañana sin incomodidad.",
      },
      clear: {
        src: "../../assets/audio/vm-demo-clear.mp3?v=20261224v1",
        srcEs: "../../assets/audio/vm-demo-es-clear.mp3?v=20261226v1",
        descEn: "Your spoken affirmation warm and clear upfront over a gently ducked score.",
        descEs: "Tu afirmación clara y cálida al frente sobre la música suavizada.",
      },
      music: {
        src: "../../assets/audio/vm-demo-music.mp3?v=20261224v1",
        srcEs: "../../assets/audio/vm-demo-es-music.mp3?v=20261226v1",
        descEn: "Pure cinematic score only — no voice recording required.",
        descEs: "Solo la banda sonora cinematográfica — sin necesidad de grabar tu voz.",
      },
    };
    function syncAudioUi() {
      if (!aEl || !aPlay) return;
      var playing = !aEl.paused && !aEl.ended;
      aPlay.classList.toggle("is-playing", playing);
      aPlay.setAttribute("aria-pressed", playing ? "true" : "false");
    }
    audioStudio.addEventListener("click", function (ev) {
      var modeBtn = ev.target.closest("[data-audio-demo-mode]");
      if (modeBtn && aEl) {
        var modeKey = modeBtn.getAttribute("data-audio-demo-mode");
        var cfg = AUDIO_MODES[modeKey];
        if (!cfg) return;
        audioStudio.querySelectorAll("[data-audio-demo-mode]").forEach(function (b) {
          b.setAttribute("aria-pressed", b === modeBtn ? "true" : "false");
        });
        if (aDesc) aDesc.textContent = lang === "es" ? cfg.descEs : cfg.descEn;
        var wasPlaying = !aEl.paused && !aEl.ended;
        var prevTime = aEl.currentTime || 0;
        aEl.src = lang === "es" && cfg.srcEs ? cfg.srcEs : cfg.src;
        aEl.addEventListener("loadedmetadata", function onMeta() {
          aEl.removeEventListener("loadedmetadata", onMeta);
          try { if (prevTime > 0 && prevTime < aEl.duration) aEl.currentTime = prevTime; } catch (_e) { /* ignore */ }
          if (wasPlaying) {
            var p = aEl.play();
            if (p && typeof p.catch === "function") p.catch(function () {});
          }
        });
        if (!wasPlaying && prevTime === 0) syncAudioUi();
        return;
      }
      if (ev.target.closest("[data-audio-play]") && aEl) {
        if (aEl.paused || aEl.ended) {
          if (heroVideo && !heroVideo.paused) heroVideo.pause();
          var sv = document.querySelector("[data-sc-video]");
          if (sv && !sv.paused) sv.pause();
          var p2 = aEl.play();
          if (p2 && typeof p2.catch === "function") p2.catch(function () {});
        } else {
          aEl.pause();
        }
      }
    });
    if (aEl) {
      aEl.addEventListener("play", syncAudioUi);
      aEl.addEventListener("pause", syncAudioUi);
      aEl.addEventListener("ended", function () {
        if (aFill) aFill.style.transform = "scaleX(0)";
        if (aCur) aCur.textContent = "0:00";
        syncAudioUi();
      });
      aEl.addEventListener("timeupdate", function () {
        if (aCur) aCur.textContent = formatTimer(aEl.currentTime || 0);
        if (aFill && isFinite(aEl.duration) && aEl.duration > 0) {
          aFill.style.transform = "scaleX(" + Math.max(0, Math.min(1, aEl.currentTime / aEl.duration)).toFixed(4) + ")";
        }
      });
    }
  }

  // Scroll-gated Sticky Bottom CTA
  var stickyCta = document.querySelector("[data-sticky-cta]");
  if (stickyCta && typeof window.IntersectionObserver === "function") {
    var hiddenZones = { hero: true, closing: false };
    function refreshSticky() {
      var shouldShow = !hiddenZones.hero && !hiddenZones.closing && draft.step === "landing";
      stickyCta.classList.toggle("is-visible", shouldShow);
      stickyCta.setAttribute("aria-hidden", shouldShow ? "false" : "true");
    }
    var obs = new window.IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var zone = entry.target.getAttribute("data-sticky-hide-zone");
        if (zone) hiddenZones[zone] = entry.isIntersecting;
      });
      refreshSticky();
    }, { threshold: 0.08 });
    document.querySelectorAll("[data-sticky-hide-zone]").forEach(function (el) { obs.observe(el); });
  }

  // Authoritative country-tiered pricing (ES CAC/PPP discounts match decretalo-api Stripe Checkout)
  (function initGeoPricing() {
    var priceNodes = document.querySelectorAll("[data-vm-price-usd]");
    if (typeof window.fetch !== "function") return;
    var EUROZONE = {
      ES: 1, DE: 1, FR: 1, IT: 1, NL: 1, PT: 1, BE: 1, AT: 1, IE: 1, FI: 1,
      GR: 1, LU: 1, SK: 1, SI: 1, EE: 1, LV: 1, LT: 1, CY: 1, MT: 1, HR: 1,
    };
    var TIER_C = { MX: 1, CL: 1, UY: 1, CR: 1, PA: 1 };
    var TIER_D = { CO: 1, PE: 1, AR: 1, EC: 1, GT: 1, DO: 1, SV: 1, HN: 1, NI: 1, BO: 1, PY: 1, VE: 1 };
    var COUNTRY_TO_CCY = {
      MX: "MXN", CO: "COP", CL: "CLP", AR: "ARS", PE: "PEN", UY: "UYU", CR: "CRC", GT: "GTQ", DO: "DOP", BR: "BRL",
      ES: "EUR", DE: "EUR", FR: "EUR", IT: "EUR", NL: "EUR", PT: "EUR", BE: "EUR", AT: "EUR", IE: "EUR", FI: "EUR",
      GR: "EUR", LU: "EUR", SK: "EUR", SI: "EUR", EE: "EUR", LV: "EUR", LT: "EUR", CY: "EUR", MT: "EUR", HR: "EUR",
      GB: "GBP", CA: "CAD", AU: "AUD", NZ: "NZD", CH: "CHF", JP: "JPY", KR: "KRW",
    };
    var FALLBACK_RATES = {
      MXN: 19.93, EUR: 0.936, GBP: 0.784, CAD: 1.437, AUD: 1.539, BRL: 5.653,
      COP: 3480, CLP: 1018, PEN: 3.488, ARS: 1629, UYU: 41.45, CRC: 443.2,
      GTQ: 7.662, DOP: 60.85, JPY: 161.8, KRW: 1338, CHF: 0.866, NZD: 1.861,
    };
    var TIER_PRICES = {
      tier_a: { currency: "usd", cents: { standard: 1999, director: 4999, collector: 6999 } },
      tier_b: { currency: "eur", cents: { standard: 1500, director: 3900, collector: 5500 } },
      tier_c: { currency: "usd", cents: { standard: 1199, director: 2999, collector: 4499 } },
      tier_d: { currency: "usd", cents: { standard: 999, director: 2299, collector: 3499 } },
    };
    var ROUND_1000 = { COP: true, CLP: true, ARS: true };
    var ROUND_100 = { CRC: true, JPY: true, KRW: true };
    var PREFIX_MAP = {
      MXN: "MX$", CAD: "CA$", AUD: "A$", NZD: "NZ$", COP: "COP ", CLP: "CLP ", ARS: "ARS ",
      CRC: "₡", GTQ: "Q", DOP: "RD$", UYU: "$U", PEN: "S/", BRL: "R$", GBP: "£", CHF: "CHF ", JPY: "¥", KRW: "₩",
    };
    function resolveTierLocally(country) {
      var cc = String(country || "US").toUpperCase();
      var tier = "tier_a";
      if (lang === "es") {
        if (EUROZONE[cc]) tier = "tier_b";
        else if (TIER_C[cc]) tier = "tier_c";
        else if (TIER_D[cc]) tier = "tier_d";
      }
      var cfg = TIER_PRICES[tier];
      return { country: cc, tier: tier, currency: cfg.currency, cents: cfg.cents };
    }
    function formatExactBilled(cents, currency) {
      var whole = cents % 100 === 0;
      var amount = whole ? String(cents / 100) : (cents / 100).toFixed(2);
      if (currency === "eur") return lang === "es" ? (amount + " €") : ("€" + amount);
      return "$" + amount;
    }
    function formatLocalEstimate(usd, ccy, rates) {
      var rate = Number((rates && rates[ccy]) || FALLBACK_RATES[ccy]);
      if (!isFinite(rate) || rate <= 0) return null;
      var raw = usd * rate;
      var rounded = ROUND_1000[ccy]
        ? Math.round(raw / 1000) * 1000
        : ROUND_100[ccy]
        ? Math.round(raw / 100) * 100
        : Math.round(raw);
      var num = rounded.toLocaleString(lang === "es" ? "es-ES" : "en-US");
      if (ccy === "EUR") return lang === "es" ? ("~" + num + " €") : ("~€" + num);
      if (ccy === "MXN") return "~$" + num + " MXN";
      return "~" + (PREFIX_MAP[ccy] || (ccy + " ")) + num;
    }
    function formatPlanDisplay(cents, billedCcy, country, rates) {
      var localCcy = COUNTRY_TO_CCY[String(country || "").toUpperCase()];
      // If Stripe bills directly in EUR for Eurozone, show exact EUR price with no "~"
      if (billedCcy === "eur") return formatExactBilled(cents, "eur");
      // For non-USD countries billed in USD, show only localized estimate (no USD suffix)
      if (localCcy && localCcy !== "USD") {
        var est = formatLocalEstimate(cents / 100, localCcy, rates);
        if (est) return est;
      }
      return formatExactBilled(cents, billedCcy);
    }
    function applyPricing(pricingObj, rates) {
      if (!pricingObj || !pricingObj.cents) return;
      session.pricing = pricingObj;
      // Update checkout plan cards & CTA button in-place
      (t.checkout.plans || []).forEach(function (plan) {
        var c = pricingObj.cents[plan.id];
        if (typeof c === "number" && c > 0) {
          plan.cents = c;
          plan.currency = pricingObj.currency;
          plan.price = formatPlanDisplay(c, pricingObj.currency, pricingObj.country, rates);
        }
      });
      // Update landing page starting-price nodes
      var stdCents = pricingObj.cents.standard || 1999;
      var stdText = formatPlanDisplay(stdCents, pricingObj.currency, pricingObj.country, rates);
      priceNodes.forEach(function (el) {
        var mode = el.getAttribute("data-vm-price-mode");
        if (mode === "sticky") {
          el.textContent = (lang === "es" ? "Desde " : "From ") + stdText;
        } else {
          el.textContent = stdText;
        }
      });
      if (draft.step === "checkout" && !session.embeddedCheckout && !document.getElementById("vm-embedded-checkout")) render();
    }
    var overrideCountry = (qs.get("country") || "").trim().toUpperCase();
    var cacheKey = "vm_geo_fx_v3_" + lang;
    function fetchWithTimeout(url, ms) {
      var ctrl = typeof window.AbortController === "function" ? new window.AbortController() : null;
      var tid = ctrl ? setTimeout(function () { try { ctrl.abort(); } catch (_e) {} }, ms) : null;
      return window.fetch(url, ctrl ? { signal: ctrl.signal } : undefined).then(function (r) {
        if (tid) clearTimeout(tid);
        return r.ok ? r.json() : null;
      }).catch(function () {
        if (tid) clearTimeout(tid);
        return null;
      });
    }
    var cached = null;
    try {
      var rawCache = window.sessionStorage && window.sessionStorage.getItem(cacheKey);
      if (rawCache) {
        var parsed = JSON.parse(rawCache);
        if (parsed && parsed.ts && (Date.now() - parsed.ts < 6 * 3600 * 1000)) cached = parsed;
      }
    } catch (_e) { /* ignore storage errors */ }
    if (overrideCountry) {
      var ov = resolveTierLocally(overrideCountry);
      applyPricing(ov, (cached && cached.rates) || FALLBACK_RATES);
      fetchWithTimeout("https://open.er-api.com/v6/latest/USD", 2500).then(function (fx) {
        if (fx && fx.rates) applyPricing(ov, fx.rates);
      });
      return;
    }
    if (cached && cached.pricing) {
      applyPricing(cached.pricing, cached.rates || FALLBACK_RATES);
      return;
    }
    var apiPricingPromise = API_BASE && lang === "es"
      ? fetchWithTimeout(API_BASE + "/api/vision-movie/pricing?lang=es", 2500)
      : Promise.resolve(null);
    Promise.all([
      apiPricingPromise,
      fetchWithTimeout("https://api.country.is/", 2500),
      fetchWithTimeout("https://open.er-api.com/v6/latest/USD", 2500),
    ]).then(function (res) {
      var apiPricing = res[0];
      var geo = res[1];
      var fx = res[2];
      var rates = (fx && fx.rates) ? fx.rates : FALLBACK_RATES;
      var pricingObj = null;
      if (apiPricing && apiPricing.plans && apiPricing.plans.standard && apiPricing.country) {
        pricingObj = {
          country: String(apiPricing.country).toUpperCase(),
          tier: apiPricing.tier || "tier_a",
          currency: apiPricing.currency || "usd",
          cents: {
            standard: apiPricing.plans.standard.cents,
            director: apiPricing.plans.director.cents,
            collector: apiPricing.plans.collector.cents,
          },
        };
      } else if (geo && geo.country) {
        pricingObj = resolveTierLocally(geo.country);
      }
      if (pricingObj) {
        try {
          if (window.sessionStorage) {
            window.sessionStorage.setItem(cacheKey, JSON.stringify({ pricing: pricingObj, rates: fx && fx.rates ? fx.rates : null, ts: Date.now() }));
          }
        } catch (_e) { /* ignore */ }
        applyPricing(pricingObj, rates);
      }
    });
  })();

  function loadUploadContext() {
    if (!API_BASE || !session.orderId || !session.uploadToken) {
      session.uploadError = t.people.uploadPageInvalid;
      session.uploadLoading = false;
      render();
      return;
    }
    session.uploadLoading = true;
    session.uploadError = "";
    render();
    fetch(
      API_BASE +
        "/api/vision-movie/orders/" +
        encodeURIComponent(session.orderId) +
        "/upload-context?token=" +
        encodeURIComponent(session.uploadToken)
    )
      .then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (data) { return { ok: res.ok, data: data }; });
      })
      .then(function (result) {
        session.uploadLoading = false;
        if (!result.ok || !result.data || !result.data.orderId) {
          session.uploadCtx = null;
          session.uploadError = t.people.uploadPageInvalid;
          render();
          return;
        }
        session.uploadCtx = result.data;
        if (Array.isArray(result.data.guests) && result.data.guests.length && !draft.guests.length) {
          draft.guests = result.data.guests.slice(0, 4);
        }
        render();
      })
      .catch(function () {
        session.uploadLoading = false;
        session.uploadCtx = null;
        session.uploadError = t.people.uploadPageInvalid;
        render();
      });
  }

  function submitDeferredPhotos() {
    if (session.uploadBusy) return;
    if (session.selfies.length > 0 && session.selfieCheck && session.selfieCheck.status === "checking") {
      render();
      return;
    }
    if (hasSelfieCheckErrors()) {
      trackPostHog("vm_people_blocked", {
        reason: "selfie_validation_error",
        warning_count: session.selfieCheck.warnings.length,
        board_route: "deferred_upload",
        lang: lang,
      });
      session.validationErr = t.people.errFixSelfie;
      render();
      return;
    }
    if (!session.selfies.length) {
      session.validationErr = t.people.errSelfie;
      render();
      return;
    }
    var missingGuest = draft.guests.some(function (_g, gi) {
      return !session.guestPhotos[gi] || !session.guestPhotos[gi].file;
    });
    if (missingGuest) {
      session.validationErr = t.people.errGuestPhoto;
      render();
      return;
    }
    if (!draft.consent18) {
      session.consentHighlight = true;
      session.validationErr = t.people.errConsent;
      render();
      var upConsentLbl = document.getElementById("vm-consent-label");
      if (upConsentLbl && upConsentLbl.scrollIntoView) {
        upConsentLbl.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      return;
    }
    session.validationErr = "";
    session.uploadError = "";
    session.uploadBusy = true;
    render();

    var orderId = session.orderId;

    uploadOrderAssets(orderId, { onlyPhotos: true })
      .then(function (uploaded) {
        return fetchWithTimeout(API_BASE + "/api/vision-movie/orders/" + encodeURIComponent(orderId) + "/upload-photos", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            token: session.uploadToken,
            consent18: true,
            selfieS3Keys: uploaded.selfieS3Keys,
            guestS3Keys: uploaded.guestS3Keys,
            guests: draft.guests,
          }),
        });
      })
      .then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (data) { return { ok: res.ok, status: res.status, data: data }; });
      })
      .then(function (result) {
        if (!result.ok || !result.data || !result.data.saved) {
          throw new Error((result.data && result.data.error) || t.people.uploadPageInvalid);
        }
        session.uploadDone = true;
        trackPostHog("vm_deferred_photos_uploaded", {
          order_id: orderId,
          selfie_count: session.selfies.length,
          guest_count: draft.guests.length,
          lang: lang,
        });
      })
      .catch(function (err) {
        session.uploadError = (err && err.message) || t.checkout.localNotice;
      })
      .finally(function () {
        session.uploadBusy = false;
        render();
      });
  }

  // Post-payment Stripe return handler (?order=...&session_id=...), post-checkout upload link (?order=...&upload_token=...), & direct-to-quiz ad routing
  var returnedOrder = (qs.get("order") || "").trim();
  var returnedSession = (qs.get("session_id") || "").trim();
  var uploadTokenParam = (qs.get("upload_token") || "").trim();
  var startParam = (qs.get("start") || "").trim().toLowerCase();
  var quizParam = (qs.get("quiz") || "").trim().toLowerCase();
  var hashVal = (window.location.hash || "").trim().toLowerCase();
  var shouldStartQuiz = startParam === "quiz" || startParam === "q" || startParam === "1" || quizParam === "1" || hashVal === "#quiz";

  if (returnedOrder && uploadTokenParam) {
    session.orderId = returnedOrder;
    session.uploadToken = uploadTokenParam;
    session.selfies = [];
    session.guestPhotos = {};
    draft.guests = [];
    draft.consent18 = false;
    draft.step = "upload_photos";
    render();
    loadUploadContext();
  } else if (returnedOrder && returnedSession) {
    session.orderId = returnedOrder;
    session.sessionId = returnedSession;
    session.upsellReturned = (qs.get("upsell") || "").trim();
    session.upsellSessionId = (qs.get("upsell_session_id") || "").trim();
    draft.step = "confirmed";
    idbClearAllMedia();
    render();
    pollOrderStatus(0);
  } else if (shouldStartQuiz) {
    if (draft.step === "preview") draft.step = "film_preview";
    var hasSavedPreviewTask = !!(session.previewVideo && session.previewVideo.taskId);
    var RESUMABLE_QUIZ_STEPS = {
      collage: 1, board_preview: 1, moment: 1, people: 1, style: 1,
      film_preview: 1, voice: 1, poster: 1, email: 1, checkout: 1,
    };
    var draftFresh = !draft.updatedAt || (Date.now() - draft.updatedAt) <= MEDIA_IDB_TTL_MS;
    var shouldResumeStep = !!RESUMABLE_QUIZ_STEPS[draft.step] && (hasSavedPreviewTask || draftFresh);
    hydrateLocalMedia();
    if (shouldResumeStep) {
      if (draft.step === "film_preview") {
        launchDirectFilmPreview();
        ensurePreviewVideoTick();
      } else if (hasSavedPreviewTask) {
        replaySavedPreviewVideo();
      }
      render();
      trackPostHog("vm_step_viewed", {
        step: draft.step,
        prev_step: "direct_ad_resume",
        lang: lang,
        plan_tier: draft.planTier || "",
        board_route: draft.boardRoute || "",
      });
    } else {
      draft.step = "builder";
      saveDraft(draft);
      if (hasSavedPreviewTask) replaySavedPreviewVideo();
      render();
      trackPostHog("vm_step_viewed", {
        step: "builder",
        prev_step: "direct_ad",
        lang: lang,
        plan_tier: draft.planTier || "",
        board_route: draft.boardRoute || "",
      });
    }
  } else {
    if (draft.step === "confirmed" || draft.step === "upload_photos") draft.step = "landing";
    if (draft.step === "preview") draft.step = "film_preview";
    hydrateLocalMedia();
    if (draft.step === "film_preview") {
      launchDirectFilmPreview();
      ensurePreviewVideoTick();
    } else if (session.previewVideo && session.previewVideo.taskId) {
      replaySavedPreviewVideo();
    }
    render();
  }
})();
