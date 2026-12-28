// Image, data and flight proofs have fixed clocks and run once, ungated.
export const special=kind=>['shots','hash','flight'].includes(kind);
// Replay the log. A discard removes the finished part of its own pair.
export function progress(rows){
 const kept=[];
 for(const row of rows){
    if(row.status==='discarded'&&row.rows)kept.splice(-row.rows);
    else if(row.kind&&!row.error)kept.push(row);
 }
 return kept;
}
