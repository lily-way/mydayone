// Edit the protagonist and story here. All answers are fictional and predetermined.
window.STORY={
 protagonist:'Jamie',friend:'Alex',compatibility:98,
 questions:[
 {q:'What should we call you?',a:'Jamie',hint:'A first name or nickname is perfect.'},
 {q:'How old are you?',a:'21',hint:'This helps us find someone at a similar stage of life.'},
 {q:'What does a good day look like to you?',a:'A slow morning, a little drawing, and a walk after everyone else has gone to sleep.'},
 {q:'What is a small thing that always makes you happy?',a:'My mom makes dumplings on Sundays. I always steal one before dinner.'},
 {q:'Tell us about a favorite childhood memory.',a:'My dad used to take me stargazing. Neither of us knew any of the constellations, so we made up our own.'},
 {q:'How do you usually act around new people?',a:'I’m pretty quiet at first. Once I get comfortable I talk way too much lol.'},
 {q:'What do you find difficult about making friends?',a:'I always feel like I’m bothering people when I message them first.'},
 {q:'What are you hoping to find on mydayone?',a:'Someone who actually wants to talk to me as much as I want to talk to them.'}
 ],
 // Inline effects affect only their marked phrase. Syntax: {rewrite:old|new}, {scramble:word}, {glitch:word}.
 scenes:{
 intro:[{type:'date',text:'Day 1 · 8:42 PM'},{type:'friend',text:'hey!! jamie right? :)',delay:650},{type:'player',text:'yeah!! hi alex lol'},{type:'friend',text:'okay this is a little awkward but i’m glad we matched',delay:850},{type:'player',text:'same haha. have you done this before?'},{type:'friend',text:'nope! you’re my first match',delay:800},{type:'date',text:'Day 7 · 10:16 PM'},{type:'friend',text:'did you end up going on that walk?'},{type:'player',text:'yeah just got back. sorry for disappearing lol'},{type:'friend',text:'you never have to apologize for that'},{type:'friend',text:'i used to go on walks with my {rewrite:brother|sister} all the time.'},{type:'choice',options:[{label:'Ask about the correction',text:'wait, did you say brother or sister?',next:'question'},{label:'Keep talking',text:'aw that sounds nice :)',next:'trust'}]}],
 question:[{type:'friend',text:'sister haha. must have been a typo.'},{type:'player',text:'oh okay. weird'},{type:'end',text:'Prototype complete · investigative branch'}],
 trust:[{type:'friend',text:'yeah :) i really like talking to you, jamie.'},{type:'end',text:'Prototype complete · acceptance branch'}]
 }
};
