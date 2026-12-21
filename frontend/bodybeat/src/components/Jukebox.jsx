import {useEffect,useState} from "react";
import {askCoach} from "./ParentTools";
import {addSong,chooseSong,favorite,linkSong,removeSong,songsFor,validId} from "../storage/jukebox";
import "./jukebox.css";

export function Cover({id}){
  return <img className="song-cover" loading="lazy" referrerPolicy="no-referrer" alt="" src={"https://i.ytimg.com/vi/"+id+"/mqdefault.jpg"}/>;
}
function LinkForm({submit,label="Save & select",busy}){
  const [url,set]=useState(""),[title,name]=useState("");
  const song=linkSong(url,title);
  return <form className="song-form" onSubmit={e=>{e.preventDefault();if(song&&!busy)submit(song);}}>
    <input aria-label="YouTube song link" type="url" placeholder="Paste a YouTube song link" value={url} onChange={e=>set(e.target.value)} required/>
    {song?<><Cover id={song.id}/><input aria-label="Song name" placeholder="Song name (optional)" maxLength={64} value={title} onChange={e=>name(e.target.value)}/></>:url&&<small>Use a link to one song. Full playlists are in music tools.</small>}
    <button className="go" disabled={!song||busy}>{label}</button>
  </form>;
}
export function Phone({token}){
  const [message,say]=useState(""),[busy,wait]=useState(false);
  const send=async song=>{
    wait(true);
    try{await askCoach({action:"songSend",token,videoId:song.id,title:song.title});say("Sent! Approve it on the game screen.");}
    catch(e){say(e.message);wait(false);}
  };
  return <main className="bb-home"><section className="bb-sheet"><h2>Send a song</h2>
    <p>Use the same Faith Sparks account as the game.</p>
    {!busy&&<LinkForm submit={send} label="Send to game"/>}<strong role="status">{message}</strong></section></main>;
}
function Pair({close,receive}){
  const [qr,show]=useState(null),[error,say]=useState("");
  useEffect(()=>{
    let gone=false,timer;
    async function run(){
      try{
        const info=await askCoach({action:"songPair"});
        if(gone)return;
        show(info);
        const poll=async()=>{
          if(gone)return;
          try{
            const r=await askCoach({action:"songRead",token:info.token});
            if(gone)return;
            if(validId(r.videoId))return receive({id:r.videoId,title:r.title});
            timer=setTimeout(poll,4500);
          }catch(e){if(!gone)say(e.message);}
        };
        timer=setTimeout(poll,4500);
      }catch(e){if(!gone)say(e.message);}
    }
    run();return ()=>{gone=true;clearTimeout(timer);};
  },[]);
  return <div className="song-pair">{error||(!qr?"Making code…":<><img width="216" height="216" alt="Scan to suggest one song" src={"data:image/png;base64,"+qr.png}/><small>Scan with your phone · Same account · 5 minutes</small></>)}<button onClick={close}>Close</button></div>;
}
export function Jukebox({family,change,play,open}){
  const [edit,set]=useState(""),[pending,receive]=useState(null);
  const p=family.players[family.turn],songs=songsFor(family);
  const done=()=>{set("");receive(null);};
  function save(song){change(f=>addSong(f,song));done();}
  return <div className="jukebox">
    <h3>{p.name}’s music</h3>
    <small>Save songs for everyone on this device. Hearts belong to your profile.</small>
    <div className="bb-row"><button onClick={()=>set("link")}>＋ YouTube song</button><button onClick={()=>set("phone")}>Scan from phone</button></div>
    {edit==="phone"&&!pending&&<Pair close={done} receive={receive}/>}
    {pending&&<><strong>Phone suggestion</strong><Cover id={pending.id}/><p>{pending.title||pending.id}</p>
      <div className="bb-row"><button onClick={()=>save(pending)}>Approve song</button><button onClick={done}>Dismiss</button></div></>}
    {edit==="link"&&<><LinkForm submit={save}/><button onClick={done}>Cancel</button></>}
    {songs.length>0&&<>
      {songs.length>1&&<button onClick={()=>play(songs.map(s=>s.id))}>Dance playlist · {songs.length} songs · Favorites first</button>}
      {songs.map(song=><div className="song-item" key={song.id}>
        <button className="song-choice" aria-pressed={song.id===p.song} onClick={()=>change(f=>chooseSong(f,song.id))}><Cover id={song.id}/><span>{song.title}</span></button>
        <button aria-label={"Favorite "+song.title} aria-pressed={!!p.favorites?.includes(song.id)} onClick={()=>change(f=>favorite(f,song.id))}>{p.favorites?.includes(song.id)?"♥":"♡"}</button>
        <button aria-label={"Remove "+song.title} onClick={()=>set(song.id)}>×</button>
        {edit===song.id&&<div className="bb-row"><button onClick={()=>{change(f=>removeSong(f,song.id));done();}}>Remove for everyone</button><button onClick={done}>Keep</button></div>}
      </div>)}
      {songs.some(s=>s.id===p.song)&&<div className="bb-row"><button className="go" onClick={()=>play()}>Dance now</button><button onClick={()=>open("adventures")}>Pick adventure</button><button onClick={()=>change(f=>chooseSong(f,null))}>Game music</button></div>}
    </>}
  </div>;
}
