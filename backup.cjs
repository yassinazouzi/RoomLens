const {DatabaseSync,backup}=require('node:sqlite')
const fs=require('node:fs')
process.chdir(__dirname)
;(async()=>{
 const dir='backups/'+new Date().toISOString().replace(/[:.]/g,'-')
 fs.mkdirSync(dir,{recursive:true})
 const db=new DatabaseSync('roomlens.sqlite',{readOnly:true})
 await backup(db,dir+'/roomlens.sqlite')
 db.close()
 const check=new DatabaseSync(dir+'/roomlens.sqlite',{readOnly:true})
 if(check.prepare('PRAGMA integrity_check').get().integrity_check!=='ok')throw Error('Sauvegarde illisible')
 check.close()
 for(const name of ['PHOTOS','private-models','local-preview/film-refs.json']){
  if(fs.existsSync(name))fs.cpSync(name,dir+'/'+name,{recursive:true})
 }
 console.log('Sauvegarde vérifiée',dir)
})()
