const { Client, GatewayIntentBits, REST, Routes, SlashCommandBuilder } = require("discord.js");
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


const commands = [
    new SlashCommandBuilder()
        .setName("ping")
        .setDescription("Replies with Pong!")
].map(command => command.toJSON());


client.once("ready", async () => {
    console.log(`${client.user.tag} is online!`);

    const rest = new REST({ version: "10" }).setToken(process.env.TOKEN);

    await rest.put(
        Routes.applicationCommands(client.user.id),
        { body: commands }
    );

    console.log("Commands registered!");
});


client.on("interactionCreate", async interaction => {
    if (!interaction.isChatInputCommand()) return;

    if (interaction.commandName === "ping") {
        await interaction.reply("🏓 Pong!");
    }
});


client.login(process.env.TOKEN);