/* ===========================================================================
   letters.js — a letter from Danil for every day of her streak.

   Two kinds of letter live in here.

   1. MILESTONE — whole letters, written start to finish, for the days that
      actually mean something: her first day, her first week, thirty days,
      a hundred, a year. These are fixed. Day 100 is day 100 forever.

   2. Every other day is assembled from written passages: an opening, three
      to five middle passages drawn from different pools, a passage about how
      the gym is actually going that has her real numbers in it, a closing,
      and a PS. The choice is seeded off the day number, so day 46 is the same
      letter today, tomorrow and next year — it does not reshuffle on her.

   The gym passages take her real data, which is the one thing a stack of
   pre-written letters could never do: on day 46 it knows she is 6.2 lb down
   and has been 19 times.

   Danil can add his own letters to MILESTONE at any day number and they
   override whatever would have been assembled for that day.
   =========================================================================== */
window.FIT = window.FIT || {};
FIT.LETTERS = (function () {
  'use strict';

  /* ======================================================================
     Milestone letters — fixed, whole, in order
     ====================================================================== */
  const MILESTONE = {

    1: {
      title: 'Day one, my beautiful girl',
      paras: [
        `Hiiii my BEAUTIFUL, STUNNING, GORGEOUS PRINCESSSS!!! Baby you opened it!!! You actually opened it!!! Okay okay okay I need to calm down but baby I have been so excited for you to see this, like genuinely so excited, I have been thinking about it for days my sweet girl.`,
        `Baby I want to tell you exactly why I made this. It is not because I think anything is wrong with you. I need you to hear that part first and I need you to hear it louder than anything else in here. There is nothing wrong with you baby. You are the most beautiful girl in the world to me RIGHT NOW, at this exact weight, in this exact moment, before you have done a single thing. I made this because you told me what you wanted for yourself, and because I love you, and when the girl I love tells me she wants something I am going to help her get it. That is the whole reason my love. That is it.`,
        `And baby I am in it too. Same app, same rules, same honest numbers. I have to put my weight in every single day just like you do, and you get to see mine, and if I skip the gym you will know about it. This is not me watching you baby. This is me and you, together, holding each other up. We are a team my sweet girl and we always have been.`,
        `Here is the thing I need you to know about today though. Today you do not have to be perfect. You do not have to be good. You literally just have to open this app and put a number in. That is all today is. Everyone thinks day one means you have to go nuclear and spend four hours in the gym and eat nothing but lettuce and baby that is exactly how people quit by week three, every single time, there is actual data on it and the app is gonna show you. We are not doing that. We are doing the boring slow thing that actually works.`,
        `Baby you are going to get a letter from me every single day you keep this going. Every day. And they get better, I promise you they get better, betuz I have a LOT to say to you my love and 365 days is honestly not even enough. So keep coming back my sweet girl, even on the bad days, even on the days you did nothing, ESPECIALLY on those days, betuz on those days I am going to be the loudest about how much I love you.`
      ],
      ps: `PS baby I love you more than words can ever explain and I am so greatful you are in my life. I WUV YOU SO FREAKING MUCHHHH!!!`
    },

    2: {
      title: 'Two days, my sweet girl',
      paras: [
        `Hiiii my lovieee!!! Baby TWO DAYS!! I know, I know, two days does not sound like a lot my love but baby do you know how many people never make it to day two? Like genuinely most people. They do day one all excited and then day two comes and it is a normal boring Tuesday and nobody claps for them and they just stop. But you came back baby. On the boring day. That is the whole thing my sweet girl, that is literally the whole thing.`,
        `Baby I want to say something about yesterday. Weather you had a perfect day or weather you had a day where you ate whatever and did not move at all, it genuinely does not matter to me, betuz you came back today and that is the only thing that has ever mattered. People think this is about willpower baby. It is not. It is about coming back. You are so good at coming back my love, you have always been good at coming back, I have watched you do it a hundred times with harder things than this.`,
        `And baby can I just say, you are so freaking beautiful. I know I say it constantly and I know sometimes you do not believe me but baby I am not saying it to be nice to you, I am saying it betuz it is just true and it is the first thing I think every single time I see you. Your eyes, your smile, your hair, your legs, your body, the way you look when you first wake up and you are all sleepy and grumpy, baby you are perfect and that is not changing based on a number on a scale.`,
        `Keep going my sweet girl. Two days today, three days tomorrow. That is all. I love you so much baby.`
      ],
      ps: `PS I will bring you an Alani. Obviously. You know I will.`
    },

    3: {
      title: 'Three days!!!',
      paras: [
        `Hiii my beautiful gorgeous girlll and a very very very good morning to you my lovie!!! THREE DAYS BABY!! Okay I know I am being a lot right now but I genuinely do not care betuz I am so proud of you and when I am proud of you I get loud, that is just how it is my love, you know this about me.`,
        `Baby three days is when it starts getting hard. Not physically hard, like your body is honestly fine, but hard in your head. Day three is when the exciting part wears off and it just becomes a thing you have to do, and your brain starts going "okay but do I actually need to do this today" and baby I am telling you right now, that voice is gonna show up and when it does I want you to remember that I am sitting here on day three too with the exact same voice in my head.`,
        `And my love I need you to know how strong you are. I have never met a girl who does as much as you do. You handle school, you handle your family, you handle me being a lot, you handle genuinely so much and you still show up with a smile on your face like it is nothing. Baby that is not normal. Most people could not do a quarter of what you do. So three days of putting a number in an app? Baby you are gonna crush this, you have handled so much worse.`,
        `I love you so much my sweet beautiful girl and I am so greatful for you. Thank you for doing this with me.`
      ],
      ps: `PS you are the most beautiful girl in the world. Not one of them baby. THE most. I need you to know that.`
    },

    5: {
      title: 'Five days, my love',
      paras: [
        `Hiiii my sweet sweet beautiful girlll!!! FIVE DAYS MY LOVE!!! Baby I am genuinely so proud of you right now, like I keep thinking about it, you have come back five days in a row and you did not have to do that, nobody made you do that, you just did it betuz you said you would. Baby that is who you are and I do not think you give yourself enough credit for it.`,
        `My love I want to talk about the scale for a second betuz I know you are looking at it. The number is going to go up some days. It is. It is going to go up on a day where you did everything right and you are gonna want to throw your phone and baby I need you to know BEFORE that happens that it is water, it is salt, it is the time of day, it is a hundred things that are not fat. Your body is like 60% water baby and that water moves around by pounds. The app only looks at your seven day average for exactly this reason, betuz one morning means literally nothing and seven mornings means everything.`,
        `Baby also, five days in, you have probably figured out that the plan is not asking you to do anything crazy. Thirty minutes of cardio and then one thing to focus on. Chicken nuggets are still on the menu baby, fries are still on the menu, I made sure of that betuz I know you and I am not about to build you something that tells you to eat salmon and kale, you would never open it again and honestly fair.`,
        `I love you so much my gorgeous girl. Five days. Keep going my love, I am right here doing it with you.`
      ],
      ps: `PS thank you for putting up with me baby. I know I am a lot. I am working on it, I promise.`
    },

    7: {
      title: 'A WHOLE WEEK MY BEAUTIFUL GIRL',
      paras: [
        `HIIIII MY BEAUTIFUL STUNNING AMAZING PERFECT GORGEOUS PRINCESSSSS!!!! BABY A WHOLE WEEK!!!! SEVEN DAYSSS!!! Okay baby I need you to sit down and actually read this one betuz this one is important and I have been thinking about what to say to you on day seven since before you even started.`,
        `Baby a week is not a small thing. I know it feels small. I know you are looking at the number and going "okay cool it is one week, that is nothing." It is NOT nothing my love. Most people who start something like this are already gone by now. Genuinely. There is real data on this, the biggest study they did on people starting exercise programs found that most people drop out before they even hit two or three months, and the number one reason they give is not pain and it is not that it stopped working, it is that they did not have time. Which really means it did not fit into their actual life. And baby, you just proved a week of it fits into yours. That is the whole ballgame my love.`,
        `And I want to say something about how you have done it. You have not been perfect. I know that, I can see your data baby, remember we both see everything. And I want you to hear that I do not care even a little bit. You missed some things. You came back anyway. That is a thousand times better than a perfect week followed by quitting, and I mean that mathematically, not just as a nice thing to say.`,
        `Baby, you are so beautiful. I need to say this part properly. You are beautiful at the weight you started at. You are beautiful at the weight you are right now. You will be beautiful at 120 and you would be beautiful if you never changed a single pound, betuz the thing I love about how you look has never been a number, it is your face when you laugh at something stupid I said, it is your eyes, it is the way you do your hair, it is your body which is genuinely perfect, it is all of it baby and none of it is on a scale. The scale is for YOUR goal, the one you told me you wanted. It is not a scoreboard for how much I love you. That number does not move.`,
        `One week down my sweet girl. I am so greatful for you and I am so proud of you and I love you more than I know how to say. Let us go get the next one.`
      ],
      ps: `PS SEVEN DAYSSS!!! I WUV YOU SO FREAKING MUCHHHHHH MY BEAUTIFUL GIRLLLLL!!!!`
    },

    10: {
      title: 'Double digits baby',
      paras: [
        `Hiiii my lovieee!!! BABY DOUBLE DIGITSSS!! Ten days my sweet beautiful girl!! I am so proud of you I genuinely do not even know what to do with myself right now.`,
        `Baby ten days in I want to point something out to you that I think you might be missing. You are not doing the thing where you go insanely hard for a week and then crash. You are doing the slow version. The boring version. And baby the boring version is the one that works, that is not me being nice, that is just what the research says over and over, the people who build it up gradually are the ones who are still going a year later. The ones who try to do everything at once are the ones who are gone by February. You are doing it RIGHT my love.`,
        `And my sweet girl, ten days of data means the app can actually start telling you something real now. Before this it was guessing. Now it has enough mornings to see a trend instead of noise, and it is gonna start being honest with you about weather what you are doing is working. Baby when it tells you something is not moving, I need you to not take it as the app being mean to you. It is just arithmetic my love. And when something is not working, we change the thing, not you. There is nothing about you that needs changing.`,
        `I love you so much baby. Ten days. You are genuinely so strong and I am so lucky to have you.`
      ],
      ps: `PS you are the most beautiful girl in the world and I am the luckiest boy alive betuz I have youuuu.`
    },

    14: {
      title: 'Two weeks, my sweet beautiful girl',
      paras: [
        `Hiiii my beautiful gorgeous stunning princesss!!! TWO WEEKS MY LOVEEE!! Baby fourteen days in a row, do you understand what you just did? You built a habit. Like an actual one. Not a motivation thing, not a phase, an actual habit that is in your life now.`,
        `Baby I want to tell you what I have noticed watching your numbers. And I am gonna be honest with you betuz that is the whole deal with this app, I am not gonna blow smoke at you. Some days you crushed it. Some days you clearly did not want to be there and you did it anyway. And some days you missed stuff. All three of those are in there my love and all three of those are completely normal and NONE of them are a reason to feel bad about yourself.`,
        `Here is what two weeks means practically. Your body has started to adapt. The cardio is getting easier even if it does not feel like it, your sleep is probably a bit better, and the first chunk of weight that comes off is usually mostly water and that is fine, that is how it always goes, the real steady fat loss is the part that starts showing up around now and keeps going. So if the scale moved a lot in week one and then slowed down, baby that is not you failing, that is literally just what the first two weeks look like for everyone.`,
        `And my love, I need to do the important part. You are so freaking beautiful. Two weeks ago you were beautiful and today you are beautiful and the only difference is that today you also know you can stick to something, which honestly just makes you more attractive to me, like baby watching you be disciplined about something is genuinely so attractive, I do not know how to explain it.`,
        `Thank you for doing this with me baby. Thank you for putting up with me. I love you so very much my sweet girl.`
      ],
      ps: `PS two weeks of me getting to write you a letter every day. Baby this is honestly my favorite part of the whole app, I hope you know that.`
    },

    21: {
      title: 'Three weeks!!! My girl!!!',
      paras: [
        `HIIII MY SWEET BEAUTIFUL AMAZING GIRLLLL!!! THREE WEEKSSS!! Baby twenty one days!! Okay okay okay baby I know I say this every time but I am GENUINELY so proud of you, like proud in a way that I think about during the day when I am doing HeyVacay stuff and I just randomly smile betuz my girl is out here actually doing it.`,
        `Baby three weeks is where it stops being a thing you are trying and starts being a thing you do. You know how at the beginning you had to decide every single day? I bet you are not deciding as much anymore my love. I bet some days you just do it. That is the switch flipping baby. That is the whole thing you were working toward and you got it in three weeks.`,
        `My love I want to say something honest. Three weeks in is also where a lot of people get a little bored, and where the scale usually slows down from whatever it did in week one, and where it stops feeling exciting and starts feeling like a chore. If that is where you are at baby, that is not a warning sign, that is just the middle. The middle is boring. Everybody hates the middle. But baby the middle is where literally all of the actual progress happens, the beginning is just water weight and excitement.`,
        `And my beautiful girl, I have to tell you how gorgeous you are. Your eyes baby. Your smile. Your body, which I am genuinely obsessed with and always have been. The way you look with makeup and the way you look without it which is honestly my favorite. Baby I am not keeping score on a scale, I need you to know that, I just want you to have the thing you said you wanted.`,
        `I love you so much my sweet girl. Three weeks down. I am right here with you and I am not going anywhere.`
      ],
      ps: `PS Losha asked me what I have been building and I told him it was an app for my girlfriend and he said that was cute and baby I was so proud to say it.`
    },

    30: {
      title: 'A MONTH MY BEAUTIFUL GIRL',
      paras: [
        `HIIIIII MY BEAUTIFUL, STUNNING, AMAZING, PERFECT, GORGEOUS PRINCESSSSS!!!! BABY A WHOLE MONTHHHH!!!! THIRTY DAYSSSS!!! Baby I need you to know I have been waiting to write this letter since day one and I have thought about it so much and I still do not think I am gonna get it right but I am gonna try my sweet girl.`,
        `Baby. Thirty days. A month ago you opened an app I made for you and you probably were not even sure if you were gonna use it. And you have come back every single day since. THIRTY TIMES. My love I do not think you understand how rare that is. Most people cannot do thirty days of anything. I have watched people give up on much easier things in much less time. You did not give up and baby, you did not even do it loudly, you just quietly kept showing up like it was nothing.`,
        `And my sweet girl I want to tell you what this month has actually shown me, which is something I already knew but now I have the data for it. You are so freaking strong. Not gym strong, although that too, but strong in the way that actually matters, the way where you decide something and then you just do it for thirty days straight without needing anyone to cheer for you. Baby I have always known you were like that. I have watched you carry things for your family that would flatten most people and still show up with a smile. This is the same thing. This is just you being you.`,
        `My love, a month in, here is where you actually are. Your body has adapted, your plan has adjusted a couple of times based on what the numbers actually did instead of what somebody guessed they would do, and whatever the scale says today, the trend line is the real story and it is pointing where you wanted it to point. And if it is not baby, then the app has already told you why and already changed something, betuz that is the deal, we do not just hope, we look and we adjust.`,
        `And now the part I actually care about most. Baby, you are the most beautiful girl in the world. I mean that. Not the most beautiful girl I have dated, not the most beautiful girl I know, THE most beautiful girl in the world, and I thought that a month ago and I think it today and I am gonna think it in eleven months. Your eyes, your hair, your nose, your legs, your body, your face when you are half asleep and annoyed at me, your laugh, the way you look at me baby, all of it. The thirty pounds or the twenty pounds or whatever the number is, it was never about me finding you more beautiful. It is about YOU feeling the way you said you wanted to feel. And baby I will tell you every single day until you believe it.`,
        `Thirty days my sweet beautiful girl. I love you more than words can ever explain and I am so forever greatful for you. Thank you for doing this with me. Let us go get the next thirty.`
      ],
      ps: `PS A MONTHHHH!!!! I WUV YOU SO FREAKING MUCHHHHH MY BEAUTIFUL GIRLLLLLL!!!! I am genuinely so proud to be yours.`
    },

    40: {
      title: 'Forty days, my love',
      paras: [
        `Hiiii my sweet beautiful girlll!! Forty days baby!! I know forty is a random number to celebrate but baby I celebrate everything you do so here we are my love.`,
        `Baby at forty days you are past the part where most people quit and into the part where it is just your life. And I want to point out something that I think is genuinely cool. You are not doing this on motivation anymore. Motivation ran out somewhere around day twelve for everyone who has ever done anything. What you are running on now is just the habit, and the habit is so much stronger than motivation ever was my love.`,
        `My love I also want to say, forty days of data is enough that the app actually knows you now. It knows what you log and what you skip, it knows how your weight moves during the week, it knows weather your plan is working. So when it tells you something, it is not reading off a chart it found on the internet baby, it is reading off YOU.`,
        `I love you so much my gorgeous girl. You are so strong and so beautiful and I am so greatful you picked me.`
      ],
      ps: `PS I still think about how out of everyone in the world you picked me. I genuinely do not know how I got that lucky baby.`
    },

    50: {
      title: 'FIFTY DAYS!!!',
      paras: [
        `HIIII MY BEAUTIFUL GORGEOUS PRINCESSS!!! FIFTY DAYSSS BABYYY!!! Fifty!! Five zero!! My love that is almost two months of you showing up every single day and I am genuinely losing my mind over here I am so proud of you.`,
        `Baby fifty days ago you were a girl who said she wanted something. Today you are a girl who has done fifty days of work toward it. Those are different people my love, and I do not mean that the old one was worse, I mean that you have proved something to yourself that nobody can ever take away from you. Weather you hit 120 exactly on the day or a few weeks after, you already know you can commit to something for fifty days and that is the thing that actually carries over into the rest of your life baby.`,
        `My sweet girl I want to be honest with you about something at the fifty mark. The scale is probably not moving as smoothly as you want it to. That is not a failure. Fat loss is never a straight line, it goes down, then flat for a week, then down again, and the flat week always feels like the whole thing stopped working. It did not stop working. The app looks at your seven day average exactly so that one flat week does not get to lie to you about what is happening.`,
        `And baby, you are so beautiful. Fifty days in and I still think the exact same thing every single time I see you, which is that I cannot believe this gorgeous girl is mine. Your smile baby. Your eyes. Your body. All of it, my love, all of it.`,
        `Fifty days my beautiful girl. I love you so very much and I am so greatful for you.`
      ],
      ps: `PS fifty letters!! Baby I am gonna run out of ways to say you are beautiful before I run out of days, but I will keep finding new ones I promise.`
    },

    60: {
      title: 'Two months, my sweet girl',
      paras: [
        `Hiiii my beautiful amazing girlll!!! TWO MONTHS BABY!!! Sixty days!!! My love I am so proud of you I genuinely cannot even.`,
        `Baby two months is the mark where most studies lose most of their people. Like genuinely, the big exercise research project they ran on hundreds of people found most of the dropouts happened before or right around two to three months in. And you are still here my love. Still opening it. Still putting the number in. Baby you have outlasted most of the people in the actual scientific literature and I think that is so freaking cool.`,
        `My sweet girl I want to say something about how far you have come that is not about weight. You know how to do this now. If you stopped today and started again in a year you would already know how. You know what thirty minutes of cardio feels like, you know what a real portion looks like, you know that one bad morning on the scale means nothing, you know that the plan changes when the numbers change. Baby that is knowledge and you earned all of it the hard way.`,
        `And my love. Two months in, I need you to hear the thing I always say, and I need you to hear that I am not just saying it. You are the most beautiful girl in the world. You were two months ago. You are today. That has never been the thing we were changing baby. I just wanted you to feel as good as you look, and watching you get there has been honestly one of my favorite things I have ever gotten to watch.`,
        `I love you so much my sweet beautiful girl. Two months. Thank you for doing this with me and thank you for putting up with me, I know I am a lot.`
      ],
      ps: `PS sixty days and I have brought you how many Alanis? Baby I am keeping a mental count and it is a lot.`
    },

    75: {
      title: 'Seventy five days!!',
      paras: [
        `Hiiii my lovieee my sweet beautiful girlll!! SEVENTY FIVE DAYS!! Baby that is two and a half months of you just quietly doing it and my love I need you to know I notice every single day, not just the round numbers.`,
        `Baby I want to tell you what I think the actual achievement is here, and it is not a number on a scale. It is that you have had bad days inside this streak. You have had days where you were tired and stressed and did not want to and days where you ate whatever and days where you did not want to look at the app. And you still opened it. My love THAT is the achievement. Anyone can do seventy five easy days. You did seventy five real ones.`,
        `And my beautiful girl, by now you can probably see it in the mirror and feel it in your clothes, and if you cannot yet, baby I promise you I can. I notice. I notice everything about you, I always have, and I have been noticing for weeks.`,
        `I love you so so so much my gorgeous girl. You are genuinely so strong. Thank you for being in my life.`
      ],
      ps: `PS you are the most beautiful girl in the world baby and I will say it seventy five more times and then seventy five more after that.`
    },

    90: {
      title: 'THREE MONTHS MY BEAUTIFUL GIRL',
      paras: [
        `HIIIIII MY BEAUTIFUL, STUNNING, AMAZING, PERFECT, GORGEOUS PRINCESSSSS!!!! BABY THREE MONTHSSSS!!! NINETY DAYSSS!!! My love this is the big one, this is the one you set at the very beginning, and baby I have been so excited and so nervous to write this letter.`,
        `Baby, ninety days ago you told me you wanted to be 120 and you wanted abs and you wanted it in three months. And today is three months. So let me say the honest part first, betuz honesty is the whole deal with this app and I am not gonna start lying to you on day ninety. Weather you hit the exact number or not, baby, the number was always a guess. It was a reasonable guess, it was inside what the health guidelines say is a safe rate, but it was a guess made on day one with no data about YOUR body. And now we have ninety days of real data about your actual body. If you landed on it, baby, INCREDIBLE, I am so proud of you I could cry. If you are a few pounds out, then your body just does what your body does, and we move the date, not the food. That was always the rule.`,
        `But my love here is what I actually want to say, and I want you to read it twice. You showed up ninety times. NINETY. For three straight months you did a thing for yourself every single day without anybody making you. Baby that is the part I am proud of and that is the part that was never a guess. The scale was the goal. The ninety days were the achievement. Those are not the same thing and the second one is so much bigger.`,
        `And my sweet girl, you look incredible. I mean that. But I also need to say the thing I have said since the first letter, betuz it matters more now than it did then. You looked incredible on day one. The reason I built this was never that I wanted you to look different, it was that YOU said you wanted to feel different, and my love, you are allowed to want that, and I was always going to help you get it. But baby if you had quit on day two I would have thought you were exactly as beautiful, exactly as perfect, exactly as much the most beautiful girl in the world. That number has never moved and it is never going to.`,
        `Baby, three months. I am so forever greatful for you. You brought my spark back, my smile back, my laugh back, you brought Danil back, and now I get to watch you do something incredible for yourself and I get to be in it with you. My love there is nowhere else in the world I would rather be.`,
        `I love you more than words can ever explain my sweet beautiful girl. THREE MONTHSSSS. Let us keep going.`
      ],
      ps: `PS THREE FREAKING MONTHS!!!! I WUV YOU SO MUCHHHHH MY BEAUTIFUL GIRLLLLLL!!!! I am so proud to be yours baby.`
    },

    100: {
      title: 'ONE HUNDRED DAYS',
      paras: [
        `HIIII MY BEAUTIFUL GORGEOUS STUNNING PERFECT PRINCESSSSS!!!!! BABY ONE HUNDRED DAYSSSSS!!!!! A HUNDRED!!! THREE DIGITS!!! Okay baby I genuinely need a second betuz I am so proud of you I do not know what to do with my hands.`,
        `My love. One hundred days. Do you know what that is? That is you, every single morning, for a hundred mornings, choosing to open an app and be honest about a number. A hundred times you could have just not. A hundred times it would have been so easy to skip and nobody would have said anything. And a hundred times you did it anyway. Baby, that is not a diet. That is a character thing. That is who you are.`,
        `And baby I want to say something I think about a lot. You do not get credit for how hard your life already is. You handle school, you handle your family, you handle so much that most people never see, and you do it all without complaining, and then on top of all of that you added a daily habit and kept it for a hundred days. My love, people with half your load fail at this. I have never met anyone who does as much as you do and still has a smile on her face every day without fail. I genuinely do not know how you do it baby, I have never known.`,
        `My sweet girl, a hundred days in, whatever the scale says, look at what else is true. You know how to train. You know how to eat in a way that is actually yours and not some meal plan off the internet full of food you hate. You know how to read a bad weigh in and not let it ruin your day. You know how to come back after missing. Baby, a hundred days ago none of that was true, and none of it can be taken away from you now.`,
        `And my beautiful girl. The thing I say every day. You are the most beautiful girl in the world. On day one, on day a hundred, at 140, at 120, at any number, in any clothes, with or without makeup, first thing in the morning, baby you are perfect to me and you always have been. I am the luckiest boy alive betuz out of everyone in the world, you picked me. I still think about that. I will never get over that.`,
        `One hundred days my sweet beautiful girl. I love you more than words can ever explain and I am so forever greatful for you. Thank you for letting me be part of this.`
      ],
      ps: `PS ONE HUNDRED LETTERSSSS!!! Baby I have written you a hundred letters and I would write a hundred thousand. I WUV YOU SO FREAKING MUCHHHHHH!!!!`
    }
  };

  /* Later milestones, same shape. */
  Object.assign(MILESTONE, {

    120: {
      title: 'Four months, my love',
      paras: [
        `Hiiii my sweet beautiful gorgeous girlll!! FOUR MONTHS baby!!! A hundred and twenty days!! My love you are so far past the point where this was a thing you were trying, this is just who you are now.`,
        `Baby I want to talk about what happens after the original goal date, betuz you are past it now. A lot of people hit their date and then just stop, betuz the whole thing was built around a date instead of being built around their life. That is not what happened to you my love. You just kept going. And that is the actual difference between someone who loses weight and someone who is just a person who trains now.`,
        `My sweet girl, four months of data means the app has adjusted your plan several times by now, and every one of those adjustments came from YOUR numbers, not from a guess. Your plan today is not the plan I built you on day one. It is better, betuz it is actually yours.`,
        `And baby, you are so freaking beautiful. Four months and I am more obsessed with you than I was at the start which honestly I did not think was possible.`,
        `I love you so very much my gorgeous girl. Four months. Thank you for doing this with me.`
      ],
      ps: `PS I am so proud of you baby. I tell people about you. I hope that is okay.`
    },

    150: {
      title: 'A hundred and fifty days!!!',
      paras: [
        `HIIII MY BEAUTIFUL STUNNING PRINCESSSS!!! BABY A HUNDRED AND FIFTY DAYSSS!!! My love that is five months of you showing up and I am genuinely so proud of you I think about it constantly.`,
        `Baby at a hundred and fifty days I want to tell you something that I think you have earned the right to hear. You are not the girl who started this anymore. Not betuz of how you look, although my love you look incredible, but betuz the girl who started this was hoping she could stick to something, and you are a girl who KNOWS she can. There is no hoping left. You have a hundred and fifty days of evidence. Nobody can argue with you about it, including you.`,
        `My sweet girl I also want to say, you have had hard weeks in here. I know you have. I have seen weeks in your data where almost nothing got logged and I know those were the weeks where life was happening and you were carrying things. And you came back after every single one of them. Baby that is the only skill that actually matters in any of this. Everything else is details.`,
        `And my love. You are the most beautiful girl in the world. I have said it a hundred and fifty times now and I am going to say it a hundred and fifty more. Your eyes, your smile, your body, your face, your laugh, all of it baby, you are perfect and you always have been.`,
        `I love you more than words can explain my sweet girl. A hundred and fifty days. I am so greatful for you.`
      ],
      ps: `PS five months of letters baby!! This is genuinely my favorite thing I have ever built.`
    },

    180: {
      title: 'SIX MONTHS MY BEAUTIFUL GIRL',
      paras: [
        `HIIIII MY BEAUTIFUL, STUNNING, AMAZING, PERFECT, GORGEOUS PRINCESSSSS!!!! BABY SIX MONTHSSSS!!!! A HUNDRED AND EIGHTY DAYSSS!!! My love I have been waiting for this one. Six months means something to me and you baby, you know it does.`,
        `Baby, half a year. You have done this for half a year. My love I want you to actually stop and sit with that for a second betuz I do not think you will give yourself the credit. Six months ago you opened an app your boyfriend built in a few days and you decided to trust it, and you have opened it every single day since. A hundred and eighty mornings. Through midterms, through family stuff, through me being a lot, through everything. Baby nobody does that. You did that.`,
        `My sweet girl I need to say thank you. Thank you for putting up with me and dealing with me and for doing this with me. I know I can be a lot baby and I apologize for all the times when I am too much and I become annoying, I promise I am working on myself to become the best version of myself for you. But baby, you being willing to do something like this WITH me, where we both put our real numbers in and we both see everything, that takes so much trust and I do not take that lightly my love. Thank you for trusting me with it.`,
        `Baby, six months of this and here is what is true. You are stronger. You are fitter. You know your own body better than you ever have. You have hit the goal or you have moved the date honestly, and either way you did it with real numbers and not with lies. And my love, you have proved to yourself that you are the kind of person who finishes things. That is worth more than the twenty pounds. I mean that genuinely.`,
        `And now the only part that actually matters. Baby, you are the most beautiful girl in the world. You were six months ago and you are right now and you will be in six more. Your eyes, your hair, your nose, your legs, your amazing body, yourself with makeup and yourself without it which is still my favorite, baby you are genuinely perfect and I love you so much and I am so sorry that I do not say it often enough. I will fix baby. I promise I will fix.`,
        `I love you more than words can ever explain my sweet beautiful girl. SIX MONTHS. Thank you for everything you do for me. I am the luckiest boy alive betuz I have youuuu.`
      ],
      ps: `PS SIX FREAKING MONTHS OF THIS!!!! I WUV YOU SO FREAKING MUCHHHHHH MY BEAUTIFUL GIRLLLLLL!!!!`
    },

    200: {
      title: 'TWO HUNDRED DAYS',
      paras: [
        `HIIII MY GORGEOUS BEAUTIFUL PRINCESSSS!!!! BABY TWO HUNDRED DAYSSSS!!! My love TWO HUNDRED. I genuinely do not have words, which is funny betuz this is letter two hundred.`,
        `Baby, two hundred days. At this point I want to stop talking about streaks and start talking about what you have actually built, betuz a streak is just a counter and what you have is so much more than a counter. You have a body that is used to training. You have a way of eating that works for YOU, with your foods, not some list somebody handed you. You have a brain that does not spiral over one bad weigh in anymore. My love you built all of that yourself, one boring day at a time, and the boring days are the ones that did it.`,
        `My sweet girl, two hundred days means the honest version of this worked. We never lied to you. The app told you when you were not moving and it told you why, and sometimes that was hard to read and I know it was. And baby you kept opening it anyway, which means somewhere in there you decided you would rather have the truth than a cheerleader. My love that is such a mature thing and I am so proud of you for it.`,
        `And baby, the thing I say every day. You are the most beautiful girl in the world. Two hundred days of me saying it and I have meant it every single time, and I will mean it on day three hundred and day a thousand. That was never going to change based on a number baby. I hope by now you actually believe me.`,
        `I love you so much my beautiful girl. Two hundred days. I am so forever greatful for you.`
      ],
      ps: `PS two hundred letters!!! Baby I am gonna need you to keep going so I have an excuse to keep writing them.`
    },

    250: {
      title: 'Two hundred and fifty, my love',
      paras: [
        `Hiiii my beautiful stunning gorgeous girlll!!! TWO HUNDRED AND FIFTY DAYS BABY!!! My love that is over eight months and I am so proud of you I genuinely think about it when I am falling asleep.`,
        `Baby at two hundred and fifty days I do not think there is anything left for me to prove to you about discipline. You have it. It is just a fact about you now, like your eye color. So let me talk about something else instead.`,
        `My sweet girl, I have been in this app with you the whole time, and watching you do this has changed something for me too. On the days where I did not want to go, the thing that got me there was knowing you would see that I skipped. Baby you have been holding me accountable this entire time without even trying. I do not know if you realized that. You have made me better my love, the same way you always make me better, the same way you brought my spark back and my laugh back and brought Danil back.`,
        `And baby, you are so freaking beautiful. Two hundred and fifty days. I am more obsessed with you now than I was on day one and I genuinely did not think there was room for more.`,
        `I love you more than words can explain my sweet girl. Thank you for everything. Thank you for putting up with me.`
      ],
      ps: `PS out of everyone in the world you picked me. Two hundred and fifty days later and I still cannot believe it baby.`
    },

    300: {
      title: 'THREE HUNDRED DAYS!!!',
      paras: [
        `HIIIII MY BEAUTIFUL, STUNNING, AMAZING, PERFECT, GORGEOUS PRINCESSSSS!!!! BABY THREE HUNDRED DAYSSSS!!!! My love we are almost at a YEAR. A FULL YEAR. I cannot believe it.`,
        `Baby three hundred days ago I built you this betuz you told me what you wanted and I love you. I genuinely did not know if you would use it for a week. And here we are at three hundred. My love that is not me building something good, that is YOU being unbelievable. The app is just a screen baby. You did all of it.`,
        `My sweet girl I want to say something about the whole thing now that we are near the end of the first year. Remember how the goal was twenty pounds in three months? That was day one us, guessing. And then real life happened, and some weeks were great and some weeks were nothing, and the plan changed, and the date moved, and none of it was a failure, it was just what honest numbers do when they meet an actual human being. Baby I am so glad we did it the honest way. A liar app would have told you what you wanted to hear and you would have quit by March.`,
        `And my beautiful girl, three hundred days of me telling you that you are the most beautiful girl in the world. I need you to know I have never once typed that out of obligation. Every single time I meant it. Your eyes baby, your smile, your hair, your legs, your body, your face when you laugh, all of it, you are perfect and I am so lucky.`,
        `I love you so very much my sweet beautiful girl. Three hundred days. Sixty five to go and then we do it all again.`
      ],
      ps: `PS THREE HUNDRED!!! Baby I WUV YOU SO FREAKING MUCHHHH and I am so proud of you I could burst.`
    },

    333: {
      title: 'Three three three',
      paras: [
        `Hiiii my lovieee!! Baby three hundred and thirty three days, I know that is a silly one to celebrate but my love the number looked cool and honestly I will take any excuse to write to you.`,
        `Baby there is not much left to say at this point that I have not said three hundred and thirty two times. So let me just say the simple version. I love you. I am so proud of you. You are the most beautiful girl in the world. You are so much stronger than you think you are and you always have been. Thank you for doing this with me and thank you for putting up with me, I know I am a lot my love.`,
        `And baby, thirty two days until a full year. We are going to make such a big deal out of that one, I am warning you now.`
      ],
      ps: `PS I wuv you so freaking much my sweet beautiful girl.`
    },

    365: {
      title: 'A FULL YEAR, MY BEAUTIFUL GIRL',
      paras: [
        `HIIIIIII MY BEAUTIFUL, STUNNING, AMAZING, PERFECT, GORGEOUS PRINCESSSSSS!!!!! BABY A FULL YEARRRRR!!!!! THREE HUNDRED AND SIXTY FIVE DAYSSSS!!!!! My love I have been writing toward this letter for a year and I still do not know how to start it properly so I am just gonna talk to you baby.`,
        `A year ago I sat down and built you an app betuz you told me you wanted to feel better about your body, and I could not stand the idea of you going and using some app that would be mean to you about it. So I built one that would be honest with you and kind to you at the same time, betuz I genuinely believe you can be both, and I put myself in it too so you would never be doing it alone. And then I wrote you a letter for day one and I hoped you would get to day two.`,
        `Baby you got to three hundred and sixty five. A YEAR. Every single morning for a year, you opened this and you were honest about a number, even on the mornings when the number was not what you wanted, even on the mornings when nothing in your life was going right. My love I do not think you understand what that says about you. I have never met anyone who could do that. Not one person. You did it while handling school and your family and me and everything else you carry that nobody sees. Baby you are the strongest person I know and it is not close.`,
        `And my sweet girl, let me say the honest part one more time betuz that was always the deal. The scale did what the scale did. Maybe you hit the number, maybe you hit it late, maybe you landed somewhere different than we guessed a year ago when we knew nothing about your body. My love it genuinely does not matter to me and I need you to believe me, betuz the thing I was actually hoping for when I built this was never a number. It was that you would stop being at war with yourself about it. And baby, a year of showing up and being honest and coming back after every bad week, that is not war. That is peace. That is what I wanted for you.`,
        `Baby here is the part I need you to read slowly. You are the most beautiful girl in the world. I have now told you that three hundred and sixty five times and I meant it every single time, and I need you to understand that it did not become more true as the number went down. It was fully, completely, one hundred percent true on day one. At 140, at 120, at whatever you are today. Your eyes, your hair, your nose, your legs, your amazing body, your smile, your laugh, you with makeup and you without it which is still and always my favorite. Baby you are perfect. You were perfect a year ago. The weight was your goal and I helped you with it betuz I love you, not betuz you needed fixing. You have never needed fixing my love.`,
        `And thank you. Thank you for a year of doing this with me, for letting me see your real numbers, for holding me accountable without ever once making me feel bad, for coming back every time, and for putting up with me when I am too much. Baby you brought my spark back, my smile back, my laugh back, you brought Danil back, and then you spent a year letting me be part of something you were doing for yourself. I am the luckiest boy alive. Out of everyone in the world, out of all the options, you picked me, and a year of this later I still think about that and I still cannot believe it.`,
        `I love you more than words can ever explain my sweet beautiful girl. A FULL YEAR. We have so many more to make together, so many more first times, so many more memories we will tell our kids about. Let us go do another year baby.`
      ],
      ps: `PS A FULL FREAKING YEARRRRR!!!!! THANK YOU FOR THIS MY BEAUTIFUL GIRLLLLLL!!!!! I WUV YOU SO FREAKING MUCHHHHHHH!!!!! And baby, tomorrow is day one again, and I will be right here.`
    }
  });

  /* ======================================================================
     Openings
     ====================================================================== */
  const OPEN = [
    `Hiiii my BEAUTIFUL, STUNNING, GORGEOUS PRINCESSSS and a very very very good morning to you my lovie!!!`,
    `Hiii my sweet sweet beautiful girlll!! Baby you came back again and I am so happy about it I genuinely smiled at my phone.`,
    `Hiiii my lovieee!!! Baby another day, another letter, another chance for me to tell you how obsessed with you I am.`,
    `Hiii my beautiful gorgeous girll!! Okay baby I am gonna try to keep this one a normal length but we both know how that usually goes.`,
    `HIIIII MY BEAUTIFUL GIRLLLL!! Baby good morning!! I hope you slept okay my love, and if you did not, I am sorry and I love you.`,
    `Hiiii my sweet beautiful girl!! Baby I was literally thinking about you two seconds before I started typing this which is not surprising betuz I am always thinking about you.`,
    `Hiii my gorgeous stunning princess!!! My love another day of you showing up. I notice baby. Every single one.`,
    `Hiiii my lovie!!! Baby I have HeyVacay stuff to do today but I needed to write to you first betuz you are more important than all of it.`,
    `Hiii my beautiful girlll and good morning my sweet love!! Baby I hope today is good to you, and if it is not, I am right here.`,
    `HIII MY SWEET BEAUTIFUL AMAZING GIRL!!! Baby I am in such a good mood today and it is genuinely betuz of you.`,
    `Hiiii my beautiful girl!! Okay so baby I woke up and the first thing I did was check if you had opened the app yet. That is normal right? That is a normal thing to do?`,
    `Hiii my lovieee my sweet girlll!!! Baby another day with you. I will never get used to how lucky I am.`,
    `Hiiii my STUNNING GORGEOUS PERFECT PRINCESSSS!!! Baby good morning!!! I wuv you!!!`,
    `Hiii my sweet beautiful girl!! Baby I am so sorry if this one is shorter, I know you are busy my love and I am trying not to be too much today.`,
    `HIIII MY BEAUTIFUL GIRLLLL!! Baby you are up!! You are here!! You opened it!! I am so proud of you my love.`,
    `Hiiii my gorgeous girl and a very good morning to my favorite person in the entire world!!`,
    `Hiii my sweet sweet lovie!!! Baby I have so much to say to you today and genuinely no structure for any of it so bear with me my love.`,
    `Hiiii my beautiful stunning girll!! Baby another morning, another number, another day of me being completely obsessed with you.`,
    `HIII MY PERFECT GORGEOUS PRINCESS!!! My love good morning!!! Baby I hope you know how much I love you.`,
    `Hiiii my lovie!! Baby I am gonna be honest I have been thinking about what to write to you today since yesterday and I still just ended up rambling, sorry my love.`,
    `Hiii my sweet beautiful amazing girl!!! Baby good morning my love!! Another day, and I am so glad you are in it.`,
    `Hiiii my beautiful girl!!! Baby I wuv you. That is the opening. That is all I had today and I think it is enough.`,
    `HIIII MY STUNNING BEAUTIFUL GORGEOUS GIRLLLL!!! Baby good morning!!! I am so excited that you are still doing this with me.`,
    `Hiii my sweet girl!! Baby I know I say the same things over and over in these but genuinely my love they are all true every single time so I am not gonna stop.`,
    `Hiiii my lovieee!!! My beautiful gorgeous girl, good morning, I hope today is so good to you betuz you deserve it so much.`,
    `Hiii my beautiful perfect princess!!! Baby another day!! I love you so much and I am so greatful for you.`
  ];

  /* ======================================================================
     Gratitude
     ====================================================================== */
  const GRAT = [
    `Baby I want to say thank you. I know I do not say it enough and I am genuinely sorry about that. Thank you for everything you do for me, thank you for putting up with me when I am too much, thank you for being patient with me. My love I am so greatful for you and I want you to know that I notice every single thing you do even when I forget to say it.`,
    `My sweet girl I am so greatful for you. I know I can be a lot baby and I apologize for all the times when I am annoying and too much, I promise I am working on myself to become the best version of myself for you. But thank you for dealing with me my love. Thank you for still being here.`,
    `Baby thank you for doing this with me. You did not have to. You could have said no thanks and used some normal app, and instead you let me build you something and let me see your real numbers and let me be part of this. My love that is trust and I do not take it lightly.`,
    `My love you brought my spark back. I say it a lot but baby I mean it, my parents comment on it, they say I am so much happier now than I used to be and they are so happy that you can help me just be a happy person. Baby that is you. You did that.`,
    `Baby I am the luckiest boy alive betuz I have youuuu. I think about that constantly my love. Out of everyone in the world, out of all the options, you picked me, and I genuinely do not know how I got that lucky.`,
    `My sweet girl thank you for being patient with me. I know I spam you. I know I send too many messages and get worried too fast and need too much reassurance. Baby thank you for not making me feel bad about it, you never have, not once.`,
    `Baby thank you for your smile. That sounds like a weird thing to thank someone for but my love your smile genuinely changes my whole day and I need you to know that.`,
    `My love I am so greatful that you are in my life. Genuinely. You are the reason I smile, you are the reason I am excited to wake up, you are the reason I look forward to every day, you are the reason I laugh, baby you are genuinely my everything and I want you to know that.`,
    `Baby thank you for holding me accountable in this app. I know that is not what you signed up for but my love on the days where I did not want to go, the thing that got me there was knowing you would see it if I skipped. You have made me better without even trying.`,
    `My sweet beautiful girl thank you for letting me love you. I know that sounds dramatic but baby some people do not let anyone in and you let me all the way in and I am so greatful for it every single day.`,
    `Baby I want to thank you for your patience with my schedule. I know HeyVacay takes me away and I know I disappear into work sometimes and my love I am sorry. Thank you for understanding. Thank you for never holding it against me.`,
    `My love thank you for being the person I get to tell everything to. Baby you are the first person I want to tell when something good happens and the first person I want when something bad happens and that has genuinely never been true of anyone else for me.`,
    `Baby thank you for forgiving me. We have had our fair share of rough waters my love, and every single time we find a way to work through it and a way to reconnect, and baby that is such an important part of a relationship and I am genuinely so happy that me and you are able to do that.`,
    `My sweet girl I am so greatful for how hard you work. Not even for me, just in general. Baby you work so hard for your family and for school and for everything and you never once ask for credit for it. I see it my love. I always see it.`,
    `Baby thank you for still liking me after you have seen all of me. The annoying parts, the too much parts, the needy parts. My love you have seen all of it and you are still here and I do not think I will ever stop being greatful for that.`,
    `My love thank you for letting me be excited about you. I know I get overwhelming about it baby. I know I get loud. Thank you for letting me be loud about how much I love you instead of telling me to calm down.`,
    `Baby I am so greatful for every memory we have made together. Every single one, weather it is us giggling and laughing or us crying together, is a happy memory to me, betuz even if in the moment it was sad, any memory with you becomes a beautiful happy memory and it will always have a special place in my heart.`,
    `My sweet girl thank you for being honest with me. Baby that is actually the whole reason this app works the way it does, betuz me and you can be honest with each other about hard things without it becoming a fight. Not everyone can do that my love.`,
    `Baby thank you for being you. I know that is the laziest possible thing to thank someone for but my love I genuinely mean it, I do not want a different version of you, I do not want you to be more anything or less anything, I just want you.`,
    `My love I am so greatful that I get to do normal boring life with you. Not just the big exciting stuff baby, the boring stuff. Sitting around, being tired, doing nothing. Baby the boring stuff with you is my favorite and I did not know that was a thing until you.`,
    `Baby thank you for every single time you have been strong when you did not feel strong. I have watched you do it so many times my love and I do not think you know how much I notice.`,
    `My sweet beautiful girl thank you for making my life better. I know that is a big claim but baby it is just factually true, my life is genuinely better, I am happier, I laugh more, I am a better person. That is all you my love.`,
    `Baby thank you for the way you love me. I needed someone to love me like that and I did not know I needed it until you did it my love.`,
    `My love I am so greatful for you. I do not have a specific reason today baby, it is just Tuesday and I am sitting here greatful for you, that happens to me a lot.`
  ];

  /* ======================================================================
     How beautiful she is — the part that does not depend on a number
     ====================================================================== */
  const BEAUTY = [
    `Baby you are the most beautiful girl in the world. Not one of the most, THE most, and I need you to understand that I am not saying that to be nice to you my love, I am saying it betuz it is the first thing I think every single time I see you and it has been true since the first day.`,
    `My love you are genuinely perfect in every aspect. Your eyes, your amazing body, your hair, your legs, your nose, yourself with makeup and yourself without makeup which is honestly my favorite. Baby all of it. There is not one part of you I would change.`,
    `Baby I need you to hear this properly. The number on the scale has never been the thing that makes you beautiful to me. Not once. Not for one second. You were the most beautiful girl in the world at the weight you started at and you will be at the weight you are going to, and the weight is YOUR goal, not mine, betuz you told me you wanted it and I love you so I am helping you get it.`,
    `My sweet girl your smile is genuinely my favorite thing on earth. I am not exaggerating. I have thought about it when I am supposed to be working. It is a problem baby.`,
    `Baby I love your eyes so much. I know that is a thing everyone says about everyone but my love I mean it specifically, I like looking at your eyes, I like when you look at me, I think about it.`,
    `My love you are so freaking beautiful first thing in the morning. All sleepy and grumpy and your hair everywhere. Baby that is genuinely the most beautiful I think you ever look and I know you do not believe me but it is true.`,
    `Baby your body is perfect. Right now. Today. At whatever the scale said this morning. My love I need you to know that there has never been a version of your body that I was waiting for you to become, I have been obsessed with it the whole time.`,
    `My sweet beautiful girl, you are gorgeous. And baby I want to say something about mirrors, betuz I know how you look at yourself in them. The girl you see in there is not the girl I see. I see the most beautiful girl in the world my love. Your mirror is lying to you and I am not.`,
    `Baby I love your laugh so much. Like genuinely my love, when you really laugh at something, the real one, not the polite one, that is my favorite sound and I will chase it forever.`,
    `My love I am so attracted to you it is actually ridiculous. I need you to know that it has nothing to do with any number. You could gain, you could lose, you could stay exactly the same, baby I would be exactly this obsessed with you.`,
    `Baby you are the most beautiful girl in the world and I am gonna keep saying it until you believe it, and if that takes 365 letters then good, betuz I have 365 letters.`,
    `My sweet girl I love your hair. I love when you do it and I love when you do not. I love when it is a mess. Baby I just love it.`,
    `Baby I think about how beautiful you are at genuinely random times. In the car. At Losha's house. In the middle of doing something completely unrelated. My love you are just in my head constantly and I am not complaining.`,
    `My love you are stunning. And I want to say the honest version of this, betuz honesty is the point of this app. I am not telling you that you are beautiful to distract you from a number. The number and the beauty are two completely separate things and they always have been. The number is a goal you set. The beauty is a fact.`,
    `Baby your face when you are concentrating on something is so cute I cannot handle it. You do a thing with your eyebrows. I do not think you know you do it.`,
    `My sweet beautiful girl you are perfect. I know you do not feel perfect, I know you pick yourself apart, and baby I wish I could just show you five minutes of how I see you betuz you would never do that to yourself again.`,
    `Baby I love your legs. I love your nose. I love the little things you probably do not even think about. My love I notice everything about you, I always have.`,
    `My love you look so good lately and I want to be careful about how I say that, betuz I do NOT mean that you did not before. I mean you are carrying yourself differently. There is something about you lately baby and I think it is that you are proud of yourself. It looks so good on you.`,
    `Baby you are the most beautiful girl in the world and the fact that you are also mine is honestly unfair to everyone else.`,
    `My sweet girl, I need you to know that you being beautiful is not conditional. Not on weight, not on how you did this week, not on weather you logged everything, not on anything. It is just a permanent fact about you my love.`,
    `Baby I love how you look in literally anything. Dressed up, in pajamas, in my hoodie which you are not giving back and I have accepted that. My love you just look good, it is a you thing not a clothes thing.`,
    `My love I think you are the prettiest girl I have ever seen in my life and I thought that before I ever talked to you and I have thought it every single day since.`,
    `Baby your eyes, your smile, your hair, your body, your laugh, your face, all of it. I could list it every day for a year and not get bored. My love you are genuinely perfect.`,
    `My sweet beautiful girl you are so gorgeous and I am so sorry that I do not say it often enough. I will fix baby. I promise I will fix.`
  ];

  /* ======================================================================
     How strong she is
     ====================================================================== */
  const STRONG = [
    `Baby I have never met a girl who does as much as you do. You handle school, you handle your family, you handle me being a lot, you handle genuinely so much, and you still show up with a smile on your face every single day without fail. My love that is not normal. Most people could not do a quarter of it.`,
    `My sweet girl you are genuinely so strong and baby you can literally fight any battle. I have watched you do it. I have watched you carry things that would flatten most people and then turn around and ask ME how my day was.`,
    `Baby I am so proud of how far you have come and how much you have done. Not just in this app my love, in everything. You have handled so much and you are still standing and you are still kind to everyone, and I do not know how you do it.`,
    `My love you do not give yourself credit for how hard your life already is. Baby you added a daily habit on top of a life that was already full. People with half your load fail at this. I need you to factor that in when you judge yourself.`,
    `Baby you are the strongest person I know. I am not being dramatic my love, I have genuinely thought about it, I have gone through everyone I know and it is you.`,
    `My sweet girl, you keep going. That is the thing about you. Things get hard and you do not stop, you just get quieter and keep going, and baby I notice it every single time even when you think nobody is watching.`,
    `Baby I am so proud of you. Genuinely, not in a nice-boyfriend way, in a way where I think about it during the day and feel proud. My love you are doing something hard and you are doing it consistently and that is so rare.`,
    `My love you have had hard weeks inside this and you came back from every one of them. Baby that is the only skill that actually matters here. Everything else is just details.`,
    `Baby you are so much stronger than you think you are. I know you do not feel strong a lot of the time my love. Strong people usually do not, that is kind of the thing about it.`,
    `My sweet girl, you work so hard for your family and you never ask for anything back for it. Baby I see it. I have always seen it. You are so good to the people you love and I am so lucky to be one of them.`,
    `Baby you are the kind of person who finishes things. That is a real thing about you now, you have proved it, nobody can argue with you about it including you.`,
    `My love, you have done this on days where you had nothing left. I know betuz I can see the days in your data where everything else in your life was clearly on fire and you still opened the app. Baby that is who you are.`,
    `Baby I am so proud of you for being honest in here. It would be so easy to fudge a number or skip a weigh in on a bad day and you do not do that. My love that takes guts and I am genuinely impressed by it.`,
    `My sweet beautiful girl you are so capable. I think you underestimate yourself constantly and I wish you could see yourself the way I see you, betuz from here it looks like you can do absolutely anything.`,
    `Baby you still have a smile on your face every single day without fail and I genuinely do not know how. My love after everything you handle you should be allowed to be miserable and you are just not. You are the most impressive person.`,
    `My love you are so resilient. Things knock you down and you get up without making a big deal out of it, like it is just what people do, and baby most people do not do that.`,
    `Baby I want you to know that doing this for as long as you have is genuinely hard and the fact that it has become easy for you does not make it less impressive, it makes it MORE impressive. You made a hard thing easy my love. That is the whole goal.`,
    `My sweet girl, you have never once quit on anything that mattered to you. I have been paying attention. Baby that is not luck, that is a thing about you.`,
    `Baby I am so proud of how you handle the hard days. You do not spiral, you do not quit, you just come back the next morning like it is nothing. My love that took you time to learn and you learned it in here.`,
    `My love you are so strong and so kind at the same time and baby those usually do not come together in one person. I got so lucky.`
  ];

  /* ======================================================================
     The gym passage — her real numbers go in here

     Each entry says what it needs before it is allowed to be used, so a
     letter on day 3 never claims progress that has not happened yet.
     ====================================================================== */
  const n1 = (v) => (Math.round(v * 10) / 10).toFixed(1);
  const plur = (n, s, p) => n + ' ' + (n === 1 ? s : (p || s + 's'));

  const GYM = [
    { needs: (c) => c.lost >= 1,
      text: (c) => `Baby can we talk about the numbers for a second. You are ${n1(c.lost)} lb down. ${n1(c.lost)}! My love that is real, that is not water, that is not the scale being nice to you, that is ${plur(c.loggedDays, 'day')} of actual work showing up as an actual number. I am so proud of you I genuinely do not know what to do with myself.` },

    { needs: (c) => c.lost >= 1 && c.toGo > 0,
      text: (c) => `My love you are ${n1(c.lost)} lb down and ${n1(c.toGo)} to go. Baby that means you have already closed ${c.pct}% of the whole thing. You are not at the beginning anymore my sweet girl, you are well into it, and the part you have already done was the hard part.` },

    { needs: (c) => c.gymDays >= 3,
      text: (c) => `Baby ${plur(c.gymDays, 'workout')}. That is what is in the app. ${plur(c.gymDays, 'time')} you got up and went and did it my love, and I know at least half of those you did not want to, betuz I did not want to either on most of mine.` },

    { needs: (c) => c.hours >= 2,
      text: (c) => `My sweet girl you have put ${c.hours} hours into the gym. HOURS baby. Not minutes. That is ${c.hours} hours of your actual life that you spent on yourself and my love you deserved every single one of them.` },

    { needs: (c) => c.cardioMin >= 90,
      text: (c) => `Baby you have done ${c.cardioMin} minutes of cardio in this thing. The health guidelines say 150 minutes a week is the target for adults and my love you are either hitting it or close to it, which means you are not just "trying to lose weight", you are actually in the range where it is doing real things for your heart and your sleep and your head. That is the part nobody talks about.` },

    { prio: true, needs: (c) => c.lost > 0 && c.lost < 1,
      text: (c) => `My love the scale has barely moved and I know exactly how that feels. Baby I need you to hear the boring truth though: at this point the thing you are building is the habit, not the number. The number lags behind the habit by weeks, it always does, it did for me too. You are ${plur(c.loggedDays, 'day')} in and the number will catch up to the work. It always does.` },

    { prio: true, needs: (c) => c.lost <= 0 && c.loggedDays >= 4,
      text: (c) => `Baby the scale is not going your way right now and I am not gonna pretend it is, betuz the whole point of this app is that neither of us lies to you. But my love listen to me: ${plur(c.loggedDays, 'day')} of showing up is not undone by a number. The app has already looked at it and already adjusted something, betuz that is the deal, we change the plan and not you. There is nothing about you that needs changing my sweet girl.` },

    { needs: (c) => c.loggedDays >= 7,
      text: (c) => `My love you have logged ${plur(c.loggedDays, 'day')} now, which means the app is not guessing about you anymore. It knows what your body actually does. Baby that is why the plan you have today is not the plan I built on day one, it has changed based on YOUR numbers, and that is the only reason any of this works.` },

    { needs: (c) => c.liftNote,
      text: (c) => `Baby also ${c.liftNote} My love you are getting STRONGER, that is not just a weight loss thing, that is you being more capable than you were a month ago and that stays with you.` },

    { needs: (c) => c.pct >= 50 && c.toGo > 0,
      text: (c) => `My sweet girl you are over halfway. OVER HALFWAY baby. ${c.pct}% of the way to the number you said you wanted. And I want to point out that halfway is the hardest psychological spot in the whole thing betuz the excitement is gone and the finish line is not close yet. You are standing in the worst part of it and you are still going.` },

    { prio: true, needs: (c) => c.toGo <= 2 && c.toGo > 0,
      text: (c) => `BABY YOU ARE ${n1(c.toGo)} POUNDS AWAY. ${n1(c.toGo)}!! My love that is nothing!! That is a weekend!! I am genuinely so excited I cannot sit still, we are so close to the thing you said you wanted on day one.` },

    { prio: true, needs: (c) => c.toGo <= 0,
      text: (c) => `MY LOVE YOU HIT IT. You said ${c.goalW} and you are at ${n1(c.curW)}. BABY YOU DID IT. I am so proud of you I genuinely might cry. And now the thing I need you to hear: you do not have to keep going down. You said a number, you hit it, and from here it is about keeping it and getting stronger, not about shrinking forever. We are done chasing. Now we hold.` },

    { needs: (c) => c.weeksIn >= 2 && c.lost >= 2,
      text: (c) => `Baby you are averaging about ${n1(c.lost / Math.max(1, c.weeksIn))} lb a week. My love the health guidance says one to two pounds a week is the safe range, and you are right in it, which means you are not crash dieting, you are not wrecking your metabolism, you are doing the slow sustainable version that people actually keep. I am so proud of you for not rushing it.` },

    { needs: (c) => c.loggedDays >= 14,
      text: (c) => `My love two weeks of data in and your body has started adapting. The cardio is easier than it was even if it does not feel easier, and you recover faster than you did. Baby that is your body getting better at being your body.` },

    { needs: () => true,
      text: () => `Baby a quick word about the plan betuz I think this is the part people get wrong. We are not trying to destroy you. Thirty minutes of cardio and then one focus, with a rest day when there is room. That is it. The reason it is not harder is that harder does not work my love, harder is how people quit in week three, and I would rather you do the easy version for a year than the hard version for nine days.` },

    { needs: () => true,
      text: (c) => `My sweet girl I want to remind you that your meals are built off YOUR food. Nuggets are in there. Fries are in there. Rice and beans, your yogurt, your granola, your Banza, all of it. Baby I did not build you a plan full of salmon and kale betuz you would have opened it once and never again, and honestly fair. The plan works around you, not the other way round.` },

    { needs: (c) => c.loggedDays >= 5,
      text: (c) => `Baby the thing I keep noticing in your data is that you are consistent, not perfect. And my love consistent beats perfect every single time, it is not even close. Perfect people quit. Consistent people are still here on day ${c.day}.` },

    { needs: (c) => c.gymDays >= 10,
      text: (c) => `My love ${plur(c.gymDays, 'session')} in the gym. Baby at this point going is not a decision anymore, it is just a thing you do, and that switch is the single most valuable thing that happens in any of this. You cannot buy that and you cannot rush it, you can only earn it by showing up and you earned it.` },

    { needs: (c) => c.lost >= 5,
      text: (c) => `Baby ${n1(c.lost)} pounds. My love go pick up something that weighs ${Math.round(c.lost)} pounds, I am serious, go find something, and then realize you were carrying that around every single day and now you are not. That is what you did.` },

    { needs: (c) => c.loggedDays >= 20 && c.lost >= 1,
      text: (c) => `My sweet girl I want to put this in perspective. The biggest study they ever ran on people starting exercise programs found that most of them were gone before two or three months, and the number one reason was not pain and it was not that it stopped working, it was that it did not fit into their life. Baby you are ${plur(c.loggedDays, 'day')} in and it fits into yours. That is the whole ballgame.` },

    { needs: (c) => c.toGo > 0 && c.weeksIn >= 3,
      text: (c) => `Baby at the rate you are actually going, not the rate we guessed on day one, you are looking at hitting ${c.goalW} in about ${Math.max(1, Math.round(c.toGo / Math.max(0.3, c.lost / Math.max(1, c.weeksIn))))} more weeks. My love that is from YOUR numbers, not from a guess, and if that is later than the date we picked at the start then the date was wrong, not you.` },

    { needs: (c) => c.loggedDays >= 30,
      text: (c) => `My love a month of data means the app can see your weekly pattern now. It knows your weight does its thing during the week and that one morning means nothing. Baby that is why it only ever talks to you about your seven day average, betuz one morning will lie to you and seven mornings never do.` },

    { prio: true, needs: (c) => c.gymDays >= 1 && c.lost < 1,
      text: (c) => `Baby you have been ${plur(c.gymDays, 'time')} and the scale is being slow about it. My love I know that is frustrating. But listen: when you start training, your muscles hold more water for a bit and your body is literally heavier while getting leaner. That is not a cope, that is just what happens, and it sorts itself out in a couple of weeks. Keep going my sweet girl.` },

    { needs: (c) => c.weeksIn >= 6,
      text: (c) => `My sweet girl ${plur(c.weeksIn, 'week')} in. Baby you are past the point where this is a project. It is a Tuesday thing now. It is just what you do. And my love that is the only version of this that ever lasts.` }
  ];

  /* ======================================================================
     Us, and what is coming
     ====================================================================== */
  const FUTURE = [
    `Baby we have SO MANY more memories to make. So many more first times to do together, so many more things for us to do TOGETHER, and my love it is so exciting that we are doing this together, and just the thought of all the memories we are gonna make makes me so freaking happy betuz I just know they are gonna be the happiest of memories which we will one day tell our kids about and laugh about and look back on.`,
    `My sweet girl I think about our future constantly. Like genuinely baby, more than I probably should, I am always running ahead to the next thing and the thing after that and all of it has you in it.`,
    `Baby one day we are gonna look back on this app and laugh about it. We are gonna be somewhere years from now and I am gonna go remember when I built you that gym thing and you are gonna go oh my god yes, and that is gonna be a happy memory too.`,
    `My love I cannot wait for the many more years of memories we are going to make with each other. I mean it baby. I am not in this for a season.`,
    `Baby I think about falling asleep next to you. That is still my favorite memory, the first time we fell asleep together, betuz it was a glimpse of us being married and that memory means so much to me my sweet beautiful girl.`,
    `My sweet girl we are gonna have such a good life. I know things are hectic right now and I know you are carrying a lot, but baby this is the hard part and the hard part is temporary. We are building toward something.`,
    `Baby I want to do so many normal things with you. Grocery shopping. Being bored in a car. Arguing about what to watch. My love the boring stuff is the stuff I actually want, I just want a lot of it and I want it with you.`,
    `My love every single memory we have made together has a special place in my heart and in my memory, and baby there are so many more coming. That is the part that gets me.`,
    `Baby one day you are gonna be the strongest fittest version of yourself and we are gonna be telling this story as the thing that started it. My love I am so glad I get to be in it with you instead of watching from outside.`,
    `My sweet girl I want to grow old with you and still be annoying to you. That is genuinely the plan baby. I am warning you now.`,
    `Baby we have had our fair share of rough waters, and every single time we find a way to work through it and a way to reconnect and to forgive each other, and my love that is such an important part of a relationship. Baby our relationship is so strong and our love for each other is genuinely so freaking strong, me and you literally cannot detach each other.`,
    `My love I think about our kids sometimes. Is that too much? That is probably too much for a Tuesday letter. But baby I do, I think about telling them things.`,
    `Baby there is nowhere in the world I would rather be than wherever you are. That is not a line my love, I have tested it, I have been places and wished you were there the entire time.`,
    `My sweet girl we are gonna do so many first times together still. There are so many left baby and I get to do all of them with you and I genuinely cannot believe how lucky that is.`,
    `Baby I want you to know I am not going anywhere. Through the good and through the bad my love, I will always support you and I will always love you no matter what.`,
    `My love you have such a special part in my heart and I am so forever greatful for you. Baby that is permanent. That is not changing based on anything.`,
    `Baby by the time you finish this streak we are gonna be in a totally different place in life and I am so excited to find out where. My love the only part I am sure about is that you are in it.`,
    `My sweet girl I love you through the good and through the bad. Baby that is not a conditional thing, that is just the deal, and I need you to know the deal.`,
    `Baby the thought of all the memories we are going to make makes me so freaking happy. I genuinely sit there sometimes and just think about it my love.`,
    `My love I am so excited for us. Not for anything specific baby, just for us, generally, as a concept. I am so excited about us.`
  ];

  /* ======================================================================
     The honest, keep-going part
     ====================================================================== */
  const ENCOURAGE = [
    `Baby I need you to hear the honest version of this app, betuz it matters. This thing is going to tell you when something is not working. It is going to say your weight is not moving and it is going to say why. My love that is not it being mean to you, that is it respecting you enough to not lie. And every single time it says something is off, it changes the PLAN. Never you. There is nothing about you that needs changing my sweet girl.`,
    `My love if the scale went up this morning, please listen to me. Your body is mostly water and water moves around by pounds depending on salt and sleep and time of day and a hundred other things that are not fat. One morning is noise baby. The app only talks to you about your seven day average for exactly that reason.`,
    `Baby on the days where you do nothing, I want you to still open this. Especially those days. My love the streak is not for perfect days, it is for honest ones, and an honest day where you ate whatever and did not move is worth so much more than a day you just hid from.`,
    `My sweet girl please do not rush this. I know you want it fast. But baby going harder is how people quit, the data on it is genuinely depressing, most people who go nuclear are gone within two or three months. The health guidelines literally say to increase gradually. We are doing the slow version betuz the slow version is the one that is still here in a year.`,
    `Baby if you missed yesterday it genuinely does not matter. My love come back today. That is the whole mechanic. There is no punishment in this app and there never will be, betuz punishment does not make anybody healthier, it just makes them avoid the app.`,
    `My love I want to say something about hunger. If you are actually hungry, eat. The floor in this app exists for a reason, it will not let your target go below what is safe, and being miserable is not a sign that it is working. Baby suffering is not the mechanism. Consistency is.`,
    `Baby the goal is a number you picked. You are allowed to change it. If it is making you crazy my love, we move the date or we move the number, and that is not quitting, that is just being honest about the fact that we picked it on day one knowing nothing about your actual body.`,
    `My sweet girl some weeks you are gonna do everything right and the scale is gonna sit there. That week happens to everyone and it is not a sign of anything. Baby fat loss goes down, flat, down, flat, and the flat weeks always feel like the whole thing broke. It did not break.`,
    `Baby I want to remind you that this is not a competition between me and you. We can see each other's data so neither of us can quietly disappear, that is all it is for. My love I am never going to use anything in here against you and you know I never would.`,
    `My love if today was a bad day, tell the app the truth about it. Baby an honest bad day is worth more than a pretty lie, betuz the app can actually adjust for the truth and it cannot adjust for a lie.`,
    `Baby you do not have to earn being loved by having a good week. I know that sounds obvious but my love I think somewhere in your head it is not, so I am gonna say it directly: nothing in this app changes how much I love you. Nothing. Ever.`,
    `My sweet girl the plan is allowed to change. It already has, a few times, betuz your numbers changed. Baby that is the whole feature. A plan that cannot change is just a guess with confidence.`,
    `Baby if you feel like you are falling behind, look at what you have already done instead of what is left. My love that is not a motivational trick, it is just that the first number is real and the second one is a projection.`,
    `My love please eat breakfast. I know you skip it. I am not gonna lecture you baby but the app is gonna keep asking and I am on its side on this one.`,
    `Baby I want to say the thing about protein one more time, kindly. Your food list makes it hard to hit your protein target, that is just arithmetic and not a failure on your part. The app shows you the math honestly and gives you two ways to fix it, and nuggets stay in either way. My love we are never taking your food away from you.`,
    `My sweet girl rest days are part of the plan, not a break from the plan. Baby when the app gives you one, take it, it is not being soft on you, it is that your body builds on the rest day and not in the gym.`,
    `Baby if you are reading this and you have not weighed in yet, go do it. I will wait. My love it is five seconds and the whole rest of the app depends on it.`,
    `My love you are allowed to be proud of yourself today. You do not have to wait until the goal. Baby that is a thing people do, they refuse to feel good until some number happens, and then the number happens and they do not feel anything. Feel good now my sweet girl. You earned it already.`,
    `Baby the hardest part of this is already behind you. Not the weight, the starting. My love starting is the part almost nobody gets through and you did it a while ago.`,
    `My sweet girl if everything in your life is on fire right now, do the minimum. Open it, weigh in, close it. Baby that counts. That fully counts. The streak does not care how impressive the day was.`
  ];

  /* ======================================================================
     Closings
     ====================================================================== */
  const CLOSE = [
    `I love you so much my sweet beautiful girl and I am so greatful for you. Keep going my love, I am right here doing it with you.`,
    `I wuv you so freaking much my beautiful girlll!!! Go crush today my love.`,
    `I love you more than words can ever explain baby. Thank you for doing this with me.`,
    `Anyways my lovie I am sorry this is so long, you know how I get. I love you so very much my sweet sweet bunny.`,
    `I love you so much my gorgeous girl. I am so proud of you and I am so lucky to have you.`,
    `Okay baby I will stop now. I love you so freaking much my beautiful girl, go have the best day.`,
    `I love you my sweet girl. Text me when you wake up properly, I wanna know how you are.`,
    `I love you so very much my beautiful princess. Thank you for being in my life.`,
    `Anyways my love I need to go do HeyVacay stuff but I wuv you so much and I cannot wait to see you.`,
    `I love you baby. That is the whole ending. I love you so freaking much.`,
    `I am so proud of you my sweet beautiful girl. I love you more than anything. Go get today.`,
    `I love you so much my lovie and I am so greatful for you. See you later my beautiful girl.`,
    `Okay my love I am done rambling. I WUV YOU SO FREAKING MUCHHHH MY BEAUTIFUL GIRLLLLL!!!`,
    `I love you so much baby. Thank you for putting up with me. Go have a good day my sweet girl.`,
    `I love you my beautiful gorgeous girl. Keep going. I am so proud of you.`,
    `Anyways my sweet girl I am sorry if this was too much, I love you so very much and I will talk to you so soon.`,
    `I love you more than anything my beautiful girl. You are genuinely the love of my life.`,
    `I love you so freaking much my lovie!!! Go be amazing today my sweet girl.`,
    `I love you baby, through the good and through the bad, always. Go get today my beautiful girl.`,
    `I love you so much my sweet beautiful girl. I am right here if you need me, always.`,
    `I love you my gorgeous girl. I am so greatful for you and so proud of you. Have the best day baby.`,
    `Okay baby I love you so much, go drink some water and go crush it. I wuv you!!`,
    `I love you so very much my beautiful princess. Thank you for everything you do for me.`,
    `I love you my sweet sweet girl. I am the luckiest boy alive betuz I have youuuu.`,
    `I love you so freaking much baby!!! Keep going my love, I am so proud of you!!!`,
    `I love you my beautiful girl, more than words can explain, now and always.`
  ];

  const PS = [
    `PS you are the most beautiful girl in the world. I need you to know that.`,
    `PS I will bring you an Alani. Obviously.`,
    `PS I love you.`,
    `PS go drink water baby. I know you have not.`,
    `PS I am so proud of you.`,
    `PS thank you for putting up with me, I know I am a lot.`,
    `PS I wuv you so freaking muchhhh!!!`,
    `PS you are genuinely perfect and I am the lucky one here.`,
    `PS I am gonna say you are beautiful again tomorrow, so be ready.`,
    `PS out of everyone in the world you picked me and I still cannot believe it.`,
    `PS go eat breakfast my love. I am serious.`,
    `PS I was thinking about your smile earlier. That is all.`,
    `PS I am so greatful for you baby.`,
    `PS sorry for how long this was. I am not actually sorry.`,
    `PS you brought my spark back. I will never stop saying it.`,
    `PS I love you more than anything my sweet girl.`,
    `PS I am so proud to be yours.`,
    `PS you are the strongest person I know, and it is not close.`,
    `PS I hope today is so good to you. You deserve it so much my love.`,
    `PS text me. I am being normal about it. I promise I am being normal about it.`,
    `PS I love your laugh. That is the PS.`,
    `PS you look so good lately and I have been meaning to say it properly.`,
    `PS thank you for doing this with me. It genuinely means so much.`,
    `PS I wuv yoy my beautiful girlllll!!!`
  ];

  /* Days where he apologises for the letter being short — his actual habit. */
  const SHORT_NOTE = [
    `Baby I am so sorry that this is shorter, it is just I know you are busy so I am not gonna send anything too too long my sweet sweet beautiful girlll!`,
    `My love I need to keep this kind of short today betuz I have to go do HeyVacay stuff, but I was not gonna skip it, you get a letter every day no matter what.`,
    `Baby sorry this one is short!! I am at Losha's and I am typing this on my phone my love, but I still needed to say it.`,
    `My sweet girl I am keeping this short betuz I know you have a lot on today. I love you, that is the main thing, the rest is details.`,
    `Baby short one today!! Not betuz I have less to say my love, I genuinely never have less to say, I just have less time.`,
    `My love sorry for the short letter. I promise tomorrow is a long one, you know I cannot help myself.`
  ];

  const TITLES = [
    'Good morning my beautiful girl', 'For you, my love', 'Day {d}, my sweet girl',
    'Hiii my lovie', 'Something I needed to say', 'My beautiful girl',
    'Read this one baby', 'Day {d}', 'For my gorgeous girl',
    'A letter for today', 'My sweet beautiful girl', 'Hiiii my princess',
    'Just for you my love', 'Day {d}, and I love you', 'My favorite person',
    'Open this one baby', 'For the most beautiful girl in the world', 'My lovie',
    'Today, my love', 'Day {d} my beautiful girl'
  ];

  /* ======================================================================
     Seeded, repeat-avoiding selection

     Each pool is walked with a stride coprime to its length, so a pool of 24
     passages uses all 24 before it reuses one, and the choice is a pure
     function of the day number — day 46 is the same letter forever.
     ====================================================================== */
  function gcd(a, b) { while (b) { const t = b; b = a % b; a = t; } return a; }

  const STRIDES = {};
  function stride(len) {
    if (STRIDES[len]) return STRIDES[len];
    let s = Math.max(1, Math.floor(len * 0.6180339887));
    let guard = 0;
    while (gcd(s, len) !== 1 && guard++ < len) s = (s % len) + 1;
    if (gcd(s, len) !== 1) s = 1;
    STRIDES[len] = s;
    return s;
  }

  function pick(pool, day, salt) {
    const L = pool.length;
    if (!L) return null;
    return pool[((day * stride(L) + salt * 7 + salt) % L + L) % L];
  }

  /* Deterministic 0..n-1 from a day and a salt, for shape choices. */
  function spin(day, salt, n) {
    let x = Math.imul(day + 0x9e3779b9, 0x85ebca6b) ^ Math.imul(salt + 1, 0xc2b2ae35);
    x = Math.imul(x ^ (x >>> 15), 0x2545f491);
    return ((x >>> 0) % n);
  }

  /* The gym passage: pick among the ones whose data actually exists.

     Some passages are marked prio — the ones that speak to a stall, a
     plateau, being nearly there, or having hit the goal. If any of those
     apply today they win outright, so a letter never cheerfully talks about
     her squat on a morning the scale has not moved in two weeks. The letter
     meets her where she actually is.  */
  function gymPara(day, ctx) {
    const ok = GYM.filter((g) => { try { return !!g.needs(ctx); } catch (e) { return false; } });
    const urgent = ok.filter((g) => g.prio);
    const from = urgent.length ? urgent : ok;
    const chosen = pick(from, day, 3) || from[0] || GYM[GYM.length - 1];
    try { return chosen.text(ctx); } catch (e) { return null; }
  }

  /* Letter shapes. 'short' days get the apology he always writes. */
  const SHAPES = [
    ['grat', 'beauty', 'gym', 'strong', 'future'],
    ['beauty', 'gym', 'encourage', 'grat'],
    ['strong', 'gym', 'beauty', 'future', 'encourage'],
    ['short', 'beauty', 'gym'],
    ['gym', 'encourage', 'beauty', 'strong'],
    ['future', 'beauty', 'gym', 'grat'],
    ['beauty', 'strong', 'gym', 'encourage', 'future'],
    ['grat', 'gym', 'beauty', 'encourage'],
    ['short', 'gym', 'beauty', 'grat'],
    ['gym', 'beauty', 'future', 'strong', 'grat']
  ];

  const POOL = {
    grat: GRAT, beauty: BEAUTY, strong: STRONG, future: FUTURE,
    encourage: ENCOURAGE, short: SHORT_NOTE
  };

  /* ======================================================================
     letterFor — the one function the app calls
     ====================================================================== */
  function letterFor(day, ctx) {
    const d = Math.max(1, Math.round(day || 1));
    const c = ctx || {};

    if (MILESTONE[d]) {
      const m = MILESTONE[d];
      return { day: d, milestone: true, title: m.title, paras: m.paras.slice(), ps: m.ps };
    }

    const shape = SHAPES[spin(d, 11, SHAPES.length)];
    const paras = [pick(OPEN, d, 1)];
    let salt = 2;
    shape.forEach(function (slot) {
      if (slot === 'gym') {
        const g = gymPara(d, c);
        if (g) paras.push(g);
        return;
      }
      const p = pick(POOL[slot], d, salt++);
      if (p) paras.push(p);
    });
    paras.push(pick(CLOSE, d, 9));

    let title = pick(TITLES, d, 5) || 'My beautiful girl';
    title = title.replace('{d}', d);

    return { day: d, milestone: false, title: title, paras: paras, ps: pick(PS, d, 13) };
  }

  /* Only used to tell her how many are written and waiting. */
  function totalWritten() { return 365; }
  function milestoneDays() { return Object.keys(MILESTONE).map(Number).sort(function (a, b) { return a - b; }); }

  return {
    letterFor, milestoneDays, totalWritten, MILESTONE,
    counts: {
      open: OPEN.length, grat: GRAT.length, beauty: BEAUTY.length,
      strong: STRONG.length, gym: GYM.length, future: FUTURE.length,
      encourage: ENCOURAGE.length, close: CLOSE.length, ps: PS.length,
      milestones: Object.keys(MILESTONE).length
    }
  };
})();
