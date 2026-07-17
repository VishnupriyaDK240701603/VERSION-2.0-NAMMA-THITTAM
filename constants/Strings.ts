/**
 * Constants — Bilingual Strings (EN / TA)
 *
 * Every user-facing string lives here. No hardcoded text in screens.
 * Access via: Strings.auth.login.title[lang]
 */

type BiStr = { en: string; ta: string };

export const Strings = {
  appName: { en: "Namma Thittam", ta: "நம்ம திட்டம்" } as BiStr,
  tagline: {
    en: "Discover government schemes made for you",
    ta: "உங்களுக்கான அரசு திட்டங்களைக் கண்டறியுங்கள்",
  } as BiStr,

  // ── Common ────────────────────────────────────────────────────────────
  common: {
    loading: { en: "Loading…", ta: "ஏற்றுகிறது…" } as BiStr,
    error: { en: "Something went wrong", ta: "ஏதோ தவறு ஏற்பட்டது" } as BiStr,
    retry: { en: "Retry", ta: "மீண்டும் முயற்சிக்கவும்" } as BiStr,
    save: { en: "Save", ta: "சேமிக்கவும்" } as BiStr,
    cancel: { en: "Cancel", ta: "ரத்து செய்" } as BiStr,
    apply: { en: "Apply", ta: "விண்ணப்பிக்கவும்" } as BiStr,
    search: { en: "Search schemes…", ta: "திட்டங்களைத் தேடுங்கள்…" } as BiStr,
    yes: { en: "Yes", ta: "ஆம்" } as BiStr,
    no: { en: "No", ta: "இல்லை" } as BiStr,
    next: { en: "Next", ta: "அடுத்து" } as BiStr,
    back: { en: "Back", ta: "பின்" } as BiStr,
    submit: { en: "Submit", ta: "சமர்ப்பிக்கவும்" } as BiStr,
    edit: { en: "Edit", ta: "திருத்து" } as BiStr,
    delete: { en: "Delete", ta: "நீக்கு" } as BiStr,
    remove: { en: "Remove", ta: "அகற்று" } as BiStr,
    add: { en: "Add", ta: "சேர்" } as BiStr,
    done: { en: "Done", ta: "முடிந்தது" } as BiStr,
    select: { en: "Select", ta: "தேர்வு செய்" } as BiStr,
    required: { en: "Required", ta: "கட்டாயம்" } as BiStr,
    optional: { en: "Optional", ta: "விருப்பம்" } as BiStr,
    networkError: {
      en: "No internet connection. Please try again.",
      ta: "இணைய இணைப்பு இல்லை. மீண்டும் முயற்சிக்கவும்.",
    } as BiStr,
    screenOf: { en: "Screen {current} of {total}", ta: "திரை {current} / {total}" } as BiStr,
  },

  // ── Splash ────────────────────────────────────────────────────────────
  splash: {
    loading: { en: "Getting ready…", ta: "தயாராகிறது…" } as BiStr,
  },

  // ── Login ─────────────────────────────────────────────────────────────
  login: {
    title: { en: "Welcome Back", ta: "மீண்டும் வரவேற்கிறோம்" } as BiStr,
    subtitle: { en: "Login to your account", ta: "உங்கள் கணக்கில் உள்நுழையுங்கள்" } as BiStr,
    username: { en: "Username", ta: "பயனர்பெயர்" } as BiStr,
    password: { en: "Password", ta: "கடவுச்சொல்" } as BiStr,
    loginBtn: { en: "Login", ta: "உள்நுழை" } as BiStr,
    createAccount: { en: "Create new account", ta: "புதிய கணக்கை உருவாக்கு" } as BiStr,
    invalidCredentials: {
      en: "Invalid username or password",
      ta: "தவறான பயனர்பெயர் அல்லது கடவுச்சொல்",
    } as BiStr,
    usernameRequired: {
      en: "Username is required",
      ta: "பயனர்பெயர் தேவை",
    } as BiStr,
    passwordRequired: {
      en: "Password is required",
      ta: "கடவுச்சொல் தேவை",
    } as BiStr,
    loggingIn: { en: "Logging in…", ta: "உள்நுழைகிறது…" } as BiStr,
  },

  // ── Account Switcher ──────────────────────────────────────────────────
  accountSwitcher: {
    title: { en: "Your Accounts", ta: "உங்கள் கணக்குகள்" } as BiStr,
    addAccount: { en: "Add another account", ta: "மற்றொரு கணக்கைச் சேர்க்கவும்" } as BiStr,
    removeAccount: { en: "Remove from device?", ta: "சாதனத்திலிருந்து அகற்றவா?" } as BiStr,
    removeConfirm: {
      en: "This will remove {name} from this device. You can login again later.",
      ta: "இது {name} ஐ இந்த சாதனத்திலிருந்து அகற்றும். நீங்கள் பின்னர் மீண்டும் உள்நுழையலாம்.",
    } as BiStr,
    longPressHint: {
      en: "Long press to remove an account",
      ta: "ஒரு கணக்கை அகற்ற நீண்ட நேரம் அழுத்தவும்",
    } as BiStr,
  },

  // ── Registration ──────────────────────────────────────────────────────
  register: {
    title: { en: "Create Account", ta: "கணக்கை உருவாக்கு" } as BiStr,

    // Step 1 - Account Setup
    step1: {
      title: { en: "Account Setup", ta: "கணக்கு அமைப்பு" } as BiStr,
      username: { en: "Choose a username", ta: "பயனர்பெயரைத் தேர்வு செய்யவும்" } as BiStr,
      usernameAvailable: { en: "Username available!", ta: "பயனர்பெயர் கிடைக்கிறது!" } as BiStr,
      usernameTaken: { en: "Username already taken", ta: "பயனர்பெயர் ஏற்கனவே எடுக்கப்பட்டது" } as BiStr,
      usernameChecking: { en: "Checking…", ta: "சரிபார்க்கிறது…" } as BiStr,
      usernameMinLength: {
        en: "Username must be at least 3 characters",
        ta: "பயனர்பெயர் குறைந்தது 3 எழுத்துகள் இருக்க வேண்டும்",
      } as BiStr,
      password: { en: "Password", ta: "கடவுச்சொல்" } as BiStr,
      confirmPassword: { en: "Confirm password", ta: "கடவுச்சொல்லை உறுதிப்படுத்தவும்" } as BiStr,
      passwordMismatch: { en: "Passwords do not match", ta: "கடவுச்சொற்கள் பொருந்தவில்லை" } as BiStr,
      passwordMinLength: {
        en: "Password must be at least 6 characters",
        ta: "கடவுச்சொல் குறைந்தது 6 எழுத்துகள் இருக்க வேண்டும்",
      } as BiStr,
      strengthWeak: { en: "Weak", ta: "பலவீனம்" } as BiStr,
      strengthMedium: { en: "Medium", ta: "நடுத்தரம்" } as BiStr,
      strengthStrong: { en: "Strong", ta: "வலுவான" } as BiStr,
    },

    // Step 2 - Personal Details
    step2: {
      title: { en: "Personal Details", ta: "தனிப்பட்ட விவரங்கள்" } as BiStr,
      fullName: { en: "Full Name", ta: "முழுப்பெயர்" } as BiStr,
      dateOfBirth: { en: "Date of Birth", ta: "பிறந்த தேதி" } as BiStr,
      gender: { en: "Gender", ta: "பாலினம்" } as BiStr,
      male: { en: "Male", ta: "ஆண்" } as BiStr,
      female: { en: "Female", ta: "பெண்" } as BiStr,
      transgender: { en: "Transgender", ta: "திருநங்கை" } as BiStr,
    },

    // Step 3 - Marital & Household
    step3: {
      title: { en: "Marital & Household", ta: "திருமண & குடும்ப நிலை" } as BiStr,
      maritalStatus: { en: "Marital Status", ta: "திருமண நிலை" } as BiStr,
      single: { en: "Single", ta: "திருமணமாகாதவர்" } as BiStr,
      married: { en: "Married", ta: "திருமணமானவர்" } as BiStr,
      widow: { en: "Widow", ta: "விதவை" } as BiStr,
      widower: { en: "Widower", ta: "மனைவி இறந்தவர்" } as BiStr,
      divorced: { en: "Divorced", ta: "விவாகரத்து" } as BiStr,
      householdRole: { en: "Household Role", ta: "குடும்ப பங்கு" } as BiStr,
      head: { en: "Head", ta: "தலைவர்" } as BiStr,
      member: { en: "Member", ta: "உறுப்பினர்" } as BiStr,
      livingStatus: { en: "Living Status", ta: "வாழ்க்கை நிலை" } as BiStr,
      singleWoman: { en: "Single Woman", ta: "தனிப் பெண்" } as BiStr,
      deserted: { en: "Deserted", ta: "கைவிடப்பட்டவர்" } as BiStr,
      transWoman: { en: "Trans Woman", ta: "திருநங்கை" } as BiStr,
    },

    // Step 4 - Location
    step4: {
      title: { en: "Location", ta: "இருப்பிடம்" } as BiStr,
      district: { en: "District", ta: "மாவட்டம்" } as BiStr,
      taluk: { en: "Taluk", ta: "தாலுகா" } as BiStr,
      villageOrTown: { en: "Village or Town", ta: "கிராமம் / நகரம்" } as BiStr,
      areaType: { en: "Area Type", ta: "பகுதி வகை" } as BiStr,
      rural: { en: "Rural", ta: "கிராமம்" } as BiStr,
      urban: { en: "Urban", ta: "நகரம்" } as BiStr,
      domicileTN: { en: "Domicile in Tamil Nadu", ta: "தமிழ்நாட்டில் வசிப்பவரா" } as BiStr,
      yearsInTN: { en: "Years lived in Tamil Nadu", ta: "தமிழ்நாட்டில் வாழ்ந்த ஆண்டுகள்" } as BiStr,
    },

    // Step 5 - Community
    step5: {
      title: { en: "Community", ta: "சமூகம்" } as BiStr,
      religion: { en: "Religion", ta: "மதம்" } as BiStr,
      casteCategory: { en: "Caste Category", ta: "சாதி பிரிவு" } as BiStr,
      general: { en: "General", ta: "பொது" } as BiStr,
      obc: { en: "OBC", ta: "OBC" } as BiStr,
      bc: { en: "BC", ta: "BC" } as BiStr,
      mbc: { en: "MBC", ta: "MBC" } as BiStr,
      sc: { en: "SC", ta: "SC" } as BiStr,
      st: { en: "ST", ta: "ST" } as BiStr,
      caste: { en: "Specific Caste", ta: "குறிப்பிட்ட சாதி" } as BiStr,
      minority: { en: "Minority Community", ta: "சிறுபான்மை சமூகம்" } as BiStr,
      differentlyAbled: { en: "Differently Abled", ta: "மாற்றுத்திறனாளி" } as BiStr,
      disabilityType: { en: "Disability Type", ta: "இயலாமை வகை" } as BiStr,
      disabilityPercent: { en: "Disability Percentage", ta: "இயலாமை சதவீதம்" } as BiStr,
    },

    // Step 6 - Economic
    step6: {
      title: { en: "Economic Details", ta: "பொருளாதார விவரங்கள்" } as BiStr,
      annualIncome: { en: "Annual Family Income (₹)", ta: "ஆண்டு குடும்ப வருமானம் (₹)" } as BiStr,
      bplCard: { en: "BPL Card Holder", ta: "BPL அட்டை வைத்திருப்பவர்" } as BiStr,
      rationCardType: { en: "Ration Card Type", ta: "ரேஷன் அட்டை வகை" } as BiStr,
      rationNone: { en: "None", ta: "இல்லை" } as BiStr,
      rationWhite: { en: "White", ta: "வெள்ளை" } as BiStr,
      rationGreen: { en: "Green", ta: "பச்சை" } as BiStr,
      rationBlue: { en: "Blue", ta: "நீலம்" } as BiStr,
      familyInRation: { en: "Family members in ration card", ta: "ரேஷன் அட்டையில் உள்ள குடும்ப உறுப்பினர்கள்" } as BiStr,
      familySize: { en: "Family Size", ta: "குடும்ப அளவு" } as BiStr,
      dependents: { en: "Number of Dependents", ta: "சார்புடையவர்கள் எண்ணிக்கை" } as BiStr,
      earningMembers: { en: "Number of Earning Members", ta: "வருமானம் ஈட்டுபவர்கள் எண்ணிக்கை" } as BiStr,
      bankAccount: { en: "Bank Account", ta: "வங்கி கணக்கு" } as BiStr,
      aadhaar: { en: "Aadhaar Card", ta: "ஆதார் அட்டை" } as BiStr,
    },

    // Step 7 - Employment
    step7: {
      title: { en: "Employment", ta: "வேலைவாய்ப்பு" } as BiStr,
      employmentStatus: { en: "Employment Status", ta: "வேலை நிலை" } as BiStr,
      unemployed: { en: "Unemployed", ta: "வேலையின்மை" } as BiStr,
      student: { en: "Student", ta: "மாணவர்" } as BiStr,
      selfEmployed: { en: "Self Employed", ta: "சுயதொழில்" } as BiStr,
      privateEmployee: { en: "Private Employee", ta: "தனியார் ஊழியர்" } as BiStr,
      govtEmployee: { en: "Govt Employee", ta: "அரசு ஊழியர்" } as BiStr,
      dailyWage: { en: "Daily Wage", ta: "தினசரி கூலி" } as BiStr,
      occupation: { en: "Occupation", ta: "தொழில்" } as BiStr,
      farmer: { en: "Farmer", ta: "விவசாயி" } as BiStr,
      fisherFolk: { en: "Fisher folk", ta: "மீனவர்" } as BiStr,
      weaver: { en: "Weaver", ta: "நெசவாளர்" } as BiStr,
      business: { en: "Business", ta: "வணிகம்" } as BiStr,
      other: { en: "Other", ta: "மற்றவை" } as BiStr,
      employmentExchange: { en: "Employment Exchange Registration", ta: "வேலைவாய்ப்பு பதிவு" } as BiStr,
      govtEmpFamily: { en: "Government employee in family", ta: "குடும்பத்தில் அரசு ஊழியர்" } as BiStr,
      pensionerFamily: { en: "Pensioner in family", ta: "குடும்பத்தில் ஓய்வூதியர்" } as BiStr,
      taxPayerFamily: { en: "Income taxpayer in family", ta: "குடும்பத்தில் வரி செலுத்துபவர்" } as BiStr,
      epfoEsicNps: { en: "EPFO / ESIC / NPS Coverage", ta: "EPFO / ESIC / NPS பாதுகாப்பு" } as BiStr,
    },

    // Step 8 - Education
    step8: {
      title: { en: "Education", ta: "கல்வி" } as BiStr,
      educationLevel: { en: "Highest Qualification", ta: "உயர்ந்த கல்வித் தகுதி" } as BiStr,
      currentClass: { en: "Current Class / Year", ta: "தற்போதைய வகுப்பு / ஆண்டு" } as BiStr,
      institutionType: { en: "Institution Type", ta: "நிறுவன வகை" } as BiStr,
      govt: { en: "Government", ta: "அரசு" } as BiStr,
      govtAided: { en: "Govt Aided", ta: "அரசு உதவி" } as BiStr,
      private: { en: "Private", ta: "தனியார்" } as BiStr,
      stream: { en: "Stream", ta: "பிரிவு" } as BiStr,
      science: { en: "Science", ta: "அறிவியல்" } as BiStr,
      arts: { en: "Arts", ta: "கலை" } as BiStr,
      commerce: { en: "Commerce", ta: "வணிகம்" } as BiStr,
      courseName: { en: "Course Name", ta: "பாடநெறி பெயர்" } as BiStr,
      mark10th: { en: "10th Mark Percentage", ta: "10ஆம் வகுப்பு மதிப்பெண் %" } as BiStr,
      mark12th: { en: "12th Mark Percentage", ta: "12ஆம் வகுப்பு மதிப்பெண் %" } as BiStr,
      ugCgpa: { en: "UG CGPA / Percentage", ta: "UG CGPA / சதவீதம்" } as BiStr,
      vocational: { en: "Vocational Training / Diploma", ta: "தொழிற்கல்வி / டிப்ளோமா" } as BiStr,
    },

    // Step 9 - Assets
    step9: {
      title: { en: "Assets", ta: "சொத்துக்கள்" } as BiStr,
      ownHouse: { en: "Own a House", ta: "சொந்த வீடு" } as BiStr,
      houseType: { en: "House Type", ta: "வீட்டு வகை" } as BiStr,
      pucca: { en: "Pucca", ta: "பக்கா" } as BiStr,
      semiPucca: { en: "Semi-Pucca", ta: "அரை-பக்கா" } as BiStr,
      kutcha: { en: "Kutcha", ta: "குச்சா" } as BiStr,
      ownLand: { en: "Own Land", ta: "சொந்த நிலம்" } as BiStr,
      landSize: { en: "Land Size (Acres)", ta: "நிலம் அளவு (ஏக்கர்)" } as BiStr,
      landType: { en: "Land Type", ta: "நிலம் வகை" } as BiStr,
      wetland: { en: "Wetland", ta: "நன்செய்" } as BiStr,
      dryland: { en: "Dryland", ta: "புன்செய்" } as BiStr,
      electricity: { en: "Electricity Connection", ta: "மின் இணைப்பு" } as BiStr,
      electricityUnits: { en: "Annual Consumption (Units)", ta: "ஆண்டு நுகர்வு (யூனிட்)" } as BiStr,
      ownVehicle: { en: "Own a Vehicle", ta: "சொந்த வாகனம்" } as BiStr,
      vehicleType: { en: "Vehicle Type", ta: "வாகன வகை" } as BiStr,
      fourWheeler: { en: "Four Wheeler", ta: "நான்கு சக்கர வாகனம்" } as BiStr,
      commercialVehicle: { en: "Commercial Vehicle", ta: "வணிக வாகனம்" } as BiStr,
      toilet: { en: "Toilet at Home", ta: "வீட்டில் கழிவறை" } as BiStr,
      drinkingWater: { en: "Drinking Water Source", ta: "குடிநீர் ஆதாரம்" } as BiStr,
      tap: { en: "Tap", ta: "குழாய்" } as BiStr,
      well: { en: "Well", ta: "கிணறு" } as BiStr,
    },

    // Step 10 - Special Categories
    step10: {
      title: { en: "Special Categories", ta: "சிறப்பு வகைகள்" } as BiStr,
      shgMember: { en: "Self Help Group Member", ta: "சுய உதவி குழு உறுப்பினர்" } as BiStr,
      exServiceman: { en: "Ex-Serviceman", ta: "முன்னாள் ராணுவத்தினர்" } as BiStr,
      pregnantLactating: { en: "Pregnant or Lactating", ta: "கர்ப்பிணி / பாலூட்டும் தாய்" } as BiStr,
      monthsPregnant: { en: "Months Pregnant", ta: "கர்ப்ப மாதங்கள்" } as BiStr,
      chronicIllness: { en: "Chronic Illness", ta: "நாட்பட்ட நோய்" } as BiStr,
      diabetes: { en: "Diabetes", ta: "நீரிழிவு" } as BiStr,
      tb: { en: "TB", ta: "காசநோய்" } as BiStr,
      cancer: { en: "Cancer", ta: "புற்றுநோய்" } as BiStr,
      none: { en: "None", ta: "இல்லை" } as BiStr,
      healthInsurance: { en: "Health Insurance", ta: "மருத்துவ காப்பீடு" } as BiStr,
      bondedLabour: { en: "Bonded Labour / Manual Scavenger", ta: "கொத்தடிமை / தோட்டி" } as BiStr,
      receivingBenefit: {
        en: "Already receiving pension / scholarship / subsidy",
        ta: "ஏற்கனவே ஓய்வூதியம் / உதவித்தொகை / மானியம் பெறுகிறீர்களா",
      } as BiStr,
      casteCertificate: { en: "Caste Certificate Available", ta: "சாதி சான்றிதழ் உள்ளதா" } as BiStr,
      farmerRegistry: { en: "Farmer Registry / Agri Registration", ta: "விவசாயி பதிவு" } as BiStr,
      businessReg: { en: "Self Employment / Business Registration", ta: "சுயதொழில் / வணிக பதிவு" } as BiStr,
    },

    // Step 11 - Children
    step11: {
      title: { en: "Children Details", ta: "குழந்தைகள் விவரங்கள்" } as BiStr,
      numberOfChildren: { en: "Number of Children", ta: "குழந்தைகள் எண்ணிக்கை" } as BiStr,
      girlChild: { en: "Girl Child", ta: "பெண் குழந்தை" } as BiStr,
      childAge: { en: "Age of Child {n}", ta: "குழந்தை {n} வயது" } as BiStr,
    },

    // Step 12 - Agriculture
    step12: {
      title: { en: "Agriculture Details", ta: "விவசாய விவரங்கள்" } as BiStr,
      farmingType: { en: "Type of Farming", ta: "விவசாய வகை" } as BiStr,
      crop: { en: "Crop", ta: "பயிர்" } as BiStr,
      horticulture: { en: "Horticulture", ta: "தோட்டக்கலை" } as BiStr,
      animalHusbandry: { en: "Animal Husbandry", ta: "கால்நடை வளர்ப்பு" } as BiStr,
      fishery: { en: "Fishery", ta: "மீன்வளம்" } as BiStr,
      mixed: { en: "Mixed", ta: "கலப்பு" } as BiStr,
      kisanCard: { en: "Kisan Credit Card", ta: "கிசான் கடன் அட்டை" } as BiStr,
      irrigation: { en: "Irrigation Facility", ta: "பாசன வசதி" } as BiStr,
    },

    // Review
    review: {
      title: { en: "Review & Submit", ta: "சரிபார்த்து சமர்ப்பிக்கவும்" } as BiStr,
      accountSetup: { en: "Account Setup", ta: "கணக்கு அமைப்பு" } as BiStr,
      submitting: { en: "Creating account…", ta: "கணக்கு உருவாக்குகிறது…" } as BiStr,
      success: { en: "Account created successfully!", ta: "கணக்கு வெற்றிகரமாக உருவாக்கப்பட்டது!" } as BiStr,
    },
  },

  // ── Home ──────────────────────────────────────────────────────────────
  home: {
    title: { en: "Home", ta: "முகப்பு" } as BiStr,
    welcome: { en: "Welcome, {name}!", ta: "வணக்கம், {name}!" } as BiStr,
    schemesForYou: { en: "Schemes eligible for you", ta: "உங்களுக்கு தகுதியான திட்டங்கள்" } as BiStr,
    categoriesTitle: { en: "Scheme Categories", ta: "திட்ட வகைகள்" } as BiStr,
    schemesCount: { en: "{count} Schemes", ta: "{count} திட்டங்கள்" } as BiStr,
    savedSchemes: { en: "Saved Schemes", ta: "சேமித்த திட்டங்கள்" } as BiStr,
    myApplications: { en: "My Applications", ta: "என் விண்ணப்பங்கள்" } as BiStr,
    nearbyHelp: { en: "Nearby Help Centres", ta: "அருகிலுள்ள உதவி மையங்கள்" } as BiStr,
    lastSync: { en: "Last updated: {time}", ta: "கடைசியாக புதுப்பிக்கப்பட்டது: {time}" } as BiStr,
    quickActions: { en: "Quick Actions", ta: "விரைவு செயல்கள்" } as BiStr,
    noSchemes: { en: "No eligible schemes found", ta: "தகுதியான திட்டங்கள் இல்லை" } as BiStr,
    updateProfile: { en: "Update your profile to find schemes", ta: "திட்டங்களைக் கண்டறிய சுயவிவரத்தைப் புதுப்பிக்கவும்" } as BiStr,
  },

  // ── Category ─────────────────────────────────────────────────────────
  category: {
    eligibleCount: { en: "You are eligible for {count} schemes", ta: "உங்களுக்கு {count} திட்டங்கள் தகுதி உள்ளது" } as BiStr,
    noSchemes: { en: "No eligible schemes in this category", ta: "இந்த வகையில் தகுதியான திட்டங்கள் இல்லை" } as BiStr,
    updateProfile: { en: "Update your profile to find more schemes", ta: "மேலும் திட்டங்களைக் கண்டறிய உங்கள் சுயவிவரத்தை புதுப்பிக்கவும்" } as BiStr,
    stateScheme: { en: "State", ta: "மாநிலம்" } as BiStr,
    centralScheme: { en: "Central", ta: "மத்தியம்" } as BiStr,
  },

  // ── Scheme Detail ────────────────────────────────────────────────────
  schemeDetail: {
    benefits: { en: "What You Get", ta: "நீங்கள் பெறுவது" } as BiStr,
    eligibility: { en: "Eligibility Criteria", ta: "தகுதி நிபந்தனைகள்" } as BiStr,
    documents: { en: "Documents Required", ta: "தேவையான ஆவணங்கள்" } as BiStr,
    mandatory: { en: "Mandatory", ta: "கட்டாயம்" } as BiStr,
    myNotes: { en: "My Notes", ta: "என் குறிப்புகள்" } as BiStr,
    notesPlaceholder: { en: "Add notes, reference numbers...", ta: "குறிப்புகள், பதிவு எண் சேர்க்கவும்..." } as BiStr,
    helpline: { en: "Helpline", ta: "உதவி எண்" } as BiStr,
    applyNow: { en: "Apply Now", ta: "இப்போதே விண்ணப்பிக்கவும்" } as BiStr,
    goingToApply: { en: "Going to application page...", ta: "விண்ணப்ப பக்கத்திற்கு செல்கிறோம்..." } as BiStr,
    didYouApply: { en: "Did you apply?", ta: "விண்ணப்பித்தீர்களா?" } as BiStr,
    yesApplied: { en: "Yes, I applied", ta: "ஆம், விண்ணப்பித்தேன்" } as BiStr,
    noLater: { en: "No, I'll apply later", ta: "இல்லை, பிறகு விண்ணப்பிக்கிறேன்" } as BiStr,
    saved: { en: "Scheme saved!", ta: "திட்டம் சேமிக்கப்பட்டது!" } as BiStr,
    unsaved: { en: "Scheme removed from saved", ta: "திட்டம் சேமிப்பிலிருந்து நீக்கப்பட்டது" } as BiStr,
    applied: { en: "Marked as applied!", ta: "விண்ணப்பித்ததாக குறிக்கப்பட்டது!" } as BiStr,
    listen: { en: "Listen", ta: "கேளுங்கள்" } as BiStr,
    share: { en: "Share", ta: "பகிர்" } as BiStr,
    department: { en: "Department", ta: "துறை" } as BiStr,
    eligibilityMatch: { en: "{pct}% Match", ta: "{pct}% பொருத்தம்" } as BiStr,
    callHelpline: { en: "Call", ta: "அழை" } as BiStr,
  },

  // ── Saved Schemes ────────────────────────────────────────────────────
  saved: {
    title: { en: "Saved Schemes", ta: "சேமித்த திட்டங்கள்" } as BiStr,
    count: { en: "{count} schemes saved", ta: "{count} திட்டங்கள் சேமிக்கப்பட்டுள்ளன" } as BiStr,
    empty: { en: "You haven't saved any schemes yet", ta: "நீங்கள் எந்த திட்டத்தையும் சேமிக்கவில்லை" } as BiStr,
    emptyHint: { en: "Tap the bookmark icon on any scheme to save it", ta: "திட்ட பக்கத்தில் உள்ள சேமி பொத்தானை அழுத்துங்கள்" } as BiStr,
    goHome: { en: "Browse Schemes", ta: "திட்டங்களை காண" } as BiStr,
    sortRecent: { en: "Recently Saved", ta: "சமீபத்தில் சேமித்தது" } as BiStr,
    sortCategory: { en: "Category", ta: "வகை" } as BiStr,
    sortAlpha: { en: "A-Z", ta: "அ-ஃ" } as BiStr,
    savedDate: { en: "Saved: {date}", ta: "சேமித்த தேதி: {date}" } as BiStr,
    applyNow: { en: "Apply Now", ta: "விண்ணப்பிக்க" } as BiStr,
    removeSaved: { en: "Remove", ta: "நீக்கு" } as BiStr,
    appliedStatus: { en: "Applied: {status}", ta: "விண்ணப்பித்தீர்கள்: {status}" } as BiStr,
    approvedRemove: { en: "This scheme is approved. Remove from saved?", ta: "இந்த திட்டம் அனுமதிக்கப்பட்டது. சேமித்த பட்டியலிலிருந்து நீக்கலாமா?" } as BiStr,
  },

  // ── Applications ─────────────────────────────────────────────────────
  applications: {
    title: { en: "My Applications", ta: "என் விண்ணப்பங்கள்" } as BiStr,
    all: { en: "All", ta: "அனைத்தும்" } as BiStr,
    applied: { en: "Applied", ta: "விண்ணப்பித்தது" } as BiStr,
    pending: { en: "Pending", ta: "நிலுவையில்" } as BiStr,
    approved: { en: "Approved", ta: "அங்கீகரிக்கப்பட்டது" } as BiStr,
    rejected: { en: "Rejected", ta: "நிராகரிக்கப்பட்டது" } as BiStr,
    appliedDate: { en: "Applied: {date}", ta: "விண்ணப்பித்த தேதி: {date}" } as BiStr,
    updateStatus: { en: "Update Status", ta: "நிலையை புதுப்பி" } as BiStr,
    updateStatusTitle: { en: "Update application status", ta: "விண்ணப்ப நிலையை புதுப்பிக்கவும்" } as BiStr,
    viewScheme: { en: "View Scheme", ta: "திட்டத்தைப் பார்" } as BiStr,
    empty: { en: "No applications yet", ta: "விண்ணப்பங்கள் இல்லை" } as BiStr,
    emptyHint: { en: "Apply for eligible schemes to track them here", ta: "இங்கு கண்காணிக்க தகுதியான திட்டங்களுக்கு விண்ணப்பிக்கவும்" } as BiStr,
    dontWorry: { en: "Don't worry! You can try again", ta: "கவலைப்படாதீர்கள்! மீண்டும் முயற்சிக்கலாம்" } as BiStr,
    statusUpdated: { en: "Status updated!", ta: "நிலை புதுப்பிக்கப்பட்டது!" } as BiStr,
    daysSince: { en: "{days} days since applied", ta: "விண்ணப்பித்து {days} நாட்கள் ஆனது" } as BiStr,
    applyAgain: { en: "Apply Again", ta: "மீண்டும் விண்ணப்பிக்க" } as BiStr,
    similarSchemes: { en: "Similar Schemes", ta: "இதுபோன்ற திட்டங்கள்" } as BiStr,
    callHelp: { en: "Call for help", ta: "உதவிக்கு அழைக்கவும்" } as BiStr,
    addApplication: { en: "+ Add Application", ta: "+ திட்டம் சேர்க்க" } as BiStr,
    removeTracker: { en: "Remove from tracker", ta: "கண்காணிப்பிலிருந்து நீக்கு" } as BiStr,
    timeline: { en: "Timeline", ta: "காலவரிசை" } as BiStr,
    docsSubmitted: { en: "Documents Submitted", ta: "சமர்ப்பித்த ஆவணங்கள்" } as BiStr,
  },

  // ── Notifications ────────────────────────────────────────────────────
  notifications: {
    title: { en: "Notifications", ta: "அறிவிப்புகள்" } as BiStr,
    empty: { en: "No notifications", ta: "அறிவிப்புகள் இல்லை" } as BiStr,
    clearAll: { en: "Mark all as read", ta: "அனைத்தையும் படித்தவையாக குறி" } as BiStr,
    markRead: { en: "Mark as read", ta: "படித்ததாகக் குறி" } as BiStr,
    permissionTitle: { en: "Enable Notifications", ta: "அறிவிப்புகளை இயக்கு" } as BiStr,
    permissionMsg: { en: "Get notified about new eligible schemes", ta: "புதிய திட்டங்கள் பற்றி அறிய அனுமதி வழங்கவும்" } as BiStr,
    minutesAgo: { en: "A few minutes ago", ta: "சில நிமிடங்கள் முன்" } as BiStr,
    hoursAgo: { en: "{n} hours ago", ta: "{n} மணி முன்" } as BiStr,
    daysAgo: { en: "{n} days ago", ta: "{n} நாட்கள் முன்" } as BiStr,
    newScheme: { en: "New Scheme Available! 🎉", ta: "புதிய திட்டம் வந்தது! 🎉" } as BiStr,
    eligibilityChange: { en: "You Are Now Eligible! ✅", ta: "நீங்கள் தகுதியானவர்! ✅" } as BiStr,
    deadlineAlert: { en: "Deadline Approaching ⏰", ta: "கடைசி தேதி நெருங்குகிறது ⏰" } as BiStr,
    statusReminder: { en: "Application Status? 📋", ta: "விண்ணப்ப நிலை? 📋" } as BiStr,
    prefTitle: { en: "Notification Settings", ta: "அறிவிப்பு அமைப்புகள்" } as BiStr,
    prefNewScheme: { en: "New Schemes", ta: "புதிய திட்டங்கள்" } as BiStr,
    prefEligibility: { en: "Eligibility Changes", ta: "தகுதி மாற்றங்கள்" } as BiStr,
    prefDeadline: { en: "Deadline Alerts", ta: "கடைசி தேதி எச்சரிக்கை" } as BiStr,
    prefStatus: { en: "Application Reminders", ta: "விண்ணப்ப நினைவூட்டல்" } as BiStr,
  },

  // ── Profile ──────────────────────────────────────────────────────────
  profile: {
    title: { en: "My Profile", ta: "என் சுயவிவரம்" } as BiStr,
    changePhoto: { en: "Change Photo", ta: "புகைப்படத்தை மாற்றவும்" } as BiStr,
    saveChanges: { en: "Save Changes", ta: "மாற்றங்களைச் சேமிக்கவும்" } as BiStr,
    saved: { en: "Changes saved!", ta: "மாற்றங்கள் சேமிக்கப்பட்டன!" } as BiStr,
    completeness: { en: "Profile {pct}% complete", ta: "சுயவிவரம் {pct}% முழுமையானது" } as BiStr,
    personalDetails: { en: "Personal Details", ta: "தனிப்பட்ட விவரங்கள்" } as BiStr,
    locationDetails: { en: "Location Details", ta: "இருப்பிட விவரங்கள்" } as BiStr,
    communityDetails: { en: "Community Details", ta: "சமூக விவரங்கள்" } as BiStr,
    economicDetails: { en: "Economic Details", ta: "பொருளாதார விவரங்கள்" } as BiStr,
    employmentDetails: { en: "Employment Details", ta: "வேலைவாய்ப்பு விவரங்கள்" } as BiStr,
    educationDetails: { en: "Education Details", ta: "கல்வி விவரங்கள்" } as BiStr,
    assetDetails: { en: "Asset Details", ta: "சொத்து விவரங்கள்" } as BiStr,
    specialCategories: { en: "Special Categories", ta: "சிறப்பு வகைகள்" } as BiStr,
    childrenDetails: { en: "Children Details", ta: "குழந்தைகள் விவரங்கள்" } as BiStr,
    agricultureDetails: { en: "Agriculture Details", ta: "விவசாய விவரங்கள்" } as BiStr,
    deleteAccount: { en: "Delete Account", ta: "கணக்கை நீக்கு" } as BiStr,
    deleteConfirm: { en: "Are you sure? This cannot be undone.", ta: "நிச்சயமா? இது மீண்டும் செய்ய இயலாது." } as BiStr,
  },

  // ── Tab Labels ───────────────────────────────────────────────────────
  tabs: {
    home: { en: "Home", ta: "முகப்பு" } as BiStr,
    search: { en: "Search", ta: "தேடு" } as BiStr,
    notes: { en: "Notes", ta: "குறிப்புகள்" } as BiStr,
    applications: { en: "Applications", ta: "விண்ணப்பங்கள்" } as BiStr,
    notifications: { en: "Alerts", ta: "அறிவிப்பு" } as BiStr,
    profile: { en: "Profile", ta: "சுயவிவரம்" } as BiStr,
  },

  // ── Category Names ───────────────────────────────────────────────────
  categories: {
    agriculture: { en: "Agriculture", ta: "விவசாயம்" } as BiStr,
    health: { en: "Health", ta: "சுகாதாரம்" } as BiStr,
    education: { en: "Education", ta: "கல்வி" } as BiStr,
    womenWelfare: { en: "Women Welfare", ta: "பெண்கள் நலன்" } as BiStr,
    socialWelfare: { en: "Social Welfare", ta: "சமூக நலன்" } as BiStr,
    housing: { en: "Housing", ta: "வீட்டுவசதி" } as BiStr,
    employment: { en: "Employment", ta: "வேலைவாய்ப்பு" } as BiStr,
    differentlyAbled: { en: "Differently Abled", ta: "மாற்றுத்திறனாளி" } as BiStr,
  },

  // ── Search ───────────────────────────────────────────────────────────
  search: {
    placeholder: { en: "Search schemes...", ta: "திட்டங்களை தேடுங்கள்..." } as BiStr,
    recentSearches: { en: "Recent Searches", ta: "சமீபத்திய தேடல்கள்" } as BiStr,
    clearRecent: { en: "Clear All", ta: "அனைத்தையும் நீக்கு" } as BiStr,
    categoriesTitle: { en: "Categories", ta: "வகைகள்" } as BiStr,
    resultsCount: { en: "Found {count} schemes", ta: "{count} திட்டங்கள் கிடைத்தன" } as BiStr,
    noResults: { en: "No schemes found for '{query}'", ta: "'{query}' க்கு எந்த திட்டமும் இல்லை" } as BiStr,
    tryDifferent: { en: "Try searching with different words", ta: "வேறு வார்த்தைகளில் தேடுங்கள்" } as BiStr,
    listening: { en: "Listening...", ta: "பேசுங்கள்..." } as BiStr,
    speak: { en: "Speak", ta: "பேசுங்கள்" } as BiStr,
    eligible: { en: "Eligible", ta: "தகுதியானவர்" } as BiStr,
    almostEligible: { en: "Almost Eligible", ta: "கிட்டத்தட்ட தகுதி" } as BiStr,
    partialEligible: { en: "Partial", ta: "பகுதி தகுதி" } as BiStr,
    notEligible: { en: "Not Eligible", ta: "தகுதியற்றவர்" } as BiStr,
    eligibilityPct: { en: "{pct}% Eligibility", ta: "{pct}% தகுதி" } as BiStr,
    showMore: { en: "Show more", ta: "மேலும் காட்டு" } as BiStr,
    showLess: { en: "Show less", ta: "குறைவாக காட்டு" } as BiStr,
    filterTitle: { en: "Filters", ta: "வடிகட்டிகள்" } as BiStr,
    filterCategory: { en: "Category", ta: "வகை" } as BiStr,
    filterLaunchedBy: { en: "Launched By", ta: "தொடங்கியது" } as BiStr,
    filterBoth: { en: "Both", ta: "இரண்டும்" } as BiStr,
    filterSortBy: { en: "Sort By", ta: "வரிசைப்படுத்து" } as BiStr,
    sortEligibility: { en: "Eligibility %", ta: "தகுதி %" } as BiStr,
    sortNewest: { en: "Newest First", ta: "புதியவை முதலில்" } as BiStr,
    sortAlpha: { en: "A-Z", ta: "அ-ஃ" } as BiStr,
    applyFilters: { en: "Apply Filters", ta: "வடிகட்டிகளை பயன்படுத்து" } as BiStr,
    clearFilters: { en: "Clear Filters", ta: "வடிகட்டிகளை நீக்கு" } as BiStr,
    notEligibleBanner: { en: "You are currently not eligible for this scheme", ta: "நீங்கள் இந்த திட்டத்திற்கு தற்போது தகுதியற்றவர்" } as BiStr,
    popularSchemes: { en: "Popular Schemes", ta: "பிரபலமான திட்டங்கள்" } as BiStr,
  },

  // ── Help Centers ────────────────────────────────────────────────────
  helpCenters: {
    title: { en: "Nearby Help Centers", ta: "அருகிலுள்ள உதவி மையங்கள்" } as BiStr,
    locationFound: { en: "Your location detected ✅", ta: "உங்கள் இடம் கண்டறியப்பட்டது ✅" } as BiStr,
    locationFallback: { en: "Showing centers in your district", ta: "இடம் கண்டறியப்படவில்லை — மாவட்டம் மூலம் காட்டுகிறோம்" } as BiStr,
    locationPermission: { en: "Location permission needed to find nearby centers", ta: "அருகிலுள்ள உதவி மையங்களை காண இடம் அனுமதி வேண்டும்" } as BiStr,
    filterAll: { en: "All", ta: "அனைத்தும்" } as BiStr,
    filterCSC: { en: "CSC", ta: "CSC" } as BiStr,
    filterTaluk: { en: "Taluk", ta: "தாலுகா" } as BiStr,
    filterDistrict: { en: "District", ta: "மாவட்டம்" } as BiStr,
    listView: { en: "List", ta: "பட்டியல்" } as BiStr,
    mapView: { en: "Map", ta: "வரைபடம்" } as BiStr,
    distance: { en: "{dist} away", ta: "{dist} தூரம்" } as BiStr,
    call: { en: "Call", ta: "அழைக்க" } as BiStr,
    directions: { en: "Directions", ta: "வழி காட்டு" } as BiStr,
    calling: { en: "Calling...", ta: "அழைக்கிறோம்..." } as BiStr,
    navigating: { en: "Opening directions...", ta: "வழி காட்டுகிறோம்..." } as BiStr,
    openNow: { en: "Open now", ta: "இப்போது திறந்துள்ளது" } as BiStr,
    closedNow: { en: "Closed now", ta: "இப்போது மூடியுள்ளது" } as BiStr,
    searchPlaceholder: { en: "Search centers...", ta: "மையங்களை தேடுங்கள்..." } as BiStr,
    noCenters: { en: "No centers found", ta: "மையங்கள் இல்லை" } as BiStr,
    centersNearby: { en: "{count} centers nearby", ta: "{count} மையங்கள் அருகில் உள்ளன" } as BiStr,
    nearestCenter: { en: "Nearest: {dist}", ta: "அருகில் {dist} தூரத்தில்" } as BiStr,
    selectDistrict: { en: "Select your district", ta: "உங்கள் மாவட்டத்தைத் தேர்வு செய்யவும்" } as BiStr,
    offline: { en: "No connection. Showing cached centers.", ta: "இணைப்பு இல்லை. கடைசியாக ஏற்றிய மையங்களை காட்டுகிறோம்" } as BiStr,
    yourLocation: { en: "Your location", ta: "நீங்கள் இருக்கும் இடம்" } as BiStr,
  },

  // ── Chatbot ─────────────────────────────────────────────────────────
  chatbot: {
    title: { en: "Namma Helper", ta: "நம்ம உதவியாளர்" } as BiStr,
    subtitle: { en: "Ask about schemes", ta: "திட்டங்கள் பற்றி கேளுங்கள்" } as BiStr,
    welcome: { en: "Hi! I'm Namma Helper 🤖\nAsk me about government schemes you're eligible for.", ta: "வணக்கம்! நான் நம்ம உதவியாளர் 🤖\nஉங்களுக்கான அரசு திட்டங்கள் பற்றி கேளுங்கள்." } as BiStr,
    suggestions: { en: "Try asking:", ta: "இவற்றை கேளுங்கள்:" } as BiStr,
    inputPlaceholder: { en: "Ask a question...", ta: "கேள்வி கேளுங்கள்..." } as BiStr,
    typing: { en: "Namma Helper is typing...", ta: "நம்ம உதவியாளர் பதில் சொல்கிறார்..." } as BiStr,
    error: { en: "An error occurred. Please try again.", ta: "பிழை ஏற்பட்டது. மீண்டும் முயற்சிக்கவும்." } as BiStr,
    rateLimit: { en: "Please wait a moment and try again.", ta: "சற்று நேரம் கழித்து மீண்டும் கேளுங்கள்." } as BiStr,
    noConnection: { en: "No connection. Please try again.", ta: "இணைப்பு இல்லை. மீண்டும் முயற்சிக்கவும்." } as BiStr,
  },

  // ── Floating Bot ────────────────────────────────────────────────────
  floatingBot: {
    title: { en: "Namma Helper", ta: "நம்ம உதவியாளர்" } as BiStr,
    applyTitle: { en: "Apply Now", ta: "விண்ணப்பிக்கவும்" } as BiStr,
    needHelp: { en: "Need help?", ta: "உதவி வேண்டுமா?" } as BiStr,
    inputPlaceholder: { en: "Ask about this form...", ta: "இந்த படிவம் பற்றி கேளுங்கள்..." } as BiStr,
    loading: { en: "Loading portal...", ta: "இணையதளம் ஏற்றுகிறது..." } as BiStr,
    appliedQuestion: { en: "Was your application submitted?", ta: "விண்ணப்பம் சமர்ப்பிக்கப்பட்டதா?" } as BiStr,
    appliedYes: { en: "Yes, submitted!", ta: "ஆம், சமர்ப்பித்தேன்!" } as BiStr,
    appliedNo: { en: "No, not yet", ta: "இல்லை, இன்னும் இல்லை" } as BiStr,
    externalBrowser: { en: "Opening in external browser. Come back after applying.", ta: "வெளி உலாவியில் திறக்கப்படுகிறது. விண்ணப்பித்த பின் திரும்பி வாருங்கள்." } as BiStr,
    restoreToast: { en: "Tap 🤖 to restore helper", ta: "உதவியாளரை மீண்டும் காண 🤖 அழுத்துங்கள்" } as BiStr,
  },

  // ── Empty States ────────────────────────────────────────────────────
  empty: {
    noSchemes: { en: "No eligible schemes found", ta: "தகுதியான திட்டங்கள் இல்லை" } as BiStr,
    noSchemesHint: { en: "Update your profile to discover more schemes", ta: "மேலும் திட்டங்களைக் கண்டறிய உங்கள் சுயவிவரத்தைப் புதுப்பிக்கவும்" } as BiStr,
    noSaved: { en: "No saved schemes yet", ta: "இன்னும் சேமிக்கப்பட்ட திட்டங்கள் இல்லை" } as BiStr,
    noSavedHint: { en: "Tap the bookmark icon on any scheme to save it", ta: "சேமிக்க ஏதேனும் திட்டத்தின் பக்கத்தில் 🏷️ அழுத்துங்கள்" } as BiStr,
    noApplications: { en: "No applications yet", ta: "இன்னும் விண்ணப்பங்கள் இல்லை" } as BiStr,
    noApplicationsHint: { en: "Apply for schemes and track your progress here", ta: "திட்டங்களுக்கு விண்ணப்பிக்கவும், நிலையை இங்கே கண்காணிக்கவும்" } as BiStr,
    noNotifications: { en: "No notifications yet", ta: "இன்னும் அறிவிப்புகள் இல்லை" } as BiStr,
    noNotificationsHint: { en: "We'll notify you about new schemes and updates", ta: "புதிய திட்டங்கள் மற்றும் புதுப்பிப்புகள் பற்றி அறிவிப்போம்" } as BiStr,
    noSearchResults: { en: "No results found", ta: "முடிவுகள் எதுவும் இல்லை" } as BiStr,
    noSearchResultsHint: { en: "Try a different search term", ta: "வேறு சொல்லில் தேடுங்கள்" } as BiStr,
    noCenters: { en: "No help centers nearby", ta: "அருகில் உதவி மையங்கள் இல்லை" } as BiStr,
    noCentersHint: { en: "Try selecting a different district", ta: "வேறு மாவட்டத்தைத் தேர்ந்தெடுக்கவும்" } as BiStr,
  },

  // ── Error Messages ──────────────────────────────────────────────────
  errors: {
    network: { en: "No connection. Please check your internet.", ta: "இணைப்பு இல்லை. உங்கள் இணையதள இணைப்பை சரிபாருங்கள்." } as BiStr,
    server: { en: "Service temporarily unavailable. Try again shortly.", ta: "சேவை தற்காலிகமாக கிடைக்கவில்லை. சற்று நேரம் கழித்து முயற்சிக்கவும்." } as BiStr,
    notFound: { en: "Information not available", ta: "தகவல் கிடைக்கவில்லை" } as BiStr,
    generic: { en: "Something went wrong. Please try again.", ta: "ஏதோ தவறு நடந்தது. மீண்டும் முயற்சிக்கவும்." } as BiStr,
    retry: { en: "Retry", ta: "மீண்டும் முயற்சி" } as BiStr,
  },
} as const;

export type Language = "en" | "ta";

export default Strings;
