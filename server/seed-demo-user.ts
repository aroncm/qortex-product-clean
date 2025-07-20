import { storage } from "./storage";
import { hashPassword } from "./auth";

export async function seedDemoUser() {
  try {
    // Check if demo user already exists
    const existingUser = await storage.getUserByEmail("demo@aviig.com");
    if (existingUser) {
      console.log("Demo user already exists");
      return;
    }

    // Create demo user
    const hashedPassword = await hashPassword("demo1234");
    const demoUser = await storage.createUser({
      email: "demo@aviig.com",
      name: "Demo User",
      hashedPassword,
      role: "USER",
    });

    console.log("Demo user created successfully:", {
      email: demoUser.email,
      name: demoUser.name,
      role: demoUser.role,
    });
  } catch (error) {
    console.error("Error creating demo user:", error);
  }
}

// Run if called directly
seedDemoUser().then(() => process.exit(0));