// Adapt only PackageAudio's loop branch. Existing event selection and one-shot playback stay in the original implementation.
module.exports=function updateAudioLoop(source){
    const from=source.indexOf('        if (options.loop && fadeMs) {');
    const to=source.indexOf('\n        duck();',from);
    if(from<0||to<0)throw Error('Missing original crossfade branch');
    const looping=`        if (options.loop && fadeMs) {
            // Native looping bridges delayed timers or rejected standby playback.
            audio.loop=true;
            let standby, resuming=false, lastTry=0;
            const resume=()=>{
                if(done||resuming||!front.paused||performance.now()-lastTry<400)return;
                lastTry=performance.now();
                resuming=true;
                Promise.resolve(front.play()).catch(()=>finish('error')).finally(()=>resuming=false);
            };
            const output=SoundFX.ctx;
            if(output?.state==='running'){
                try {
                    const source=output.createMediaElementSource(audio);
                    const node=output.createGain();
                    source.connect(node).connect(output.destination);
                    sourceNodes.set(audio,{source,node});
                    setLevel(volume);
                }catch(_){}
            }
            const watchEnd=element=>element.addEventListener('ended',()=>{
                if(done||fading||front!==element)return;
                element.currentTime=0;
                Promise.resolve(element.play()).catch(()=>finish('error'));
            });
            watchEnd(audio);
            try{
                standby=new Audio(source);
                standby.preload='auto';
                standby.loop=true;
                if(sourceNodes.has(audio)){
                    const input=output.createMediaElementSource(standby);
                    const node=output.createGain();
                    input.connect(node).connect(output.destination);
                    sourceNodes.set(standby,{source:input,node});
                }
                watchEnd(standby);
            }catch(_){}
            cleanupLoop=()=>{
                for(const element of new Set([audio,standby,front,incoming])){
                    if(!element)continue;
                    const entry=sourceNodes.get(element);
                    if(entry){entry.source.disconnect();entry.node.disconnect();sourceNodes.delete(element);}
                    if(!element.paused)element.pause();
                    element.removeAttribute('src');
                }
            };
            monitor=setInterval(()=>{
                if(done||fading)return;
                if(output?.state==='interrupted'||output?.state==='suspended'){
                    if(performance.now()-lastTry>500){lastTry=performance.now();output.resume().catch(()=>{});}
                }
                if(front.paused){resume();return;}
                if(!Number.isFinite(front.duration))return;
                const fade=Math.min(fadeMs,front.duration*100);
                const remaining=(front.duration-front.currentTime)*1000;
                if(remaining>fade+35)return;
                if(!standby)return;
                fading=true;
                incoming=standby;
                const next=incoming;
                next.currentTime=0;
                setMediaGain(next,0);
                Promise.resolve(next.play()).then(()=>{
                    if(done){next.pause();return;}
                    const started=performance.now();
                    const length=Math.max(40,Math.min(fade,(front.duration-front.currentTime)*1000));
                    fadeTimer=setInterval(()=>{
                        fraction=Math.min(1,(performance.now()-started)/length);
                        setLevel(gain);
                        if(fraction<1)return;
                        clearInterval(fadeTimer);
                        const old=front;
                        old.pause();
                        front=next;
                        standby=old;
                        incoming=null;
                        fraction=0;
                        fading=false;
                        setLevel(gain);
                    },16);
                }).catch(()=>{
                    incoming=null;fading=false;fraction=0;setLevel(gain);
                });
            },24);
        }`;
    return (source.slice(0,from)+looping+source.slice(to))
        .replace("const fadeMs=options.loop?", "const sourceNodes=new Map();\n        let cleanupLoop=()=>{};\n        const fadeMs=options.loop?")
        .replace("(choice.sound.loopCrossfadeMs||0)","(choice.sound.loopCrossfadeMs??(sound242(choice.sound)?650:0))")
        .replace("media.volume=Math.min(1,Math.max(0,value));",
            "const level=Math.min(1,Math.max(0,value));\n            const linked=sourceNodes.get(media);\n            if(linked)linked.node.gain.value=level;else media.volume=level;")
        .replace("if (channel==='ambience' && reason==='error') audition=ambienceKey;", `if(channel==='ambience'&&reason==='error'){
                const match=liveMatchState;
                audition=ambienceKey;
                setTimeout(()=>{
                    if(match&&match===liveMatchState&&audition===ambienceKey){
                        audition=null;
                        SoundFX.syncAmbience();
                    }
                },1200);
            }`)
        .replace("incoming?.pause();", "incoming?.pause();\n            cleanupLoop();");
};
