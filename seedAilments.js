const mongoose = require("mongoose");
require("dotenv").config();
const AilmentCategory = require("./models/aliment");

const ailments = [
  {
    title: "Fever",
    icon: "🌡️",
    description: "High body temperature, often accompanied by chills and sweating",
    estimatedCost: "50.00",
    color: "#FF6B6B",
  },
  {
    title: "Headache",
    icon: "🤕",
    description: "Pain in the head or upper neck, can be mild to severe",
    estimatedCost: "40.00",
    color: "#4ECDC4",
  },
  {
    title: "Cough & Cold",
    icon: "🤧",
    description: "Respiratory symptoms including coughing, sneezing, and nasal congestion",
    estimatedCost: "45.00",
    color: "#95E1D3",
  },
  {
    title: "Stomach Pain",
    icon: "🤢",
    description: "Abdominal discomfort or pain, can indicate various digestive issues",
    estimatedCost: "55.00",
    color: "#F38181",
  },
  {
    title: "Back Pain",
    icon: "🦴",
    description: "Pain in the back region, can be acute or chronic",
    estimatedCost: "60.00",
    color: "#AA96DA",
  },
  {
    title: "Skin Rash",
    icon: "🔴",
    description: "Irritated or inflamed skin, can be caused by allergies or infections",
    estimatedCost: "50.00",
    color: "#FCBAD3",
  },
  {
    title: "Eye Problem",
    icon: "👁️",
    description: "Issues with vision, eye irritation, or eye infections",
    estimatedCost: "65.00",
    color: "#A8E6CF",
  },
  {
    title: "Ear Pain",
    icon: "👂",
    description: "Discomfort or pain in the ear, often related to infections",
    estimatedCost: "55.00",
    color: "#FFD3A5",
  },
  {
    title: "Sore Throat",
    icon: "😷",
    description: "Pain, scratchiness, or irritation of the throat",
    estimatedCost: "45.00",
    color: "#FFAAA5",
  },
  {
    title: "Joint Pain",
    icon: "🦵",
    description: "Pain in joints, can be caused by arthritis or injury",
    estimatedCost: "70.00",
    color: "#A8DADC",
  },
  {
    title: "Chest Pain",
    icon: "❤️",
    description: "Discomfort in the chest area, requires immediate attention",
    estimatedCost: "80.00",
    color: "#E63946",
  },
  {
    title: "Dizziness",
    icon: "🌀",
    description: "Feeling of lightheadedness or unsteadiness",
    estimatedCost: "50.00",
    color: "#F1FAEE",
  },
  {
    title: "Nausea",
    icon: "🤮",
    description: "Feeling of sickness with an inclination to vomit",
    estimatedCost: "45.00",
    color: "#A8D8EA",
  },
  {
    title: "Urinary Problem",
    icon: "🚽",
    description: "Issues with urination including pain, frequency, or urgency",
    estimatedCost: "60.00",
    color: "#FFB6C1",
  },
  {
    title: "Wound Care",
    icon: "🩹",
    description: "Treatment for cuts, burns, or other injuries requiring medical attention",
    estimatedCost: "55.00",
    color: "#FF6B9D",
  },
  {
    title: "Allergy",
    icon: "🌿",
    description: "Allergic reactions to food, medication, or environmental factors",
    estimatedCost: "50.00",
    color: "#C7F5D9",
  },
  {
    title: "Diabetes Check",
    icon: "💉",
    description: "Blood sugar monitoring and diabetes management consultation",
    estimatedCost: "75.00",
    color: "#FFD93D",
  },
  {
    title: "Blood Pressure",
    icon: "🩺",
    description: "Hypertension or hypotension monitoring and management",
    estimatedCost: "50.00",
    color: "#6BCB77",
  },
  {
    title: "Mental Health",
    icon: "🧠",
    description: "Anxiety, depression, or other mental health concerns",
    estimatedCost: "100.00",
    color: "#4D96FF",
  },
  {
    title: "General Checkup",
    icon: "🏥",
    description: "Routine health examination and general medical consultation",
    estimatedCost: "60.00",
    color: "#9B59B6",
  },
];

async function seedAilments() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI, {
      //useNewUrlParser: true,
      //useUnifiedTopology: true,
    });
    console.log("Connected to MongoDB");

    // Clear existing ailments (optional - remove if you want to keep existing data)
    // await AilmentCategory.deleteMany({});
    // console.log("Cleared existing ailments");

    // Check if ailments already exist
    const existingCount = await AilmentCategory.countDocuments();
    if (existingCount > 0) {
      console.log(`Found ${existingCount} existing ailments. Skipping seed or use deleteMany to clear first.`);
      console.log("To replace all ailments, uncomment the deleteMany line in the script.");
    }

    // Insert ailments (skip duplicates based on title)
    let inserted = 0;
    let skipped = 0;

    for (const ailment of ailments) {
      const existing = await AilmentCategory.findOne({ title: ailment.title });
      if (!existing) {
        await AilmentCategory.create(ailment);
        inserted++;
        console.log(`✓ Inserted: ${ailment.title}`);
      } else {
        skipped++;
        console.log(`⊘ Skipped (already exists): ${ailment.title}`);
      }
    }

    console.log(`\n✅ Seed completed!`);
    console.log(`   Inserted: ${inserted} new ailments`);
    console.log(`   Skipped: ${skipped} existing ailments`);
    console.log(`   Total: ${await AilmentCategory.countDocuments()} ailments in database`);

    process.exit(0);
  } catch (error) {
    console.error("Error seeding ailments:", error);
    process.exit(1);
  }
}

// Run the seed function
seedAilments();

