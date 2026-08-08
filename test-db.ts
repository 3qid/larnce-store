import bcrypt from "bcrypt";

async function main() {

  const password = "mypassword123";

  // Hash password
  const hashedPassword = await bcrypt.hash(password, 10);

  console.log("Original:", password);
  console.log("Hashed:", hashedPassword);


  // Check password
  const result = await bcrypt.compare(
    password,
    hashedPassword
  );

  console.log("Password correct:", result);
}

main();