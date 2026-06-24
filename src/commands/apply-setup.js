const {
  SlashCommandBuilder,
  PermissionFlagsBits,
  EmbedBuilder,
} = require('discord.js');
const { setGuildConfig, getGuildConfig } = require('../storage/store');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('apply-setup')
    .setDescription('Configure le système de candidatures RP.')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addChannelOption((option) =>
      option
        .setName('salon_staff')
        .setDescription('Salon où les candidatures seront envoyées pour validation staff.')
        .setRequired(true)
    )
    .addRoleOption((option) =>
      option
        .setName('role_staff')
        .setDescription('Rôle autorisé à accepter/refuser les candidatures (optionnel).')
        .setRequired(false)
    ),

  async execute(interaction) {
    const staffChannel = interaction.options.getChannel('salon_staff');
    const staffRole = interaction.options.getRole('role_staff');

    if (!staffChannel.isTextBased()) {
      return interaction.reply({
        content: '❌ Le salon choisi doit être un salon textuel.',
        ephemeral: true,
      });
    }

    setGuildConfig(interaction.guild.id, {
      staffChannelId: staffChannel.id,
      staffRoleId: staffRole ? staffRole.id : null,
    });

    const config = getGuildConfig(interaction.guild.id);

    const embed = new EmbedBuilder()
      .setColor(0xc9a14a)
      .setTitle('✅ Système de candidatures configuré')
      .setDescription('Les joueurs peuvent maintenant utiliser `/apply` pour postuler.')
      .addFields(
        { name: 'Salon staff', value: `<#${config.staffChannelId}>`, inline: true },
        {
          name: 'Rôle staff requis',
          value: config.staffRoleId ? `<@&${config.staffRoleId}>` : 'Aucun (tous les membres avec gestion du serveur)',
          inline: true,
        }
      )
      .setFooter({ text: 'Luxury Villa RP — Système de candidatures' });

    await interaction.reply({ embeds: [embed], ephemeral: true });
  },
};
