// Keyword relevance ranking and author diversity statistics.
(function () {
"use strict";
function inspect({posts,query}) {
  const terms=String(query).toLowerCase().match(/\w+/g)||[];
  const authors=new Map();
  const ranking=posts.map((post,index)=>{
    const words=String(post.body).toLowerCase().match(/\w+/g)||[];
    const freq=terms.reduce((sum,term)=>sum+words.filter(word=>word===term).length,0);
    authors.set(post.name,(authors.get(post.name)||0)+1);
    return {index,author:post.name,score:freq*2+Number(Boolean(post.liked)),matches:freq};
  }).sort((a,b)=>b.score-a.score||a.index-b.index);
  const concentration=[...authors.values()].reduce((sum,n)=>sum+(n/Math.max(1,posts.length))**2,0);
  return {ranking,authorCount:authors.size,concentration};
}
if (typeof module !== "undefined") module.exports = { inspect };
else globalThis.projectInsight = inspect;
})();
