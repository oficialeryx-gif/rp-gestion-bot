const {
  SlashCommandBuilder,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  ActionRowBuilder,
} = require('discord.js');
const { getGuildConfig } = require('../storage/store');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('apply')
    .setDescription('Postuler pour rejoindre le RP Luxury Villa.'),

  async execute(interaction) {
    const config = getGuildConfig(interaction.guild.id);

    if (!config || !config.staffChannelId) {
      return interaction.reply({
        content: '❌ Le système de candidatures n\'est pas encore configuré sur ce serveur. Demande à un membre du staff d\'utiliser `/apply-setup`.',
        ephemeral: true,
      });
    }

    const modal = new ModalBuilder()
      .setCustomId('apply-modal')
      .setTitle('Candidature RP — Luxury Villa');

    const ageInput = new TextInputBuilder()
      .setCustomId('apply-age')
      .setLabel('Quel âge a ton personnage RP ?')
      .setStyle(TextInputStyle.Short)
      .setPlaceholder('Ex : 27 ans')
      .setRequired(true)
      .setMaxLength(50);

    const motivationInput = new TextInputBuilder()
      .setCustomId('apply-motivation')
      .setLabel('Pourquoi veux-tu rejoindre ce RP ?')
      .setStyle(TextInputStyle.Paragraph)
      .setPlaceholder('Explique ta motivation...')
      .setRequired(true)
      .setMaxLength(1000);

    const experienceInput = new TextInputBuilder()
      .setCustomId('apply-experience')
      .setLabel('Quelle est ton expérience RP sur Roblox ?')
      .setStyle(TextInputStyle.Paragraph)
      .setPlaceholder('Serveurs RP précédents, rôles joués, etc.')
      .setRequired(true)
      .setMaxLength(1000);

    modal.addComponents(
      new ActionRowBuilder().addComponents(ageInput),
      new ActionRowBuilder().addComponents(motivationInput),
      new ActionRowBuilder().addComponents(experienceInput)
    );

    await interaction.showModal(modal);
  },
};
