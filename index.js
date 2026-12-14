'use strict';
const STRICT_HAN_2_TO_7 = /^[\p{Script=Han}]{2,7}$/u;
function isForcedRenameName(displayName) {
  if (!displayName) return false;
  return /^'同門'\d+$/.test(displayName);
}

function isAllowedDisplayName(displayName) {
  if (!displayName) return false;
  return STRICT_HAN_2_TO_7.test(displayName) || isForcedRenameName(displayName);
}

const GAME_SERVER_PATTERNS = [
  { canonical: "煙雨江南", aliases: ["煙雨江南", "煙雨"] },
  { canonical: "日月如璧", aliases: ["日月如璧", "日月"] },
  { canonical: "楓橋夜泊", aliases: ["楓橋夜泊", "楓橋"] },
  { canonical: "緣定今生", aliases: ["緣定今生", "緣定"] },
  { canonical: "瑤光聽雪", aliases: ["瑤光聽雪", "瑤光"] },
];
function replaceConfusingChars(name) {
  if (!name) return name;
  return name.replace(/、/g, "丶").replace(/[｜∣]/g, "丨");
}
function detectIncludedServerNames(name, servers) {
  if (!name) return [];

  const matched = [];

  for (const server of servers) {
    const hitAlias = server.aliases.find((alias) => name.includes(alias));
    if (hitAlias) {
      matched.push({
        canonical: server.canonical,
        matched: hitAlias,
      });
    }
  }

  return matched;
}

function formatTongmen(id) {
  if (typeof id !== 'string' || !/^\d{1,20}$/.test(id.trim())) {
    throw new TypeError('同門 ID 請用字串傳入 1～20 位半形數字');
  }
  return "'同門'" + id.trim();
}

function checkName(input, servers = GAME_SERVER_PATTERNS) {
  if (typeof input !== 'string') throw new TypeError('暱稱必須是字串');
  const name = input.trim();
  const chars = [...name];
  const errors = [];
  const tongmen = isForcedRenameName(name);
  const invalid = tongmen ? [] : [...new Set(chars.filter(c => !/^\p{Script=Han}$/u.test(c)))];
  if (!name) errors.push('請輸入暱稱');
  else if (!tongmen) {
    if (chars.length < 2 || chars.length > 7) errors.push('請使用 2～7 個漢字');
    if (invalid.length) errors.push('含有非漢字字元 ' + invalid.map(c =>
      'U+' + c.codePointAt(0).toString(16).toUpperCase().padStart(4,'0')).join(' '));
  }
  const fixed = replaceConfusingChars(name);
  return {
    name, valid: isAllowedDisplayName(name), tongmen, errors, invalid,
    suggestion: fixed !== name && STRICT_HAN_2_TO_7.test(fixed) ? fixed : null,
    serverHints: detectIncludedServerNames(name, servers)
  };
}

// 在已註冊的 Discord 指令中傳入互動物件。只提供本人可見的回覆。
async function replyToCheck(interaction) {
  if (!interaction.isChatInputCommand() || interaction.commandName !== 'checkmyname') return;
  const name = interaction.member?.displayName ?? interaction.member?.nick ??
    interaction.user.globalName ?? interaction.user.username;
  const result = checkName(name);
  const lines = result.valid ? ['暱稱格式符合規則。'] : [...result.errors];
  if (result.suggestion) lines.push('建議改成「' + result.suggestion + '」。');
  if (result.serverHints.length) lines.push('暱稱可能包含伺服器名稱，請確認是否為角色名的一部分。');
  return interaction.reply({ content: lines.join('\n'), flags: 64, allowedMentions: { parse: [] } });
}

module.exports = { checkName, formatTongmen, replyToCheck };
if (require.main === module) {
  const result = checkName(process.argv.slice(2).join(' '));
  console.log(JSON.stringify(result, null, 2));
  process.exitCode = result.valid ? 0 : 1;
}
