

export const wedding = {
  groom: "Nishant Gupta",
  bride: "Shalini Gupta",
  groomFirst: "Nishant",
  brideFirst: "Shalini",
  dates: "29 January to 2 February 2027",
  places: "Pichhore and Datia, Madhya Pradesh",
  firstDay: "2027-01-29",
  lastDay: "2027-02-02",
};

const balajiGarden = {
  place: "Poddar Garden, Pichhore",
  station: "Dabra (MP)",
  mapUrl: "https://maps.app.goo.gl/FFGHBSi86vbCrwRQ6?g_st=aw",
};


export const events = [
  { id: "haldi", name: "Haldi", time: "", day: "29", month: "January", weekday: "Friday", ...balajiGarden },
  { id: "mehendi", name: "Mehendi", time: "", day: "30", month: "January", weekday: "Saturday", place: "Pichhore, MP", station: "Dabra (MP)" },
  { id: "wedding", name: "Engagement & Wedding", time: "", day: "31", month: "January", weekday: "Sunday", place: "Gayatri Garden, Datia", nearestLocation: "Datia (MP)", mapAddress: "Gayatri Garden, Datia, Madhya Pradesh" },
  { id: "vidai", name: "Nav Badhu Aagman", time: "", day: "01", month: "February", weekday: "Monday" },
  { id: "sangeet", name: "Sangeet", time: "", day: "02", month: "February", weekday: "Tuesday", ...balajiGarden },
];


const tab = (id, env) => ({ ...events.find((e) => e.id === id), env, folder: events.find((e) => e.id === id).name });
export const functions = [
  tab("haldi", "DRIVE_FOLDER_HALDI"),
  tab("mehendi", "DRIVE_FOLDER_MEHENDI"),
  tab("wedding", "DRIVE_FOLDER_WEDDING"),
  { ...tab("vidai", "DRIVE_FOLDER_VIDAI"), name: "Badhu Aagman", folder: "Badhu Aagman" },
  tab("sangeet", "DRIVE_FOLDER_SANGEET"),
];


export const family = [
  { photo: "father", name: "Kamal Kishore Gupta", relation: "Groom's father", art: "elder" },
  { photo: "mother", name: "Nisha Gupta", relation: "Groom's mother", art: "lady", optimizePhoto: true },
  { photo: "uncle", name: "Rameshwar Gupta", relation: "Groom's uncle", art: "elder" },
  { photo: "aunt", name: "Babli Gupta", relation: "Groom's aunt", art: "lady" },
  { photo: "uncle-2", name: "Manoj Gupta", relation: "Groom's uncle", group: "parents", art: "elder", photoPosition: "center top" },
  { photo: "aunt-2", name: "Rani Gupta", relation: "Groom's aunt", group: "parents", art: "lady" },
  { photo: "elder-brother", name: "Akash Gupta", relation: "Elder brother", art: "man" },
  { photo: "bhabhi", name: "Priya Gupta", relation: "Bhabhi", art: "woman", photoPosition: "50% 9%" },
  { photo: "younger-brother", name: "Dhruv Gupta", relation: "Younger brother", preview: "Groom's brother", art: "man" },
  { photo: "younger-brother-2", name: "Lucky Gupta", relation: "Younger brother", art: "man" },
  { photo: "younger-brother-3", name: "Rohit Gupta", relation: "Younger brother", art: "man" },
  { photo: "elder-sister", name: "Akansha Gupta", relation: "Elder sister", art: "woman", photoPosition: "center top" },
  { photo: "jijaji", useFirstName: false, name: "Akash Agrawal", relation: "Jijaji", art: "man" },
  { photo: "elder-sister-3", name: "Anju Gupta", relation: "Elder sister", art: "woman" },
  { photo: "elder-sister-2", name: "Sunita Gupta", relation: "Elder sister", art: "woman" },

  { photo: "younger-sister", name: "Nirali Gupta", relation: "Younger sister", preview: "Groom's sister", art: "woman" },
  { photo: "younger-sister", name: "Sanskriti Gupta", relation: "Younger sister", art: "woman", photoPosition: "center top" },
  { photo: "nephew", name: "Namah Gupta", relation: "Nephew", group: "nephews-nieces", art: "man" },
  { photo: "nephew-2", name: "Aryan Gupta", relation: "Nephew", group: "nephews-nieces", art: "man" },
  { photo: "niece", name: "Aastha Gupta", relation: "Niece", group: "nephews-nieces", art: "woman" },
  { photo: "niece-2", name: "Shradha Gupta", relation: "Niece", group: "nephews-nieces", art: "woman" },
];


export const contact = {
  address: " Dubey ji wali gali, Bada bazar pichhore, Dabra, Gwalior, Madhya Pradesh - 475115",

  people: [
    { name: "Groom's father", phone: "9601618400" },
    { name: "Groom's uncle", phone: "9826940121" },
    { name: "Groom's brother", phone: "8602958828" },
    { name: "Groom's brother", phone: "8839622103" },
  ],
};

export const MAX_UPLOAD = 100;
