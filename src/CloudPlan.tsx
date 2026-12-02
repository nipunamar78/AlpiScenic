import {useState} from 'react'
import {capturePlan,cloudMetaKey,readCloudPlan,readMeta,restorePlan,validatePlanId,writeCloudPlan} from './cloudStorage'

export default function CloudPlan(){
  const [id,setId]=useState(''),[token,setToken]=useState(''),[publicAcknowledged,setPublicAcknowledged]=useState(false),[busy,setBusy]=useState(false),[message,setMessage]=useState(''),[error,setError]=useState('')
  async function save(){
    setBusy(true);setError('');setMessage('')
    try{
      validatePlanId(id)
      if(!token.trim())throw Error('Enter a GitHub token to save.')
      if(!publicAcknowledged)throw Error('Confirm that you understand the plan will be public.')
      const snapshot=capturePlan(localStorage),meta=readMeta(localStorage)
      const remote=await readCloudPlan(id,token.trim())
      if(remote&&(!meta||meta.id!==id||meta.sha!==remote.sha))throw Error('This plan already exists or changed on another device. Load it first to avoid overwriting newer changes.')
      if(!remote&&meta?.id===id)throw Error('This plan was deleted from GitHub. Choose a new plan name instead of recreating it silently.')
      const sha=await writeCloudPlan(id,token.trim(),snapshot,remote?.sha??null)
      try{localStorage.setItem(cloudMetaKey,JSON.stringify({id,sha}))}
      catch{throw Error('The plan was saved to GitHub, but this device could not store its revision. Load the plan before saving again.')}
      setToken('');setMessage(`Plan "${id}" saved publicly on GitHub. Use the same name on another device.`)
    }catch(e){setError(e instanceof Error?e.message:'Could not save the plan.')}
    finally{setBusy(false)}
  }
  async function load(){
    setBusy(true);setError('');setMessage('')
    try{
      validatePlanId(id)
      const remote=await readCloudPlan(id,token.trim())
      if(!remote)throw Error('No cloud plan was found with this name.')
      if(!window.confirm(`Load "${id}" saved ${new Date(remote.snapshot.savedAt).toLocaleString()}? This replaces this device’s saved itinerary, parking and checklist notes. Export local data first if needed.`)){setMessage('Load cancelled; local data was not changed.');return}
      restorePlan(localStorage,remote.snapshot,{id,sha:remote.sha})
      setToken('');window.location.reload()
    }catch(e){setError(e instanceof Error?e.message:'Could not load the plan.')}
    finally{setBusy(false)}
  }
  return <section className="info-card cloud-plan" aria-labelledby="cloud-plan-heading">
    <h3 id="cloud-plan-heading">Save or load across devices</h3>
    <p>Save a snapshot of your itinerary, parking, visit dates and checklist notes to GitHub, then load it using the same plan name on another device. This is manual, not automatic sync, and needs an internet connection.</p>
    <p><strong>Public data:</strong> anyone can read your saved plan and its Git history, including booking references and notes. Do not save private or sensitive information here. Removing a plan later does not erase its history.</p>
    <label className="field-label">Plan name<input value={id} onChange={e=>setId(e.target.value)} placeholder="my-dolomites-trip" maxLength={64} autoCapitalize="none" autoCorrect="off" spellCheck={false}/></label>
    <small>Use 3–64 lowercase letters, numbers and hyphens; remember this name to load your plan elsewhere.</small>
    <label className="field-label">GitHub token (required only to save)<input type="password" value={token} onChange={e=>setToken(e.target.value)} autoComplete="off" spellCheck={false}/></label>
    <small>Use a fine-grained personal access token restricted to the AlpiScenic repository with Contents read and write. It can modify repository files. The app keeps it only in memory and sends it only to GitHub. If public reads are rate-limited, enter a token to load too. <a className="out" href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener noreferrer">Create a token ↗</a></small>
    <label><input type="checkbox" checked={publicAcknowledged} onChange={e=>setPublicAcknowledged(e.target.checked)}/> I understand this plan and its history will be public.</label>
    <div className="pills"><button className="primary" disabled={busy} onClick={save}>Save to GitHub</button><button disabled={busy} onClick={load}>Load from GitHub</button></div>
    {error&&<p role="alert">{error}</p>}<p role="status">{message}</p>
  </section>
}
