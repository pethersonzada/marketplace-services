"use client";
import {useSyncExternalStore} from "react";
const key="marketplace-demo-journey-v1",empty='{"role":"","order":null}';
function snapshot(){try{return sessionStorage.getItem(key)||empty;}catch{return empty;}}
function subscribe(fn){window.addEventListener("marketplace-demo",fn);return ()=>window.removeEventListener("marketplace-demo",fn);}
export function useDemoSession(){const raw=useSyncExternalStore(subscribe,snapshot,()=>empty);try{return JSON.parse(raw);}catch{return JSON.parse(empty);}}
export function saveDemo(value){sessionStorage.setItem(key,JSON.stringify(value));window.dispatchEvent(new Event("marketplace-demo"));}
export function startDemo(role){let data;try{data=JSON.parse(snapshot());}catch{data=JSON.parse(empty);}saveDemo({...data,role});}
