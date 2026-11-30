export type JournalPaletteRow = {
  label: string
  prompt: string
  colours: { name: string; hex: string }[]
}

export type JournalBlock =
  | { type: 'paragraph'; text: string }
  | { type: 'heading'; text: string }
  | { type: 'bullets'; items: string[] }
  | { type: 'steps'; items: string[] }
  | { type: 'table'; headings: string[]; rows: string[][] }
  | { type: 'palette'; rows: JournalPaletteRow[] }

export type JournalArticle = {
  slug: string
  title: string
  category: string
  description: string
  image: string
  imageAlt: string
  lead: string
  blocks: JournalBlock[]
}

export const JOURNAL_ARTICLES: JournalArticle[] = [
  {
    slug: 'renting-bridal-lehenga-trivandrum-first-visit',
    title: 'Renting a Bridal Lehenga in Trivandrum: What to Expect at Your First Visit',
    category: 'Your first studio visit',
    description: 'Prepare for a bridal lehenga studio visit in Trivandrum with a useful colour shortlist, try-on checks, and questions about fit, dates, and rental terms.',
    image: '/studio-boutique-visit.jpg',
    imageAlt: 'A visitor browsing occasion wear at the Swaasa boutique',
    lead: 'Your first bridal outfit visit should help you answer three questions: do you love the look, can you wear it comfortably for your event, and do the dates and fitting plan work? Seeing an outfit in person makes its colour, weight and fit much easier to judge than a screen does.',
    blocks: [
      { type: 'heading', text: 'Make a short event brief' },
      { type: 'paragraph', text: 'Before you visit, write down the details that will affect the outfit. If you are choosing a wedding and reception look, list both dates so availability can be checked together.' },
      { type: 'bullets', items: [
        'The function, date, venue and approximate start time.',
        'Whether you will be indoors, outdoors or moving between locations, and how long you expect to wear the outfit.',
        'Colours and silhouettes you are drawn to, plus anything you already know you do not want.',
        'Your budget range and any fitting, modesty or comfort needs you want to discuss.',
      ] },
      { type: 'paragraph', text: 'Reference photos help most when you point out details such as sleeve length, neckline, embroidery density or a colour family. Keep an open mind about the exact garment: fabric, lighting and proportions can look different in person.' },
      { type: 'heading', text: 'A colour reference for your first shortlist' },
      { type: 'paragraph', text: 'Complexion depth and undertone are different things. A person with a light, medium or deep complexion can have warm, cool or neutral undertones. These colour families are simply a way to begin comparing shades—not rules about what anyone can wear. The fabric, lighting, jewellery and your own preference matter more than a label.' },
      { type: 'palette', rows: [
        { label: 'Warm or golden', prompt: 'Try warmer, sunlit shades alongside gold details.', colours: [{ name: 'Coral', hex: '#d87862' }, { name: 'Marigold', hex: '#d5a52f' }, { name: 'Tomato red', hex: '#a43d42' }, { name: 'Emerald', hex: '#176b58' }, { name: 'Antique gold', hex: '#b18b54' }] },
        { label: 'Cool or rosy', prompt: 'Compare rose, berry and cooler jewel tones.', colours: [{ name: 'Rose', hex: '#b85c78' }, { name: 'Berry', hex: '#803352' }, { name: 'Ruby', hex: '#a52842' }, { name: 'Sapphire', hex: '#31538b' }, { name: 'Silver', hex: '#b8b8bb' }] },
        { label: 'Neutral or olive', prompt: 'Explore balanced shades between warm and cool.', colours: [{ name: 'Teal', hex: '#347a78' }, { name: 'Rosewood', hex: '#96616c' }, { name: 'Wine', hex: '#70263f' }, { name: 'Champagne', hex: '#dbc4a4' }, { name: 'Muted gold', hex: '#aa8b52' }] },
      ] },
      { type: 'paragraph', text: 'Use the palette as a prompt, not a restriction. Circle three or four colours you like, then compare two or three actual fabrics near your face. Look at them by a window and under warmer indoor light; notice the embroidery, try your jewellery reference, and choose what feels like you. If you are unsure of your undertone, skip the labels and follow your eye.' },
      { type: 'heading', text: 'Use the try-on to test the whole event' },
      { type: 'paragraph', text: 'Do more than check the mirror. Walk, sit, stand, turn and raise your arms in each outfit. Check that the hem clears the shoes you expect to wear, the blouse or bodice stays comfortable, and the dupatta can be secured naturally. If you will be greeting guests, taking the stage or moving between rooms, try those movements too.' },
      { type: 'paragraph', text: 'Bring shoes with a similar heel height to your planned footwear. Ask before taking photos, then compare the look from the front, side and a few steps away. A photo can make it easier to remember which neckline, colour or skirt weight felt best.' },
      { type: 'heading', text: 'Ask about the plan before you decide' },
      { type: 'paragraph', text: 'For the outfit you like, confirm the complete rental price and what it includes. Ask whether a deposit or alteration charge applies, which dates are reserved, when fittings happen, and how collection, return and garment care work. Also ask what happens if your event date changes. These details can vary by outfit, so get the terms for your chosen look directly from the boutique.' },
      { type: 'paragraph', text: 'If you are travelling to Karamana, contact the boutique first to arrange a visit and confirm opening hours. Swaasa Boutique is on the second floor, opposite India Post, Karamana, Thiruvananthapuram. Before leaving, make sure you know the next step and any fitting date.' },
    ],
  },
  {
    slug: 'rent-or-buy-wedding-outfit',
    title: 'Should You Rent or Buy Your Wedding Outfit?',
    category: 'Planning your outfit',
    description: 'Compare renting and buying a wedding outfit using the real costs, fitting needs, future wear, and rental terms that matter for your plans.',
    image: '/home-hero-luxury.jpg',
    imageAlt: 'A bride in an embroidered wine-red lehenga in a warm boutique setting',
    lead: 'Wedding outfits can be among the most memorable parts of a celebration, even when they are worn for just one day. Renting lets you choose a special look for that occasion without having to plan for long-term storage or future wear up front. For a one-event outfit, that is often the easiest option to explore first.',
    blocks: [
      { type: 'paragraph', text: 'Buying remains a good choice when you want a keepsake, expect to wear the outfit again, or need a custom design. The useful question is not “Is renting always cheaper?” but “For this outfit and my plans, what will I pay, what will I get, and what do I want after the event?”' },
      { type: 'heading', text: 'Compare the full cost, not just the first price' },
      { type: 'paragraph', text: 'For a purchase, include the outfit, tailoring or alterations, cleaning and storage. For a custom piece, add design or material costs not included in the quote. The full purchase price stays tied up in an outfit you may wear once; that can still be worthwhile if keeping it is part of the value for you.' },
      { type: 'paragraph', text: 'For a rental, request the complete price and list any separate deposit, fitting or alteration charge, accessories, delivery or collection cost, late-return fee, or damage terms. Do not assume any of these are included or excluded—ask the provider and keep the answer with your event notes.' },
      { type: 'table', headings: ['Consideration', 'Renting', 'Buying'], rows: [
        ['Upfront commitment', 'Rental price plus quoted extras or deposit', 'Purchase price, plus tailoring and care'],
        ['After the celebration', 'Return it under the agreed terms; no long-term storage', 'Keep, rewear, alter, sell or store it'],
        ['A second event look', 'Compare a second rental without owning both outfits', 'Own both and rewear them, with the cost of owning both'],
        ['Design control', 'Choose from available pieces and confirm allowed fit changes', 'More room to commission or make personal design changes'],
        ['Often suits', 'A one-time look when fit, dates and terms work', 'A keepsake, repeat wear or a specific custom design'],
      ] },
      { type: 'heading', text: 'Think about how it fits your plans' },
      { type: 'paragraph', text: 'Buying may suit you if you want an heirloom, expect to rewear the outfit, or need a specific design and have time to create it. It gives you control over future alterations and the choice to keep or pass it on. Be realistic about repeat wear rather than counting every possible future event as certain.' },
      { type: 'paragraph', text: 'Renting is especially worth considering when you want a particular look for a specific celebration but do not want another long-term wardrobe piece. It may lower the upfront amount compared with buying a similar outfit, and avoids arranging storage afterward. The final saving depends on the actual price, what is included and any additional charges, so compare real quotes.' },
      { type: 'heading', text: 'Try two realistic scenarios' },
      { type: 'paragraph', text: 'If you are choosing separate looks for a wedding and reception, first decide whether owning both matters to you. If not, compare combined rental quotes with the total cost of buying both. Renting can make a second look more practical, provided the styles are available on your dates. If you plan to wear one outfit at several family events, test its comfort over the schedule and confirm that it can be reserved for all the required dates.' },
      { type: 'paragraph', text: 'A useful rule of thumb: if the outfit is mainly for one event and you do not feel attached to keeping it, try renting before committing to a purchase. If you see it as an heirloom or expect to wear it repeatedly, compare both options and choose ownership deliberately. At a Trivandrum studio visit, ask for the full terms, try the outfit and decide with the numbers in front of you.' },
    ],
  },
  {
    slug: 'reception-look-different-from-wedding',
    title: 'How to Choose a Reception Look That Feels Different from Your Wedding Look',
    category: 'Reception style',
    description: 'Plan a reception outfit that feels distinct from your ceremony look with practical ideas for colour, silhouette, venue lighting, comfort and fit.',
    image: '/category-images/reception-looks-640.webp',
    imageAlt: 'A champagne-and-rose reception lehenga in a warm boutique setting',
    lead: 'A reception outfit does not need to be the opposite of your wedding outfit. It only needs to feel like a deliberate second look. Change two or three elements—such as colour, silhouette and level of detail—while keeping one detail that still feels like you.',
    blocks: [
      { type: 'heading', text: 'Make a contrast map' },
      { type: 'table', headings: ['Wedding look', 'Reception option to explore'], rows: [
        ['Deep colour', 'Try a lighter shade, metallic tone or another colour family'],
        ['Heavy embroidery', 'Compare a cleaner surface or more spaced-out detailing'],
        ['Full lehenga silhouette', 'Try a gown, saree or a different skirt shape'],
        ['Traditional drape', 'Explore a different drape or a more structured silhouette'],
      ] },
      { type: 'paragraph', text: 'These are starting points, not rules. If your ceremony outfit is a richly embroidered lehenga, you might try a simpler gown or a lighter-coloured lehenga for the reception. If the ceremony look is understated, a more embellished reception outfit could create the contrast. Keep one anchor—perhaps a favourite colour family, neckline or jewellery style—so the looks still feel connected.' },
      { type: 'heading', text: 'Choose for the venue and photographs' },
      { type: 'paragraph', text: 'Think about where the reception takes place and how the lighting looks. Dark colours and fine embroidery can appear different under warm indoor lights than in daylight. If possible, view the outfit in lighting similar to the venue and take a photo from a few steps away. Check that the details you love are visible and that the colour works beside your partner’s outfit.' },
      { type: 'paragraph', text: 'If the evening includes outdoor photographs or travel between venues, consider the weather and how much walking the outfit requires. In Trivandrum’s warm conditions, weight and layers can matter over a long event. A lighter-feeling outfit may be more comfortable, but choose what suits your own schedule and preferences.' },
      { type: 'heading', text: 'Test the full reception routine' },
      { type: 'paragraph', text: 'Try standing for photographs, sitting, walking, greeting guests and raising your arms. Check the hem with your shoes and ask how the dupatta or train should be managed. If you will change outfits between events on the same day, ask how much time you need and what assistance the outfit requires.' },
      { type: 'paragraph', text: 'Take your ceremony reference photo, reception date and venue details when you compare looks. Ask the boutique which options are available and confirm fitting and rental dates before you decide. That gives you a second look that feels fresh and works for the actual evening.' },
    ],
  },
  {
    slug: 'what-to-wear-wedding-events-kerala',
    title: 'What to Wear for Each Wedding Event: Engagement, Mehendi, Sangeet and Reception',
    category: 'Kerala wedding guide',
    description: 'Plan event-by-event wedding outfits around movement, family customs, venue, weather, and dates across a Kerala celebration schedule.',
    image: '/category-images/sangeet-mehendi-640.webp',
    imageAlt: 'An emerald-and-fuchsia festive lehenga for a Sangeet or Mehendi celebration',
    lead: 'A wedding celebration may include several functions across different days, venues and family traditions. There is no single outfit rule for every Kerala wedding. Plan around the specific event, the customs that matter to your family and what you will be doing while wearing the outfit.',
    blocks: [
      { type: 'table', headings: ['Event', 'What to plan for', 'Practical outfit check'], rows: [
        ['Engagement', 'Meeting guests and taking photographs', 'Can you sit comfortably? Is the outfit formal enough for the venue?'],
        ['Mehendi', 'Sitting, moving between guests and keeping sleeves manageable', 'Can you move your arms? Will the hem stay clear while seated?'],
        ['Sangeet', 'Dancing, standing and a lively evening schedule', 'Try dance steps; check the skirt, sleeves and dupatta stay secure'],
        ['Wedding ceremony', 'Family customs, a longer ceremony and photographs', 'Confirm the preferred style with family; test sitting, standing and walking'],
        ['Reception', 'Greeting guests, photographs and perhaps a second outfit', 'Check comfort over several hours and allow time for a change'],
      ] },
      { type: 'heading', text: 'Engagement: start with the setting' },
      { type: 'paragraph', text: 'An engagement at home, a hall or a hotel may call for different levels of formality. A saree, Anarkali, gown, salwar or lehenga can all be considered. Start with the venue and the role you will have during the event, then choose how much embellishment feels right.' },
      { type: 'heading', text: 'Mehendi and Sangeet: movement matters' },
      { type: 'paragraph', text: 'For Mehendi, consider how comfortably you can sit and keep sleeves and hems out of the way. If henna is being applied, ask the family or artist how long the design needs to dry before choosing sleeve and dupatta arrangements. For Sangeet, test a few dance movements. Make sure you can step, turn and raise your arms without constantly holding the skirt.' },
      { type: 'heading', text: 'Ceremony and reception: follow your plan' },
      { type: 'paragraph', text: 'For the ceremony, use your own family’s traditions and preferences as the guide. Customs vary between families and communities, so avoid choosing only by a general trend. For the reception, decide whether you want to repeat the ceremony outfit or create a contrast with a different colour or silhouette.' },
      { type: 'heading', text: 'Make a date-by-date outfit plan' },
      { type: 'paragraph', text: 'Create one line for every function: event date, venue, start time, outfit, shoes, jewellery and when you need to be dressed. Add travel time and planned outfit changes. If renting, share every event date with the boutique and confirm availability, fittings, collection and return arrangements. Ask what is included and note any separate charges or care instructions.' },
      { type: 'paragraph', text: 'For Trivandrum functions, note whether you will move between air-conditioned spaces and outdoors. That can affect the layers and weight you find comfortable. A simple schedule prevents last-minute clashes and helps each outfit serve the occasion it was chosen for.' },
    ],
  },
  {
    slug: 'lehenga-gown-or-saree-wedding-event',
    title: 'Lehenga, Gown or Saree? Choosing an Outfit for Your Wedding Event',
    category: 'Choosing a silhouette',
    description: 'Compare lehengas, gowns, sarees, Anarkalis, salwars and shararas by movement, fit, venue and event needs before choosing a celebration outfit.',
    image: '/category-images/bridal-lehengas-640.webp',
    imageAlt: 'A bride wearing an embroidered lehenga in a warm boutique',
    lead: 'When several outfits look beautiful, decide by testing how each one works for the event. The venue, length of the function, movement, weather and fitting needs can help narrow the choice. A silhouette is a starting point—not a rule about which body or event it belongs to.',
    blocks: [
      { type: 'table', headings: ['Style', 'What it can offer', 'What to test while trying it on'], rows: [
        ['Lehenga', 'A full, festive silhouette with space for detailed embroidery', 'Walk, sit and climb a step; check skirt weight, hem and dupatta security'],
        ['Gown', 'A continuous silhouette that can feel formal for an evening event', 'Check length with your shoes and test sitting, walking and turning'],
        ['Saree', 'A draped look that can connect with a personal or family tradition', 'Check pleats, blouse fit and how securely the drape stays in place'],
        ['Anarkali', 'A long, flowing shape with a more covered feel', 'Sit and walk to check the flare and hem do not catch underfoot'],
        ['Salwar or sharara', 'A festive option that can make movement easier for some events', 'Test trouser fit, hem, dupatta and how the pieces move together'],
      ] },
      { type: 'heading', text: 'Choose by what you will do' },
      { type: 'paragraph', text: 'For an event with dancing, test a few steps and turns. For a long ceremony, sit down for several minutes and check pressure around the waist, sleeves and neckline. For photographs, stand at different angles and look at the outfit from a few steps away—not only in a close mirror view.' },
      { type: 'heading', text: 'Choose by where and when you will wear it' },
      { type: 'paragraph', text: 'An outdoor daytime function in Trivandrum may feel different from an air-conditioned evening reception. Consider warmth, layers and how long you will be outside. If you will travel between venues, think about how easily you can walk and sit. For a saree, allow time to settle the drape. For a gown or lehenga, check the hem with the shoes you plan to wear.' },
      { type: 'heading', text: 'Use a five-part try-on test' },
      { type: 'paragraph', text: 'For each option, score comfort, movement, fit, venue suitability and how strongly it feels like you. A simple 1-to-5 score is enough; the purpose is to compare your real reactions, not produce a perfect number. Take notes after each try-on so the details do not blur together.' },
      { type: 'paragraph', text: 'Ask about adjustments before deciding. For a rental, confirm which fit changes are possible, when they happen, what they cost and whether the outfit is available on your dates. The collection changes over time, so share your event date before travelling to Swaasa’s Karamana boutique and ask which styles are ready to try.' },
    ],
  },
]

export function getJournalArticle(slug: string): JournalArticle | undefined {
  return JOURNAL_ARTICLES.find(article => article.slug === slug)
}
