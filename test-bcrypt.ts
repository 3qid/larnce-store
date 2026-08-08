import bcrypt from "bcrypt";

async function main(){

    const password = "12345678";

    const hashed = await bcrypt.hash(password,10);

    console.log("Password:", password);
    console.log("Hashed:", hashed);


    const result = await bcrypt.compare(
        password,
        hashed
    );

    console.log("Match:", result);
}

main();