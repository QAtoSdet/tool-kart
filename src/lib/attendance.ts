export interface AttendanceResult {
  percent: number;
  meetsTarget: boolean;
  /** Consecutive classes to attend to reach target (0 if already there). */
  classesToAttend: number;
  /** Classes that can be missed while staying at/above target. */
  classesCanMiss: number;
  /** With remaining classes known: minimum of them to attend, or null if impossible. */
  neededOfRemaining: number | null;
  canMissOfRemaining: number | null;
}
export function attendance(attended:number,total:number,targetPercent:number,remaining?:number):AttendanceResult|null{
  if(![attended,total,targetPercent].every(Number.isFinite))return null;
  if(total<=0||attended<0||attended>total||targetPercent<=0||targetPercent>100)return null;
  if(remaining!==undefined&&(!Number.isFinite(remaining)||remaining<0))return null;
  const p=targetPercent/100, percent=attended/total*100;
  const meetsTarget=percent>=targetPercent-1e-9;
  const classesToAttend=meetsTarget?0:(p>=1?Infinity:Math.ceil((p*total-attended)/(1-p)-1e-9));
  const classesCanMiss=meetsTarget?Math.max(0,Math.floor(attended/p-total+1e-9)):0;
  let neededOfRemaining:number|null=null,canMissOfRemaining:number|null=null;
  if(remaining!==undefined){
    const need=Math.ceil(p*(total+remaining)-attended-1e-9);
    neededOfRemaining=need<=0?0:(need<=remaining?need:null);
    canMissOfRemaining=neededOfRemaining===null?null:remaining-neededOfRemaining;
  }
  return{percent,meetsTarget,classesToAttend,classesCanMiss,neededOfRemaining,canMissOfRemaining};
}
