import JSZip from 'jszip';

const DB_KEY = 'rap-vault-library-v1';
const COLLECTION_KEY = 'rap-vault-collections-v1';
const $ = (id) => document.getElementById(id);
const uid = () => crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
let songs = load(DB_KEY, []);
let collections = load(COLLECTION_KEY, ['Drafts','Storytelling','Freestyles']);
let view = 'all', activeCollection = '', sortMode = 'newest', activeSongId = null, toastTimer;

function load(key, fallback){try{return JSON.parse(localStorage.getItem(key)) ?? fallback}catch{return fallback}}
function persist(){localStorage.setItem(DB_KEY,JSON.stringify(songs));localStorage.setItem(COLLECTION_KEY,JSON.stringify(collections));render()}
function escapeHTML(s=''){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function slug(s){return (s||'untitled').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,70)||'untitled'}
function words(s){return (s.match(/\b[\p{L}\p{N}'’-]+\b/gu)||[]).length}
function dateLabel(v){if(!v)return 'Date unknown';const d=new Date(v);return Number.isNaN(+d)?'Date unknown':d.toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'})}
function toast(message){const t=$('toast');t.textContent=message;t.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),2600)}
function iconRefresh(){if(window.lucide)window.lucide.createIcons()}
function normalizeSong(raw, fallbackTitle='Untitled lyric'){
  const title=String(raw.title||raw.name||fallbackTitle).trim().slice(0,180)||fallbackTitle;
  const lyrics=String(raw.lyrics??raw.content??raw.text??'').replace(/\r\n/g,'\n');
  if(!lyrics.trim())return null;
  const tagValue=raw.tags||raw.tag||[];
  const tags=(Array.isArray(tagValue)?tagValue:String(tagValue).split(/[,;]+/)).map(x=>String(x).trim()).filter(Boolean).slice(0,20);
  return {id:raw.id||uid(),title,lyrics,tags,collection:String(raw.collection||''),sourceUrl:String(raw.sourceUrl||raw.url||raw.source_url||''),createdAt:raw.createdAt||raw.created_at||raw.dateCreated||new Date().toISOString(),updatedAt:raw.updatedAt||raw.updated_at||new Date().toISOString(),favorite:!!raw.favorite};
}
function fingerprint(s){return `${s.title.toLowerCase().trim()}::${s.lyrics.replace(/\s+/g,' ').trim().toLowerCase()}`}
function addImported(items){
  const known=new Set(songs.map(fingerprint));let added=0,duplicates=0,skipped=0;
  for(const raw of items){const s=normalizeSong(raw);if(!s){skipped++;continue}const key=fingerprint(s);if(known.has(key)){duplicates++;continue}known.add(key);songs.unshift(s);added++}
  persist();return {added,duplicates,skipped};
}
function render(){
  $('count-all').textContent=songs.length;$('count-fav').textContent=songs.filter(s=>s.favorite).length;
  $('stat-songs').textContent=songs.length.toLocaleString();$('stat-words').textContent=songs.reduce((n,s)=>n+words(s.lyrics),0).toLocaleString();
  renderCollections();renderSongCollectionOptions();
  const titles={all:['Your library','Every bar, every draft, all in one place.'],favorites:['Favourites','The lines you want to keep close.'],recent:['Recently added','Freshly brought into the vault.'],settings:['Import & backup','Keep your writing portable and safe.']};
  $('crumb-current').textContent=activeCollection||titles[view][0];$('page-title').innerHTML=escapeHTML(activeCollection||titles[view][0])+ '<span class="accent">.</span>';$('page-subtitle').textContent=titles[view][1];
  const settings=view==='settings';$('settings-view').classList.toggle('hidden',!settings);$('song-grid').style.display=settings?'none':'grid';$('empty-state').classList.toggle('show',!settings&&songs.length===0);
  let list=[...songs];if(view==='favorites')list=list.filter(s=>s.favorite);if(view==='recent')list.sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt));if(activeCollection)list=list.filter(s=>s.collection===activeCollection);
  const q=$('search').value.trim().toLowerCase();if(q)list=list.filter(s=>[s.title,s.lyrics,s.tags.join(' '),s.collection].join(' ').toLowerCase().includes(q));
  if(sortMode==='oldest')list.sort((a,b)=>new Date(a.createdAt)-new Date(b.createdAt));else if(sortMode==='title')list.sort((a,b)=>a.title.localeCompare(b.title));else if(sortMode==='words')list.sort((a,b)=>words(b.lyrics)-words(a.lyrics));else if(sortMode==='newest')list.sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt));
  $('sort-btn').querySelector('span').textContent=({newest:'Recently added',oldest:'Oldest first',title:'Title A–Z',words:'Most words'})[sortMode];
  const grid=$('song-grid');grid.innerHTML=list.map(s=>`<article class="song-card" data-open="${escapeHTML(s.id)}"><div class="card-top"><span class="card-type">${s.collection?escapeHTML(s.collection.toUpperCase()):'LYRIC'} · ${words(s.lyrics)} WORDS</span><button class="star-btn ${s.favorite?'on':''}" data-star="${escapeHTML(s.id)}" title="Toggle favourite"><i data-lucide="star"></i></button></div><h3>${escapeHTML(s.title)}</h3><div class="song-excerpt">${escapeHTML(s.lyrics.slice(0,340))}</div><div class="card-bottom"><span>${dateLabel(s.createdAt)}</span><span class="card-tags">${s.tags.slice(0,2).map(t=>`<span class="mini-tag">${escapeHTML(t)}</span>`).join('')}</span></div></article>`).join('');
  const noResults=list.length===0&&songs.length>0;
  $('empty-state').classList.toggle('show',!settings&&songs.length===0);
  if(noResults){grid.innerHTML='<div class="no-results">No lyrics match that search. Try another title, line or tag.</div>';grid.style.display='block'}
  else if(!settings&&songs.length>0)grid.style.display='grid';
  $('filter-chips').innerHTML=collections.map(c=>`<button class="chip ${activeCollection===c?'active':''}" data-filter="${escapeHTML(c)}">${escapeHTML(c)}</button>`).join('')+(activeCollection?'<button class="chip" data-filter="">Clear filter ×</button>':'');
  iconRefresh();
}
function renderCollections(){$('collections').innerHTML=collections.map(c=>`<button class="nav-item ${activeCollection===c?'active':''}" data-collection="${escapeHTML(c)}"><i data-lucide="folder"></i><span>${escapeHTML(c)}</span><em>${songs.filter(s=>s.collection===c).length}</em></button>`).join('');iconRefresh()}
function renderSongCollectionOptions(){const sel=$('song-collection');const current=sel.value;sel.innerHTML='<option value="">Unsorted</option>'+collections.map(c=>`<option value="${escapeHTML(c)}">${escapeHTML(c)}</option>`).join('');if(collections.includes(current))sel.value=current}
function openEditor(song=null){activeSongId=song?.id||null;$('song-id').value=song?.id||'';$('dialog-title').textContent=song?'Edit lyric':'New lyric';$('song-title').value=song?.title||'';$('song-lyrics').value=song?.lyrics||'';$('song-tags').value=song?.tags?.join(', ')||'';$('song-collection').value=song?.collection||'';$('song-source').value=song?.sourceUrl||'';$('song-dialog').showModal();setTimeout(()=>$('song-title').focus(),80)}
function saveSong(){const title=$('song-title').value.trim(),lyrics=$('song-lyrics').value;if(!title||!lyrics.trim())return;const old=songs.find(s=>s.id===activeSongId);const next=normalizeSong({id:old?.id||uid(),title,lyrics,tags:$('song-tags').value,collection:$('song-collection').value,sourceUrl:$('song-source').value,createdAt:old?.createdAt||new Date().toISOString(),updatedAt:new Date().toISOString(),favorite:old?.favorite});if(old)songs=songs.map(s=>s.id===old.id?next:s);else songs.unshift(next);$('song-dialog').close();persist();toast(old?'Lyric updated':'Lyric saved to your vault')}
function openPreview(id){const s=songs.find(x=>x.id===id);if(!s)return;activeSongId=id;$('preview-title').textContent=s.title;$('preview-meta').textContent=`${dateLabel(s.createdAt)}  ·  ${words(s.lyrics)} words${s.sourceUrl?'  ·  Source linked':''}`;$('preview-lyrics').textContent=s.lyrics;$('preview-tags').innerHTML=s.tags.map(t=>`<span class="mini-tag">${escapeHTML(t)}</span>`).join('');$('preview-dialog').showModal();iconRefresh()}
function download(name,content,type='text/plain;charset=utf-8'){const blob=new Blob([content],{type}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
function archiveJSON(){return JSON.stringify({format:'rap-vault-archive',version:1,exportedAt:new Date().toISOString(),collections,songs},null,2)}
function markdownArchive(){return `# Rap Vault Archive\n\nExported ${new Date().toISOString()}\n\n${songs.map(s=>`## ${s.title}\n\n${s.tags.length?`Tags: ${s.tags.join(', ')}\n\n`:''}${s.sourceUrl?`Source: ${s.sourceUrl}\n\n`:''}${s.lyrics}\n`).join('\n---\n\n')}`}
async function exportZip(){if(!songs.length){toast('Your vault is empty');return}const zip=new JSZip();zip.file('rap-vault-backup.json',archiveJSON());zip.file('ALL-LYRICS.md',markdownArchive());const folder=zip.folder('lyrics');songs.forEach((s,i)=>folder.file(`${String(i+1).padStart(3,'0')}-${slug(s.title)}.txt`,`${s.title}\n${'='.repeat(Math.min(s.title.length,60))}\n\n${s.lyrics}\n`));const blob=await zip.generateAsync({type:'blob'});const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`rap-vault-backup-${new Date().toISOString().slice(0,10)}.zip`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('Full archive prepared')}
function reportImport(r){$('import-report').classList.remove('hidden');$('import-report').innerHTML=`<b>Import complete</b><br>Added: ${r.added} &nbsp;·&nbsp; Duplicates skipped: ${r.duplicates} &nbsp;·&nbsp; Empty/unsupported: ${r.skipped}`;toast(`${r.added} lyrics imported`)}
function htmlToText(html){const doc=new DOMParser().parseFromString(html,'text/html');doc.querySelectorAll('script,style,noscript').forEach(n=>n.remove());return (doc.body?.innerText||doc.body?.textContent||'').trim()}
function parseTextFile(name,text){const ext=name.split('.').pop().toLowerCase();if(ext==='json'){const data=JSON.parse(text);if(Array.isArray(data))return data;if(Array.isArray(data.songs))return data.songs;if(Array.isArray(data.lyrics))return data.lyrics;return [data]}if(ext==='html'||ext==='htm'){const clean=htmlToText(text);const title=name.replace(/\.[^.]+$/,'');return [{title,lyrics:clean,sourceUrl:''}]}if(ext==='csv'){const rows=text.split(/\r?\n/).filter(Boolean);if(rows.length<2)return [];const parse=line=>{const out=[];let v='',q=false;for(let i=0;i<line.length;i++){const c=line[i];if(c==='"'&&line[i+1]==='"'&&q){v+='"';i++}else if(c==='"')q=!q;else if(c===','&&!q){out.push(v);v=''}else v+=c}out.push(v);return out};const head=parse(rows.shift()).map(x=>x.toLowerCase());return rows.map(row=>{const vals=parse(row),o={};head.forEach((h,i)=>o[h]=vals[i]||'');return o})}const title=name.replace(/\.(txt|md|markdown)$/i,'').replace(/[_-]/g,' ');let body=text;if(ext==='md'){body=text.replace(/^#\s+.+\n+/,'')}return [{title,lyrics:body}]}
async function importFiles(files){const batch=[];for(const file of files){try{const name=file.name.toLowerCase();if(name.endsWith('.zip')){const zip=await JSZip.loadAsync(file);for(const [path,entry] of Object.entries(zip.files)){if(entry.dir||!/\.(txt|md|markdown|json|html|htm|csv)$/i.test(path))continue;const content=await entry.async('text');batch.push(...parseTextFile(path.split('/').pop(),content))}}else{batch.push(...parseTextFile(file.name,await file.text()))}}catch(e){console.warn('Skipped import file',file.name,e);}}const result=addImported(batch);reportImport(result);$('file-input').value='';}
function addCollection(){const name=prompt('Name this collection');if(!name)return;const clean=name.trim().slice(0,40);if(!clean||collections.some(c=>c.toLowerCase()===clean.toLowerCase()))return toast('Collection already exists');collections.push(clean);persist();toast('Collection created')}
function switchView(v){view=v;activeCollection='';$('search').value='';render()}
$('new-song').onclick=()=>openEditor();$('empty-new').onclick=()=>openEditor();$('save-song').onclick=e=>{e.preventDefault();saveSong()};$('empty-import').onclick=()=> $('file-input').click();$('quick-import').onclick=()=> $('file-input').click();$('settings-import').onclick=()=> $('file-input').click();$('file-input').onchange=e=>importFiles([...e.target.files]);
$('export-zip').onclick=exportZip;$('export-json').onclick=()=>download('rap-vault-backup.json',archiveJSON(),'application/json');$('export-md').onclick=()=>download('rap-vault-archive.md',markdownArchive(),'text/markdown');
$('add-collection').onclick=addCollection;$('search').oninput=render;$('sort-btn').onclick=()=>{const modes=['newest','oldest','title','words'];sortMode=modes[(modes.indexOf(sortMode)+1)%modes.length];render()};
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>switchView(b.dataset.view));
$('collections').addEventListener('click',e=>{const b=e.target.closest('[data-collection]');if(b){view='all';activeCollection=b.dataset.collection;render()}});
$('filter-chips').addEventListener('click',e=>{const b=e.target.closest('[data-filter]');if(b){activeCollection=b.dataset.filter;view='all';render()}});
$('song-grid').addEventListener('click',e=>{const star=e.target.closest('[data-star]');if(star){e.stopPropagation();songs=songs.map(s=>s.id===star.dataset.star?{...s,favorite:!s.favorite}:s);persist();return}const card=e.target.closest('[data-open]');if(card)openPreview(card.dataset.open)});
$('preview-close').onclick=()=>$('preview-dialog').close();$('preview-edit').onclick=()=>{const s=songs.find(x=>x.id===activeSongId);$('preview-dialog').close();openEditor(s)};
$('copy-lyrics').onclick=async()=>{const s=songs.find(x=>x.id===activeSongId);if(!s)return;try{await navigator.clipboard.writeText(s.lyrics);toast('Lyrics copied')}catch{toast('Clipboard access unavailable')}};
document.addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){$('search').focus();e.preventDefault()}if(e.key==='Escape'){if($('song-dialog').open)$('song-dialog').close();if($('preview-dialog').open)$('preview-dialog').close()}});
render();iconRefresh();
