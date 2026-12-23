import {mountFamily} from '../shared/Family.jsx';
import '../shared/legacy.jsx';
import './engine.js';
import {attachVoice} from '../shared/voice.js';
const resetVoice=attachVoice(document.getElementById('mathVoice'),'math',()=>[document.getElementById('math').textContent,...[...document.querySelectorAll('#mathChoices:not(.hidden) button')].map(b=>b.textContent)].join('. '));
const resetHint=attachVoice(document.getElementById('mathHintVoice'),'math',()=>document.getElementById('hint').textContent);
const resetAnswer=attachVoice(document.getElementById('mathAnswerVoice'),'math',()=>document.getElementById('answer').textContent+'. '+document.getElementById('message').textContent);
new MutationObserver(()=>{resetVoice();resetHint();resetAnswer();}).observe(document.getElementById('math'),{childList:true});
mountFamily();
