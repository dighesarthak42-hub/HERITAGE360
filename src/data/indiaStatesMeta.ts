export interface StateHeritageMeta {
  name: string;
  type: 'State' | 'Union Territory';
  region: string;
  capital: string;
  intro: string;
  significance: string;
}

export const INDIA_STATES_META: Record<string, StateHeritageMeta> = {
  'Andaman and Nicobar Islands': {
    name: 'Andaman and Nicobar Islands',
    type: 'Union Territory',
    region: 'Island Territories',
    capital: 'Sri Vijaya Puram (Port Blair)',
    intro:
      'An archipelago in the Bay of Bengal linking maritime trade routes with colonial-era coastal fortifications and living indigenous traditions.',
    significance:
      'Preserves historic 19th-century island architecture and key chapters of India’s modern freedom struggle across Ross Island and Port Blair.',
  },
  'Andhra Pradesh': {
    name: 'Andhra Pradesh',
    type: 'State',
    region: 'South India',
    capital: 'Amaravati',
    intro:
      'Spanning the Krishna–Godavari deltas and Deccan uplands, Andhra Pradesh bridges early Buddhist stupa sites with ornate Vijayanagara granite temples.',
    significance:
      'Home to celebrated Satavahana, Ikshvaku, Eastern Chalukya, and Vijayanagara stone sculpture, ceiling frescoes, and pillared mandapas.',
  },
  'Arunachal Pradesh': {
    name: 'Arunachal Pradesh',
    type: 'State',
    region: 'Northeast India',
    capital: 'Itanagar',
    intro:
      'Crowning India’s easternmost Himalayan frontier, Arunachal Pradesh unites high-altitude Buddhist monastic fortresses with diverse tribal heritage.',
    significance:
      'Safeguards centuries-old Tibetan-Himalayan Gelugpa monastic architecture, hand-painted thankas, and living woodblock scripture archives.',
  },
  Assam: {
    name: 'Assam',
    type: 'State',
    region: 'Northeast India',
    capital: 'Dispur',
    intro:
      'Along the sweeping Brahmaputra Valley, Assam preserves the distinct brick-and-organic-mortar heritage of the six-century Ahom Kingdom alongside ancient Shakti shrines.',
    significance:
      'Known for Nilachal curved-dome temples, earthquake-resilient Ahom pavilions built with sticky-rice mortar, and Majuli’s Vaishnava satras.',
  },
  Bihar: {
    name: 'Bihar',
    type: 'State',
    region: 'East India',
    capital: 'Patna',
    intro:
      'Ancient Magadha stood at the intellectual heart of South Asia—nurturing the Mauryan Empire, Buddhism, Jainism, and early centres of global scholarship.',
    significance:
      'Preserves some of the earliest surviving monumental brick shrines, Ashokan epigraphy, and sacred pilgrimage landscapes in the Indian subcontinent.',
  },
  Chandigarh: {
    name: 'Chandigarh',
    type: 'Union Territory',
    region: 'North India',
    capital: 'Chandigarh',
    intro:
      'Planned in the 1950s at the foothills of the Shivaliks, Chandigarh represents a landmark chapter in India’s post-independence modernist civic heritage.',
    significance:
      'Its Capitol Complex exemplifies modernist urban planning integrated with landscaped gardens and monumental concrete craftsmanship.',
  },
  Chhattisgarh: {
    name: 'Chhattisgarh',
    type: 'State',
    region: 'Central India',
    capital: 'Raipur',
    intro:
      'Anchored by the Mahanadi river basin and forested Bastar plateau, Chhattisgarh blends early Gupta-period brick temples with rich living tribal art.',
    significance:
      'Notable for early red-brick Nagara shrines, medieval carved stone temples, and enduring lost-wax bell-metal (Dhokra) craft traditions.',
  },
  'Dadra and Nagar Haveli and Daman and Diu': {
    name: 'Dadra and Nagar Haveli and Daman and Diu',
    type: 'Union Territory',
    region: 'West India',
    capital: 'Daman',
    intro:
      'Situated along the Arabian Sea coast of Gujarat, these former maritime enclaves unite coastal stone forts with Indo-Portuguese churches and sea bastions.',
    significance:
      'Reflects centuries of western Indian Ocean trade and layered coastal military architecture.',
  },
  Delhi: {
    name: 'Delhi',
    type: 'Union Territory',
    region: 'North India',
    capital: 'New Delhi',
    intro:
      'Layered with successive imperial capitals along the Yamuna River, Delhi chronicles nearly a millennium of Sultanate, Mughal, and Indo-Saracenic architecture.',
    significance:
      'Unites India’s earliest fluted victory towers, pioneering garden-tomb geometry, red sandstone palace citadels, and civic boulevards.',
  },
  Goa: {
    name: 'Goa',
    type: 'State',
    region: 'West India',
    capital: 'Panaji',
    intro:
      'Nestled along the Konkan coast, Goa merges laterite hill forts and Konkani temple tanks with Renaissance and Baroque maritime churches.',
    significance:
      'Showcases a distinctive coastal dialogue between indigenous Konkan craftsmanship and centuries of global oceanic exchange.',
  },
  Gujarat: {
    name: 'Gujarat',
    type: 'State',
    region: 'West India',
    capital: 'Gandhinagar',
    intro:
      'From Harappan docklands to Solanki stepwells, Gujarat forged an extraordinary architectural legacy in golden sandstone and precision water engineering.',
    significance:
      'Celebrated for subterranean inverted-temple stepwells, equinox-aligned solar sanctuaries, and intricate Maru-Gurjara stone carving.',
  },
  Haryana: {
    name: 'Haryana',
    type: 'State',
    region: 'North India',
    capital: 'Chandigarh',
    intro:
      'Stretching across the historic plains between the Yamuna and Ghaggar rivers, Haryana holds Indus Valley mounds, medieval stepwells, and Mughal sarais.',
    significance:
      'Key historical crossroads connecting ancient north Indian urban centres with Sultanate and Mughal imperial routes.',
  },
  'Himachal Pradesh': {
    name: 'Himachal Pradesh',
    type: 'State',
    region: 'North India',
    capital: 'Shimla',
    intro:
      'Framed by cedar-clad valleys and high trans-Himalayan passes, Himachal preserves carved timber temples, stone Nagara shrines, and ancient mud-brick monasteries.',
    significance:
      'Demonstrates ingenious earthquake-resilient kath-kuni stone-and-deodar construction adapted to alpine climates.',
  },
  'Jammu and Kashmir': {
    name: 'Jammu and Kashmir',
    type: 'Union Territory',
    region: 'North India',
    capital: 'Srinagar / Jammu',
    intro:
      'Resting among high Himalayan peaks and river valleys, Jammu and Kashmir weaves ancient stone temple ruins with terraced Mughal gardens and walnut-wood shrines.',
    significance:
      'Home to distinctive Kashmiri ashlar masonry, trefoil stone arches, and celebrated charbagh water gardens overlooking Dal Lake.',
  },
  Jharkhand: {
    name: 'Jharkhand',
    type: 'State',
    region: 'East India',
    capital: 'Ranchi',
    intro:
      'Set across the mineral-rich Chota Nagpur plateau, Jharkhand preserves sacred hill shrines, stone temples, and vibrant Santhal and Oraon mural traditions.',
    significance:
      'Combines medieval eastern Indian stone architecture with living vernacular mud-art (Sohrai and Khovar) traditions.',
  },
  Karnataka: {
    name: 'Karnataka',
    type: 'State',
    region: 'South India',
    capital: 'Bengaluru',
    intro:
      'Karnataka spans the granite boulder empires of Vijayanagara, the grand domes of the Deccan Sultanates, and the Indo-Saracenic palaces of Mysuru.',
    significance:
      'Offers one of India’s richest architectural continuums—from Chalukyan and Hoysala stonecraft to monumental unsupported domes and royal capitals.',
  },
  Kerala: {
    name: 'Kerala',
    type: 'State',
    region: 'South India',
    capital: 'Thiruvananthapuram',
    intro:
      'Along the Malabar Coast, Kerala harmonizes steep rain-shedding timber roofs, mural-painted sanctums, and towering granite Dravidian gateways.',
    significance:
      'Exemplifies climate-responsive laterite, granite, and teakwood craftsmanship shaped by millennia of Indian Ocean spice trade.',
  },
  Ladakh: {
    name: 'Ladakh',
    type: 'Union Territory',
    region: 'North India',
    capital: 'Leh',
    intro:
      'Across high-altitude desert plateaus bordered by the Karakoram and Zanskar ranges, Ladakh preserves dramatic cliffside gompas and royal mud-brick forts.',
    significance:
      'Sustains centuries-old Himalayan Buddhist architecture, earthen murals, and high-mountain monastic library traditions.',
  },
  Lakshadweep: {
    name: 'Lakshadweep',
    type: 'Union Territory',
    region: 'Island Territories',
    capital: 'Kavaratti',
    intro:
      'A serene coral archipelago in the Arabian Sea shaped by historic Malabar maritime navigation, wooden boatbuilding, and island craft heritage.',
    significance:
      'Preserves coral-stone vernacular mosques, carved wooden columns, and longstanding sea-faring traditions.',
  },
  'Madhya Pradesh': {
    name: 'Madhya Pradesh',
    type: 'State',
    region: 'Central India',
    capital: 'Bhopal',
    intro:
      'Lying at the geographic heart of India, Madhya Pradesh unites prehistoric painted caves, Mauryan Buddhist stupas, and soaring Chandela Nagara temples.',
    significance:
      'Traces an unbroken artistic timeline from Paleolithic rock art through India’s oldest surviving stone stupa and dry-masonry temple geometry.',
  },
  Maharashtra: {
    name: 'Maharashtra',
    type: 'State',
    region: 'West India',
    capital: 'Mumbai',
    intro:
      'From volcanic basalt cliffs in the Deccan to Maratha hill citadels and Mumbai’s seafront arches, Maharashtra anchors India’s rock-cut architectural legacy.',
    significance:
      'Home to the largest concentration of excavated Buddhist, Hindu, and Jain cave sanctuaries alongside formidable Maratha fortifications.',
  },
  Manipur: {
    name: 'Manipur',
    type: 'State',
    region: 'Northeast India',
    capital: 'Imphal',
    intro:
      'Set in a lush emerald valley ringed by forested hills, Manipur preserves historic royal citadel sites, classical dance heritage, and living market traditions.',
    significance:
      'Celebrated for the historic Kangla Fort precinct, delicate handloom weaving, and timeless classical Ras Lila traditions.',
  },
  Meghalaya: {
    name: 'Meghalaya',
    type: 'State',
    region: 'Northeast India',
    capital: 'Shillong',
    intro:
      'Known for misty limestone plateaus and extraordinary rainfall, Meghalaya safeguards centuries-old bio-engineered living root bridges and megalithic sites.',
    significance:
      'Exemplifies indigenous ecological architecture and Khasi-Jaintia monolithic stone heritage embedded inside sacred forest groves.',
  },
  Mizoram: {
    name: 'Mizoram',
    type: 'State',
    region: 'Northeast India',
    capital: 'Aizawl',
    intro:
      'Rolling across dramatic parallel hill ridges in Northeast India, Mizoram preserves rich Mizo cultural traditions, handwoven textiles, and hilltop settlements.',
    significance:
      'Reflects resilient mountain vernacular craft, bamboo architecture, and living oral heritage.',
  },
  Nagaland: {
    name: 'Nagaland',
    type: 'State',
    region: 'Northeast India',
    capital: 'Kohima',
    intro:
      'A landscape of terraced ridges and fortified heritage villages, Nagaland celebrates intricate woodcarving, woven shawls, and historic memorial sites.',
    significance:
      'Home to enduring communal morung architectural traditions and historic 20th-century remembrance landmarks.',
  },
  Odisha: {
    name: 'Odisha',
    type: 'State',
    region: 'East India',
    capital: 'Bhubaneswar',
    intro:
      'Along the Bay of Bengal, ancient Kalinga cultivated a soaring sandstone and khondalite temple idiom alongside early Jain rock-cut shelters.',
    significance:
      'Pioneered the classical Kalinga deula-jagamohana plan—culminating in astronomical chariot sculpture and crisp royal inscriptions.',
  },
  Puducherry: {
    name: 'Puducherry',
    type: 'Union Territory',
    region: 'South India',
    capital: 'Puducherry',
    intro:
      'Positioned along the Coromandel Coast, Puducherry blends Tamil courtyard architecture with tree-lined Indo-French coastal boulevards.',
    significance:
      'Preserves a distinctive bilingual urban streetscape linking classical South Indian heritage with European-influenced colonial masonry.',
  },
  Punjab: {
    name: 'Punjab',
    type: 'State',
    region: 'North India',
    capital: 'Chandigarh',
    intro:
      'Land of five rivers, Punjab unites sacred Sikh marble-and-gold shrines, Mughal gardens, and fortified caravan gateways along historic grand trunk routes.',
    significance:
      'Anchors living traditions of universal hospitality, Sikh Indo-Islamic architecture, and centuries of agrarian and musical culture.',
  },
  Rajasthan: {
    name: 'Rajasthan',
    type: 'State',
    region: 'North India',
    capital: 'Jaipur',
    intro:
      'From golden Thar desert bastions to Aravalli ridge palaces and stone observatories, Rajasthan showcases royal Rajput military defence and courtly artistry.',
    significance:
      'Home to India’s grandest UNESCO hill forts, passive-cooling jharokha facades, painted havelis, and monumental architectural astronomy.',
  },
  Sikkim: {
    name: 'Sikkim',
    type: 'State',
    region: 'Northeast India',
    capital: 'Gangtok',
    intro:
      'Tucked beneath Kanchenjunga in the Eastern Himalayas, Sikkim preserves terraced hillside monasteries adorned with vivid thanka murals and gilded stupas.',
    significance:
      'A flourishing centre of Tibetan Buddhist Kagyu and Nyingma monastic architecture, sacred masked dances, and mountain scholarship.',
  },
  'Tamil Nadu': {
    name: 'Tamil Nadu',
    type: 'State',
    region: 'South India',
    capital: 'Chennai',
    intro:
      'Tamil Nadu carries one of the world’s longest continuous stone temple traditions—from coastal Pallava experiments to monumental Chola and Nayak towers.',
    significance:
      'Defined Dravidian architecture through interlocking granite vimanas, colossal sculpted gopurams, musical pillars, and sacred bronze casting.',
  },
  Telangana: {
    name: 'Telangana',
    type: 'State',
    region: 'South India',
    capital: 'Hyderabad',
    intro:
      'Spanning the eastern Deccan plateau, Telangana unites Kakatiya star-shaped temple engineering with grand Qutb Shahi arches and diamond-trade citadels.',
    significance:
      'Celebrated for acoustic Indo-Islamic monuments, soaring lotus-base minarets, and historic bazaar urbanism.',
  },
  Tripura: {
    name: 'Tripura',
    type: 'State',
    region: 'Northeast India',
    capital: 'Agartala',
    intro:
      'Bordered by fertile river plains and forested hills, Tripura preserves ancient cliffside rock-cut bas-reliefs alongside lakeside royal palaces.',
    significance:
      'Unites monumental Unakoti hillside carvings with distinctive Bengali-European water palace architecture.',
  },
  'Uttar Pradesh': {
    name: 'Uttar Pradesh',
    type: 'State',
    region: 'North India',
    capital: 'Lucknow',
    intro:
      'Heart of the Gangetic plain, Uttar Pradesh shelters iconic Mughal white marble mausoleums, red sandstone imperial capitals, and Bundelkhandi palaces.',
    significance:
      'Preserves the pinnacle of bilateral Mughal symmetry, pietra dura inlay craft, and enduring chapters of India’s 1857 heritage.',
  },
  Uttarakhand: {
    name: 'Uttarakhand',
    type: 'State',
    region: 'North India',
    capital: 'Dehradun',
    intro:
      'Rising from sacred Himalayan river confluences to alpine stone shrines, Uttarakhand unites ancient Katyuri temple clusters with historic mountain trails.',
    significance:
      'Celebrated for serene high-altitude Nagara stone sanctuaries, carved wooden balconies, and sacred pilgrimage architecture.',
  },
  'West Bengal': {
    name: 'West Bengal',
    type: 'State',
    region: 'East India',
    capital: 'Kolkata',
    intro:
      'Stretching from Himalayan foothills to the Gangetic delta, West Bengal pairs intricate fired-clay terracotta temples with grand Makrana marble memorials.',
    significance:
      'Pioneered the curved bangla roof form copied across Mughal India alongside refined narrative clay relief and Indo-Saracenic civic landmarks.',
  },
};

export const ALL_STATE_UT_NAMES = Object.keys(INDIA_STATES_META).sort((a, b) =>
  a.localeCompare(b)
);
