import type {Observation} from "./agent-runtime.ts";
export type SessionEvent = {kind:"started"|"tool"|"finished"|"blocked";at:number;detail:string};
export type AgentSession = {id:string;ownerId:string;goal:string;events:SessionEvent[];observations:Observation[]};
export function newSession(id:string,ownerId:string,goal:string):AgentSession {
 if(!id||!ownerId||!goal.trim()||goal.length>16000)throw Error("Invalid session");
 return {id,ownerId,goal,events:[],observations:[]};
}
export function appendEvent(session:AgentSession,event:SessionEvent):AgentSession {
 return {...session,events:[...session.events,{kind:event.kind,at:event.at,detail:event.detail.slice(0,2000)}].slice(-100)};
}
export function appendObservation(session:AgentSession,observation:Observation):AgentSession {
 const encoded=JSON.stringify(observation.output)??"null";
 const output=encoded.length>12000?{truncated:true,preview:encoded.slice(0,12000)}:JSON.parse(encoded);
 return {...session,observations:[...session.observations,{tool:observation.tool,ok:observation.ok,output}].slice(-12)};
}
// Storage implementations must independently enforce authenticated owner isolation.
export interface SessionStore {
 load(ownerId:string,id:string):Promise<AgentSession|null>;
 save(ownerId:string,session:AgentSession):Promise<void>;
}
export async function loadOwnedSession(store:SessionStore,ownerId:string,id:string){
 const session=await store.load(ownerId,id);
 if(session&&(session.ownerId!==ownerId||session.id!==id))throw Error("Session ownership mismatch");
 return session;
}
