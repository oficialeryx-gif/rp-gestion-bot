const {
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  PermissionFlagsBits,
} = require('discord.js');
const { getGuildConfig, applications } = require('../storage/store');

/**
 * Appelé quand un membre soumet le modal /apply.
 */
async function handleApplyModalSubmit(interaction) {
  const config = getGuildConfig(interaction.guild.id);

  if (!config || !config.staffChannelId) {
    return interaction.reply({
      content: '❌ Le système de candidatures n\'est plus configuré. Contacte le staff.',
      ephemeral: true,
    });
  }

  const staffChannel = await interaction.guild.channels
    .fetch(config.staffChannelId)
    .catch(() => null);

  if (!staffChannel) {
    return interaction.reply({
      content: '❌ Le salon staff configuré est introuvable. Contacte un administrateur.',
      ephemeral: true,
    });
  }

  const age = interaction.fields.getTextInputValue('apply-age');
  const motivation = interaction.fields.getTextInputValue('apply-motivation');
  const experience = interaction.fields.getTextInputValue('apply-experience');

  const embed = new EmbedBuilder()
    .setColor(0xc9a14a)
    .setTitle('📩 Nouvelle candidature RP')
    .setThumbnail(interaction.user.displayAvatarURL({ size: 256 }))
    .addFields(
      { name: '👤 Candidat', value: `<@${interaction.user.id}> (${interaction.user.tag})` },
      { name: '🎂 Âge RP', value: age },
      { name: '💬 Motivation', value: motivation },
      { name: '🎮 Expérience RP Roblox', value: experience }
    )
    .setFooter({ text: `ID: ${interaction.user.id}` })
    .setTimestamp();

  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId(`apply-accept-${interaction.user.id}`)
      .setLabel('Accepter')
      .setEmoji('✅')
      .setStyle(ButtonStyle.Success),
    new ButtonBuilder()
      .setCustomId(`apply-reject-${interaction.user.id}`)
      .setLabel('Refuser')
      .setEmoji('❌')
      .setStyle(ButtonStyle.Danger)
  );

  const sentMessage = await staffChannel.send({ embeds: [embed], components: [row] });

  applications.set(sentMessage.id, {
    userId: interaction.user.id,
    guildId: interaction.guild.id,
    answers: { age, motivation, experience },
    status: 'pending',
  });

  await interaction.reply({
    content: '✅ Ta candidature a bien été envoyée ! Le staff va l\'examiner, tu recevras une réponse en message privé.',
    ephemeral: true,
  });
}

/**
 * Appelé quand un membre du staff clique sur Accepter / Refuser.
 */
async function handleApplyButton(interaction) {
  const config = getGuildConfig(interaction.guild.id);
  const isAccept = interaction.customId.startsWith('apply-accept-');
  const applicantId = interaction.customId.split('-').slice(2).join('-');

  // Vérification des permissions staff
  const hasManageGuild = interaction.member.permissions.has(PermissionFlagsBits.ManageGuild);
  const hasStaffRole = config?.staffRoleId
    ? interaction.member.roles.cache.has(config.staffRoleId)
    : false;

  if (!hasManageGuild && !hasStaffRole) {
    return interaction.reply({
      content: '❌ Tu n\'as pas la permission de traiter les candidatures.',
      ephemeral: true,
    });
  }

  const application = applications.get(interaction.message.id);

  if (application && application.status !== 'pending') {
    return interaction.reply({
      content: `⚠️ Cette candidature a déjà été traitée (${application.status === 'accepted' ? 'acceptée' : 'refusée'}).`,
      ephemeral: true,
    });
  }

  const applicant = await interaction.guild.members.fetch(applicantId).catch(() => null);

  const resultLabel = isAccept ? 'acceptée ✅' : 'refusée ❌';
  const resultColor = isAccept ? 0x57f287 : 0xed4245;

  // Met à jour l'embed d'origine (désactive les boutons)
  const originalEmbed = EmbedBuilder.from(interaction.message.embeds[0])
    .setColor(resultColor)
    .addFields({
      name: 'Statut',
      value: `Candidature ${resultLabel} par <@${interaction.user.id}>`,
    });

  const disabledRow = new ActionRowBuilder().addComponents(
    ButtonBuilder.from(interaction.message.components[0].components[0]).setDisabled(true),
    ButtonBuilder.from(interaction.message.components[0].components[1]).setDisabled(true)
  );

  await interaction.update({ embeds: [originalEmbed], components: [disabledRow] });

  if (application) {
    application.status = isAccept ? 'accepted' : 'rejected';
    applications.set(interaction.message.id, application);
  }

  // Envoie le résultat en DM au candidat
  if (applicant) {
    const dmEmbed = new EmbedBuilder()
      .setColor(resultColor)
      .setTitle(isAccept ? '✅ Candidature acceptée' : '❌ Candidature refusée')
      .setDescription(
        isAccept
          ? `Félicitations ! Ta candidature RP pour **${interaction.guild.name}** a été validée. Bienvenue dans le RP, prépare-toi à entrer en scène !`
          : `Ta candidature RP pour **${interaction.guild.name}** n'a malheureusement pas été retenue cette fois-ci. Tu peux retenter ta chance plus tard.`
      )
      .setFooter({ text: 'Luxury Villa RP' })
      .setTimestamp();

    await applicant.send({ embeds: [dmEmbed] }).catch(() => {
      // Le candidat a peut-être ses DM fermés, on ignore silencieusement.
    });
  }
}

module.exports = {
  handleApplyModalSubmit,
  handleApplyButton,
};
