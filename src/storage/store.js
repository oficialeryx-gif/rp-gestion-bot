/**
 * Stockage en mémoire (Map) pour la configuration du serveur et les candidatures.
 *
 * ⚠️ Important : ces données sont perdues si le bot redémarre.
 * Quand le projet évoluera vers l'économie / les villas, il faudra remplacer
 * ce module par une vraie base de données (SQLite, MongoDB, etc.) tout en
 * gardant la même interface (get/set) pour ne pas casser le reste du code.
 */

// guildId -> { staffChannelId: string, staffRoleId: string|null }
const guildConfig = new Map();

// applicationId (= message.id du staff embed) -> { userId, guildId, answers, status }
const applications = new Map();

module.exports = {
  guildConfig,
  applications,

  getGuildConfig(guildId) {
    return guildConfig.get(guildId) || null;
  },

  setGuildConfig(guildId, config) {
    const existing = guildConfig.get(guildId) || {};
    guildConfig.set(guildId, { ...existing, ...config });
    return guildConfig.get(guildId);
  },
};
