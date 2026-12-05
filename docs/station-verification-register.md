# Bangladesh Rail Tracker — Station Verification Register

Audit date: 2026-12-05
Dataset: `data/verified-routes.json`

## Current audit result

- Station catalogue records: 254
- Records currently marked verified in source: 37
- Records awaiting independent verification: 217
- Records with latitude/longitude stored in this catalogue: 0
- Route records: 32 (30 full, 2 partial)

Important: `verified` is inherited source/provenance status, not proof that the station is currently operational or that its map coordinate has been field-checked. Do not flip it to true merely because a matching name exists in OpenStreetMap.

## Verification policy

Each station should be checked independently for:
1. Canonical English and Bangla name, aliases and spelling.
2. OSM feature identity and geometry (node/way/relation), coordinate precision and duplicate matches.
3. Official Bangladesh Railway / Ministry source or dated timetable evidence for station identity.
4. Operational status: operational, closed, suspended, halt, junction, yard or unknown. Never infer active status from an OSM point alone.
5. Train service association: only list trains/stops supported by a dated source.
6. Provenance URL, source date, verification date, reviewer and confidence.

## Pending station records

| ID | English | Bangla | Existing source | Last source check |
|---|---|---|---|---|
| abdulpur | Abdulpur | আব্দুলপুর | Gojatra station timetable pages | 2026-10-23 |
| aditmari | Aditmari | আদিতমারী | Gojatra station timetable pages | 2026-10-23 |
| ahsanganj | Ahsanganj | আহসানগঞ্জ | Gojatra station timetable pages | 2026-10-23 |
| akhaura | Akhaura | আখাউড়া | Gojatra station timetable pages | 2026-10-23 |
| akkelpur | Akkelpur | আক্কেলপুর | Gojatra station timetable pages | 2026-10-23 |
| alamdanga | Alamdanga | আলমডাঙ্গা | Gojatra station timetable pages | 2026-10-23 |
| amirabad | Amirabad | আমিরাবাদ | Gojatra station timetable pages | 2026-10-23 |
| arani | Arani | আড়ানী | Gojatra station timetable pages | 2026-10-23 |
| ashuganj | Ashuganj | আশুগঞ্জ | Gojatra station timetable pages | 2026-10-23 |
| atharobari | Atharobari | আঠারোবাড়ী | Gojatra station timetable pages | 2026-10-23 |
| azampur | Azampur | আজমপুর | Gojatra station timetable pages | 2026-10-23 |
| azimnagar | Azimnagar | আজিমনগর | Gojatra station timetable pages | 2026-10-23 |
| b-sirajul-islam | B Sirajul Islam | বি সিরাজুল ইসলাম | Gojatra public train-place index | 2026-10-23 |
| badargonj | Badargonj | বদরগঞ্জ | Gojatra station timetable pages | 2026-10-23 |
| badherhat | Badherhat | বাঁধেরহাট | Gojatra station timetable pages | 2026-10-23 |
| badiakhali | Badiakhali | বাদিয়াখালী | Gojatra station timetable pages | 2026-10-23 |
| badiakhali-road | Badiakhali Road | বাদিয়াখালীরোড | Gojatra station timetable pages | 2026-10-23 |
| bajitpur | Bajitpur | বাজিতপুর | Gojatra station timetable pages | 2026-10-23 |
| bamondanga | Bamondanga | বামনডাঙ্গা | Gojatra station timetable pages | 2026-10-23 |
| bangabandhu-hightech-city | Bangabandhu Hightech City | বঙ্গবন্ধু হাইটেক সিটি | Gojatra station timetable pages | 2026-10-23 |
| barakhata | Barakhata | বড়খাতা | Gojatra station timetable pages | 2026-10-23 |
| baramchal | Baramchal | বরমচাল | Gojatra station timetable pages | 2026-10-23 |
| barhatta | Barhatta | বারহাট্টা | Gojatra station timetable pages | 2026-10-23 |
| barkatha | Barkatha | বারকাঁথা | Gojatra station timetable pages | 2026-10-23 |
| baura | Baura | বাউরা | Gojatra station timetable pages | 2026-10-23 |
| bazra | Bazra | বজরা | Gojatra station timetable pages | 2026-10-23 |
| bb-east | B.B. East | বঙ্গবন্ধু সেতু পূর্ব | Gojatra public train-place index | 2026-10-23 |
| bbwest | B.B.West | বি বি ওয়েস্ট | Gojatra public train-place index | 2026-10-23 |
| bhairab | Bhairab | ভৈরব | Gojatra station timetable pages | 2026-10-23 |
| bhairab-bazar | Bhairab Bazar | ভৈরব বাজার | Gojatra station timetable pages | 2026-10-23 |
| bhanga | Bhanga | ভাঙ্গা | Gojatra station timetable pages | 2026-10-23 |
| bhanugach | Bhanugach | ভানুগাছ | Gojatra station timetable pages | 2026-10-23 |
| bhatiari | Bhatiari | ভাটিয়ারী | Gojatra station timetable pages | 2026-10-23 |
| bheramara | Bheramara | ভেড়ামারা | Gojatra station timetable pages | 2026-10-23 |
| bhomradah | Bhomradah | ভোমরাদহ | Gojatra station timetable pages | 2026-10-23 |
| bidyaganj | Bidyaganj | বিদ্যাগঞ্জ | Gojatra station timetable pages | 2026-10-23 |
| bir-muktijodda-sirajul-islam | Bir Muktijodda Sirajul Islam | বীর মুক্তিযোদ্ধা সিরাজুল ইসলাম | Gojatra station timetable pages | 2026-10-23 |
| birampur | Birampur | বিরামপুর | Gojatra station timetable pages | 2026-10-23 |
| boalmari | Boalmari | বোয়ালমারী | Gojatra station timetable pages | 2026-10-23 |
| bogra | Bogra | বগুড়া | Gojatra station timetable pages | 2026-10-23 |
| bohorpur | Bohorpur | বহরপুর | Gojatra station timetable pages | 2026-10-23 |
| bonarpara | Bonarpara | বোনারপাড়া | Gojatra station timetable pages | 2026-10-23 |
| brahmanbaria | Brahmanbaria | ব্রাহ্মণবাড়িয়া | Gojatra station timetable pages | 2026-10-23 |
| chakaria | Chakaria | চকরিয়া | Gojatra station timetable pages | 2026-10-23 |
| chandpur-court | Chandpur Court | চাঁদপুর কোর্ট | Gojatra station timetable pages | 2026-10-23 |
| chandradighalia | Chandradighalia | চন্দ্রদিঘলিয়া | Gojatra station timetable pages | 2026-10-23 |
| chapta | Chapta | চাপতা | Gojatra station timetable pages | 2026-10-23 |
| chirirbandar | Chirirbandar | চিরিরবন্দর | Gojatra station timetable pages | 2026-10-23 |
| chitose-road | Chitose Road | চিতোষীরোড | Gojatra station timetable pages | 2026-10-23 |
| chowmuhani | Chowmuhani | চৌমুহনী | Gojatra station timetable pages | 2026-10-23 |
| chuyadanga | Chuyadanga | চুয়াডাঙ্গা | Gojatra station timetable pages | 2026-10-23 |
| comilla | Comilla | কুমিল্লা | Gojatra station timetable pages | 2026-10-23 |
| cumilla | Cumilla | কুমিল্লা | Railo route stop identifier; English fallback label, not independently verified | not recorded |
| darshana | Darshana | দর্শনা | Gojatra station timetable pages | 2026-10-23 |
| dashuria | Dashuria | দাশুরিয়া | Gojatra station timetable pages | 2026-10-23 |
| daulatpur | Daulatpur | দৌলতপুর | Gojatra station timetable pages | 2026-10-23 |
| dewanganj | Dewanganj | দেওয়ানগঞ্জ | Gojatra station timetable pages | 2026-10-23 |
| dewangonj-bazar | Dewangonj Bazar | দেওয়ানগঞ্জ বাজার | Gojatra station timetable pages | 2026-10-23 |
| dinajpur | Dinajpur | দিনাজপুর | Gojatra station timetable pages | 2026-10-23 |
| dohazari | Dohazari | দোহাজারী | Gojatra station timetable pages | 2026-10-23 |
| domar | Domar | ডোমার | Gojatra station timetable pages | 2026-10-23 |
| dublia | Dublia | দুবলিয়া | Gojatra station timetable pages | 2026-10-23 |
| dulahazara | Dulahazara | ডুলহাজারা | Gojatra station timetable pages | 2026-10-23 |
| faridpur | Faridpur | ফরিদপুর | Gojatra station timetable pages | 2026-10-23 |
| feni | Feni | ফেনী | Gojatra station timetable pages | 2026-10-23 |
| fulbari | Fulbari | ফুলবাড়ি | Gojatra station timetable pages | 2026-10-23 |
| gachihata | Gachihata | গচিহাট | Gojatra station timetable pages | 2026-10-23 |
| gafargaon | Gafargaon | গফরগাঁও | Gojatra station timetable pages | 2026-10-23 |
| gaibandha | Gaibandha | গাইবান্ধা | Gojatra station timetable pages | 2026-10-23 |
| gojatra-goaland-ghat | Goaland Ghat | গোয়ালন্দ ঘাট | Gojatra station timetable page | 2026-10-23 |
| gomdandi | Gomdandi | গোমদন্ডী | Gojatra station timetable pages | 2026-10-23 |
| gopalganj | Gopalganj | গোপালগঞ্জ | Gojatra station timetable pages | 2026-10-23 |
| gouripur | Gouripur | গৌরীপুর | Gojatra station timetable pages | 2026-10-23 |
| gunabati | Gunabati | গুনবতী | Gojatra station timetable pages | 2026-10-23 |
| hajiganj | Hajiganj | হাজীগঞ্জ | Gojatra station timetable pages | 2026-10-23 |
| harashpur | Harashpur | হরষপুর | Gojatra station timetable pages | 2026-10-23 |
| harbang | Harbang | হারবাং | Gojatra station timetable pages | 2026-10-23 |
| hasanpur | Hasanpur | হাসানপুর | Gojatra station timetable pages | 2026-10-23 |
| hatibandha | Hatibandha | হাতিবান্ধা | Gojatra station timetable pages | 2026-10-23 |
| hemnagar | Hemnagar | হেমনগর | Gojatra station timetable pages | 2026-10-23 |
| hightech-city | Hightech City | হাইটেকসিটি | Gojatra station timetable pages | 2026-10-23 |
| hili | Hili | হিলি | Gojatra station timetable pages | 2026-10-23 |
| ibrahimabad | Ibrahimabad | ইব্রাহিমাবাদ | Gojatra station timetable pages | 2026-10-23 |
| ishwardi-bypass | Ishwardi Bypass | ঈশ্বরদী বাইপাস | Gojatra station timetable pages | 2026-10-23 |
| islamabad | Islamabad | ইসলামাবাদ | Gojatra station timetable pages | 2026-10-23 |
| islampur | Islampur | ইসলামপুর | Gojatra station timetable pages | 2026-10-23 |
| jafarshahi | Jafarshahi | জাফরশাহী | Gojatra station timetable pages | 2026-10-23 |
| jagannathganj-bazar | Jagannathganj Bazar | জগন্নাথঃ বাঃ | Gojatra station timetable pages | 2026-10-23 |
| jamalganj | Jamalganj | জামালগঞ্জ | Gojatra station timetable pages | 2026-10-23 |
| jamalpur | Jamalpur | জামালপুর | Gojatra station timetable pages | 2026-10-23 |
| jamtail | Jamtoil | জামতৈল | Railo route stop identifier; English fallback label, not independently verified | not recorded |
| jamtoil | Jamtoil | জামতৈল | Gojatra station timetable pages | 2026-10-23 |
| jan-ali-hat | Jan Ali Hat | জানালীহাট | Gojatra station timetable pages | 2026-10-23 |
| jessore | Jessore | যশোর | Gojatra station timetable pages | 2026-10-23 |
| jharia-jhanjail | Jharia Jhanjail | ঝারিয়াঝাঞ্জাইল | Gojatra public train-place index | 2026-10-23 |
| jhikargacha | Jhikargacha | ঝিকরগাছা | Gojatra station timetable pages | 2026-10-23 |
| joypurhat | Joypurhat | জয়পুরহাট | Gojatra station timetable pages | 2026-10-23 |
| kakina | Kakina | কাকিনা | Gojatra station timetable pages | 2026-10-23 |
| kalukhali | Kalukhali | কালুখালী | Gojatra station timetable pages | 2026-10-23 |
| kasba | Kasba | কসবা | Gojatra station timetable pages | 2026-10-23 |
| kashiani | Kashiani | কাশিয়ানী | Gojatra station timetable pages | 2026-10-23 |
| kashinathpur | Kashinathpur | কাশিনাথপুর | Gojatra station timetable pages | 2026-10-23 |
| kaunia | Kaunia | কাউনিয়া | Gojatra station timetable pages | 2026-10-23 |
| kawraid | Kawraid | কাওরাইদ | Gojatra station timetable pages | 2026-10-23 |
| kendua-bazar | Kendua Bazar | কেন্দুয়া বাঃ | Gojatra station timetable pages | 2026-10-23 |
| khatra | Khatra | খাটরা | Gojatra station timetable pages | 2026-10-23 |
| khoksa | Khoksa | খোকসা | Gojatra station timetable pages | 2026-10-23 |
| khoksha | Khoksha | খোকশা | Gojatra station timetable pages | 2026-10-23 |
| kholahati | Kholahati | খোলাহাটি | Gojatra station timetable pages | 2026-10-23 |
| kishoreganj | Kishoreganj | কিশোরগঞ্জ | Gojatra station timetable pages | 2026-10-23 |
| kismat | Kismat | কিসমত | Gojatra station timetable pages | 2026-10-23 |
| kotchandapur | Kotchandpur | কোটচাঁদপুর | Gojatra station timetable pages | 2026-10-23 |
| kulaura | Kulaura | কুলাউড়া | Gojatra station timetable pages | 2026-10-23 |
| kuliarchar | Kuliarchar | কুলিয়ারচর | Gojatra station timetable pages | 2026-10-23 |
| kumarkhali | Kumarkhali | কুমারখালী | Gojatra station timetable pages | 2026-10-23 |
| kumira | Kumira | কুমিরা | Gojatra station timetable pages | 2026-10-23 |
| kushtia | Kushtia | কুষ্টিয়া | Gojatra station timetable pages | 2026-10-23 |
| kushtia-court | Kushtia Court | কুষ্টিয়া কোর্ট | Gojatra station timetable pages | 2026-10-23 |
| laksam | Laksam | লাকসাম | Gojatra station timetable pages | 2026-10-23 |
| lohagara | Lohagara | লোহাগড়া | Gojatra station timetable pages | 2026-10-23 |
| madhnogor | Madhnogor | মাধনগর | Gojatra station timetable pages | 2026-10-23 |
| mahimaganj | Mahimaganj | মহিমাগঞ্জ | Gojatra station timetable pages | 2026-10-23 |
| maijdee-court | Maijdee Court | মাইজদী কোর্ট | Gojatra station timetable pages | 2026-10-23 |
| maijgaon | Maijgaon | মাইজগাঁও | Gojatra station timetable pages | 2026-10-23 |
| majhgram | Majhgram | মাঝগ্রাম | Gojatra station timetable pages | 2026-10-23 |
| manik-khali | Manik Khali | মানিকখালী | Gojatra station timetable pages | 2026-10-23 |
| mantala | Mantala | মনটোলা | Gojatra station timetable pages | 2026-10-23 |
| mawa | Mawa | মাওয়া | Gojatra station timetable pages | 2026-10-23 |
| meher | Meher | মেহের | Gojatra station timetable pages | 2026-10-23 |
| melandah-bazar | Melandah Bazar | মেলান্দহ বাঃ | Gojatra station timetable pages | 2026-10-23 |
| melandaha | Melandaha | মেলান্দহ | Gojatra public train-place index | 2026-10-23 |
| melanondo-bajar | Melanondo Bajar | মেলান্দহ বাজার | Gojatra station timetable pages | 2026-10-23 |
| methikanda | Methikanda | মেথিকান্দা | Gojatra station timetable pages | 2026-10-23 |
| mirpur | Mirpur | মিরপুর | Gojatra station timetable pages | 2026-10-23 |
| mirzapur | Mirzapur | মির্জাপুর | Gojatra station timetable pages | 2026-10-23 |
| mobarakganj | Mobarakganj | মোবারকগঞ্জ | Gojatra station timetable pages | 2026-10-23 |
| modhukhali | Modhukhali | মধুখালী | Gojatra station timetable pages | 2026-10-23 |
| modhuroad | Modhuroad | মধুরোড | Gojatra station timetable pages | 2026-10-23 |
| mohangonj | Mohangonj | মোহনগঞ্জ | Gojatra station timetable pages | 2026-10-23 |
| mokandpur | Mokandpur | মুকুন্দপুর | Gojatra station timetable pages | 2026-10-23 |
| montola | Montola | মনতলা | Gojatra public train-place index | 2026-10-23 |
| mukundapur | Mukundapur | মুকুন্দপুর | Railo route stop identifier; English fallback label, not independently verified | not recorded |
| muladuli | Muladuli | মুলাডুলি | Gojatra station timetable pages | 2026-10-23 |
| mymensingh | Mymensingh | ময়মনসিংহ | Gojatra station timetable pages | 2026-10-23 |
| naliagram | Naliagram | নলিয়াগ্রাম | Gojatra station timetable pages | 2026-10-23 |
| nandina | Nandina | নন্দিনা | Gojatra station timetable pages | 2026-10-23 |
| nangalkot | Nangalkot | নাঙ্গলকোট | Gojatra station timetable pages | 2026-10-23 |
| nangolkot | Nangolkot | নাঙ্গলকোট | Railo route stop identifier; English fallback label, not independently verified | not recorded |
| narail | Narail | নড়াইল | Gojatra station timetable pages | 2026-10-23 |
| narsingdi | Narsingdi | নরসিংদী | Gojatra station timetable pages | 2026-10-23 |
| natherpetua | Natherpetua | নাথেরপেটুয়া | Gojatra station timetable pages | 2026-10-23 |
| natore | Natore | নাটোর | Gojatra station timetable pages | 2026-10-23 |
| nayaniburuj | Nayaniburuj | নয়নীবুরুজ | Gojatra station timetable pages | 2026-10-23 |
| nayapara | Nayapara | নয়াপাড়া | Gojatra public train-place index | 2026-10-23 |
| netrokona | Netrokona | নেত্রকোনা | Gojatra public train-place index | 2026-10-23 |
| netrokona-court | Netrokona Court | নেত্রকোনা কোর্ট | Gojatra station timetable pages | 2026-10-23 |
| nilphamari | Nilphamari | নীলফামারী | Gojatra station timetable pages | 2026-10-23 |
| nowapara | Nowapara | নওয়াপাড়া | Gojatra station timetable pages | 2026-10-23 |
| nurundi | Nurundi | নুরুন্দি | Gojatra station timetable pages | 2026-10-23 |
| pachuria | Pachuria | পাচুরিয়া | Gojatra station timetable pages | 2026-10-23 |
| padma | Padma | পদ্মা | Gojatra station timetable pages | 2026-10-23 |
| paksey | Paksey | পাকশি | Railo route stop identifier; English fallback label, not independently verified | not recorded |
| pakshi | Pakshi | পাকশী | Gojatra station timetable pages | 2026-10-23 |
| panchbibi | Panchbibi | পাঁচবিবি | Gojatra station timetable pages | 2026-10-23 |
| pangsha | Pangsha | পাংশা | Gojatra station timetable pages | 2026-10-23 |
| patgram | Patgram | পাটগ্রাম | Gojatra station timetable pages | 2026-10-23 |
| patiya | Patiya | পটিয়া | Gojatra station timetable pages | 2026-10-23 |
| pirgacha | Pirgacha | পীরগাছা | Gojatra station timetable pages | 2026-10-23 |
| pirganj | Pirganj | পীরগঞ্জ | Gojatra station timetable pages | 2026-10-23 |
| piyarpur | Piyarpur | পিয়ারপুর | Gojatra station timetable pages | 2026-10-23 |
| poradah | Poradah | পোড়াদহ | Gojatra station timetable pages | 2026-10-23 |
| pukuria | Pukuria | পুকুরিয়া | Gojatra station timetable pages | 2026-10-23 |
| quasba | Quasba | কসবা | Railo route stop identifier; English fallback label, not independently verified | not recorded |
| raghabpur | Raghabpur | রাঘবপুর | Gojatra station timetable pages | 2026-10-23 |
| rajbari | Rajbari | রাজবাড়ি | Gojatra station timetable pages | 2026-10-23 |
| ramu | Ramu | রামু | Gojatra station timetable pages | 2026-10-23 |
| ruhia | Ruhia | রুহিয়া | Gojatra station timetable pages | 2026-10-23 |
| safdarpur | Safdarpur | সাফদারপুর | Gojatra station timetable pages | 2026-10-23 |
| saidabad | Saidabad | সয়দাবাদ | Gojatra station timetable pages | 2026-10-23 |
| saidpur | Saidpur | সৈয়দপুর | Gojatra public train-place index | 2026-10-23 |
| saidpur-railway | Saidpur Railway | সৈয়দপুর | Gojatra station timetable pages | 2026-10-23 |
| saiestaganj | Saiestaganj | শায়েস্তাগঞ্জ | Gojatra station timetable pages | 2026-10-23 |
| sararchar | Sararchar | সরারচর | Gojatra station timetable pages | 2026-10-23 |
| sardah-road | Sardah Road | সরদহরোড | Gojatra station timetable pages | 2026-10-23 |
| sarishabari | Sarishabari | সরিষাবাড়ী | Gojatra station timetable pages | 2026-10-23 |
| sathia-rajapur | Sathia Rajapur | সাথিঁয়া রাজাপুর | Gojatra station timetable pages | 2026-10-23 |
| satkania | Satkania | সাতকানিয়া | Gojatra station timetable pages | 2026-10-23 |
| setabganj | Setabganj | সেতাবগঞ্জ | Gojatra station timetable pages | 2026-10-23 |
| sh-m-monsur-ali | Shaheed M Monsur Ali | এসএইচ এম মনসুর আলী | Railo route stop identifier; English fallback label, not independently verified | not recorded |
| shahaji-bazar | Shahaji Bazar | শাহজী বাজার | Railo route stop identifier; English fallback label, not independently verified | not recorded |
| shahjibazar | Shahjibazar | শাহজীবাজার | Gojatra station timetable pages | 2026-10-23 |
| shaistaganj | Shaistaganj | শায়েস্তাগঞ্জ | Railo route stop identifier; English fallback label, not independently verified | not recorded |
| shamshernagar | Shamshernagar | শমশেরনগর | Railo route stop identifier; English fallback label, not independently verified | not recorded |
| shashidal | Shashidal | শশীদল | Gojatra station timetable pages | 2026-10-23 |
| shibchar | Shibchar | শিবচর | Gojatra station timetable pages | 2026-10-23 |
| shibganj | Shibganj | শিবগঞ্জ | Gojatra station timetable pages | 2026-10-23 |
| sholoshohor | Sholoshohor | ষোলশহর | Gojatra station timetable pages | 2026-10-23 |
| shomsernogor | Shomsernogor | শমসের নগর | Gojatra station timetable pages | 2026-10-23 |
| shyamganj-junction | Shyamganj Junction | শ্যামগঞ্জ | Gojatra station timetable pages | 2026-10-23 |
| shyamgonj | Shyamgonj | শ্যামগঞ্জ | Gojatra public train-place index | 2026-10-23 |
| singia | Singia | সিঙ্গিয়া | Gojatra station timetable pages | 2026-10-23 |
| sirajganj | Sirajganj | সিরাজগঞ্জ | Gojatra station timetable pages | 2026-10-23 |
| sonaimuri | Sonaimuri | সোনাইমুড়ি | Gojatra station timetable pages | 2026-10-23 |
| sonatola | Sonatola | সোনাতলা | Gojatra station timetable pages | 2026-10-23 |
| sreemangal | Sreemangal | শ্রীমঙ্গল | Railo route stop identifier; English fallback label, not independently verified | not recorded |
| sreenagar | Sreenagar | শ্রীনগর | Railo route stop identifier; English fallback label, not independently verified | not recorded |
| sreepur | Sreepur | শ্রীপুর | Gojatra station timetable pages | 2026-10-23 |
| srimangal | Srimangal | শ্রীমঙ্গল | Gojatra station timetable pages | 2026-10-23 |
| talma | Talma | তালমা | Gojatra station timetable pages | 2026-10-23 |
| talora | Talora | তালোড়া | Gojatra station timetable pages | 2026-10-23 |
| tebunia | Tebunia | টেবুনিয়া | Gojatra station timetable pages | 2026-10-23 |
| teesta-junction | Teesta Junction | তিস্তা জংশন | Gojatra station timetable pages | 2026-10-23 |
| thakurakona | Thakurakona | ঠাকুরাকোণা | Gojatra station timetable pages | 2026-10-23 |
| thakurgaon | Thakurgaon | ঠাকুরগাঁও | Gojatra station timetable pages | 2026-10-23 |
| thakurgaon-road | Thakurgaon Road | ঠাকুরগাঁও রোড | Gojatra station timetable pages | 2026-10-23 |
| tongi | Tongi | টঙ্গী | Gojatra public train-place index | 2026-10-23 |
| tushbhandar | Tushbhandar | তুষভান্ডার | Gojatra station timetable pages | 2026-10-23 |

## Data sources and limits

- Bangladesh Railway / Ministry pages and dated official Information Books are preferred for official identity and operating status.
- The Bangladesh OSM railway station export (GISGeeks v1.0.0, data snapshot 2026-11-03) contains 444 station/halt features, but is community-mapped and is not a complete official active-station register. Match by name plus geometry; do not assume all 444 are current passenger stations.
- OSM-derived geometry must carry OpenStreetMap attribution and ODbL 1.0 share-alike obligations. Preserve the source licence and attribution when publishing an adapted database.
- The Bangladesh Railway Information Book 2023 reports 533 stations at the end of FY 2022-23. This is a historical national count, not a 2026 verified list.
- Existing 254 records are a partial catalogue. Do not claim complete national station coverage until the current official register is obtained and reconciled.

## Next processing stages

1. Import the OSM GeoJSON station layer with source IDs, geometry and tags.
2. Match the 254 catalogue records against OSM features using normalized bilingual aliases and spatial review; retain ambiguous matches for manual review.
3. Add unmatched OSM station/halt features as separate candidate records, not automatically as verified stations.
4. Reconcile the candidate register with the latest official Bangladesh Railway station list and dated service evidence.
5. Add coordinate QA (Bangladesh bounding box, duplicates, station-vs-halt classification, coordinate precision) and map review.
6. Publish counts by verified identity, verified operational status, coordinate verified, and route-linked. These are separate states.

## Required record fields for the next schema version

`id`, `name.en`, `name.bn`, `searchNames`, `osmType`, `osmId`, `coordinates`, `railwayFeatureType`, `operationalStatus`, `officialSourceUrl`, `officialSourceDate`, `mapSource`, `mapSourceDate`, `verifiedIdentity`, `verifiedCoordinates`, `verifiedOperationalStatus`, `lastVerified`, `reviewer`, `confidence`, `notes`.

## Attribution for the candidate geospatial layer

Bangladesh Railways (OpenStreetMap, ODbL) v1.0.0 by GISGeeks. © OpenStreetMap contributors. Contains information from OpenStreetMap, which is made available here under the Open Database License (ODbL). Source: OpenStreetMap data from Geofabrik's country extract of 2026-11-03T21:24:23Z; processed by GISGeeks (gisgeeks.com).

Dataset page: https://gisgeeks.com/datasets/bangladesh-osm-railways
Licence: https://opendatacommons.org/licenses/odbl/1-0/

Processed by GISGeeks (gisgeeks.com)