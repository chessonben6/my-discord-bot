const { Client, GatewayIntentBits } = require("discord.js");
const express = require("express");

const app = express();

app.get("/", (req, res) => {
    res.send("Bot is online!");
});

app.listen(3000, () => {
    console.log("Web server started");
});


const client = new Client({
    intents: [
        GatewayIntentBits.Guilds
    ]
});


client.once("ready", () => {
    console.log(`${client.user.tag} is online!`);
});


client.login(process.env.TOKEN);