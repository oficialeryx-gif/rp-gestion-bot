require('dotenv').config();
const fs = require('node:fs');
const path = require('node:path');
const { Client, Collection, GatewayIntentBits, Events } = require('discord.js');

const { handleApplyModalSubmit, handleApplyButton } = require('./handlers/applicationHandler');
const { handleMemberJoin } = require('./events/welcome');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers, // requis pour le welcome (guildMemberAdd)
  ],
});

// --- Chargement dynamique des commandes ---
client.commands = new Collection();
const commandsPath = path.join(__dirname, 'commands');
const commandFiles = fs.readdirSync(commandsPath).filter((file) => file.endsWith('.js'));

for (const file of commandFiles) {
  const command = require(path.join(commandsPath, file));
  if (command?.data && command?.execute) {
    client.commands.set(command.data.name, command);
  } else {
    console.warn(`⚠️  La commande ${file} est invalide (data/execute manquant).`);
  }
}

// --- Bot prêt ---
client.once(Events.ClientReady, (readyClient) => {
  console.log(`✅ Connecté en tant que ${readyClient.user.tag}`);
  console.log(`🏡 ${readyClient.guilds.cache.size} serveur(s) géré(s).`);
});

// --- Nouveau membre : système welcome ---
client.on(Events.GuildMemberAdd, async (member) => {
  try {
    await handleMemberJoin(member);
  } catch (error) {
    console.error('❌ Erreur dans le système de bienvenue :', error);
  }
});

// --- Toutes les interactions (slash commands, modals, boutons) ---
client.on(Events.InteractionCreate, async (interaction) => {
  try {
    // 1) Slash commands
    if (interaction.isChatInputCommand()) {
      const command = client.commands.get(interaction.commandName);
      if (!command) return;
      await command.execute(interaction);
      return;
    }

    // 2) Modal de candidature
    if (interaction.isModalSubmit() && interaction.customId === 'apply-modal') {
      await handleApplyModalSubmit(interaction);
      return;
    }

    // 3) Boutons Accepter / Refuser sur une candidature
    if (
      interaction.isButton() &&
      (interaction.customId.startsWith('apply-accept-') ||
        interaction.customId.startsWith('apply-reject-'))
    ) {
      await handleApplyButton(interaction);
      return;
    }
  } catch (error) {
    console.error('❌ Erreur lors du traitement de l\'interaction :', error);

    const errorReply = {
      content: '❌ Une erreur est survenue lors du traitement de cette action.',
      ephemeral: true,
    };

    if (interaction.isRepliable()) {
      if (interaction.replied || interaction.deferred) {
        await interaction.followUp(errorReply).catch(() => {});
      } else {
        await interaction.reply(errorReply).catch(() => {});
      }
    }
  }
});

// --- Gestion des erreurs non capturées (évite que le bot crash silencieusement sur Railway) ---
process.on('unhandledRejection', (error) => {
  console.error('❌ Unhandled promise rejection :', error);
});

if (!process.env.DISCORD_TOKEN) {
  console.error('❌ DISCORD_TOKEN manquant dans les variables d\'environnement.');
  process.exit(1);
}

client.login(process.env.DISCORD_TOKEN);
