"use client";

import { useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useUILanguage } from "@/components/UILanguageProvider";

type Dua = { id: string; topics: string[]; arabic: string; transliteration: string; meaning: string; reference: string; url: string; note?: string; when?: string; story?: string; storyUrl?: string };
const topics = [
  { id: "health", en: "Health", hi: "सेहत", ur: "صحت" },
  { id: "rizq", en: "Rizq", hi: "रिज़्क़", ur: "رزق" },
  { id: "forgiveness", en: "Forgiveness", hi: "माफ़ी", ur: "استغفار" },
  { id: "study", en: "Exams & learning", hi: "पढ़ाई और इम्तिहान", ur: "پڑھائی اور امتحان" },
  { id: "business", en: "Business & work", hi: "कारोबार और काम", ur: "کاروبار اور کام" },
  { id: "worry", en: "Worry & hardship", hi: "परेशानी", ur: "پریشانی" },
  { id: "family", en: "Family & parents", hi: "परिवार और माता-पिता", ur: "گھر اور والدین" },
];
const duas: Dua[] = [
 { id:"health-ayyub", topics:["health","worry"], arabic:"أَنِّي مَسَّنِيَ الضُّرُّ وَأَنتَ أَرْحَمُ الرَّاحِمِينَ", transliteration:"Anni massaniyad-durru wa anta arhamur-rahimin.", meaning:"Indeed, adversity has touched me, and You are the Most Merciful of those who show mercy.", reference:"Qur’an 21:83", url:"https://quran.com/21/83", note:"The supplication of Prophet Ayyub (peace be upon him).", when:"During illness or adversity; seek appropriate treatment too.", story:"Ayyub called upon Allah in distress. The Qur’an says Allah answered him and removed his suffering (21:83–84).", storyUrl:"https://quran.com/21/83-84" },
 { id:"health-cure", topics:["health"], arabic:"أَذْهِبِ الْبَاسَ رَبَّ النَّاسِ، اشْفِ وَأَنْتَ الشَّافِي، لَا شِفَاءَ إِلَّا شِفَاؤُكَ، شِفَاءً لَا يُغَادِرُ سَقَمًا", transliteration:"Adhhib il-ba'sa rabban-nas, ishfi wa antash-shafi, la shifa'a illa shifa'uka, shifa'an la yughadiru saqama.", meaning:"O Lord of humankind, remove the harm and grant healing. You are the Healer; there is no healing except Your healing, a healing that leaves no illness.", reference:"Sahih al-Bukhari 5675", url:"https://sunnah.com/bukhari:5675" },
 { id:"need", topics:["rizq","business"], arabic:"رَبِّ إِنِّي لِمَا أَنزَلْتَ إِلَيَّ مِنْ خَيْرٍ فَقِيرٌ", transliteration:"Rabbi inni lima anzalta ilayya min khayrin faqir.", meaning:"My Lord, I am truly in need of whatever good You send down to me.", reference:"Qur’an 28:24", url:"https://quran.com/28/24", note:"A general supplication for good, also relevant when seeking provision.", when:"When in need of Allah’s help or seeking provision.", story:"Musa made this prayer after helping two women water their flock; the following verse describes one returning to invite him to her father (28:23–25).", storyUrl:"https://quran.com/28/23-25" },
 { id:"good", topics:["rizq","business","health","family"], arabic:"رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ", transliteration:"Rabbana atina fid-dunya hasanatan wa fil-akhirati hasanatan wa qina adhaban-nar.", meaning:"Our Lord, grant us good in this world and good in the Hereafter, and protect us from the punishment of the Fire.", reference:"Qur’an 2:201", url:"https://quran.com/2/201", note:"A comprehensive prayer for good in this life and the next." },
 { id:"forgive", topics:["forgiveness"], arabic:"رَبَّنَا ظَلَمْنَا أَنفُسَنَا وَإِن لَّمْ تَغْفِرْ لَنَا وَتَرْحَمْنَا لَنَكُونَنَّ مِنَ الْخَاسِرِينَ", transliteration:"Rabbana zalamna anfusana wa in lam taghfir lana wa tarhamna lanakunanna minal-khasirin.", meaning:"Our Lord, we have wronged ourselves. If You do not forgive us and have mercy on us, we will surely be among the losers.", reference:"Qur’an 7:23", url:"https://quran.com/7/23" },
 { id:"yunus", topics:["forgiveness","worry"], arabic:"لَّا إِلَٰهَ إِلَّا أَنتَ سُبْحَانَكَ إِنِّي كُنتُ مِنَ الظَّالِمِينَ", transliteration:"La ilaha illa anta subhanaka inni kuntu minaz-zalimin.", meaning:"There is no deity except You. Glory be to You; indeed, I was among the wrongdoers.", reference:"Qur’an 21:87", url:"https://quran.com/21/87", note:"The supplication of Prophet Yunus (peace be upon him).", when:"When distressed or seeking forgiveness.", story:"Yunus called upon Allah in the darkness. The Qur’an says Allah answered him and delivered him from anguish (21:87–88).", storyUrl:"https://quran.com/21/87-88" },
 { id:"knowledge", topics:["study"], arabic:"رَّبِّ زِدْنِي عِلْمًا", transliteration:"Rabbi zidni ilma.", meaning:"My Lord, increase me in knowledge.", reference:"Qur’an 20:114", url:"https://quran.com/20/114", note:"A prayer for knowledge; useful while studying." },
 { id:"ease", topics:["study","business","worry"], arabic:"رَبِّ اشْرَحْ لِي صَدْرِي وَيَسِّرْ لِي أَمْرِي وَاحْلُلْ عُقْدَةً مِّن لِّسَانِي يَفْقَهُوا قَوْلِي", transliteration:"Rabbishrah li sadri wa yassir li amri, wahlul uqdatan min lisani yafqahu qawli.", meaning:"My Lord, expand my chest, ease my task for me, and untie the knot from my tongue so that they may understand my speech.", reference:"Qur’an 20:25–28", url:"https://quran.com/20/25-28", note:"The supplication of Prophet Musa (peace be upon him) before his mission.", when:"When facing a difficult task or needing clarity in speech.", story:"Musa asked Allah for ease and clear speech when entrusted with his mission to Pharaoh (20:24–36).", storyUrl:"https://quran.com/20/24-36" },
 { id:"parents", topics:["family"], arabic:"رَّبِّ ارْحَمْهُمَا كَمَا رَبَّيَانِي صَغِيرًا", transliteration:"Rabbir hamhuma kama rabbayani saghira.", meaning:"My Lord, have mercy on them as they raised me when I was small.", reference:"Qur’an 17:24", url:"https://quran.com/17/24", note:"A prayer for one’s parents." },
 { id:"steadfast", topics:["worry","forgiveness"], arabic:"رَبَّنَا لَا تُزِغْ قُلُوبَنَا بَعْدَ إِذْ هَدَيْتَنَا وَهَبْ لَنَا مِن لَّدُنكَ رَحْمَةً إِنَّكَ أَنتَ الْوَهَّابُ", transliteration:"Rabbana la tuzigh qulubana ba'da idh hadaytana wa hab lana min ladunka rahmah, innaka antal-Wahhab.", meaning:"Our Lord, do not let our hearts deviate after You have guided us, and grant us mercy from Yourself; You are the Giver.", reference:"Qur’an 3:8", url:"https://quran.com/3/8", when:"When asking for steadfastness and guidance." },
 { id:"patience", topics:["worry"], arabic:"رَبَّنَا أَفْرِغْ عَلَيْنَا صَبْرًا وَثَبِّتْ أَقْدَامَنَا وَانصُرْنَا عَلَى الْقَوْمِ الْكَافِرِينَ", transliteration:"Rabbana afrigh alayna sabran wa thabbit aqdamana wansurna alal-qawmil-kafirin.", meaning:"Our Lord, pour patience upon us, make our feet firm and grant us victory over the disbelieving people.", reference:"Qur’an 2:250", url:"https://quran.com/2/250", when:"When reflecting on patience and steadfastness.", story:"The believers with Talut made this prayer when facing Jalut and his forces (2:249–251).", storyUrl:"https://quran.com/2/249-251" },
 { id:"zakariya", topics:["family"], arabic:"رَبِّ لَا تَذَرْنِي فَرْدًا وَأَنتَ خَيْرُ الْوَارِثِينَ", transliteration:"Rabbi la tadharni fardan wa anta khayrul-warithin.", meaning:"My Lord, do not leave me alone, though You are the best of inheritors.", reference:"Qur’an 21:89", url:"https://quran.com/21/89", when:"When praying for a child or turning to Allah in loneliness.", story:"Zakariya called upon Allah; the Qur’an says Allah answered him and granted him Yahya (21:89–90).", storyUrl:"https://quran.com/21/89-90" },
 { id:"prayer", topics:["family","forgiveness"], arabic:"رَبِّ اجْعَلْنِي مُقِيمَ الصَّلَاةِ وَمِن ذُرِّيَّتِي رَبَّنَا وَتَقَبَّلْ دُعَاءِ", transliteration:"Rabbij'alni muqimas-salati wa min dhurriyyati rabbana wa taqabbal du'a.", meaning:"My Lord, make me an establisher of prayer, and also from my descendants. Our Lord, accept my supplication.", reference:"Qur’an 14:40", url:"https://quran.com/14/40", when:"When praying for steadfastness in worship for yourself and your family." },
 { id:"mercy", topics:["forgiveness","worry"], arabic:"رَّبِّ اغْفِرْ وَارْحَمْ وَأَنتَ خَيْرُ الرَّاحِمِينَ", transliteration:"Rabbighfir warham wa anta khayrur-rahimin.", meaning:"My Lord, forgive and have mercy, for You are the best of the merciful.", reference:"Qur’an 23:118", url:"https://quran.com/23/118", when:"When seeking forgiveness and mercy." },
 { id:"gratitude", topics:["family","rizq"], arabic:"رَبِّ أَوْزِعْنِي أَنْ أَشْكُرَ نِعْمَتَكَ الَّتِي أَنْعَمْتَ عَلَيَّ وَعَلَىٰ وَالِدَيَّ وَأَنْ أَعْمَلَ صَالِحًا تَرْضَاهُ", transliteration:"Rabbi awzi'ni an ashkura ni'matakallati an'amta alayya wa ala walidayya wa an a'mala salihan tardah.", meaning:"My Lord, enable me to be grateful for Your favour upon me and my parents, and to do righteous deeds that please You.", reference:"Qur’an 27:19 (excerpt)", url:"https://quran.com/27/19", when:"When expressing gratitude and asking to do good.", story:"Sulayman smiled at the words of an ant and prayed in gratitude for Allah’s favours (27:18–19).", storyUrl:"https://quran.com/27/18-19" },
 { id:"debt", topics:["rizq","business","worry"], arabic:"اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ، وَالْعَجْزِ وَالْكَسَلِ، وَالْجُبْنِ وَالْبُخْلِ، وَضَلَعِ الدَّيْنِ وَغَلَبَةِ الرِّجَالِ", transliteration:"Allahumma inni a'udhu bika minal-hammi wal-hazan, wal-ajzi wal-kasal, wal-jubni wal-bukhl, wa dala'id-dayni wa ghalabatir-rijal.", meaning:"O Allah, I seek refuge in You from anxiety and sorrow, incapacity and laziness, cowardice and miserliness, the burden of debt and being overpowered by others.", reference:"Sahih al-Bukhari 6369", url:"https://sunnah.com/bukhari:6369", when:"When worried or burdened by debt." },
 { id:"forgiveness-night", topics:["forgiveness"], arabic:"اللَّهُمَّ إِنَّكَ عَفُوٌّ كَرِيمٌ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي", transliteration:"Allahumma innaka afuwwun karimun tuhibbul-afwa fa'fu anni.", meaning:"O Allah, You are Pardoning and Generous, and love to pardon, so pardon me.", reference:"Jami’ at-Tirmidhi 3513", url:"https://sunnah.com/tirmidhi:3513", when:"A supplication taught for Laylat al-Qadr; it may also be said when seeking pardon.", story:"Aisha asked the Prophet ﷺ what to say if she knew which night was Laylat al-Qadr; he taught her this supplication.", storyUrl:"https://sunnah.com/tirmidhi:3513" },
 { id:"family", topics:["family"], arabic:"رَبَّنَا هَبْ لَنَا مِنْ أَزْوَاجِنَا وَذُرِّيَّاتِنَا قُرَّةَ أَعْيُنٍ وَاجْعَلْنَا لِلْمُتَّقِينَ إِمَامًا", transliteration:"Rabbana hab lana min azwajina wa dhurriyyatina qurrata a'yunin waj'alna lil-muttaqina imama.", meaning:"Our Lord, grant us comfort in our spouses and children, and make us an example for the mindful of Allah.", reference:"Qur’an 25:74", url:"https://quran.com/25/74" },
 {"id":"parents-believers","topics":["family","forgiveness"],"arabic":"رَبَّنَا اغْفِرْ لِي وَلِوَالِدَيَّ وَلِلْمُؤْمِنِينَ يَوْمَ يَقُومُ الْحِسَابُ","transliteration":"Rabbanaghfir li wa liwalidayya wa lil-mu'minina yawma yaqumul-hisab.","meaning":"Our Lord, forgive me, my parents and the believers on the Day of Reckoning.","reference":"Qur’an 14:41","url":"https://quran.com/14/41","when":"When praying for forgiveness for yourself, your parents and fellow believers."},
 {"id":"mercy-guidance","topics":["worry","study"],"arabic":"رَبَّنَا آتِنَا مِن لَّدُنكَ رَحْمَةً وَهَيِّئْ لَنَا مِنْ أَمْرِنَا رَشَدًا","transliteration":"Rabbana atina min ladunka rahmatan wa hayyi' lana min amrina rashada.","meaning":"Our Lord, grant us mercy from Yourself and guide us rightly in our affairs.","reference":"Qur’an 18:10","url":"https://quran.com/18/10","when":"When seeking mercy and guidance in difficult circumstances.","story":"The young people sought refuge in the cave and made this prayer.","storyUrl":"https://quran.com/18/9-10"},
 {"id":"wisdom","topics":["study","business"],"arabic":"رَبِّ هَبْ لِي حُكْمًا وَأَلْحِقْنِي بِالصَّالِحِينَ","transliteration":"Rabbi hab li hukman wa alhiqni bis-salihin.","meaning":"My Lord, grant me wisdom and join me with the righteous.","reference":"Qur’an 26:83","url":"https://quran.com/26/83","when":"When asking Allah for wisdom and righteous company.","story":"The Qur’an records this as part of Ibrahim’s supplication.","storyUrl":"https://quran.com/26/83-89"},
 {"id":"forgiveness-adam","topics":["forgiveness"],"arabic":"رَبِّ إِنِّي ظَلَمْتُ نَفْسِي فَاغْفِرْ لِي","transliteration":"Rabbi inni zalamtu nafsi faghfir li.","meaning":"My Lord, I have wronged myself, so forgive me.","reference":"Qur’an 28:16 (excerpt)","url":"https://quran.com/28/16","when":"When acknowledging a wrong and seeking forgiveness.","story":"Musa called upon Allah after the incident described in the preceding verse; the Qur’an says Allah forgave him.","storyUrl":"https://quran.com/28/15-16"},
 {"id":"guidance-steadfast","topics":["worry","forgiveness"],"arabic":"رَبَّنَا عَلَيْكَ تَوَكَّلْنَا وَإِلَيْكَ أَنَبْنَا وَإِلَيْكَ الْمَصِيرُ","transliteration":"Rabbana alayka tawakkalna wa ilayka anabna wa ilaykal-masir.","meaning":"Our Lord, upon You we rely, to You we turn, and to You is the final return.","reference":"Qur’an 60:4 (excerpt)","url":"https://quran.com/60/4","when":"When renewing trust in Allah and turning back to Him."},
 {"id":"welcome","topics":["family","worry"],"arabic":"رَّبِّ أَنزِلْنِي مُنزَلًا مُّبَارَكًا وَأَنتَ خَيْرُ الْمُنزِلِينَ","transliteration":"Rabbi anzilni munzalan mubarakan wa anta khayrul-munzilin.","meaning":"My Lord, grant me a blessed landing, for You are the best to provide a place to settle.","reference":"Qur’an 23:29","url":"https://quran.com/23/29","when":"When asking Allah for a blessed place to settle.","story":"Allah instructed Nuh to say this prayer when disembarking from the ark.","storyUrl":"https://quran.com/23/28-29"},
 {"id":"accept","topics":["family","forgiveness"],"arabic":"رَبَّنَا تَقَبَّلْ مِنَّا إِنَّكَ أَنتَ السَّمِيعُ الْعَلِيمُ","transliteration":"Rabbana taqabbal minna innaka antas-Sami'ul-Alim.","meaning":"Our Lord, accept from us; You are the All-Hearing, the All-Knowing.","reference":"Qur’an 2:127 (excerpt)","url":"https://quran.com/2/127","when":"When asking Allah to accept a good deed.","story":"Ibrahim and Ismail made this prayer while raising the foundations of the House.","storyUrl":"https://quran.com/2/127"},
 {"id":"repentance","topics":["forgiveness"],"arabic":"رَبَّنَا وَتُبْ عَلَيْنَا إِنَّكَ أَنتَ التَّوَّابُ الرَّحِيمُ","transliteration":"Rabbana wa tub alayna innaka antat-Tawwabur-Rahim.","meaning":"Our Lord, accept our repentance; You are the Accepter of repentance, the Most Merciful.","reference":"Qur’an 2:128 (excerpt)","url":"https://quran.com/2/128","when":"When seeking acceptance of repentance.","story":"Ibrahim and Ismail asked Allah to accept their repentance as part of this prayer.","storyUrl":"https://quran.com/2/128"},
 {"id":"strength-forgive","topics":["forgiveness","worry"],"arabic":"رَبَّنَا اغْفِرْ لَنَا ذُنُوبَنَا وَإِسْرَافَنَا فِي أَمْرِنَا وَثَبِّتْ أَقْدَامَنَا","transliteration":"Rabbanaghfir lana dhunubana wa israfana fi amrina wa thabbit aqdamana.","meaning":"Our Lord, forgive our sins and our excesses in our affairs, and make our feet firm.","reference":"Qur’an 3:147 (excerpt)","url":"https://quran.com/3/147","when":"When seeking forgiveness and steadfastness.","story":"The Qur’an records the words of believers who remained steadfast alongside prophets.","storyUrl":"https://quran.com/3/146-147"},
 {"id":"believe-forgive","topics":["forgiveness"],"arabic":"رَبَّنَا إِنَّنَا آمَنَّا فَاغْفِرْ لَنَا ذُنُوبَنَا وَقِنَا عَذَابَ النَّارِ","transliteration":"Rabbana innana amanna faghfir lana dhunubana wa qina adhaban-nar.","meaning":"Our Lord, we have believed, so forgive our sins and protect us from the punishment of the Fire.","reference":"Qur’an 3:16","url":"https://quran.com/3/16","when":"When asking for forgiveness and protection."},
 {"id":"steadfast-patience","topics":["worry"],"arabic":"رَبَّنَا أَفْرِغْ عَلَيْنَا صَبْرًا وَتَوَفَّنَا مُسْلِمِينَ","transliteration":"Rabbana afrigh alayna sabran wa tawaffana muslimin.","meaning":"Our Lord, pour patience upon us and let us die in submission to You.","reference":"Qur’an 7:126","url":"https://quran.com/7/126","when":"When asking for patience and steadfast faith.","story":"Those who believed in Musa’s message made this prayer when threatened by Pharaoh.","storyUrl":"https://quran.com/7/123-126"},
 {"id":"rely","topics":["worry"],"arabic":"رَبَّنَا عَلَيْكَ تَوَكَّلْنَا فَلَا تَجْعَلْنَا فِتْنَةً لِّلْقَوْمِ الظَّالِمِينَ","transliteration":"Rabbana alayka tawakkalna fala taj'alna fitnatan lil-qawmiz-zalimin.","meaning":"Our Lord, upon You we rely; do not make us a trial for the wrongdoing people.","reference":"Qur’an 10:85","url":"https://quran.com/10/85","when":"When asking Allah for protection and placing trust in Him.","story":"Musa’s people expressed their trust in Allah and made this prayer.","storyUrl":"https://quran.com/10/84-86"},
 {"id":"nuh-forgive","topics":["forgiveness","study"],"arabic":"رَبِّ إِنِّي أَعُوذُ بِكَ أَنْ أَسْأَلَكَ مَا لَيْسَ لِي بِهِ عِلْمٌ وَإِلَّا تَغْفِرْ لِي وَتَرْحَمْنِي أَكُن مِّنَ الْخَاسِرِينَ","transliteration":"Rabbi inni a'udhu bika an as'alaka ma laysa li bihi ilm, wa illa taghfir li wa tarhamni akun minal-khasirin.","meaning":"My Lord, I seek refuge in You from asking You about what I have no knowledge of. Unless You forgive me and have mercy on me, I will be among the losers.","reference":"Qur’an 11:47","url":"https://quran.com/11/47","when":"When seeking forgiveness, mercy and humility before Allah.","story":"Nuh made this prayer after Allah addressed his request concerning his son.","storyUrl":"https://quran.com/11/45-47"},
 {"id":"mercy-believers","topics":["forgiveness","worry"],"arabic":"رَبَّنَا آمَنَّا فَاغْفِرْ لَنَا وَارْحَمْنَا وَأَنتَ خَيْرُ الرَّاحِمِينَ","transliteration":"Rabbana amanna faghfir lana warhamna wa anta khayrur-rahimin.","meaning":"Our Lord, we believe, so forgive us and have mercy on us; You are the best of those who show mercy.","reference":"Qur’an 23:109","url":"https://quran.com/23/109","when":"When seeking forgiveness and mercy."},
 {"id":"children-good","topics":["family"],"arabic":"رَبِّ هَبْ لِي مِنَ الصَّالِحِينَ","transliteration":"Rabbi hab li minas-salihin.","meaning":"My Lord, grant me a righteous child.","reference":"Qur’an 37:100","url":"https://quran.com/37/100","when":"When praying for righteous offspring.","story":"Ibrahim asked for righteous offspring; the following verse gives glad tidings of a forbearing boy.","storyUrl":"https://quran.com/37/100-101"},
 {"id":"provision","topics":["rizq","family"],"arabic":"رَبَّنَا أَنزِلْ عَلَيْنَا مَائِدَةً مِّنَ السَّمَاءِ تَكُونُ لَنَا عِيدًا لِّأَوَّلِنَا وَآخِرِنَا وَآيَةً مِّنكَ وَارْزُقْنَا وَأَنتَ خَيْرُ الرَّازِقِينَ","transliteration":"Rabbana anzil alayna ma'idatan minas-sama'i takunu lana idan li-awwalina wa akhirina wa ayatan minka warzuqna wa anta khayrur-raziqin.","meaning":"Our Lord, send down to us a table spread with food from heaven, as a celebration for the first and last of us and a sign from You. Provide for us; You are the best of providers.","reference":"Qur’an 5:114","url":"https://quran.com/5/114","when":"Reflect on the supplication for provision in its Qur’anic context.","story":"Isa son of Maryam made this prayer after the disciples asked about a heavenly table.","storyUrl":"https://quran.com/5/112-115"}
];

const meaningTranslations: Record<string, { hi: string; ur: string }> = {
  "health-ayyub": {
    "hi": "मुझे तकलीफ़ पहुँची है और तू सब रहम करने वालों से बढ़कर रहम करने वाला है।",
    "ur": "مجھے تکلیف پہنچی ہے اور تو سب رحم کرنے والوں سے بڑھ کر رحم کرنے والا ہے۔"
  },
  "health-cure": {
    "hi": "ऐ लोगों के रब, तकलीफ़ दूर कर और शिफ़ा दे। तू ही शिफ़ा देने वाला है; तेरी शिफ़ा के सिवा कोई शिफ़ा नहीं। ऐसी शिफ़ा दे जो बीमारी न छोड़े।",
    "ur": "اے لوگوں کے رب، تکلیف دور فرما اور شفا دے۔ تو ہی شفا دینے والا ہے؛ تیری شفا کے سوا کوئی شفا نہیں۔ ایسی شفا دے جو بیماری نہ چھوڑے۔"
  },
  "need": {
    "hi": "ऐ मेरे रब, जो भी भलाई तू मेरी ओर उतारे, मैं उसका मोहताज हूँ।",
    "ur": "اے میرے رب، جو بھی بھلائی تو میری طرف نازل فرمائے، میں اس کا محتاج ہوں۔"
  },
  "good": {
    "hi": "ऐ हमारे रब, हमें दुनिया में भलाई दे और आख़िरत में भी भलाई दे और आग के अज़ाब से बचा।",
    "ur": "اے ہمارے رب، ہمیں دنیا میں بھلائی دے اور آخرت میں بھی بھلائی دے اور آگ کے عذاب سے بچا۔"
  },
  "forgive": {
    "hi": "ऐ हमारे रब, हमने अपनी जानों पर ज़ुल्म किया। अगर तू हमें माफ़ न करे और हम पर रहम न करे तो हम घाटा उठाने वालों में होंगे।",
    "ur": "اے ہمارے رب، ہم نے اپنی جانوں پر ظلم کیا۔ اگر تو ہمیں معاف نہ کرے اور ہم پر رحم نہ کرے تو ہم نقصان اٹھانے والوں میں ہوں گے۔"
  },
  "yunus": {
    "hi": "तेरे सिवा कोई माबूद नहीं, तू पाक है। बेशक मैं ही ग़लती करने वालों में था।",
    "ur": "تیرے سوا کوئی معبود نہیں، تو پاک ہے۔ بے شک میں ہی خطا کرنے والوں میں تھا۔"
  },
  "knowledge": {
    "hi": "ऐ मेरे रब, मेरे इल्म में इज़ाफ़ा फ़रमा।",
    "ur": "اے میرے رب، میرے علم میں اضافہ فرما۔"
  },
  "ease": {
    "hi": "ऐ मेरे रब, मेरा सीना खोल दे, मेरा काम आसान कर दे और मेरी ज़बान की गिरह खोल दे ताकि वे मेरी बात समझें।",
    "ur": "اے میرے رب، میرا سینہ کھول دے، میرا کام آسان کر دے اور میری زبان کی گرہ کھول دے تاکہ وہ میری بات سمجھیں۔"
  },
  "parents": {
    "hi": "ऐ मेरे रब, उन दोनों पर रहम फ़रमा जैसे उन्होंने बचपन में मुझे पाला।",
    "ur": "اے میرے رب، ان دونوں پر رحم فرما جیسے انہوں نے بچپن میں مجھے پالا۔"
  },
  "steadfast": {
    "hi": "ऐ हमारे रब, हिदायत देने के बाद हमारे दिल टेढ़े न कर और हमें अपने पास से रहमत दे। बेशक तू बहुत देने वाला है।",
    "ur": "اے ہمارے رب، ہدایت دینے کے بعد ہمارے دل ٹیڑھے نہ کر اور ہمیں اپنے پاس سے رحمت عطا فرما۔ بے شک تو بہت عطا کرنے والا ہے۔"
  },
  "patience": {
    "hi": "ऐ हमारे रब, हम पर सब्र उंडेल दे, हमारे क़दम जमा दे और हमें इनकार करने वाली क़ौम पर मदद दे।",
    "ur": "اے ہمارے رب، ہم پر صبر انڈیل دے، ہمارے قدم جما دے اور ہمیں انکار کرنے والی قوم پر مدد عطا فرما۔"
  },
  "zakariya": {
    "hi": "ऐ मेरे रब, मुझे अकेला न छोड़, और तू सबसे बेहतर वारिस है।",
    "ur": "اے میرے رب، مجھے اکیلا نہ چھوڑ، اور تو سب سے بہتر وارث ہے۔"
  },
  "prayer": {
    "hi": "ऐ मेरे रब, मुझे नमाज़ क़ायम करने वाला बना और मेरी औलाद में से भी। ऐ हमारे रब, मेरी दुआ क़बूल फ़रमा।",
    "ur": "اے میرے رب، مجھے نماز قائم کرنے والا بنا اور میری اولاد میں سے بھی۔ اے ہمارے رب، میری دعا قبول فرما۔"
  },
  "mercy": {
    "hi": "ऐ मेरे रब, माफ़ फ़रमा और रहम फ़रमा, तू सबसे बेहतर रहम करने वाला है।",
    "ur": "اے میرے رب، معاف فرما اور رحم فرما، تو سب سے بہتر رحم کرنے والا ہے۔"
  },
  "gratitude": {
    "hi": "ऐ मेरे रब, मुझे तौफ़ीक़ दे कि मैं अपनी और अपने माता-पिता पर तेरी नेमत का शुक्र करूँ और ऐसा नेक काम करूँ जिससे तू राज़ी हो।",
    "ur": "اے میرے رب، مجھے توفیق دے کہ میں اپنی اور اپنے والدین پر تیری نعمت کا شکر ادا کروں اور ایسا نیک عمل کروں جس سے تو راضی ہو۔"
  },
  "debt": {
    "hi": "ऐ अल्लाह, मैं चिंता और ग़म, बेबसी और सुस्ती, कायरता और कंजूसी, क़र्ज़ के बोझ और लोगों के दबाव से तेरी पनाह माँगता हूँ।",
    "ur": "اے اللہ، میں فکر اور غم، بے بسی اور سستی، بزدلی اور بخل، قرض کے بوجھ اور لوگوں کے غلبے سے تیری پناہ مانگتا ہوں۔"
  },
  "forgiveness-night": {
    "hi": "ऐ अल्लाह, तू माफ़ करने वाला, करम करने वाला है और माफ़ी पसंद करता है, तो मुझे माफ़ फ़रमा।",
    "ur": "اے اللہ، تو معاف فرمانے والا، کرم کرنے والا ہے اور معافی پسند کرتا ہے، پس مجھے معاف فرما۔"
  },
  "family": {
    "hi": "ऐ हमारे रब, हमें अपनी पत्नियों और औलाद से आँखों की ठंडक दे और हमें परहेज़गारों के लिए आदर्श बना।",
    "ur": "اے ہمارے رب، ہمیں اپنی بیویوں اور اولاد سے آنکھوں کی ٹھنڈک عطا فرما اور ہمیں پرہیزگاروں کے لیے نمونہ بنا۔"
  },
  "parents-believers": {
    "hi": "ऐ हमारे रब, मुझे, मेरे माता-पिता और ईमान वालों को हिसाब के दिन माफ़ फ़रमा।",
    "ur": "اے ہمارے رب، مجھے، میرے والدین اور ایمان والوں کو حساب کے دن معاف فرما۔"
  },
  "mercy-guidance": {
    "hi": "ऐ हमारे रब, हमें अपने पास से रहमत दे और हमारे मामले में सही राह का बंदोबस्त फ़रमा।",
    "ur": "اے ہمارے رب، ہمیں اپنے پاس سے رحمت عطا فرما اور ہمارے معاملے میں درست راہ کا انتظام فرما۔"
  },
  "wisdom": {
    "hi": "ऐ मेरे रब, मुझे हिकमत दे और मुझे नेक लोगों में शामिल फ़रमा।",
    "ur": "اے میرے رب، مجھے حکمت عطا فرما اور مجھے نیک لوگوں میں شامل فرما۔"
  },
  "forgiveness-adam": {
    "hi": "ऐ मेरे रब, मैंने अपनी जान पर ज़ुल्म किया, तो मुझे माफ़ फ़रमा।",
    "ur": "اے میرے رب، میں نے اپنی جان پر ظلم کیا، پس مجھے معاف فرما۔"
  },
  "guidance-steadfast": {
    "hi": "ऐ हमारे रब, हमने तुझ पर भरोसा किया, तेरी ओर रुजू किया और तेरी ही ओर लौटना है।",
    "ur": "اے ہمارے رب، ہم نے تجھ پر بھروسا کیا، تیری طرف رجوع کیا اور تیری ہی طرف لوٹنا ہے۔"
  },
  "welcome": {
    "hi": "ऐ मेरे रब, मुझे बरकत वाली जगह उतार और तू सबसे बेहतर जगह देने वाला है।",
    "ur": "اے میرے رب، مجھے برکت والی جگہ اتار اور تو سب سے بہتر جگہ دینے والا ہے۔"
  },
"accept": {"hi":"ऐ हमारे रब, हमसे क़बूल फ़रमा; बेशक तू सब सुनने वाला, सब जानने वाला है।","ur":"اے ہمارے رب، ہم سے قبول فرما؛ بے شک تو سب سننے والا، سب جاننے والا ہے۔"},
"repentance": {"hi":"ऐ हमारे रब, हमारी तौबा क़बूल फ़रमा; बेशक तू तौबा क़बूल करने वाला, निहायत रहम वाला है।","ur":"اے ہمارے رب، ہماری توبہ قبول فرما؛ بے شک تو توبہ قبول فرمانے والا، نہایت رحم والا ہے۔"},
"strength-forgive": {"hi":"ऐ हमारे रब, हमारे गुनाह और हमारे कामों की ज़्यादतियाँ माफ़ फ़रमा और हमारे क़दम जमा दे।","ur":"اے ہمارے رب، ہمارے گناہ اور ہمارے کاموں کی زیادتیاں معاف فرما اور ہمارے قدم جما دے۔"},
"believe-forgive": {"hi":"ऐ हमारे रब, हम ईमान लाए, तो हमारे गुनाह माफ़ फ़रमा और हमें आग के अज़ाब से बचा।","ur":"اے ہمارے رب، ہم ایمان لائے، پس ہمارے گناہ معاف فرما اور ہمیں آگ کے عذاب سے بچا۔"},
"steadfast-patience": {"hi":"ऐ हमारे रब, हम पर सब्र उंडेल दे और हमें फ़रमाँबरदार रहते हुए मौत दे।","ur":"اے ہمارے رب، ہم پر صبر انڈیل دے اور ہمیں فرمانبردار رہتے ہوئے موت دے۔"},
"rely": {"hi":"ऐ हमारे रब, हमने तुझ पर भरोसा किया; हमें ज़ालिम लोगों के लिए आज़माइश न बना।","ur":"اے ہمارے رب، ہم نے تجھ پر بھروسا کیا؛ ہمیں ظالم لوگوں کے لیے آزمائش نہ بنا۔"},
"nuh-forgive": {"hi":"ऐ मेरे रब, मैं तेरी पनाह माँगता हूँ कि तुझसे वह माँगूँ जिसका मुझे इल्म नहीं। अगर तू मुझे माफ़ न करे और मुझ पर रहम न करे तो मैं घाटे वालों में हो जाऊँगा।","ur":"اے میرے رب، میں تیری پناہ مانگتا ہوں کہ تجھ سے وہ مانگوں جس کا مجھے علم نہیں۔ اگر تو مجھے معاف نہ کرے اور مجھ پر رحم نہ کرے تو میں نقصان اٹھانے والوں میں ہو جاؤں گا۔"},
"mercy-believers": {"hi":"ऐ हमारे रब, हम ईमान लाए, तो हमें माफ़ फ़रमा और हम पर रहम फ़रमा; तू सबसे बेहतर रहम करने वाला है।","ur":"اے ہمارے رب، ہم ایمان لائے، پس ہمیں معاف فرما اور ہم پر رحم فرما؛ تو سب سے بہتر رحم کرنے والا ہے۔"},
"children-good": {"hi":"ऐ मेरे रब, मुझे नेक औलाद अता फ़रमा।","ur":"اے میرے رب، مجھے نیک اولاد عطا فرما۔"},
"provision": {"hi":"ऐ हमारे रब, हम पर आसमान से खाने का दस्तरख़्वान उतार जो हमारे अगलों और पिछलों के लिए ख़ुशी का दिन और तेरी ओर से निशानी हो। हमें रोज़ी दे; तू सबसे बेहतर रोज़ी देने वाला है।","ur":"اے ہمارے رب، ہم پر آسمان سے کھانے کا دسترخوان نازل فرما جو ہمارے اگلوں اور پچھلوں کے لیے خوشی کا دن اور تیری طرف سے نشانی ہو۔ ہمیں رزق دے؛ تو سب سے بہتر رزق دینے والا ہے۔"}
};

export default function DailyDuasPage() {
  const { t } = useUILanguage();
  const [topic, setTopic] = useState("all");
  const [query, setQuery] = useState("");
  const [notice, setNotice] = useState("");
  const items = duas.filter(dua => (topic === "all" || dua.topics.includes(topic)) && [dua.arabic, dua.transliteration, dua.meaning, meaningTranslations[dua.id]?.hi, meaningTranslations[dua.id]?.ur, dua.reference, dua.note, dua.when, dua.story, ...dua.topics].join(" ").toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()));
  return <main className="min-h-screen bg-ink"><Navbar />
    <div className="mx-auto max-w-4xl px-4 pb-24 pt-36 sm:px-6">
      <Link href="/dua" className="text-sm font-semibold text-gold underline">{t("← Duas and adhkar", "← दुआएँ और अज़कार", "← دعائیں اور اذکار")}</Link>
      <h1 className="mt-5 text-4xl font-display font-bold text-parchment sm:text-5xl">{t("Duas for life", "ज़िंदगी की दुआएँ", "زندگی کی دعائیں")}</h1>
      <p className="mt-4 leading-relaxed text-parchment">{t("Explore supplications from the Qur’an and Sunnah by situation. A dua may appear in more than one topic, but is listed only once in All.", "क़ुरआन और सुन्नत की दुआएँ विषय के अनुसार देखें।", "قرآن و سنت کی دعائیں موضوع کے مطابق دیکھیں۔")}</p>
      <p className="mt-2 text-sm text-parchment/80">{t("Suggested situations are guidance, not a guaranteed outcome or a prescribed time. You can also ask Allah in your own words. For illness, seek medical care alongside dua.", "ये विषय मार्गदर्शन हैं; आप अपने शब्दों में भी दुआ कर सकते हैं। बीमारी में इलाज भी लें।", "یہ موضوعات رہنمائی ہیں؛ آپ اپنے الفاظ میں بھی دعا کر سکتے ہیں۔ بیماری میں علاج بھی کروائیں۔")}</p>
      <label htmlFor="dua-search" className="mt-8 block font-bold text-parchment">{t("Search duas", "दुआ खोजें", "دعا تلاش کریں")}</label>
      <input id="dua-search" type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Search by word, topic or reference" className="mt-2 w-full rounded-xl border-2 border-[#8caf9b] bg-white px-4 py-3 text-[#123d2a]" />
      <h2 className="mt-7 text-xl font-bold text-parchment">{t("Choose a topic", "विषय चुनें", "موضوع منتخب کریں")}</h2>
      <div className="mt-3 flex flex-wrap gap-2" aria-label="Dua topics">
        {[{id:"all",en:"All",hi:"सभी",ur:"سب"},...topics].map(item => <button key={item.id} type="button" aria-pressed={topic === item.id} onClick={() => setTopic(item.id)} className={`min-h-12 rounded-xl border-2 px-4 py-2 text-sm font-bold focus-visible:outline focus-visible:outline-4 focus-visible:outline-[#b47800] ${topic === item.id ? "border-[#075c3a] bg-[#075c3a] text-white" : "border-[#8caf9b] bg-white text-[#123d2a]"}`}>{t(item.en,item.hi,item.ur)}</button>)}
      </div>
      <p className="mt-5 text-sm text-parchment" aria-live="polite">{items.length} {t("duas found", "दुआएँ मिलीं", "دعائیں ملیں")}</p>
      <div className="space-y-5">{items.map(dua => <article key={dua.id} className="mt-6 rounded-3xl border border-[#bfd9cb] bg-white p-5 text-[#173a2b] shadow-sm sm:p-8">
        <p lang="ar" dir="rtl" className="text-right font-arabic text-3xl leading-[2.2] sm:text-4xl">{dua.arabic}</p>
        <h3 className="mt-6 text-sm font-bold">{t("Pronunciation", "उच्चारण", "تلفظ")}</h3><p className="mt-1 leading-relaxed">{dua.transliteration}</p>
        <h3 className="mt-5 text-sm font-bold">{t("Meaning", "अर्थ", "معنی")}</h3><p className="mt-1 leading-relaxed" dir="auto">{t(dua.meaning, meaningTranslations[dua.id]?.hi || dua.meaning, meaningTranslations[dua.id]?.ur || dua.meaning)}</p><details className="mt-3 text-sm"><summary className="cursor-pointer font-semibold">{t("Show all three languages", "तीनों भाषाओं में अर्थ देखें", "تینوں زبانوں میں معنی دیکھیں")}</summary><div className="mt-2 space-y-2"><p><strong>English: </strong>{dua.meaning}</p><p lang="hi"><strong>हिन्दी: </strong>{meaningTranslations[dua.id]?.hi}</p><p lang="ur" dir="rtl"><strong>اردو: </strong>{meaningTranslations[dua.id]?.ur}</p></div></details>
        {(dua.when || dua.note) && <p className="mt-4 text-sm leading-relaxed"><strong>When / why: </strong>{dua.when || dua.note}</p>}
        {dua.story && <div className="mt-4 rounded-xl bg-[#edf6f0] p-4 text-sm leading-relaxed"><strong>From the source: </strong>{dua.story} <a className="font-bold underline" href={dua.storyUrl} target="_blank" rel="noopener noreferrer">Read the account ↗</a></div>}
        <a href={dua.url} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex min-h-11 items-center font-bold text-[#075c3a] underline">{dua.reference} ↗</a>
        <div className="border-t border-[#d2e3d9] pt-4"><button type="button" onClick={async () => { try { await navigator.clipboard.writeText(`${dua.arabic}\n${dua.transliteration}\n${t(dua.meaning, meaningTranslations[dua.id]?.hi || dua.meaning, meaningTranslations[dua.id]?.ur || dua.meaning)}\n${dua.reference} ${dua.url}`); setNotice(`Copied: ${dua.reference}`); } catch { setNotice("Copy unavailable; select the text instead."); } }} className="min-h-12 rounded-xl border-2 border-[#075c3a] px-5 font-bold text-[#075c3a]">{t("Copy dua", "दुआ कॉपी करें", "دعا کاپی کریں")}</button></div>
      </article>)}</div>
      {items.length === 0 && <p className="mt-6 text-parchment">No duas found. Try another search or topic.</p>}
      <p aria-live="polite" className="mt-4 text-parchment">{notice}</p>
    </div><Footer /></main>;
}
