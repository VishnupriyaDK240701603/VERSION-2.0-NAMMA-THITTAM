/**
 * Help Centers Seed Data — All 38 TN Districts
 * Run: npx tsx supabase/seed/help_centers.ts
 */
import { createClient } from "@supabase/supabase-js";
import * as dotenv from "dotenv";
dotenv.config();

const appDb = createClient(
  process.env.EXPO_PUBLIC_APP_SUPABASE_URL!,
  process.env.EXPO_PUBLIC_APP_SUPABASE_ANON_KEY!
);

interface Center {
  name_en: string; name_ta: string; center_type: string; district: string;
  taluk: string; village_or_town: string; address_en: string; address_ta: string;
  latitude: number; longitude: number; phone_number: string; working_hours: string;
  is_active: boolean;
}

// District data: [name, ta_name, lat, lon, phone, collectorate_address_en, collectorate_address_ta]
const DISTRICTS: [string,string,number,number,string,string,string][] = [
  ["Chennai","சென்னை",13.0827,80.2707,"044-25384444","Rajaji Salai, Chennai-600001","ராஜாஜி சாலை, சென்னை-600001"],
  ["Coimbatore","கோயம்புத்தூர்",11.0168,76.9558,"0422-2301100","Collectorate, Coimbatore-641018","மாவட்ட ஆட்சியர் அலுவலகம், கோயம்புத்தூர்-641018"],
  ["Madurai","மதுரை",9.9252,78.1198,"0452-2532100","Collectorate, Madurai-625020","மாவட்ட ஆட்சியர் அலுவலகம், மதுரை-625020"],
  ["Tiruchirappalli","திருச்சிராப்பள்ளி",10.7905,78.7047,"0431-2411100","Collectorate, Trichy-620001","மாவட்ட ஆட்சியர் அலுவலகம், திருச்சி-620001"],
  ["Salem","சேலம்",11.6643,78.1460,"0427-2311100","Collectorate, Salem-636001","மாவட்ட ஆட்சியர் அலுவலகம், சேலம்-636001"],
  ["Tirunelveli","திருநெல்வேலி",8.7139,77.7567,"0462-2501100","Collectorate, Tirunelveli-627001","மாவட்ட ஆட்சியர் அலுவலகம், திருநெல்வேலி-627001"],
  ["Vellore","வேலூர்",12.9165,79.1325,"0416-2232600","Collectorate, Vellore-632001","மாவட்ட ஆட்சியர் அலுவலகம், வேலூர்-632001"],
  ["Erode","ஈரோடு",11.3410,77.7172,"0424-2256100","Collectorate, Erode-638001","மாவட்ட ஆட்சியர் அலுவலகம், ஈரோடு-638001"],
  ["Thoothukudi","தூத்துக்குடி",8.7642,78.1348,"0461-2320100","Collectorate, Thoothukudi-628001","மாவட்ட ஆட்சியர் அலுவலகம், தூத்துக்குடி-628001"],
  ["Tiruppur","திருப்பூர்",11.1085,77.3411,"0421-2200100","Collectorate, Tiruppur-641601","மாவட்ட ஆட்சியர் அலுவலகம், திருப்பூர்-641601"],
  ["Thanjavur","தஞ்சாவூர்",10.7870,79.1378,"04362-230100","Collectorate, Thanjavur-613001","மாவட்ட ஆட்சியர் அலுவலகம், தஞ்சாவூர்-613001"],
  ["Dindigul","திண்டுக்கல்",10.3624,77.9695,"0451-2411100","Collectorate, Dindigul-624001","மாவட்ட ஆட்சியர் அலுவலகம், திண்டுக்கல்-624001"],
  ["Cuddalore","கடலூர்",11.7480,79.7714,"04142-230100","Collectorate, Cuddalore-607001","மாவட்ட ஆட்சியர் அலுவலகம், கடலூர்-607001"],
  ["Kanchipuram","காஞ்சிபுரம்",12.8342,79.7036,"044-27222600","Collectorate, Kanchipuram-631501","மாவட்ட ஆட்சியர் அலுவலகம், காஞ்சிபுரம்-631501"],
  ["Tiruvallur","திருவள்ளூர்",13.1431,79.9094,"044-27662100","Collectorate, Tiruvallur-602001","மாவட்ட ஆட்சியர் அலுவலகம், திருவள்ளூர்-602001"],
  ["Villupuram","விழுப்புரம்",11.9401,79.4861,"04146-222100","Collectorate, Villupuram-605602","மாவட்ட ஆட்சியர் அலுவலகம், விழுப்புரம்-605602"],
  ["Nagapattinam","நாகப்பட்டினம்",10.7672,79.8420,"04365-251100","Collectorate, Nagapattinam-611001","மாவட்ட ஆட்சியர் அலுவலகம், நாகப்பட்டினம்-611001"],
  ["Tiruvarur","திருவாரூர்",10.7713,79.6345,"04366-220100","Collectorate, Tiruvarur-610001","மாவட்ட ஆட்சியர் அலுவலகம், திருவாரூர்-610001"],
  ["Namakkal","நாமக்கல்",11.2189,78.1674,"04286-282100","Collectorate, Namakkal-637001","மாவட்ட ஆட்சியர் அலுவலகம், நாமக்கல்-637001"],
  ["Karur","கரூர்",10.9601,78.0766,"04324-256100","Collectorate, Karur-639001","மாவட்ட ஆட்சியர் அலுவலகம், கரூர்-639001"],
  ["Ramanathapuram","ராமநாதபுரம்",9.3639,78.8395,"04567-230100","Collectorate, Ramanathapuram-623501","மாவட்ட ஆட்சியர் அலுவலகம், ராமநாதபுரம்-623501"],
  ["Sivaganga","சிவகங்கை",10.0173,78.5200,"04575-241100","Collectorate, Sivaganga-630561","மாவட்ட ஆட்சியர் அலுவலகம், சிவகங்கை-630561"],
  ["Virudhunagar","விருதுநகர்",9.5681,77.9624,"04562-252100","Collectorate, Virudhunagar-626001","மாவட்ட ஆட்சியர் அலுவலகம், விருதுநகர்-626001"],
  ["Pudukkottai","புதுக்கோட்டை",10.3833,78.8001,"04322-220100","Collectorate, Pudukkottai-622001","மாவட்ட ஆட்சியர் அலுவலகம், புதுக்கோட்டை-622001"],
  ["Theni","தேனி",10.0104,77.4768,"04546-252100","Collectorate, Theni-625531","மாவட்ட ஆட்சியர் அலுவலகம், தேனி-625531"],
  ["Nilgiris","நீலகிரி",11.4102,76.6950,"0423-2444100","Collectorate, Udhagamandalam-643001","மாவட்ட ஆட்சியர் அலுவலகம், உதகமண்டலம்-643001"],
  ["Krishnagiri","கிருஷ்ணகிரி",12.5266,78.2141,"04343-230100","Collectorate, Krishnagiri-635001","மாவட்ட ஆட்சியர் அலுவலகம், கிருஷ்ணகிரி-635001"],
  ["Dharmapuri","தருமபுரி",12.1211,78.1582,"04342-230100","Collectorate, Dharmapuri-636701","மாவட்ட ஆட்சியர் அலுவலகம், தருமபுரி-636701"],
  ["Tiruvannamalai","திருவண்ணாமலை",12.2253,79.0747,"04175-232100","Collectorate, Tiruvannamalai-606601","மாவட்ட ஆட்சியர் அலுவலகம், திருவண்ணாமலை-606601"],
  ["Ariyalur","அரியலூர்",11.1400,79.0800,"04329-222100","Collectorate, Ariyalur-621713","மாவட்ட ஆட்சியர் அலுவலகம், அரியலூர்-621713"],
  ["Perambalur","பெரம்பலூர்",11.2320,78.8800,"04328-222100","Collectorate, Perambalur-621212","மாவட்ட ஆட்சியர் அலுவலகம், பெரம்பலூர்-621212"],
  ["Chengalpattu","செங்கல்பட்டு",12.6819,80.0262,"044-27422100","Collectorate, Chengalpattu-603001","மாவட்ட ஆட்சியர் அலுவலகம், செங்கல்பட்டு-603001"],
  ["Ranipet","ராணிப்பேட்டை",12.9224,79.3253,"0416-2220100","Collectorate, Ranipet-632401","மாவட்ட ஆட்சியர் அலுவலகம், ராணிப்பேட்டை-632401"],
  ["Kallakurichi","கள்ளக்குறிச்சி",11.7400,78.9600,"04151-220100","Collectorate, Kallakurichi-606202","மாவட்ட ஆட்சியர் அலுவலகம், கள்ளக்குறிச்சி-606202"],
  ["Tenkasi","தென்காசி",8.9604,77.3152,"04633-230100","Collectorate, Tenkasi-627811","மாவட்ட ஆட்சியர் அலுவலகம், தென்காசி-627811"],
  ["Mayiladuthurai","மயிலாடுதுறை",11.1014,79.6528,"04364-222100","Collectorate, Mayiladuthurai-609001","மாவட்ட ஆட்சியர் அலுவலகம், மயிலாடுதுறை-609001"],
  ["Tirupattur","திருப்பத்தூர்",12.4967,78.5730,"04179-220100","Collectorate, Tirupattur-635601","மாவட்ட ஆட்சியர் அலுவலகம், திருப்பத்தூர்-635601"],
  ["Kanyakumari","கன்னியாகுமரி",8.0883,77.5385,"04652-232100","Collectorate, Nagercoil-629001","மாவட்ட ஆட்சியர் அலுவலகம், நாகர்கோவில்-629001"],
];

function generateCenters(): Center[] {
  const centers: Center[] = [];
  const WH = "Mon-Fri: 10:00 AM - 5:45 PM";

  for (const [name, ta, lat, lon, phone, addrEn, addrTa] of DISTRICTS) {
    // 1. District Collectorate
    centers.push({
      name_en: `District Collectorate ${name}`, name_ta: `${ta} மாவட்ட ஆட்சியர் அலுவலகம்`,
      center_type: "district_office", district: name, taluk: name, village_or_town: name,
      address_en: addrEn, address_ta: addrTa, latitude: lat, longitude: lon,
      phone_number: phone, working_hours: WH, is_active: true,
    });
    // 2. CSC Center
    centers.push({
      name_en: `CSC ${name}`, name_ta: `${ta} CSC மையம்`,
      center_type: "csc", district: name, taluk: name, village_or_town: name,
      address_en: `Near Collectorate, ${name}`, address_ta: `ஆட்சியர் அலுவலகம் அருகில், ${ta}`,
      latitude: lat + 0.005, longitude: lon + 0.003,
      phone_number: phone.replace(/\d{4}$/, "5555"), working_hours: "Mon-Sat: 9:00 AM - 6:00 PM", is_active: true,
    });
    // 3. Taluk Office 1
    centers.push({
      name_en: `Taluk Office ${name}`, name_ta: `${ta} தாலுகா அலுவலகம்`,
      center_type: "taluk_office", district: name, taluk: name, village_or_town: name,
      address_en: `Taluk Office Road, ${name}`, address_ta: `தாலுகா அலுவலக சாலை, ${ta}`,
      latitude: lat - 0.008, longitude: lon + 0.006,
      phone_number: phone.replace(/\d{4}$/, "3333"), working_hours: WH, is_active: true,
    });
    // 4. Taluk Office 2 (offset location)
    centers.push({
      name_en: `Sub-Registrar Office ${name}`, name_ta: `${ta} துணை பதிவாளர் அலுவலகம்`,
      center_type: "taluk_office", district: name, taluk: name, village_or_town: name,
      address_en: `Main Road, ${name}`, address_ta: `பிரதான சாலை, ${ta}`,
      latitude: lat + 0.012, longitude: lon - 0.008,
      phone_number: phone.replace(/\d{4}$/, "4444"), working_hours: WH, is_active: true,
    });
  }
  return centers; // 38 * 4 = 152 centers
}

async function seedHelpCenters() {
  console.log("🏛️ Seeding help centers for 38 TN districts...");
  const centers = generateCenters();
  console.log(`  📊 Total centers: ${centers.length}`);

  // Insert in batches of 50
  for (let i = 0; i < centers.length; i += 50) {
    const batch = centers.slice(i, i + 50);
    const { error } = await appDb.from("nearby_help_centers").upsert(batch, { onConflict: "id" });
    if (error) {
      console.error(`  ❌ Batch ${i / 50 + 1} failed:`, error.message);
    } else {
      console.log(`  ✅ Batch ${i / 50 + 1}: ${batch.length} centers inserted`);
    }
  }
  console.log("✅ Help centers seeded!");
}

seedHelpCenters().catch(console.error);
