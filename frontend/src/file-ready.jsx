import React from 'react';
import {ActionRow,ActionLink,StatusPanel} from './ui.jsx';
import {worksheetFile} from './worksheet-download.js';
export async function receiveDownload(response,fallback='worksheet'){
  const file=await worksheetFile(response,fallback,fallback==='bible-game'?'game':'worksheet');
  const url=URL.createObjectURL(file.blob);
  const link=document.createElement('a');link.href=url;link.download=file.name;
  document.body.appendChild(link);link.click();link.remove();
  return {url,name:file.name,preview:file.preview};
}
export function FileReady({file,onEdit,library=true,pending}){
  if (pending) return <section className="journey-panel file-result" role="status">
    <h2>{library ? 'Creating your worksheet…' : 'Creating your game…'}</h2>
    <p>{pending}</p>
    <div className="file-space" aria-hidden="true"><span/><span/></div>
  </section>;
  if(!file)return null;
  return <section className="journey-panel file-result" aria-label="Your file is ready">
    <h2><span className="file-check" aria-hidden="true">✓</span> Your file is ready</h2>
    <StatusPanel>Download ready: {file.name}</StatusPanel>
    <p>{file.preview ? 'Look in Downloads or preview the PDF here.' : 'Open the ZIP in Downloads to find your files.'}</p>
    <ActionRow>
      {file.preview && <ActionLink href={file.url} target="_blank" rel="noopener">Preview file</ActionLink>}
      <ActionLink href={file.url} download={file.name} primary>Download again</ActionLink>
      <button type="button" className="button ghost" onClick={onEdit}>Edit choices</button>
      {library&&<ActionLink href="/prints">Open My Library</ActionLink>}
    </ActionRow>
    <p className="small muted">{library?'Worksheets are available in My Library when signed in.':'Keep this downloaded file. Printable games are not saved in My Library.'}</p>
  </section>;
}
