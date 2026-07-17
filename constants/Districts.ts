/**
 * Constants — Tamil Nadu Districts & Taluks
 *
 * All 38 districts with their taluks for the registration location screen.
 */

export interface DistrictData {
  name_en: string;
  name_ta: string;
  taluks: { name_en: string; name_ta: string }[];
}

export const TN_DISTRICTS: DistrictData[] = [
  { name_en: "Ariyalur", name_ta: "அரியலூர்", taluks: [
    { name_en: "Ariyalur", name_ta: "அரியலூர்" }, { name_en: "Sendurai", name_ta: "செந்துறை" }, { name_en: "Udayarpalayam", name_ta: "உடையார்பாளையம்" }, { name_en: "Andimadam", name_ta: "அன்டிமடம்" }
  ]},
  { name_en: "Chengalpattu", name_ta: "செங்கல்பட்டு", taluks: [
    { name_en: "Chengalpattu", name_ta: "செங்கல்பட்டு" }, { name_en: "Tambaram", name_ta: "தாம்பரம்" }, { name_en: "Tiruporur", name_ta: "திருப்போரூர்" }, { name_en: "Vandalur", name_ta: "வண்டலூர்" }
  ]},
  { name_en: "Chennai", name_ta: "சென்னை", taluks: [
    { name_en: "Egmore-Nungambakkam", name_ta: "எழும்பூர்-நுங்கம்பாக்கம்" }, { name_en: "Fort-Tondiarpet", name_ta: "கோட்டை-தண்டையார்பேட்டை" }, { name_en: "Mambalam-Guindy", name_ta: "மாம்பலம்-கிண்டி" }, { name_en: "Mylapore-Triplicane", name_ta: "மயிலாப்பூர்-திருவல்லிக்கேணி" }, { name_en: "Perambur-Purasawalkam", name_ta: "பெரம்பூர்-புரசைவாக்கம்" }
  ]},
  { name_en: "Coimbatore", name_ta: "கோயம்புத்தூர்", taluks: [
    { name_en: "Coimbatore North", name_ta: "கோயம்புத்தூர் வடக்கு" }, { name_en: "Coimbatore South", name_ta: "கோயம்புத்தூர் தெற்கு" }, { name_en: "Mettupalayam", name_ta: "மேட்டுப்பாளையம்" }, { name_en: "Pollachi", name_ta: "பொள்ளாச்சி" }, { name_en: "Sulur", name_ta: "சூலூர்" }, { name_en: "Valparai", name_ta: "வால்பாறை" }
  ]},
  { name_en: "Cuddalore", name_ta: "கடலூர்", taluks: [
    { name_en: "Cuddalore", name_ta: "கடலூர்" }, { name_en: "Chidambaram", name_ta: "சிதம்பரம்" }, { name_en: "Kattumannarkoil", name_ta: "காட்டுமன்னார்கோயில்" }, { name_en: "Virudhachalam", name_ta: "விருத்தாசலம்" }
  ]},
  { name_en: "Dharmapuri", name_ta: "தர்மபுரி", taluks: [
    { name_en: "Dharmapuri", name_ta: "தர்மபுரி" }, { name_en: "Harur", name_ta: "ஹரூர்" }, { name_en: "Palacode", name_ta: "பாலக்கோடு" }, { name_en: "Pennagaram", name_ta: "பென்னாகரம்" }
  ]},
  { name_en: "Dindigul", name_ta: "திண்டுக்கல்", taluks: [
    { name_en: "Dindigul", name_ta: "திண்டுக்கல்" }, { name_en: "Palani", name_ta: "பழனி" }, { name_en: "Oddanchatram", name_ta: "ஒட்டன்சத்திரம்" }, { name_en: "Natham", name_ta: "நத்தம்" }, { name_en: "Kodaikanal", name_ta: "கொடைக்கானல்" }
  ]},
  { name_en: "Erode", name_ta: "ஈரோடு", taluks: [
    { name_en: "Erode", name_ta: "ஈரோடு" }, { name_en: "Bhavani", name_ta: "பவானி" }, { name_en: "Gobichettipalayam", name_ta: "கோபிச்செட்டிபாளையம்" }, { name_en: "Sathyamangalam", name_ta: "சத்தியமங்கலம்" }, { name_en: "Perundurai", name_ta: "பெருந்துறை" }
  ]},
  { name_en: "Kallakurichi", name_ta: "கள்ளக்குறிச்சி", taluks: [
    { name_en: "Kallakurichi", name_ta: "கள்ளக்குறிச்சி" }, { name_en: "Sankarapuram", name_ta: "சங்கராபுரம்" }, { name_en: "Tirukovilur", name_ta: "திருக்கோவிலூர்" }, { name_en: "Ulundurpettai", name_ta: "உளுந்தூர்பேட்டை" }
  ]},
  { name_en: "Kancheepuram", name_ta: "காஞ்சிபுரம்", taluks: [
    { name_en: "Kancheepuram", name_ta: "காஞ்சிபுரம்" }, { name_en: "Sriperumbudur", name_ta: "ஸ்ரீபெரும்புதூர்" }, { name_en: "Uthiramerur", name_ta: "உத்திரமேரூர்" }, { name_en: "Walajabad", name_ta: "வாலாஜாபாத்" }
  ]},
  { name_en: "Karur", name_ta: "கரூர்", taluks: [
    { name_en: "Karur", name_ta: "கரூர்" }, { name_en: "Aravakurichi", name_ta: "அரவக்குறிச்சி" }, { name_en: "Kulithalai", name_ta: "குளித்தலை" }, { name_en: "Krishnarayapuram", name_ta: "கிருஷ்ணராயபுரம்" }
  ]},
  { name_en: "Krishnagiri", name_ta: "கிருஷ்ணகிரி", taluks: [
    { name_en: "Krishnagiri", name_ta: "கிருஷ்ணகிரி" }, { name_en: "Hosur", name_ta: "ஓசூர்" }, { name_en: "Denkanikottai", name_ta: "தேன்கனிக்கோட்டை" }, { name_en: "Pochampalli", name_ta: "போச்சம்பள்ளி" }
  ]},
  { name_en: "Madurai", name_ta: "மதுரை", taluks: [
    { name_en: "Madurai North", name_ta: "மதுரை வடக்கு" }, { name_en: "Madurai South", name_ta: "மதுரை தெற்கு" }, { name_en: "Melur", name_ta: "மேலூர்" }, { name_en: "Peraiyur", name_ta: "பேரையூர்" }, { name_en: "Usilampatti", name_ta: "உசிலம்பட்டி" }
  ]},
  { name_en: "Mayiladuthurai", name_ta: "மயிலாடுதுறை", taluks: [
    { name_en: "Mayiladuthurai", name_ta: "மயிலாடுதுறை" }, { name_en: "Sirkazhi", name_ta: "சீர்காழி" }, { name_en: "Tharangambadi", name_ta: "தரங்கம்பாடி" }, { name_en: "Kuthalam", name_ta: "குத்தாலம்" }
  ]},
  { name_en: "Nagapattinam", name_ta: "நாகப்பட்டினம்", taluks: [
    { name_en: "Nagapattinam", name_ta: "நாகப்பட்டினம்" }, { name_en: "Kilvelur", name_ta: "கீழ்வேளூர்" }, { name_en: "Thirukkuvalai", name_ta: "திருக்குவளை" }
  ]},
  { name_en: "Namakkal", name_ta: "நாமக்கல்", taluks: [
    { name_en: "Namakkal", name_ta: "நாமக்கல்" }, { name_en: "Rasipuram", name_ta: "இராசிபுரம்" }, { name_en: "Tiruchengode", name_ta: "திருச்செங்கோடு" }, { name_en: "Paramathi-Velur", name_ta: "பரமத்தி-வேலூர்" }
  ]},
  { name_en: "Nilgiris", name_ta: "நீலகிரி", taluks: [
    { name_en: "Udhagamandalam", name_ta: "உதகமண்டலம்" }, { name_en: "Coonoor", name_ta: "குன்னூர்" }, { name_en: "Gudalur", name_ta: "குடலூர்" }, { name_en: "Kotagiri", name_ta: "கோத்தகிரி" }
  ]},
  { name_en: "Perambalur", name_ta: "பெரம்பலூர்", taluks: [
    { name_en: "Perambalur", name_ta: "பெரம்பலூர்" }, { name_en: "Kunnam", name_ta: "குன்னம்" }, { name_en: "Veppanthattai", name_ta: "வேப்பந்தட்டை" }
  ]},
  { name_en: "Pudukkottai", name_ta: "புதுக்கோட்டை", taluks: [
    { name_en: "Pudukkottai", name_ta: "புதுக்கோட்டை" }, { name_en: "Alangudi", name_ta: "ஆலங்குடி" }, { name_en: "Aranthangi", name_ta: "அறந்தாங்கி" }, { name_en: "Gandarvakottai", name_ta: "கந்தர்வக்கோட்டை" }, { name_en: "Thirumayam", name_ta: "திருமயம்" }
  ]},
  { name_en: "Ramanathapuram", name_ta: "ராமநாதபுரம்", taluks: [
    { name_en: "Ramanathapuram", name_ta: "ராமநாதபுரம்" }, { name_en: "Paramakudi", name_ta: "பரமக்குடி" }, { name_en: "Mudukulathur", name_ta: "முதுகுளத்தூர்" }, { name_en: "Rameswaram", name_ta: "இராமேஸ்வரம்" }
  ]},
  { name_en: "Ranipet", name_ta: "ராணிப்பேட்டை", taluks: [
    { name_en: "Ranipet", name_ta: "ராணிப்பேட்டை" }, { name_en: "Arakkonam", name_ta: "ஆற்காடு" }, { name_en: "Walajah", name_ta: "வாலாஜா" }, { name_en: "Sholingur", name_ta: "சோளிங்கர்" }
  ]},
  { name_en: "Salem", name_ta: "சேலம்", taluks: [
    { name_en: "Salem", name_ta: "சேலம்" }, { name_en: "Attur", name_ta: "ஆத்தூர்" }, { name_en: "Mettur", name_ta: "மேட்டூர்" }, { name_en: "Omalur", name_ta: "ஓமலூர்" }, { name_en: "Yercaud", name_ta: "ஏற்காடு" }
  ]},
  { name_en: "Sivagangai", name_ta: "சிவகங்கை", taluks: [
    { name_en: "Sivagangai", name_ta: "சிவகங்கை" }, { name_en: "Devakottai", name_ta: "தேவகோட்டை" }, { name_en: "Karaikudi", name_ta: "காரைக்குடி" }, { name_en: "Manamadurai", name_ta: "மானாமதுரை" }
  ]},
  { name_en: "Tenkasi", name_ta: "தென்காசி", taluks: [
    { name_en: "Tenkasi", name_ta: "தென்காசி" }, { name_en: "Sankarankoil", name_ta: "சங்கரன்கோவில்" }, { name_en: "Kadayanallur", name_ta: "கடையநல்லூர்" }, { name_en: "Shencottah", name_ta: "செங்கோட்டை" }
  ]},
  { name_en: "Thanjavur", name_ta: "தஞ்சாவூர்", taluks: [
    { name_en: "Thanjavur", name_ta: "தஞ்சாவூர்" }, { name_en: "Kumbakonam", name_ta: "கும்பகோணம்" }, { name_en: "Pattukkottai", name_ta: "பட்டுக்கோட்டை" }, { name_en: "Peravurani", name_ta: "பேராவூரணி" }, { name_en: "Orathanadu", name_ta: "ஓரத்தநாடு" }
  ]},
  { name_en: "Theni", name_ta: "தேனி", taluks: [
    { name_en: "Theni", name_ta: "தேனி" }, { name_en: "Periyakulam", name_ta: "பெரியகுளம்" }, { name_en: "Bodinayakanur", name_ta: "போடிநாயக்கனூர்" }, { name_en: "Andipatti", name_ta: "ஆண்டிப்பட்டி" }
  ]},
  { name_en: "Thoothukudi", name_ta: "தூத்துக்குடி", taluks: [
    { name_en: "Thoothukudi", name_ta: "தூத்துக்குடி" }, { name_en: "Ettayapuram", name_ta: "எட்டயபுரம்" }, { name_en: "Kovilpatti", name_ta: "கோவில்பட்டி" }, { name_en: "Tiruchendur", name_ta: "திருச்செந்தூர்" }
  ]},
  { name_en: "Tiruchirappalli", name_ta: "திருச்சிராப்பள்ளி", taluks: [
    { name_en: "Tiruchirappalli", name_ta: "திருச்சிராப்பள்ளி" }, { name_en: "Lalgudi", name_ta: "லால்குடி" }, { name_en: "Manachanallur", name_ta: "மணச்சநல்லூர்" }, { name_en: "Musiri", name_ta: "முசிறி" }, { name_en: "Srirangam", name_ta: "ஸ்ரீரங்கம்" }, { name_en: "Thuraiyur", name_ta: "துறையூர்" }
  ]},
  { name_en: "Tirunelveli", name_ta: "திருநெல்வேலி", taluks: [
    { name_en: "Tirunelveli", name_ta: "திருநெல்வேலி" }, { name_en: "Ambasamudram", name_ta: "அம்பாசமுத்திரம்" }, { name_en: "Cheranmahadevi", name_ta: "சீரன்மாதேவி" }, { name_en: "Nanguneri", name_ta: "நாங்குநேரி" }, { name_en: "Palayamkottai", name_ta: "பாளையங்கோட்டை" }
  ]},
  { name_en: "Tirupathur", name_ta: "திருப்பத்தூர்", taluks: [
    { name_en: "Tirupathur", name_ta: "திருப்பத்தூர்" }, { name_en: "Ambur", name_ta: "ஆம்பூர்" }, { name_en: "Natrampalli", name_ta: "நாட்றாம்பள்ளி" }, { name_en: "Vaniyambadi", name_ta: "வாணியம்பாடி" }
  ]},
  { name_en: "Tiruppur", name_ta: "திருப்பூர்", taluks: [
    { name_en: "Tiruppur North", name_ta: "திருப்பூர் வடக்கு" }, { name_en: "Tiruppur South", name_ta: "திருப்பூர் தெற்கு" }, { name_en: "Avinashi", name_ta: "அவிநாசி" }, { name_en: "Dharapuram", name_ta: "தாராபுரம்" }, { name_en: "Palladam", name_ta: "பல்லடம்" }, { name_en: "Udumalaipettai", name_ta: "உடுமலைப்பேட்டை" }
  ]},
  { name_en: "Tiruvallur", name_ta: "திருவள்ளூர்", taluks: [
    { name_en: "Tiruvallur", name_ta: "திருவள்ளூர்" }, { name_en: "Ambattur", name_ta: "அம்பத்தூர்" }, { name_en: "Gummidipoondi", name_ta: "கும்மிடிப்பூண்டி" }, { name_en: "Ponneri", name_ta: "பொன்னேரி" }, { name_en: "Tiruttani", name_ta: "திருத்தணி" }
  ]},
  { name_en: "Tiruvannamalai", name_ta: "திருவண்ணாமலை", taluks: [
    { name_en: "Tiruvannamalai", name_ta: "திருவண்ணாமலை" }, { name_en: "Arani", name_ta: "ஆரணி" }, { name_en: "Chengam", name_ta: "செங்கம்" }, { name_en: "Polur", name_ta: "போளூர்" }, { name_en: "Cheyyar", name_ta: "செய்யாறு" }
  ]},
  { name_en: "Tiruvarur", name_ta: "திருவாரூர்", taluks: [
    { name_en: "Tiruvarur", name_ta: "திருவாரூர்" }, { name_en: "Kodavasal", name_ta: "கொடவாசல்" }, { name_en: "Mannargudi", name_ta: "மன்னார்குடி" }, { name_en: "Nannilam", name_ta: "நன்னிலம்" }, { name_en: "Needamangalam", name_ta: "நீடாமங்கலம்" }
  ]},
  { name_en: "Vellore", name_ta: "வேலூர்", taluks: [
    { name_en: "Vellore", name_ta: "வேலூர்" }, { name_en: "Anaicut", name_ta: "ஆணைக்கட்டு" }, { name_en: "Gudiyatham", name_ta: "குடியாத்தம்" }, { name_en: "Katpadi", name_ta: "காட்பாடி" }
  ]},
  { name_en: "Viluppuram", name_ta: "விழுப்புரம்", taluks: [
    { name_en: "Viluppuram", name_ta: "விழுப்புரம்" }, { name_en: "Gingee", name_ta: "செஞ்சி" }, { name_en: "Tindivanam", name_ta: "திண்டிவனம்" }, { name_en: "Vanur", name_ta: "வானூர்" }
  ]},
  { name_en: "Virudhunagar", name_ta: "விருதுநகர்", taluks: [
    { name_en: "Virudhunagar", name_ta: "விருதுநகர்" }, { name_en: "Aruppukkottai", name_ta: "அருப்புக்கோட்டை" }, { name_en: "Rajapalayam", name_ta: "ராஜபாளையம்" }, { name_en: "Sivakasi", name_ta: "சிவகாசி" }, { name_en: "Srivilliputhur", name_ta: "ஸ்ரீவில்லிப்புத்தூர்" }
  ]},
  { name_en: "Kanniyakumari", name_ta: "கன்னியாகுமரி", taluks: [
    { name_en: "Nagercoil", name_ta: "நாகர்கோவில்" }, { name_en: "Agastheeswaram", name_ta: "அகத்தீஸ்வரம்" }, { name_en: "Kalkulam", name_ta: "கல்குளம்" }, { name_en: "Vilavancode", name_ta: "விளவங்கோடு" }
  ]},
];

export default TN_DISTRICTS;
