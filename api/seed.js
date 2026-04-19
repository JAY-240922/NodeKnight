import mongoose from "mongoose";
import bcrypt from "bcrypt";

const MONGO_URI = process.env.MONGO_URI || process.env.MONGO || "mongodb://127.0.0.1:27017/escraze";
const SALT_ROUNDS = 10;

const userSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    role: { type: String, enum: ["client", "freelancer"], required: true },
    profilePicture: { type: String, default: "" },
    country: { type: String, default: "India" },
  },
  { timestamps: true }
);

const clientSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    accountType: {
      type: String,
      enum: ["Individual", "Startup", "Small Business", "Enterprise"],
      required: true,
    },
    industry: { type: String, required: true },
    typicalProjectBudget: { type: String, required: true },
    hiringFrequency: { type: String, required: true },
    workDescription: { type: String, maxlength: 2000 },
  },
  { timestamps: true }
);

const freelancerSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    primarySkill: { type: String, required: true },
    experienceLevel: {
      type: String,
      enum: ["Beginner", "Intermediate", "Expert"],
      required: true,
    },
    skills: [{ type: String }],
    portfolioLink: { type: String, default: "" },
    preferredProjectBudget: { type: String, required: true },
    bio: { type: String, maxlength: 2000 },
    category: {
      type: String,
      enum: [
        "Graphics & Design",
        "Digital Marketing",
        "Writing & Translation",
        "Video & Animation",
        "Music & Audio",
        "Programming & Tech",
      ],
      required: true,
    },
  },
  { timestamps: true }
);

const User = mongoose.model("User", userSchema);
const Client = mongoose.model("Client", clientSchema);
const Freelancer = mongoose.model("Freelancer", freelancerSchema);

const rawClients = [
  {
    username: "arjun_mehta",
    email: "arjun.mehta@techcorp.in",
    password: "Client@1234",
    country: "India",
    accountType: "Startup",
    industry: "Technology",
    typicalProjectBudget: "$500 - $2,000",
    hiringFrequency: "Monthly",
    workDescription:
      "We build SaaS tools and frequently need UI/UX designers and backend developers for new feature sprints.",
  },
  {
    username: "priya_sharma",
    email: "priya.sharma@brandhouse.com",
    password: "Client@5678",
    country: "India",
    accountType: "Small Business",
    industry: "Marketing & Advertising",
    typicalProjectBudget: "$200 - $1,000",
    hiringFrequency: "Weekly",
    workDescription:
      "Running a boutique brand agency — need graphic designers, copywriters, and video editors on demand.",
  },
  {
    username: "rohan_iyer",
    email: "rohan.iyer@ecomhub.in",
    password: "Client@9012",
    country: "India",
    accountType: "Enterprise",
    industry: "E-Commerce",
    typicalProjectBudget: "$2,000 - $10,000",
    hiringFrequency: "Daily",
    workDescription:
      "Large e-commerce platform requiring constant content, SEO, product photography editing, and tech support.",
  },
  {
    username: "sneha_kapoor",
    email: "sneha.kapoor@edunova.org",
    password: "Client@3456",
    country: "India",
    accountType: "Individual",
    industry: "Education",
    typicalProjectBudget: "$100 - $500",
    hiringFrequency: "Occasionally",
    workDescription:
      "Building online courses and need voiceover artists, video editors, and instructional designers.",
  },
  {
    username: "vikram_nair",
    email: "vikram.nair@healthplus.in",
    password: "Client@7890",
    country: "India",
    accountType: "Startup",
    industry: "Healthcare",
    typicalProjectBudget: "$1,000 - $5,000",
    hiringFrequency: "Monthly",
    workDescription:
      "HealthTech startup needing full-stack developers, UI designers, and medical content writers.",
  },
  {
    username: "ananya_das",
    email: "ananya.das@musiclabels.com",
    password: "Client@2345",
    country: "India",
    accountType: "Small Business",
    industry: "Entertainment",
    typicalProjectBudget: "$500 - $3,000",
    hiringFrequency: "Weekly",
    workDescription:
      "Indie music label that hires audio engineers, video animators, and social media managers regularly.",
  },
];

const rawFreelancers = [
  {
    username: "dev_kartik",
    email: "kartik.dev@gmail.com",
    password: "Free@1234",
    country: "India",
    category: "Programming & Tech",
    primarySkill: "Full-Stack Web Development",
    experienceLevel: "Expert",
    skills: ["React", "Node.js", "MongoDB", "TypeScript", "AWS"],
    portfolioLink: "https://kartikdev.vercel.app",
    preferredProjectBudget: "$1,000 - $5,000",
    bio:
      "5+ years building scalable web apps. I love clean code, fast APIs, and pixel-perfect UIs. Ex-Flipkart engineer.",
  },
  {
    username: "neha_designs",
    email: "neha.designs@outlook.com",
    password: "Free@5678",
    country: "India",
    category: "Graphics & Design",
    primarySkill: "Brand Identity Design",
    experienceLevel: "Intermediate",
    skills: ["Figma", "Adobe Illustrator", "Photoshop", "UI Design", "Logo Design"],
    portfolioLink: "https://behance.net/nehadesigns",
    preferredProjectBudget: "$200 - $1,000",
    bio:
      "Crafting brands that people remember. Worked with 50+ startups across India and Southeast Asia.",
  },
  {
    username: "rahul_writes",
    email: "rahul.writer@protonmail.com",
    password: "Free@9012",
    country: "India",
    category: "Writing & Translation",
    primarySkill: "SEO Content Writing",
    experienceLevel: "Expert",
    skills: ["SEO Writing", "Blog Writing", "Copywriting", "Hindi Translation", "Technical Writing"],
    portfolioLink: "https://rahulwrites.medium.com",
    preferredProjectBudget: "$100 - $500",
    bio:
      "10 years of crafting words that rank and convert. Specialised in SaaS, fintech, and health niches.",
  },
  {
    username: "aisha_motion",
    email: "aisha.motion@gmail.com",
    password: "Free@3456",
    country: "India",
    category: "Video & Animation",
    primarySkill: "2D Motion Graphics",
    experienceLevel: "Expert",
    skills: ["After Effects", "Premiere Pro", "Lottie Animation", "Explainer Videos", "DaVinci Resolve"],
    portfolioLink: "https://vimeo.com/aishamotion",
    preferredProjectBudget: "$500 - $3,000",
    bio:
      "Award-winning motion designer. My explainer videos have been watched 10M+ times across YouTube.",
  },
  {
    username: "sam_audio",
    email: "sam.audioPro@yahoo.com",
    password: "Free@7890",
    country: "India",
    category: "Music & Audio",
    primarySkill: "Music Production & Mixing",
    experienceLevel: "Intermediate",
    skills: ["Ableton Live", "FL Studio", "Mastering", "Voiceover Recording", "Podcast Editing"],
    portfolioLink: "https://soundcloud.com/samaudio",
    preferredProjectBudget: "$300 - $2,000",
    bio:
      "Music producer and audio engineer with 7 years in Bollywood and indie music scenes. Studio-quality output.",
  },
  {
    username: "pooja_marketing",
    email: "pooja.digitalmark@gmail.com",
    password: "Free@2345",
    country: "India",
    category: "Digital Marketing",
    primarySkill: "Social Media Marketing",
    experienceLevel: "Intermediate",
    skills: ["Instagram Ads", "Google Ads", "SEO", "Email Marketing", "Analytics", "Meta Business Suite"],
    portfolioLink: "https://linkedin.com/in/poojamarketing",
    preferredProjectBudget: "$500 - $2,000",
    bio:
      "Helping D2C brands grow on social media. Managed ad budgets of ₹50L+ with consistent 4x ROAS.",
  },
];

async function seed() {
  await mongoose.connect(MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  });

  console.log("✅ Connected to MongoDB:", MONGO_URI);

  await User.deleteMany({});
  await Client.deleteMany({});
  await Freelancer.deleteMany({});
  console.log("🧹 Cleared existing users, clients, freelancers.");

  console.log("\n👔 Seeding Clients...");
  for (const c of rawClients) {
    const hashedPassword = await bcrypt.hash(c.password, SALT_ROUNDS);
    const user = await User.create({
      username: c.username,
      email: c.email,
      password: hashedPassword,
      role: "client",
      country: c.country,
    });

    await Client.create({
      user: user._id,
      accountType: c.accountType,
      industry: c.industry,
      typicalProjectBudget: c.typicalProjectBudget,
      hiringFrequency: c.hiringFrequency,
      workDescription: c.workDescription,
    });

    console.log(`  ✔ Client created: ${c.username} (${c.email})`);
  }

  console.log("\n💼 Seeding Freelancers...");
  for (const f of rawFreelancers) {
    const hashedPassword = await bcrypt.hash(f.password, SALT_ROUNDS);
    const user = await User.create({
      username: f.username,
      email: f.email,
      password: hashedPassword,
      role: "freelancer",
      country: f.country,
    });

    await Freelancer.create({
      user: user._id,
      category: f.category,
      primarySkill: f.primarySkill,
      experienceLevel: f.experienceLevel,
      skills: f.skills,
      portfolioLink: f.portfolioLink,
      preferredProjectBudget: f.preferredProjectBudget,
      bio: f.bio,
    });

    console.log(`  ✔ Freelancer created: ${f.username} [${f.category}]`);
  }

  const totalUsers = await User.countDocuments();
  const totalClients = await Client.countDocuments();
  const totalFreelancers = await Freelancer.countDocuments();

  console.log("\n📊 Seed Summary:");
  console.log(`   Total Users:       ${totalUsers}`);
  console.log(`   Total Clients:     ${totalClients}`);
  console.log(`   Total Freelancers: ${totalFreelancers}`);
  console.log("\n🎉 Database seeded successfully!\n");

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error("❌ Seed failed:", err);
  mongoose.disconnect();
  process.exit(1);
});
