const SOURCES=Object.freeze({tap:'./assets/audio/tap.wav',success:'./assets/audio/success.wav',crystal:'./assets/audio/crystal.wav',wrong:'./assets/audio/wrong.wav'});
export class SoundController{
 constructor({effects=true,music=false}={}){this.effectsEnabled=effects;this.musicEnabled=music;this.unlocked=false;this.audio=null;this.music=null;this.failed=false;}
 unlock(){if(this.unlocked)return;this.unlocked=true;if(this.musicEnabled)this.startMusic();}
 setEffectsEnabled(value){this.effectsEnabled=Boolean(value);}
 setMusicEnabled(value){this.musicEnabled=Boolean(value);if(this.musicEnabled)this.startMusic();else this.stopMusic();}
 async play(name){if(!this.effectsEnabled||!this.unlocked||!SOURCES[name]||this.failed)return false;try{const audio=new Audio(SOURCES[name]);audio.volume=.42;await audio.play();return true;}catch{this.failed=true;return false;}}
 startMusic(){if(!this.unlocked||!this.musicEnabled||this.failed||this.music)return false;try{this.music=new Audio('./assets/audio/ambient-loop.wav');this.music.loop=true;this.music.volume=.12;this.music.play().catch(()=>{this.music=null;this.failed=true;});return true;}catch{this.music=null;this.failed=true;return false;}}
 stopMusic(){if(this.music){this.music.pause();this.music.currentTime=0;this.music=null;}}
 dispose(){this.stopMusic();this.unlocked=false;}
}
