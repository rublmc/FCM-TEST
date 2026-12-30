"""Generate an instrumented copy of the runner outside Git for a timing pair."""
from pathlib import Path
import sys
s=Path(__file__).with_name('season.cjs').read_text()
s=s.replace('lastAdvance=0;', '''lastAdvance=0;
      const t0=performance.now(), date0=GameState.meta.currentDate;
      let pitch=0,live=0;''')
s=s.replace('if(qaSportError)throw', '''const t1=performance.now();
      if(qaSportError)throw''')
s=s.replace('const mode=liveMatchState.mode;', '''const mode=liveMatchState.mode;
        const now=performance.now();matchOps.live('Live-Ticker');live=performance.now()-now;
        const t2=performance.now();matchOps.live('Aufstellungen');pitch=performance.now()-t2;''')
s=s.replace('if((GameState.meta.tick||0)!==elapsed','''await window.seasonLog('perf',{days:(Date.parse(GameState.meta.currentDate)-Date.parse(date0))/86400000,advance:t1-t0,cycle:performance.now()-t0,live,pitch,transition:GameState.meta.season!==currentSeason});
      if((GameState.meta.tick||0)!==elapsed''')
Path(sys.argv[1]).write_text(s)
# Optional control pair uses an identical completed 4.4.0 season and its RNG for both builds.
if len(sys.argv)>2 and sys.argv[2]=='control':
    s=s.replace('sportsStart.resume.completed,3','sportsStart.resume.completed,1')
    s=s.replace('    await core.preference(\'coLineup\',true);',"""    await core.preference('coLineup',true);
    await window.seasonLog('controlStart',{rng,season:GameState.meta.season});""")
    Path(sys.argv[1]).write_text(s)
