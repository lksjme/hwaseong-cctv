// Open chat clients only. No message text, stored files or HTTP interception.
self.addEventListener('push',event=>{
 event.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(clients=>{
 for(const client of clients)if(new URL(client.url).pathname===new URL('chat.html',self.location).pathname)client.postMessage('sync200')
 }))
})
