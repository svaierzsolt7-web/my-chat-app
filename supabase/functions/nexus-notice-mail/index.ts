// Source synchronized with the live retired mail endpoint; do not reactivate without review.
Deno.serve(()=>new Response(JSON.stringify({disabled:true,message:'Moderation email delivery has been retired.'}),{status:410,headers:{'Content-Type':'application/json'}}));
