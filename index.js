
require("dotenv").config();

const {
  Client,
  GatewayIntentBits,
  REST,
  Routes,
  SlashCommandBuilder,
  PermissionFlagsBits,
  EmbedBuilder
} = require("discord.js");

const express = require("express");

const TOKEN = process.env.DISCORD_TOKEN;
const CLIENT_ID = process.env.CLIENT_ID;
const GUILD_ID = process.env.GUILD_ID;

if (!TOKEN || !CLIENT_ID || !GUILD_ID) {
  throw new Error("Missing variables: DISCORD_TOKEN, CLIENT_ID, GUILD_ID");
}

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildVoiceStates
  ]
});

const commands = [
  new SlashCommandBuilder()
    .setName("ping")
    .setDescription("عرض حالة البوت"),

  new SlashCommandBuilder()
    .setName("حالة")
    .setDescription("عرض حالة نظام J2B"),

  new SlashCommandBuilder()
    .setName("طرد")
    .setDescription("طرد عضو من السيرفر")
    .addUserOption(o =>
      o.setName("العضو").setDescription("العضو").setRequired(true)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers),

  new SlashCommandBuilder()
    .setName("حظر")
    .setDescription("حظر عضو من السيرفر")
    .addUserOption(o =>
      o.setName("العضو").setDescription("العضو").setRequired(true)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers),

  new SlashCommandBuilder()
    .setName("قفل")
    .setDescription("قفل الكتابة في الروم الحالي")
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels),

  new SlashCommandBuilder()
    .setName("فتح")
    .setDescription("فتح الكتابة في الروم الحالي")
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels)
].map(c => c.toJSON());

client.once("ready", async () => {
  console.log(`J2B SYSTEM ONLINE: ${client.user.tag}`);

  const rest = new REST({ version: "10" }).setToken(TOKEN);

  try {
    await rest.put(
      Routes.applicationGuildCommands(CLIENT_ID, GUILD_ID),
      { body: commands }
    );
    console.log("Arabic commands registered.");
  } catch (error) {
    console.error("Command registration failed:", error);
  }
});

client.on("interactionCreate", async interaction => {
  if (!interaction.isChatInputCommand()) return;

  const name = interaction.commandName;

  try {
    if (name === "ping") {
      return interaction.reply(`🏓 سرعة البوت: ${client.ws.ping}ms`);
    }

    if (name === "حالة") {
      const embed = new EmbedBuilder()
        .setColor("#455e75")
        .setTitle("J2B SYSTEM")
        .setDescription("نظام الإدارة والحماية يعمل بنجاح.")
        .addFields(
          { name: "الحالة", value: "🟢 Online", inline: true },
          { name: "السيرفرات", value: `${client.guilds.cache.size}`, inline: true }
        );

      return interaction.reply({ embeds: [embed] });
    }

    if (name === "طرد") {
      const user = interaction.options.getUser("العضو");
      const member = await interaction.guild.members.fetch(user.id);

      if (!member.kickable) {
        return interaction.reply({
          content: "❌ لا أستطيع طرد هذا العضو.",
          ephemeral: true
        });
      }

      await member.kick(`بواسطة ${interaction.user.tag}`);
      return interaction.reply(`✅ تم طرد ${user.tag}`);
    }

    if (name === "حظر") {
      const user = interaction.options.getUser("العضو");
      const member = await interaction.guild.members.fetch(user.id);

      if (!member.bannable) {
        return interaction.reply({
          content: "❌ لا أستطيع حظر هذا العضو.",
          ephemeral: true
        });
      }

      await member.ban({ reason: `بواسطة ${interaction.user.tag}` });
      return interaction.reply(`✅ تم حظر ${user.tag}`);
    }

    if (name === "قفل") {
      await interaction.channel.permissionOverwrites.edit(
        interaction.guild.roles.everyone,
        { SendMessages: false }
      );
      return interaction.reply("🔒 تم قفل الروم.");
    }

    if (name === "فتح") {
      await interaction.channel.permissionOverwrites.edit(
        interaction.guild.roles.everyone,
        { SendMessages: null }
      );
      return interaction.reply("🔓 تم فتح الروم.");
    }
  } catch (error) {
    console.error(error);
    const reply = {
      content: "❌ حصل خطأ أثناء تنفيذ الأمر. تحقق من صلاحيات البوت.",
      ephemeral: true
    };

    if (interaction.replied || interaction.deferred) {
      await interaction.followUp(reply);
    } else {
      await interaction.reply(reply);
    }
  }
});

// لوحة التحكم
const app = express();
app.use(express.json());

app.get("/", (req, res) => {
  res.send(`
  <!DOCTYPE html>
  <html lang="ar" dir="rtl">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <title>J2B SYSTEM</title>
    <style>
      body {
        margin:0; background:#101820; color:white;
        font-family:Arial,sans-serif; padding:25px;
      }
      .box {
        max-width:650px; margin:40px auto;
        background:#1c2b38; border:1px solid #455e75;
        border-radius:18px; padding:25px;
      }
      h1 {color:#d6c28b}
      .item {
        background:#263b4d; padding:17px;
        border-radius:10px; margin:12px 0;
      }
      .online {color:#65df9b}
    </style>
  </head>
  <body>
    <div class="box">
      <h1>J2B SYSTEM</h1>
      <p>لوحة التحكم الرئيسية</p>
      <div class="item">🛡️ نظام الحماية — <span class="online">قيد التجهيز</span></div>
      <div class="item">🔊 النظام الصوتي — <span class="online">قيد التجهيز</span></div>
      <div class="item">⚙️ إدارة السيرفر — <span class="online">متصل</span></div>
      <div class="item">🤖 حالة البوت — <span class="online" id="status">جاري الفحص</span></div>
    </div>
    <script>
      fetch('/api/status')
        .then(r => r.json())
        .then(d => {
          document.getElementById('status').textContent =
            d.online ? 'Online' : 'Offline';
        });
    </script>
  </body>
  </html>
  `);
});

app.get("/api/status", (req, res) => {
  res.json({
    online: client.isReady(),
    servers: client.guilds.cache.size
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, "0.0.0.0", () => {
  console.log(`Dashboard running on port ${PORT}`);
});

client.login(TOKEN);
