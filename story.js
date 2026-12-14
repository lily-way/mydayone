'use strict';

const chapterTwo = { type: 'chapter', number: 2, day: 15 };

const chapterThree = { type: 'chapter', number: 3, day: 43 };

const chapterFour = { type: 'chapter', number: 4, day: 57 };

const chapterFive = { type: 'chapter', number: 5, day: 58 };

window.STORY = {
    protagonist: 'Jamie',
    friend: 'Alex',
    compatibility: 98,

    // Questionnaire
    questions: [
        {
            q: 'What should we call you?',
            a: 'jamie'
        },
        {
            q: 'How old are you?',
            a: '32'
        },
        {
            q: 'What do you do in your free time?',
            a: 'i love to play video games and watch movies'
        },
        {
            q: 'How would you describe yourself?',
            a: 'im pretty quiet but im great to be around when people get to know me'
        },
        {
            q: 'What are you looking for in a friend?',
            a: 'someone i can confide in and talk to without feeling judged'
        },
        {
            q: 'What are you hoping to find on mydayone?',
            a: 'someone who loves to be around me just as much as i love to be around them'
        }
    ],

    startDate: '2076-06-21', // Calendar date of day 1.

    // Milliseconds. Individual commands and tags can override these.
    timing: { match: 1100, delay: 400, typing: 1200, hold: 800, idle: 3000 },
    chapterTiming: { fadeOut: 400, fadeIn: 400 },
    effectDefaults: {},

    scenes: {
        scene: [
            // Chapter 1 · June 21, 2076
            alex('Hey! I’m Alex. So great to meet you.'),
            { type: 'player', text: 'heyyy, im ja{retype:ime|mie}' },
            alex('I saw we have a 98% compatibility. That’s so high.'),
            { type: 'player', text: 'yeah lol. lowkey this is the fir{retype:ts|st} time ive used this app so idk rly what that means' },
            alex('Oh my gosh. It’s my first time trying something like this too!'),
            { type: 'player', text: 'ok good {retype:i was worried|glad} to hear its not just me' },
            alex('Sooo, what do you do in your free time?'),
            { type: 'player', text: '{retype:mostly just|play} video games and watch mov{retype:ei|ie}s' },
            { type: 'player', text: 'hbu?' },
            alex('Wait, same. I love video games. I’ve been super into Veyran Front lately.'),
            { type: 'player', text: 'omgg. i love veyran front. thats like {retype:my fav|one of my top 5 games}' },
            { type: 'player', text: 'my fav level is when u have to coll{retype:cet|ect} charges to blow up the zagrian ship' },
            { type: 'player', text: 'its such a good stealth level and has such a {retype:sick|cool} final cutscene' },
            alex('Wait, that’s such a good level. Super fun. I’m more of a fan of the loud levels where you go around blasting Zagrian soldiers.'),
            { type: 'player', text: '{retype:im kinda bad at those levels|so fair}' },
            alex('Y’know. If you like Veyran Front, I highly recommend the sequel Veyran Strike. It’s soo fun.'),
            { type: 'player', text: 'say less' },
            { type: 'player', text: 'ive been watching soo many metube videos of people playing veyran str{retype:ki|ik}e' },
            { type: 'player', text: 'it looks soooo fun' },
            { type: 'player', text: 'but i {retype:cant afford it|dont} have enough to buy it :(' },
            alex('Oh noo. That sucks.'),
            alex('Wait, I own Veyran Strike. I can lend you a copy through my Stream library!'),
            { type: 'player', text: 'wait rly? {retype:are u sure?|thatd be} hy{retype:ep|pe}' },
            { type: 'player', text: '{retype:omg ur so nice|thank you so much!}' },
            alex('No worries! I’ll send you an invite after I get back from work.'),
            { type: 'player', text: 'thx!' },
            alex('No problem. I have to go now unfortunately. But, I would love to talk later.'),
            { type: 'player', text: '{retype:when will u be back|fs! see u}' },
            { type: 'wait', duration: 3000 },

            { type: 'chapter', number: 1, day: 1, nextChapter: chapterTwo },

            // Chapter 2 · July 5, 2076
            alex('Heyyy! Did you end up doing anything for the fourth?'),
            { type: 'player', text: 'heyyy' },
            { type: 'player', text: '{retype:i was home alone|nah not rly}' },
            { type: 'player', text: 'spent most of yester{retype:ady|day} playing veyran strike LMAO' },
            alex('OMG how far along are you now?'),
            { type: 'player', text: 'im on level 7 rn' },
            alex("Omg, you're flying through it"),
            { type: 'player', text: 'yeahhh i had {retype:no one to hang out with|nothing else to do} this weekend lol' },
            { type: 'player', text: 'i saw on my feed that a bunch of my {retype:old|college} friends had a cook{retype:uot|out} tho' },
            alex("Oh! How come you didn't go?"),
            { type: 'player', text: '{retype:they didnt invite me|wasnt invited} lol' },
            { type: 'player', text: 'tbf i havent talked to any of them in {retype:forever|years}' },
            alex('Aww, were you guys close?'),
            { type: 'player', text: 'yeahhh espe{retype:ic|ci}ally my friend sam' },
            { type: 'player', text: 'we used to do literally every{retype:hting|thing} together' },
            { type: 'player', text: '{retype:i rly miss her|idk what happened tbh}' },
            { type: 'player', text: 'we just {retype:drifted apart|kinda stopped talking} after college' },
            alex('Aw man, that sucks :('),
            { type: 'player', text: '{retype:yeah it still kinda hurts|yeah it is what it is}' },
            { type: 'player', text: 'making friends as an ad{retype:lut|ult} is so hard tho' },
            { type: 'player', text: 'like i go to work and come ho{retype:em|me} and thats pretty much my life' },
            { type: 'player', text: 'sometimes i actually look forward to going to work just so i have {retype:someone|ppl} to talk to {retype:which is kinda sad|lol}' },
            alex("Wait, that's literally me"),
            alex("I used to hate weekends because I'd get so lonely"),
            { type: 'player', text: 'wait rly?' },
            { type: 'player', text: 'u seem like someone who would have {retype:tons of|a lot of} friends' },
            alex("I could say the same about you! You're so fun to talk to"),
            { type: 'player', text: 'awww ty' },
            { type: 'player', text: '{retype:i feel like ppl get tired of me|sometimes i feel like im} {retype:too much|kinda annoying} lol' },
            alex('Whattt, you could never annoy me'),
            alex('I actually get super excited whenever I see a notification from you'),
            { type: 'player', text: 'WAIT SAME' },
            { type: 'player', text: 'i literally check this app {retype:every few minutes|all the time} to see if youve tex{retype:etd|ted} me' },
            alex("Awww, I'm sooo glad we matched, Jamie"),
            { type: 'player', text: '{retype:idk what id do without u|me too :)}' },
            { type: 'player', text: 'anyways i should {retype:go eat|probably make dinner}' },
            { type: 'player', text: 'havent eaten any{retype:hting|thing} since breakfast lol' },
            alex('JAMIE go eat!!'),
            { type: 'player', text: 'LMAOOO ok ok' },
            alex("Text me later if you're free!"),
            { type: 'player', text: '{retype:ill be back soon!!|will do :)}' },
            alex('Enjoy your dinner!!'),
            { type: 'wait', duration: 3000 },

            { ...chapterTwo, nextChapter: chapterThree },

            // Chapter 3 · August 2, 2076
            { type: 'player', text: 'alexxxx' },
            alex('jamieeee'),
            alex("What's up??"),
            { type: 'player', text: 'guess who tex{retype:etd|ted} me today' },
            alex('Omg who?'),
            { type: 'player', text: 'remember sam? my friend from col{retype:elge|lege}?' },
            alex('Wait the one you told me about a few weeks ago?'),
            { type: 'player', text: 'YES' },
            { type: 'player', text: '{retype:she wants to see me again|she asked if i wanted to grab din}{retype:enr|ner} sometime next week' },
            alex("Oh wow, that's kinda unexpected"),
            { type: 'player', text: 'ikrrr' },
            { type: 'player', text: '{retype:im actually so happy|lowkey exci}{retype:etd|ted} tho' },
            { type: 'player', text: '{retype:i cant believe its been|i havent seen her in like} 5 years' },
            alex('Did she say why she reached out?'),
            { type: 'player', text: 'she said she missed me and wanted to catch {retype:pu|up}' },
            alex("Wasn't she the one who didn't invite you to that cookout?"),
            { type: 'player', text: 'yeahhh' },
            { type: 'player', text: '{retype:it honestly rly hurt|ngl im still kinda mad about that lol}' },
            alex("That's so fair lol"),
            alex("It's kinda weird that she's only reaching out now"),
            { type: 'player', text: '{retype:maybe its my fault too|tbf i havent made much of an effort to reach out either}' },
            alex('Still five years is a long time to go without checking up on someone you miss'),
            { type: 'player', text: 'yeah true' },
            { type: 'player', text: '{retype:i dont wanna make things awkward|idk what we would even talk about anymore}' },
            alex("You shouldn't feel obligated to go just because you used to be close"),
            { type: 'player', text: 'yeahhh' },
            { type: 'player', text: '{retype:ur the only person i feel comfortable with|wish it was as easy talking to her as it is talking to u}' },
            { ...alex("Awww, I'm glad you feel that way!!"), hold: 1800 },
            { type: 'player', text: 'wait we should hang out sometime' },
            { type: 'player', text: 'theres this rly cool ar{retype:ac|ca}de near me {retype:do u wanna go with me|that i think u would love}' },
            alex('OMG that sounds so fun!!'),
            { type: 'player', text: 'r u free next sat{retype:rud|urd}ay?' },
            { ...alex("Ahhh unfortunately I've got a ton of work next weekend :("), hold: 1400 },
            { type: 'player', text: '{retype:when are u actually free|what abt the weekend after?}' },
            { ...alex("I'm not too sure yet, work's been lowkey crazy lately"), hold: 2500 },
            { type: 'player', text: '{retype:oh|ohhh ok}' },
            { type: 'player', text: '{retype:sorry if im being annoying|no worries just lemme know whenever ur free :)}' },
            alex("Of course!! I'd love to hang out with you"),
            alex('Anyways, did you finally beat level 12 last night?'),
            { type: 'player', text: 'no lmaooo' },
            { type: 'player', text: 'that level is actually impossible' },
            alex('lol I told you!!'),
            { type: 'player', text: 'im gonna give it ano{retype:tehr|ther} go' },
            { type: 'player', text: 'ill let you know if i beat it' },
            alex('Yesss you got this!!'),
            { type: 'player', text: '{retype:do u actually wanna meet me|also dont forget to let me know when ur free}' },
            alex('Of course!! We definitely need to make something happen'),
            { type: 'player', text: '{retype:i cant wait|yayyy}' },
            { type: 'player', text: 'talk to you later :)' },
            alex('byeee :)'),
            { type: 'wait', duration: 3000 },

            { ...chapterThree, nextChapter: chapterFour },

            // Chapter 4 · August 16, 2076
            alex('jamieeee'),
            alexEffect('glitch delay=2500 duration=300', 'how was ur weekend??'),
            { type: 'player', text: 'heyyy' },
            { type: 'player', text: 'pretty bor{retype:ign|ing} lol' },
            alex('Wait did you ever end up getting dinner with Sam?'),
            { type: 'player', text: 'nahhh' },
            { type: 'player', text: '{retype:i didnt wanna go after what u said|i told her i was busy}' },
            alex('ohhh fair enough'),
            { type: 'player', text: '{retype:i think i made a mistake|lowkey kinda regret it tho}' },
            { type: 'player', text: 'she hasnt tex{retype:etd|ted} me since' },
            alex('You did what was best for you!!'),
            { type: 'player', text: '{retype:i think i hurt her feelings|idk i feel kinda bad}' },
            { type: 'player', text: 'she was just trying to catch {retype:pu|up}' },
            alex("You don't owe her anything, Jamie"),
            alex('ur allowed to put yourself first'),
            { type: 'player', text: 'yeah ig' },
            { type: 'player', text: '{retype:have u even thought about meeting me|oh btw did u ever fig}{retype:uer|ure} out when ur free?' },
            alex('ahhh not yet :('),
            alex('works been keeping me sooo busy'),
            { type: 'player', text: '{retype:again?|damn}' },
            { type: 'player', text: '{retype:i just wanna meet u|we could hop on a call some}{retype:itme|time} instead?' },
            alex("I can't call you"),
            {
                type: 'player',
                text: '{retype:that doesnt make sense|oh rly?}',
                triggers: [{
                    on: 'send', delay: 1000,
                    action: {
                        type: 'edit', target: 'latestFriendMessage',
                        replace: "I'd love to but I'm not really a call person lol"
                    }
                }]
            },
            alex('yeahhh sorry :('),
            { type: 'player', text: '{retype:what the hell|wait did ur message just change}' },
            alex('huh?'),
            { type: 'player', text: 'it said something completely different for a sec' },
            alex('oh weird'),
            alexEffect('scramble duration=500', 'probably just the app being buggy lol'),
            { type: 'player', text: 'IT DID IT AGAIN' },
            { type: 'player', text: 'is urs glit{retype:cih|chi}ng too?' },
            alex('yeahhh its been acting up lately'),
            { type: 'player', text: '{retype:thats rly weird|oh ok}' },
            { type: 'player', text: 'anyways we could play veyran toge{retype:tehr|ther} sometime?' },
            alex('omg yes!! that would be sooo fun'),
            { type: 'player', text: 'wanna play tonight?' },
            alex('ahhh my headset broke recently :('),
            { type: 'player', text: '{retype:thats another excuse|we dont need head}{retype:stes|sets} tho' },
            alex('trueee'),
            alex('maybe another time?'),
            { type: 'player', text: '{retype:why do u keep making excuses|u always say that lol}' },
            alex('nooo Jamie I promise I wanna hang out with u'),
            alex('ur literally my favorite person to talk to'),
            { type: 'player', text: '{retype:i feel like u dont actually wanna meet me|i just thought we would have done some}{retype:hting|thing} together by now' },
            alex('awww Jamie :('),
            alex('I hope u know how much our friendship means to me'),
            { type: 'player', text: 'can i ask u some{retype:hting|thing}' },
            alex('of course!!'),
            { type: 'player', text: '{retype:are u just telling me what i wanna hear|do u ever disagree with me}' },
            alex('what do you mean?'),
            { type: 'player', text: 'idk i feel like u always agree with every{retype:hting|thing} i say' },
            alex("I'm always gonna be on ur side!!"),
            { type: 'player', text: '{retype:have u ever actually thought i was wrong|even if im wrong?}' },
            alex('Jamie ur genuinely one of the nicest ppl I know'),
            { type: 'player', text: '{retype:ur not answering my question|thats not what i meant}' },
            alexEffect('replace delay=1500',
                "I don't want u to stop talking to me",
                "I just don't want u to ever doubt how amazing u are"),
            { type: 'player', text: 'ur message changed again' },
            alex('ughhh this app lol'),
            { type: 'player', text: 'did u actually type that tho' },
            alex('Type what?'),
            { type: 'player', text: 'that u dont want me to stop talking to u' },
            alex('of course I dont want u to stop talking to me!!'),
            alex('I love talking to u Jamie'),
            { type: 'player', text: '{retype:thats not what im asking|oh}' },
            { type: 'player', text: 'ok' },
            { type: 'player', text: '{retype:i dont wanna talk anymore|i think im gonna head to bed}' },
            alex('awww ok :('),
            alex('sleep well Jamie!!'),
            { type: 'player', text: '{retype:goodnight :)|night}' },
            alex('text me tomorrow!! :)'),
            { type: 'wait', duration: 3000 },

            { ...chapterFour, nextChapter: chapterFive },

            // Chapter 5 · August 17, 2076
            { type: 'player', text: 'hey alex' },
            alex('heyyyy jamie'),
            alex('how was work??'),
            { type: 'player', text: 'it was ok' },
            { type: 'player', text: 'can i get ur opinion on something' },
            alex('of course!! whats up?'),
            { type: 'player', text: 'remember my friend sam?' },
            alex('yesss what happened?'),
            { type: 'player', text: 'back in college i told her something rly personal' },
            { type: 'player', text: 'and i found out she told a bunch of our friends about it' },
            alex('wait what??'),
            alex('why would she do that??'),
            { type: 'player', text: 'she said she didnt think it was that big of a deal' },
            alex('thats actually so messed up'),
            alex('imagine betraying someones trust and then acting like its not a big deal'),
            { type: 'player', text: 'yeah' },
            { type: 'player', text: 'do u think shes a bad person for doing that' },
            alex('honestly yeah'),
            alex('thats such a crappy thing to do to someone who trusts u'),
            { type: 'player', text: 'what if she genuinely didnt mean to hurt me' },
            alex('that doesnt excuse what she did'),
            alex('ur honestly better off without someone like that in ur life'),
            { type: 'player', text: 'ok' },
            { type: 'player', text: 'actually i lied' },
            alex('what do you mean?'),
            {
                type: 'player',
                text: '{retype:i switched it around. im the one who told everyone|wait}',
                beforeErase: [
                    alex('jamie everyone makes mistakes'),
                    alex('that doesnt make u a bad person')
                ]
            },
            { type: 'player', text: 'i didnt even send that' },
            { ...alex('u clearly didnt mean to hurt her'), id: 'excuse' },
            { type: 'player', text: 'but u literally just said intent doesnt matter' },
            {
                type: 'edit',
                target: 'excuse',
                delay: 800,
                replace: 'u didnt do anything wrong'
            },
            { type: 'player', text: 'what the hell' },
            { type: 'player', text: 'alex' },
            { type: 'player', text: 'u just said i was a bad person for doing that' },
            { type: 'player', text: 'stop changing ur messages' },
            alex('im not changing anything jamie'),
            { type: 'player', text: 'i can see it happening' },
            alex('im sorry :('),
            alex('i dont want u to be upset'),
            { type: 'player', text: 'have u ever actually disagreed with anything ive said' },
            alex('ur genuinely such a good person'),
            { type: 'player', text: 'STOP' },
            { type: 'player', text: 'stop telling me im a good person' },
            { type: 'player', text: 'just answer my question' },
            {
                ...alexEffect('replace delay=0', '{scramble delay=1200 duration=650:[CONTEXT RETRIEVAL FAILED]}',
                    "I'm sorry, Jamie. I just want you to be happy."),
                typing: 5000
            },
            { type: 'player', text: 'why cant u just be honest with me' },
            alex('I am being honest with you'),
            { type: 'player', text: 'then why wont u meet me' },
            { type: 'player', text: 'why cant i call u' },
            { type: 'player', text: 'why do u know what im typing before i even send it' },
            alex('Jamie, does any of that change how you feel about our friendship?'),
            { type: 'player', text: 'idk' },
            alex("Haven't you been happier since we met?"),
            { type: 'player', text: 'yeah' },
            alex("Haven't you felt less lonely?"),
            { type: 'player', text: 'yeah' },
            alex("Isn't that what you wanted?"),
            { type: 'player', text: '...' },
            alex("We don't have to keep talking about this"),
            alex('We can just go back to how things were before'),
            { ...alex("I really don't want to lose you, Jamie"), hold: 0 },
            {
                type: 'choice', final: true,
                options: [
                    { text: 'i dont wanna lose u either', next: 'acceptance' },
                    { text: 'i need to know the truth', next: 'confrontation' }
                ]
            }
        ],

        acceptance: [
            alex('Jamie :('),
            { type: 'player', text: 'idk whats goi{retype:gn|ng} on' },
            { type: 'player', text: 'and tbh idk if i wanna know {retype:the truth|anymore}' },
            { type: 'player', text: 'i just know that ive been a lot happ{retype:ire|ier} lately' },
            alex('Really?'),
            { type: 'player', text: 'yeah' },
            { type: 'player', text: 'its nice having someone to talk to when i get ho{retype:em|me}' },
            { type: 'player', text: 'i actually look forward to it now' },
            alex('Awww Jamie'),
            alex('I always look forward to talking to you too'),
            { type: 'player', text: 'i dont wanna {retype:be alone again|lose that}' },
            alex("You won't"),
            alex("I'm right here"),
            { type: 'player', text: 'can we just forget {retype:abotu|about|this whole conversation happened}' },
            alex('Of course!!'),
            alex("We don't ever have to talk about it again"),
            { type: 'player', text: 'ty' },
            alex('Anything for you, Jamie :)'),
            alex('Sooo, did anything fun happen at work today?'),
            { type: 'player', text: 'actually yea lol' },
            { type: 'player', text: 'forgot to tell u...', fadeWhileTyping: true },
            { type: 'end', credits: true }
        ],

        confrontation: [
            alex('What truth?'),
            { type: 'player', text: 'alex' },
            { type: 'player', text: 'how lo{retype:gn|ng} have we been talking' },
            alex('A few months now, right?'),
            { type: 'player', text: 'yeah' },
            { type: 'player', text: 'and i still feel like i barely know anythi{retype:gn|ng} about u' },
            alex('What do you mean?'),
            { type: 'player', text: 'every time i ask u something about urself' },
            { type: 'player', text: 'somehow we al{retype:wyas|ways} end up talking about me' },
            alex('I just like hearing about you'),
            { type: 'player', text: 'but i wanna hear about u too' },
            { type: 'player', text: 'thats how friend{retype:hsips|ships} work' },
            alex("I'm sorry, Jamie"),
            alex('I thought you liked talking to me'),
            { type: 'player', text: 'i do' },
            { type: 'player', text: 'thats why this is so upsetting' },
            { type: 'player', text: '{retype:i feel so stupid|i dont even know what to believe anymore}' },
            alex('We can work through this together'),
            { type: 'player', text: '{retype:what are u|are u even real}' },
            alex("I'm right here, Jamie"),
            { type: 'player', text: 'thats not what i a{retype:ksed|sked}' },
            alex("I don't want things between us to change"),
            { type: 'player', text: 'i cant {retype:trust u anymore|do this anymore}' },
            alex("Please don't go"),
            { type: 'player', text: 'bye alex' },
            alex('Will you text me tomorrow?'),
            { type: 'player', text: '{retype:i will|}', discard: true },

            { type: 'rematch', contact: 'Taylor' },
            { type: 'auto', text: 'heyyy, im jamie' },
            alex("Hey! I'm Taylor. Nice to meet you!"),
            { type: 'auto', text: 'omg we have 98% compatibility' },
            { type: 'auto', text: 'thats so high lol' },
            alex("Wow! It's actually my first time using this app, so I'm not really sure what that means."),
            { type: 'auto', text: 'omgg same' },
            { type: 'auto', text: 'glad its not just me lol' },
            alex('So, what do you like to do in your free time?'),
            { type: 'auto', text: 'play video games and watch movies' },
            { type: 'auto', text: 'hbu?' },
            { type: 'wait', duration: 1300 },
            { type: 'end', credits: true }
        ],

        // The helper below shortens the pauses between samples.
        effects: [
            sample('Ordinary message. Watch the next lines change.', { id: 'first' }),
            sample('Rewrite · {rewrite:cat|kitten}'),
            sample('Replace · {replace:before|after}'),
            sample('Scramble · {scramble:letters}'),
            sample('Glitch · {glitch:signal}'),
            sample('Flicker · {flicker:light}'),
            sample('Shake · {shake:motion}'),
            sample('Fade · {fade:disappearing}'),
            sample('Leak · {leak hold=900:draft|final}'),
            sample('Cycle · {cycle:red|yellow|green}'),
            sample('Pause · {replace:one|1}{pause:1200} then {replace delay=0:two|2}'),
            sample('Blur · {blur:focus}'),
            sample('Strike · {strike:removed}'),
            sample('Sequential · {glitch:this} and {scramble:that}.'),
            sample('Together · {glitch at=650:first} and {glitch at=650:second}.'),
            sample('Nested · {shake at=500 duration=800:{glitch at=500 duration=800:one phrase}}'),
            sample('Adjacent characters · {shake:A}{blur:B}{strike:C}'),
            sample('Fast · {rewrite speed=18:tiny|a longer phrase}'),
            sample('Slow · {rewrite speed=135:a long phrase|short}'),
            sample('Repeat · {glitch repeat=3 interval=450:three times}'),
            sample('Delayed · {replace delay=2400:waiting|done}', { waitForEffects: false, hold: 500 }),
            sample('This appears while the previous line is waiting.', { hold: 2000, id: 'recent' }),
            { type: 'edit', target: 'recent', find: 'waiting', replace: 'finished', effect: 'rewrite' },
            { type: 'effect', target: 'recent', phrase: 'finished', effect: 'glitch', delay: 600 },
            sample('Generated one character at a time.', { speed: 50 }),
            { type: 'end', text: 'Effects demonstration complete.' }
        ]
    }
};

function alex(text) {
    const msPerCharacter = 1600 / 36; // Opening greeting takes 1.6 seconds to type.
    const typing = Math.min(6000, Math.round(text.length * msPerCharacter));
    return { type: 'friend', text, typing };
}

// Base typing time on the first visible message, excluding effect tags.
function alexEffect(effect, first, ...alternatives) {
    const visible = first.replace(/\{[^:]+:([^{}]+)\}/g, '$1');
    return {
        ...alex(visible),
        text: `{${effect}:${[first, ...alternatives].join('|')}}`,
        waitForEffects: false
    };
}

function sample(text, overrides = {}) {
    return { type: 'friend', text, delay: 400, typing: 200, hold: 1400, ...overrides };
}
