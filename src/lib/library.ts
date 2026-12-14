import { MantraInput } from './types';

export interface LibraryItem extends MantraInput {
  /** Short description shown in the library list. */
  about: string;
}

const HANUMAN_CHALISA = `॥ दोहा ॥
श्रीगुरु चरन सरोज रज, निज मनु मुकुरु सुधारि।
बरनउँ रघुबर बिमल जसु, जो दायकु फल चारि॥
बुद्धिहीन तनु जानिके, सुमिरौं पवन-कुमार।
बल बुधि बिद्या देहु मोहिं, हरहु कलेस बिकार॥

॥ चौपाई ॥
जय हनुमान ज्ञान गुन सागर। जय कपीस तिहुँ लोक उजागर॥
राम दूत अतुलित बल धामा। अंजनि-पुत्र पवनसुत नामा॥
महाबीर बिक्रम बजरंगी। कुमति निवार सुमति के संगी॥
कंचन बरन बिराज सुबेसा। कानन कुंडल कुंचित केसा॥
हाथ बज्र औ ध्वजा बिराजै। काँधे मूँज जनेऊ साजै॥
संकर सुवन केसरीनंदन। तेज प्रताप महा जग बंदन॥
बिद्यावान गुनी अति चातुर। राम काज करिबे को आतुर॥
प्रभु चरित्र सुनिबे को रसिया। राम लखन सीता मन बसिया॥
सूक्ष्म रूप धरि सियहिं दिखावा। बिकट रूप धरि लंक जरावा॥
भीम रूप धरि असुर सँहारे। रामचंद्र के काज सँवारे॥
लाय सजीवन लखन जियाये। श्रीरघुबीर हरषि उर लाये॥
रघुपति कीन्ही बहुत बड़ाई। तुम मम प्रिय भरतहि सम भाई॥
सहस बदन तुम्हरो जस गावैं। अस कहि श्रीपति कंठ लगावैं॥
सनकादिक ब्रह्मादि मुनीसा। नारद सारद सहित अहीसा॥
जम कुबेर दिगपाल जहाँ ते। कबि कोबिद कहि सके कहाँ ते॥
तुम उपकार सुग्रीवहिं कीन्हा। राम मिलाय राज पद दीन्हा॥
तुम्हरो मंत्र बिभीषन माना। लंकेस्वर भए सब जग जाना॥
जुग सहस्र जोजन पर भानू। लील्यो ताहि मधुर फल जानू॥
प्रभु मुद्रिका मेलि मुख माहीं। जलधि लाँघि गये अचरज नाहीं॥
दुर्गम काज जगत के जेते। सुगम अनुग्रह तुम्हरे तेते॥
राम दुआरे तुम रखवारे। होत न आज्ञा बिनु पैसारे॥
सब सुख लहै तुम्हारी सरना। तुम रच्छक काहू को डर ना॥
आपन तेज सम्हारो आपै। तीनों लोक हाँक तें काँपै॥
भूत पिसाच निकट नहिं आवै। महाबीर जब नाम सुनावै॥
नासै रोग हरै सब पीरा। जपत निरंतर हनुमत बीरा॥
संकट तें हनुमान छुड़ावै। मन क्रम बचन ध्यान जो लावै॥
सब पर राम तपस्वी राजा। तिन के काज सकल तुम साजा॥
और मनोरथ जो कोई लावै। सोइ अमित जीवन फल पावै॥
चारों जुग परताप तुम्हारा। है परसिद्ध जगत उजियारा॥
साधु संत के तुम रखवारे। असुर निकंदन राम दुलारे॥
अष्ट सिद्धि नौ निधि के दाता। अस बर दीन जानकी माता॥
राम रसायन तुम्हरे पासा। सदा रहो रघुपति के दासा॥
तुम्हरे भजन राम को पावै। जनम जनम के दुख बिसरावै॥
अंत काल रघुबर पुर जाई। जहाँ जन्म हरि-भक्त कहाई॥
और देवता चित्त न धरई। हनुमत सेइ सर्ब सुख करई॥
संकट कटै मिटै सब पीरा। जो सुमिरै हनुमत बलबीरा॥
जै जै जै हनुमान गोसाईं। कृपा करहु गुरुदेव की नाईं॥
जो सत बार पाठ कर कोई। छूटहि बंदि महा सुख होई॥
जो यह पढ़ै हनुमान चालीसा। होय सिद्धि साखी गौरीसा॥
तुलसीदास सदा हरि चेरा। कीजै नाथ हृदय महँ डेरा॥

॥ दोहा ॥
पवन तनय संकट हरन, मंगल मूरति रूप।
राम लखन सीता सहित, हृदय बसहु सुर भूप॥`;

export const LIBRARY: LibraryItem[] = [
  {
    name: 'Hare Krishna Mahamantra',
    about: 'Maha-mantra · 16 malas',
    text: 'हरे कृष्ण हरे कृष्ण कृष्ण कृष्ण हरे हरे।\nहरे राम हरे राम राम राम हरे हरे॥',
    target: 1728,
    malaSize: 108,
    color: '#4F7CC0',
  },
  {
    name: 'Om Namah Shivaya',
    about: 'Panchakshari mantra of Shiva',
    text: 'ॐ नमः शिवाय',
    target: 108,
    malaSize: 108,
    color: '#E8822A',
  },
  {
    name: 'Gayatri Mantra',
    about: 'Rigveda 3.62.10',
    text: 'ॐ भूर्भुवः स्वः।\nतत्सवितुर्वरेण्यं भर्गो देवस्य धीमहि।\nधियो यो नः प्रचोदयात्॥',
    target: 108,
    malaSize: 108,
    color: '#C9A227',
  },
  {
    name: 'Mahamrityunjaya Mantra',
    about: 'Mantra of Shiva for healing and protection',
    text: 'ॐ त्र्यम्बकं यजामहे सुगन्धिं पुष्टिवर्धनम्।\nउर्वारुकमिव बन्धनान् मृत्योर्मुक्षीय मामृतात्॥',
    target: 108,
    malaSize: 108,
    color: '#3A9E9E',
  },
  {
    name: 'Hanuman Chalisa',
    about: 'Goswami Tulsidas · 40 chaupais',
    text: HANUMAN_CHALISA,
    target: 11,
    malaSize: 108,
    color: '#E8822A',
  },
  {
    name: 'Shri Ram Jai Ram',
    about: 'Ram naam',
    text: 'श्री राम जय राम जय जय राम',
    target: 108,
    malaSize: 108,
    color: '#4E9A69',
  },
  {
    name: 'Om Namo Bhagavate Vasudevaya',
    about: 'Dvadashakshari mantra of Vishnu / Krishna',
    text: 'ॐ नमो भगवते वासुदेवाय',
    target: 108,
    malaSize: 108,
    color: '#4F7CC0',
  },
  {
    name: 'Shri Krishna Sharanam Mamah',
    about: 'Ashtakshar mantra (Pushtimarg)',
    text: 'श्री कृष्णः शरणं मम',
    target: 108,
    malaSize: 108,
    color: '#4F7CC0',
  },
  {
    name: 'Radhe Radhe',
    about: 'Naam jap',
    text: 'राधे राधे',
    target: null,
    malaSize: 108,
    color: '#C0504D',
  },
  {
    name: 'Swaminarayan',
    about: 'Naam jap',
    text: 'स्वामिनारायण',
    target: 108,
    malaSize: 108,
    color: '#C0504D',
  },
  {
    name: 'Om Gam Ganapataye Namah',
    about: 'Ganesh beej mantra',
    text: 'ॐ गं गणपतये नमः',
    target: 108,
    malaSize: 108,
    color: '#C0504D',
  },
  {
    name: 'Vakratunda Mahakaya',
    about: 'Ganesh shloka',
    text: 'वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ।\nनिर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा॥',
    target: 21,
    malaSize: 108,
    color: '#C0504D',
  },
  {
    name: 'Om Hanumate Namah',
    about: 'Hanuman mantra',
    text: 'ॐ हं हनुमते नमः',
    target: 108,
    malaSize: 108,
    color: '#E8822A',
  },
  {
    name: 'Om Dum Durgayai Namah',
    about: 'Durga mantra',
    text: 'ॐ दुं दुर्गायै नमः',
    target: 108,
    malaSize: 108,
    color: '#C0504D',
  },
  {
    name: 'Om Shreem Mahalakshmyai Namah',
    about: 'Lakshmi mantra',
    text: 'ॐ श्रीं महालक्ष्म्यै नमः',
    target: 108,
    malaSize: 108,
    color: '#C9A227',
  },
  {
    name: 'Om Aim Saraswatyai Namah',
    about: 'Saraswati mantra',
    text: 'ॐ ऐं सरस्वत्यै नमः',
    target: 108,
    malaSize: 108,
    color: '#8E63B8',
  },
  {
    name: 'Om Sai Ram',
    about: 'Naam jap',
    text: 'ॐ साईं राम',
    target: 108,
    malaSize: 108,
    color: '#8E63B8',
  },
];
