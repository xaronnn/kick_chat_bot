import { createClient, type MessageData } from "@retconned/kick-js";
import "dotenv/config";
const _ = require("lodash");
let config = {
  channel: "x4r0n",
  bad_words: ["anan", "oç", "orospu", "kaşar", "piç", "anneni", "sikeyim", "sikim", "sikem", "pic", "kaltak", "pezevenk", "pezo", "amcık", "amını", "götünü", ".com", ".net", ".org", ".tv", "http", "https", "://", ".co", "www.", "sürtük", "surtuk", "sürtuk", "surtük", "o.ç", "o.c", "0.ç", "0.c", "0ç", "0c", "yarram", "kevaşe", "sıkem"],
  prefix: "!",
  replies: [
        {
            "moderator_only": false,
            "needle": ["sa", "selam", "slm", "s.a", "hi"],
            "reply": "@{{username}} as hg"
        },
        {
          "moderator_only": false,
          "needle": ["!komutlar", "!komut", "!cmd", "!commands"],
          "reply": "@{{username}} Komutlar: !insta, !dc, !github, !zar, !rank"
        },
        {
            "moderator_only": false,
            "needle": ["!insta", "!ig", "!instagram", "!ing", "!ins", "!inst"],
            "reply": "@{{username}} https://instagram.com/xaron1337"
        },
        {
          "moderator_only": false,
          "needle": ["!rank", "!tracker", "!trn"],
          "reply": "@{{username}} ex-radiant 1100RR peak"
        },
        {
            "moderator_only": false,
            "needle": ["!dc", "!discord"],
            "reply": "@{{username}} https://discord.gg/DAEXge32G9"
        },
        {
            "moderator_only": false,
            "needle": ["!github", "!git", "!gh", "!code"],
            "reply": "@{{username}} https://github.com/xaronnn"
        },
        {
            "moderator_only": true,
            "needle": ["!clear", "!temizle", "!sil"],
            "useFunction": (client: any) => {
                client.sendMessage("/clear")
            }
        },
        {
            "moderator_only": false,
            "needle": ["!zarat", "!zar", "!dice"],
            "reply": "@{{username}} zar attın: {{dice}}"
        },
    ],
    "timed_messages": [
        {
          "message": "Komutlar için !komutlar",
          "interval": 900,
          "started": false,
          "once": false,
          "enabled": false
        },
        {
          "message": "Instagram: https://instagram.com/xaron1337",
          "interval": 600,
          "started": false,
          "once": false,
          "enabled": false
        },
        {
          "message": "Discord: https://discord.gg/DAEXge32G9",
          "interval": 1000,
          "started": false,
          "once": false,
          "enabled": false
        }
    ]
}

let cooldowns = new Set();
const rollDice = () => {
  const rolled1 = Number((Math.floor(Math.random() * 6) + 1));
  const rolled2 = Number((Math.floor(Math.random() * 6) + 1));
  if(rolled1 == 1 && rolled2 == 1) {
      return "1+1=2, hep yek";
  } else if(rolled1 == 2 && rolled2 == 2) {
      return "2+2=4, dubara";
  } else if(rolled1 == 3 && rolled2 == 3) {
      return "3+3=6, düşse";
  } else if(rolled1 == 4 && rolled2 == 4) {
      return "4+4=8, dörtcar";
  } else if(rolled1 == 5 && rolled2 == 5) {
      return "5+5=10, dübeş";
  } else if(rolled1 == 6 && rolled2 == 6) {
      return "6+6=12, düşeş";
  } else {
      return rolled1+"+"+rolled2+"="+(Number(rolled1)+Number(rolled2))+", tekrar dene :c";
  }
}

const badWords = (message: any) => {
  if(config.bad_words.indexOf(message.toLowerCase()) !== -1 || config.bad_words.includes(message.toLowerCase())) {
      return true;
  } else {
      return false;
  }
}

const addCooldown = (username: any, timeout: any) => {
  if(!username || !timeout) return;
  cooldowns.add(username);
  setTimeout(() => {
      cooldowns.delete(username);
  }, timeout*1000);
}
const isSubscriber = (badges: any) => {
  return badges.some((badge: any) => {
    badge.type === 'subscriber'
    }
  );
}
const isModerator = (badges: any) => {
  return badges.some((badge: any) => {
    badge.type === 'moderator'
    }
  );
}
const isBroadcaster = (badges: any) => {
  return badges.some((badge: any) => {
    badge.type === 'moderator' || badge.type === 'broadcaster'
    }
  );
}

const fetchReplyFromMessage = (client: any, tags: any, message: any, replaces: any = null) => {
  let reply = false;
  let reject = false;
  message = message.split(" ")[0];
  _.find(config.replies, (d: any) => {
      if(d.needle.includes(message)) {
          if(d.moderator_only) {
            if(isModerator(message.sender.identity.badges)) {
              reject = false
            } else {
              reject = true
            }
          }
          if(!reject) {
              try {
                  if(d.useFunction) {
                      d.useFunction(client);
                  }
              } catch(err) { }
              if(d.reply) {
                  reply = d.reply;
              }
          }
      }
  })
  if(replaces && reply != null && !reject) {
      if(typeof replaces == "object") {
          if(Object.keys(replaces).length >= 1) {
              Object.keys(replaces).forEach((k) => {
                if(reply && typeof reply != "boolean") {
                    // @ts-ignore
                    if(reply.includes("{{"+k+"}}")) {
                      if(replaces[k]) {
                          // @ts-ignore
                          reply = reply.replace("{{"+k+"}}", replaces[k])
                      }
                  }
                }
              })
          }
      }
  }
  if(!reject && reply) {
    client.sendMessage(reply)
  }
  return (!reject ? (reply ? reply : false) : false);
}

const client = createClient(config.channel, { logger: true, readOnly: false });
client.login({
  type: "tokens",
  credentials: {
    bearerToken: process.env.BEARER_TOKEN!,
    xsrfToken: process.env.XSRF_TOKEN!,
    cookies: process.env.COOKIES!,
  },
});

client.on("ready", () => {
  console.log(`Bot ready & logged into ${client.user?.tag}!`);
  config.timed_messages.map((data, i) => {
    if(!data.started && data.enabled) {
        if(data.once) {
          client.sendMessage(data.message)
        }
        config.timed_messages[i].started = true
        setInterval(() => {
            client.sendMessage(data.message)
        }, data.interval*1000)
    }
})
});

const isNumeric = (val: string) : boolean => {
   return !isNaN(Number(val));
}

client.on("ChatMessage", async (message: MessageData) => {
  if(message.sender.username == "X4R0N_BOT") return
  if(cooldowns.has(message.sender.username)) return;
  if(message.chatroom_id != 26021909) return

  if(badWords(message.content)) {
    // await client.deleteMessage(message.id)
    client.sendMessage("@"+message.sender.username+" kelimelerimize dikkat edelim lütfen :c");
    // client.timeout(config.channels[0], tags.username, 30, "Kötü kelime kullanımı.").catch()
  }
  if(!isModerator(message.sender.identity.badges)) addCooldown(message.sender.username, (isSubscriber(message.sender.identity.badges) ? 1.5 : 3));
  fetchReplyFromMessage(client, message.sender.identity.badges, message.content, {"username": message.sender.username, "dice": rollDice()})
  console.log(`${message.sender.username}: ${message.content}`);

  if(message.content.startsWith("evet") && message.content.split(" ").length == 2 && isNumeric(message.content.split(" ")[1])) {
    client.sendMessage(`@${message.sender.username} tahminde bulundu, tahmini: evet, bet: ${message.content.split(" ")[1]}`)
  } 

  // if (message.content.match("!ping")) {
  //   client.sendMessage(Math.random().toString(36).substring(7));
  // }

  // if (message.content.match("!slowmode on")) {
  //   const splitMessage = message.content.split(" ");
  //   const duration = splitMessage[1];
  //   if (duration) {
  //     const durationInSeconds = parseInt(duration);
  //     client.slowMode("on", durationInSeconds);
  //   }
  // }

  // if (message.content.match("!slowmode off")) {
  //   client.slowMode("off");
  // }
});

// client.on("Subscription", async (subscription) => {
//   client.sendMessage("@"+subscription.username+" abone oldu.")
// });

// get information about a vod
// const { title, duration, thumbnail, views } = await client.vod("your-video-id");

// to get the current poll in a channel in the channel the bot is in
// const poll = await client.getPoll();
// or you can pass a specific channel to get the poll in that channel.
// example: const poll = await client.getPoll("xqc");

// get leaderboards for the channel the bot is in
// const leaderboards = await client.getLeaderboards();
// or you can pass a specific channel to get the leaderboards in that channel.
// example: const leaderboards = await client.getLeaderboards("xqc");