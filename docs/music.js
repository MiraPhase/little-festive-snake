// Original pocket-sized music box. All voices are generated locally and opt in.
const scores = {
  christmas:[76,79,83,86,84,83,79,74,76,79,81,79,74,76,71,74],
  lunar:[72,74,76,79,81,79,76,74,67,69,72,76,79,76,74,72],
  sakura:[76,77,81,84,83,81,77,76,72,76,77,81,83,84,81,76],
  moon:[74,76,81,78,74,69,71,74,76,81,83,78,81,76,74,69],
  halloween:[69,72,76,77,76,72,71,68,69,76,81,77,73,70,68,69],
  birthday:[72,76,79,84,81,76,79,74,77,81,84,86,84,79,76,72]
};
export class Music {
  active=false;
  next=0;
  async toggle(){
    if(!this.audio){
      const Audio=window.AudioContext||window.webkitAudioContext;
      if(!Audio)throw new Error('No audio context');
      this.audio=new Audio();
      this.bus=this.audio.createGain();
      this.bus.connect(this.audio.destination);
    }
    const enable=!this.active;
    if(enable && this.audio.state==='suspended')await this.audio.resume();
    this.active=enable;
    this.bus.gain.setTargetAtTime(enable?1:0,this.audio.currentTime,.012);
    if(enable) this.jingle([72,79],.09);
  }
  note(midi,delay=0,duration=.32,volume=.043,kind='sine'){
    if(!this.active || !this.audio || document.hidden)return;
    const ac=this.audio,o=ac.createOscillator(),g=ac.createGain(),start=ac.currentTime+delay;
    o.type=kind;o.frequency.value=440*2**((midi-69)/12);
    g.gain.setValueAtTime(.0001,start);g.gain.exponentialRampToValueAtTime(volume,start+.012);
    g.gain.exponentialRampToValueAtTime(.0001,start+duration);
    o.connect(g);g.connect(this.bus);o.start(start);o.stop(start+duration+.01);
  }
  jingle(notes,step=.087) {notes.forEach((note,i)=>this.note(note,i*step,.41,.045));}
  pulse(theme,elapsed){
    const beat=Math.floor(elapsed/394),notes=scores[theme.id];
    if(!this.active||this.lastBeat===beat)return;
    this.lastBeat=beat;
    const pitch=notes[beat%notes.length];
    if(beat%8!==7)this.note(pitch,0,.59,.013);
    if(beat%4===0)this.note(pitch-24,0,1.2,.019,'triangle');
  }
}
