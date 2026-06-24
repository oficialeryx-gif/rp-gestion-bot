const { EmbedBuilder } = require('discord.js');

/**
 * Construit et envoie l'embed de bienvenue quand un membre rejoint le serveur.
 * Pour activer ce système, défini WELCOME_CHANNEL_ID (à ajouter en config si besoin)
 * ou adapte la recherche de salon ci-dessous (ex: par nom "bienvenue" / "welcome").
 */
async function handleMemberJoin(member) {
  const channel =
    member.guild.channels.cache.find(
      (ch) =>
        ch.isTextBased() &&
        ['bienvenue', 'welcome', 'arrivées', 'arrivees'].some((name) =>
          ch.name.toLowerCase().includes(name)
        )
    ) || null;

  if (!channel) return; // Aucun salon de bienvenue détecté, on ne fait rien.

  const embed = new EmbedBuilder()
    .setColor(0xc9a14a)
    .setTitle('🏡 Bienvenue dans le RP Luxury Villa !')
    .setDescription(
      `<@${member.id}> vient de poser ses valises sur le domaine...\n\n` +
        `Pour rejoindre l'aventure RP, utilise la commande \`/apply\` afin de soumettre ta candidature.`
    )
    .setThumbnail(member.user.displayAvatarURL({ size: 256 }))
    .setFooter({ text: `Membre n°${member.guild.memberCount}` })
    .setTimestamp();

  if (process.env.WELCOME_BANNER_URL) {
    embed.setImage(process.env.WELCOME_BANNER_URL);
  }

  await channel.send({ content: `👋 ${member.toString()}`, embeds: [embed] }).catch(() => {});
}

module.exports = { handleMemberJoin };
