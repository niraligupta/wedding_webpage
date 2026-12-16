// Website ka saara text yahin se badla ja sakta hai.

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

// Poora program. Hero slider aur schedule dono isi list se bante hain.
export const events = [
  { id: "haldi", name: "Haldi", day: "29", month: "January", weekday: "Friday", place: "Pichhore, MP", station: "Dabra (MP)" },
  { id: "mehendi", name: "Mehendi", day: "30", month: "January", weekday: "Saturday", place: "Pichhore, MP", station: "Dabra (MP)" },
  { id: "wedding", name: "Engagement & Wedding", day: "31", month: "January", weekday: "Sunday", place: "Gayatri Garden, Datiya", nearestLocation: "Datiya (MP)", mapAddress: "Gayatri Garden, Datia, Madhya Pradesh" },
  { id: "vidai", name: "Vidai", day: "1", month: "February", weekday: "Monday" },
  { id: "sangeet", name: "Sangeet", day: "2", month: "February", weekday: "Tuesday", place: "Pichhore, MP", station: "Dabra (MP)" },
];

// Photo page ki tabs. `env` us function ke Google Drive folder ki ID hai.
const tab = (id, env) => ({ ...events.find((e) => e.id === id), env, folder: events.find((e) => e.id === id).name });
export const functions = [
  tab("haldi", "DRIVE_FOLDER_HALDI"),
  tab("mehendi", "DRIVE_FOLDER_MEHENDI"),
  tab("wedding", "DRIVE_FOLDER_WEDDING"),
  tab("sangeet", "DRIVE_FOLDER_SANGEET"),
];


export const family = [
  { photo: "father", name: "Kamal Kishore Gupta", relation: "Groom's father", art: "elder" },
  { photo: "mother", name: "Nisha Gupta", relation: "Groom's mother", art: "lady" },
  { photo: "uncle", name: "Rameshewer Gupta", relation: "Groom's uncle", art: "elder" },
  { photo: "aunt", name: "Babli Gupta", relation: "Groom's aunt", art: "lady" },
  { photo: "uncle", name: "Manoj Gupta", relation: "Groom's uncle", art: "elder" },
  { photo: "aunt", name: "Rani Gupta", relation: "Groom's aunt", art: "lady" },
  { photo: "elder-brother", name: "Akash Gupta", relation: "Elder brother", art: "man" },
  { photo: "bhabhi", name: "Priya Gupta", relation: "Bhabhi", art: "woman" },
  { photo: "younger-brother", name: "Dhruv Gupta", relation: "Younger brother", preview: "Groom's brother", art: "man" },
  { photo: "younger-brother", name: "Lucky Gupta", relation: "Younger brother", art: "man" },
  { photo: "younger-brother", name: "Rohit Gupta", relation: "Younger brother", art: "man" },
  { photo: "elder-sister", name: "Akansha Gupta", relation: "Didi", art: "woman" },
  { photo: "jijaji", name: "Akash Gupta", relation: "Jijaji", art: "man" },
  { photo: "younger-sister", name: "Nirali Gupta", relation: "Didi", preview: "Groom's sister", art: "woman" },
];


export const contact = {
  address: " Dubey ji wali gali, Bada bazar pichhore, Dabra, Gwalior, Madhya Pradesh", // Ghar ka poora address
  town: "Pichhore, Madhya Pradesh",
  people: [
    { name: "Groom's father", phone: "9601618400" },
    { name: "Groom's mother", phone: "8819069101" },
    { name: "Groom's brother", phone: "8602958828" },
    { name: "Groom's sister", phone: "8269504267" },
  ],
};

export const MAX_UPLOAD = 100;
