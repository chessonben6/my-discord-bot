const {
    Client,
    GatewayIntentBits,
    REST,
    Routes,
    SlashCommandBuilder,
    EmbedBuilder
} = require("discord.js");

const express = require("express");
const sqlite3 = require("sqlite3").verbose();

const app = express();

app.get("/", (req, res) => {
    res.send("Bot is online!");
});

app.listen(3000, () => {
    console.log("Web server started");
});


const db = new sqlite3.Database("./database.sqlite");

db.run(`
CREATE TABLE IF NOT EXISTS welcome (
    guild TEXT PRIMARY KEY,
    enabled INTEGER,
    message TEXT,
    image TEXT
)
`);


const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMembers
    ]
});


const STAFF_ROLE = "1535031651506192537";

const SERVER_ID = "1535018929297166530";


const commands = [

    new SlashCommandBuilder()
        .setName("ping")
        .setDescription("Checks if the bot is online"),


    new SlashCommandBuilder()
        .setName("setwelcomedm")
        .setDescription("Set the welcome DM message")
        .addStringOption(option =>
            option
            .setName("message")
            .setDescription("Welcome message")
            .setRequired(true)
        )
        .addAttachmentOption(option =>
            option
            .setName("image")
            .setDescription("Welcome image")
            .setRequired(false)
        ),


    new SlashCommandBuilder()
        .setName("dmuser")
        .setDescription("Send a DM to a user")
        .addUserOption(option =>
            option
            .setName("user")
            .setDescription("User to DM")
            .setRequired(true)
        )
        .addStringOption(option =>
            option
            .setName("message")
            .setDescription("Message to send")
            .setRequired(true)
        )
        .addAttachmentOption(option =>
            option
            .setName("image")
            .setDescription("Image")
            .setRequired(false)
        )

].map(command => command.toJSON());



client.once("ready", async () => {

    console.log(`${client.user.tag} is online!`);

    const rest = new REST({
        version: "10"
    }).setToken(process.env.TOKEN);


    await rest.put(
        Routes.applicationGuildCommands(
            client.user.id,
            SERVER_ID
        ),
        {
            body: commands
        }
    );


    console.log("Commands registered!");

});



client.on("interactionCreate", async interaction => {

    if(!interaction.isChatInputCommand())
        return;


    const hasRole =
    interaction.member.roles.cache.has(STAFF_ROLE);



    if(interaction.commandName === "ping"){

        return interaction.reply("🏓 Pong!");

    }



    if(interaction.commandName === "setwelcomedm"){


        if(!hasRole){

            return interaction.reply({
                content:"❌ You do not have permission.",
                ephemeral:true
            });

        }


        const message =
        interaction.options.getString("message");


        const image =
        interaction.options.getAttachment("image");


        db.run(
            `
            INSERT INTO welcome
            (guild, enabled, message, image)
            VALUES (?, ?, ?, ?)

            ON CONFLICT(guild)
            DO UPDATE SET
            enabled=excluded.enabled,
            message=excluded.message,
            image=excluded.image
            `,
            [
                interaction.guild.id,
                1,
                message,
                image ? image.url : null
            ]
        );


        return interaction.reply({
            content:"✅ Welcome DM saved permanently!",
            ephemeral:true
        });

    }



    if(interaction.commandName === "dmuser"){


        if(!hasRole){

            return interaction.reply({
                content:"❌ You do not have permission.",
                ephemeral:true
            });

        }


        const user =
        interaction.options.getUser("user");


        const message =
        interaction.options.getString("message");


        const image =
        interaction.options.getAttachment("image");



        const embed = new EmbedBuilder()
        .setDescription(message);



        if(image){

            embed.setImage(image.url);

        }



        try{

            await user.send({
                embeds:[embed]
            });


            return interaction.reply({
                content:"✅ DM sent!",
                ephemeral:true
            });


        } catch {


            return interaction.reply({
                content:"❌ Cannot DM this user.",
                ephemeral:true
            });

        }

    }


});



client.on("guildMemberAdd", async member => {


    db.get(
        "SELECT * FROM welcome WHERE guild = ?",
        [member.guild.id],

        async (err, row)=>{


            if(err || !row || row.enabled !== 1)
                return;



            const embed = new EmbedBuilder()
            .setDescription(
                row.message.replace(
                    "{user}",
                    member.user.username
                )
            );



            if(row.image){

                embed.setImage(row.image);

            }



            try{

                await member.send({
                    embeds:[embed]
                });

            }
            catch{

                console.log(
                    `Could not DM ${member.user.tag}`
                );

            }


        }
    );


});



client.login(process.env.TOKEN);