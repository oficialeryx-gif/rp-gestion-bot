const { SlashCommandBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('ping')
    .setDescription('Vérifie que le bot répond.'),

  async execute(interaction) {
    const sent = Date.now() - interaction.createdTimestamp;
    await interaction.reply({
      content: `🏓 Pong ! Latence : \`${sent}ms\` | API : \`${Math.round(interaction.client.ws.ping)}ms\``,
      ephemeral: true,
    });
  },
};
